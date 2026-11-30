import { promises as fs } from 'fs';
import path from 'path';
import type { ValidatedLead } from './validation';

export interface NotificationResult {
  telegram: 'sent' | 'skipped' | 'failed';
  googleSheets: 'sent' | 'skipped' | 'failed';
  localBackup: 'saved' | 'skipped';
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatTelegramHtmlMessage(lead: ValidatedLead, timestampVN: string): string {
  const segmentBadge =
    lead.segment === 'office'
      ? '🏢 [KHÁCH DÂN VĂN PHÒNG]'
      : lead.segment === 'student'
        ? '🎓 [KHÁCH SINH VIÊN]'
        : '👤 [KHÁCH CÁ NHÂN]';

  const modeText =
    lead.coachingMode === 'offline-1on1'
      ? 'PT 1:1 Offline Trực Tiếp'
      : lead.coachingMode === 'online-1on1'
        ? 'Online Coaching 1:1'
        : 'Cần PT tư vấn chọn gói';

  const lines = [
    `<b>🔥 LEAD MỚI ĐĂNG KÝ TƯ VẤN 1:1</b>`,
    `<b>${escapeHtml(segmentBadge)}</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `• <b>Họ tên:</b> ${escapeHtml(lead.fullName)}`,
    `• <b>SĐT / Zalo:</b> <code>${escapeHtml(lead.phone)}</code>`,
    `• <b>Hình thức:</b> ${escapeHtml(modeText)}`,
    `• <b>Khung giờ:</b> ${escapeHtml(lead.preferredTime || 'Chưa chọn')}`,
  ];

  if (lead.selectedPackageId) {
    lines.push(`• <b>Mã gói quan tâm:</b> ${escapeHtml(lead.selectedPackageId)}`);
  }

  if (lead.diagnosticSummary) {
    lines.push(`• <b>Chỉ số cơ thể / Test:</b> ${escapeHtml(lead.diagnosticSummary)}`);
  }

  if (lead.goalNote) {
    lines.push(`• <b>Ghi chú mục tiêu:</b> ${escapeHtml(lead.goalNote)}`);
  }

  lines.push(
    `• <b>Nguồn trang:</b> ${escapeHtml(lead.sourcePage)}${
      lead.utmSource ? ` (UTM: ${escapeHtml(lead.utmSource)} / ${escapeHtml(lead.utmCampaign)})` : ''
    }`,
  );
  lines.push(`• <b>Thời gian:</b> ${escapeHtml(timestampVN)}`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(`👉 <a href="https://zalo.me/${encodeURIComponent(lead.phone)}">Mở Chat Zalo Với Khách Ngay</a>`);

  return lines.join('\n');
}

async function sendTelegramNotification(
  lead: ValidatedLead,
  timestampVN: string,
): Promise<'sent' | 'skipped' | 'failed'> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return 'skipped';
  }

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: formatTelegramHtmlMessage(lead, timestampVN),
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

async function sendGoogleSheetsWebhook(
  lead: ValidatedLead,
  timestampVN: string,
): Promise<'sent' | 'skipped' | 'failed'> {
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return 'skipped';
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp: timestampVN,
        segment: lead.segment,
        fullName: lead.fullName,
        phone: lead.phone,
        zaloLink: `https://zalo.me/${lead.phone}`,
        coachingMode: lead.coachingMode,
        preferredTime: lead.preferredTime,
        selectedPackageId: lead.selectedPackageId,
        diagnosticSummary: lead.diagnosticSummary,
        goalNote: lead.goalNote,
        sourcePage: lead.sourcePage,
        utmSource: lead.utmSource,
        utmMedium: lead.utmMedium,
        utmCampaign: lead.utmCampaign,
      }),
    });

    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

async function saveLocalJsonlBackup(
  lead: ValidatedLead,
  timestampVN: string,
): Promise<'saved' | 'skipped'> {
  try {
    const dirPath = path.join(process.cwd(), 'data');
    await fs.mkdir(dirPath, { recursive: true });
    const filePath = path.join(dirPath, 'leads-backup.jsonl');
    const record = JSON.stringify({ timestamp: timestampVN, ...lead }) + '\n';
    await fs.appendFile(filePath, record, 'utf8');
    return 'saved';
  } catch {
    // Trên môi trường serverless chỉ đọc (như Vercel), bỏ qua ghi file cục bộ an toàn
    return 'skipped';
  }
}

export async function dispatchLeadNotifications(
  lead: ValidatedLead,
): Promise<NotificationResult> {
  const timestampVN = new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date());

  const [tgRes, gsRes, backupRes] = await Promise.allSettled([
    sendTelegramNotification(lead, timestampVN),
    sendGoogleSheetsWebhook(lead, timestampVN),
    saveLocalJsonlBackup(lead, timestampVN),
  ]);

  return {
    telegram: tgRes.status === 'fulfilled' ? tgRes.value : 'failed',
    googleSheets: gsRes.status === 'fulfilled' ? gsRes.value : 'failed',
    localBackup: backupRes.status === 'fulfilled' ? backupRes.value : 'skipped',
  };
}
