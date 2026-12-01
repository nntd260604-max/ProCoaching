import { promises as fs } from 'fs';
import path from 'path';
import type { ValidatedLead } from './validation';

export interface NotificationResult {
  telegram: 'sent' | 'skipped' | 'failed';
  googleSheets: 'sent' | 'skipped' | 'failed';
  localBackup: 'saved' | 'skipped';
  delivered: boolean;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Chống công thức độc hại (=, +, -, @) khi ghi sang bảng tính Google Sheets / CSV
 */
export function sanitizeSpreadsheetFormula(value: string): string {
  const trimmed = value.trim();
  if (/^[=+\-@|\t\r]/.test(trimmed)) {
    return `'${trimmed}`;
  }
  return trimmed;
}

export function formatTelegramHtmlMessage(lead: ValidatedLead, timestampVN: string): string {
  const segmentBadge =
    lead.segment === 'office'
      ? '🏢 [KHÁCH DÂN VĂN PHÒNG]'
      : '🎓 [KHÁCH SINH VIÊN -20%]';

  const packageLabel =
    lead.selectedPackageId === 'goi-su-tu'
      ? 'Gói Sư Tử (24 buổi)'
      : 'Gói Cừu Non (16 buổi)';

  const lines = [
    `<b>🔥 LEAD MỚI TẠI PROCOACHING</b>`,
    `<b>${escapeHtml(segmentBadge)}</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `• <b>Họ tên:</b> ${escapeHtml(lead.fullName)}`,
    `• <b>SĐT / Zalo:</b> <code>${escapeHtml(lead.phone)}</code>`,
    `• <b>Gói đăng ký:</b> ${escapeHtml(packageLabel)}`,
  ];

  if (lead.diagnosticSummary) {
    lines.push(`• <b>Chỉ số tham khảo:</b> ${escapeHtml(lead.diagnosticSummary)}`);
  }

  if (lead.goalNote) {
    lines.push(`• <b>Ghi chú mục tiêu:</b> ${escapeHtml(lead.goalNote)}`);
  }

  if (lead.promoCodeUsed) {
    lines.push(`• <b>Mã ưu đãi / Giới thiệu:</b> <code>${escapeHtml(lead.promoCodeUsed)}</code>`);
  }

  lines.push(
    `• <b>Nguồn trang:</b> ${escapeHtml(lead.sourcePage)}${
      lead.utmSource ? ` (UTM: ${escapeHtml(lead.utmSource)} / ${escapeHtml(lead.utmCampaign)})` : ''
    }`,
  );
  lines.push(`• <b>Thời gian:</b> ${escapeHtml(timestampVN)}`);
  lines.push(`━━━━━━━━━━━━━━━━━━`);
  lines.push(
    `👉 <a href="https://zalo.me/${encodeURIComponent(lead.phone)}">Mở Chat Zalo Với Khách Ngay</a>`,
  );

  return lines.join('\n');
}

export async function sendRawTelegramHtml(
  htmlText: string,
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
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
    });

    return response.ok ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

async function sendTelegramNotification(
  lead: ValidatedLead,
  timestampVN: string,
): Promise<'sent' | 'skipped' | 'failed'> {
  return sendRawTelegramHtml(formatTelegramHtmlMessage(lead, timestampVN));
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
        secret: process.env.GOOGLE_SHEET_WEBHOOK_SECRET?.trim() || '',
        timestamp: timestampVN,
        segment: lead.segment,
        fullName: sanitizeSpreadsheetFormula(lead.fullName),
        phone: lead.phone,
        zaloLink: `https://zalo.me/${lead.phone}`,
        selectedPackageId: lead.selectedPackageId,
        diagnosticSummary: sanitizeSpreadsheetFormula(lead.diagnosticSummary),
        goalNote: sanitizeSpreadsheetFormula(lead.goalNote),
        sourcePage: sanitizeSpreadsheetFormula(lead.sourcePage),
        utmSource: sanitizeSpreadsheetFormula(lead.utmSource),
        utmMedium: sanitizeSpreadsheetFormula(lead.utmMedium),
        utmCampaign: sanitizeSpreadsheetFormula(lead.utmCampaign),
        promoCodeUsed: sanitizeSpreadsheetFormula(lead.promoCodeUsed || ''),
        consentGiven: lead.consentGiven,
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
  // Trên Vercel serverless (VERCEL=1), ổ đĩa /var/task chỉ đọc và /tmp tự xóa sau vài phút -> không tính là lưu bền vững!
  if (process.env.VERCEL === '1') {
    return 'skipped';
  }

  try {
    const dirPath = path.join(process.cwd(), 'data');
    await fs.mkdir(dirPath, { recursive: true });
    const filePath = path.join(dirPath, 'leads-backup.jsonl');
    const record = JSON.stringify({ timestamp: timestampVN, ...lead }) + '\n';
    await fs.appendFile(filePath, record, 'utf8');
    return 'saved';
  } catch {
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

  const telegram = tgRes.status === 'fulfilled' ? tgRes.value : 'failed';
  const googleSheets = gsRes.status === 'fulfilled' ? gsRes.value : 'failed';
  const localBackup = backupRes.status === 'fulfilled' ? backupRes.value : 'skipped';

  // Chỉ xác nhận delivered = true khi ít nhất 1 kênh lưu trữ/báo tin bền vững thực sự thành công
  const delivered =
    telegram === 'sent' || googleSheets === 'sent' || localBackup === 'saved';

  return {
    telegram,
    googleSheets,
    localBackup,
    delivered,
  };
}
