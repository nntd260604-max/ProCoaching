import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getDailyReminderDigest } from '@/db/operations-repository';
import { escapeHtml, sendRawTelegramHtml } from '@/lib/notifications';
import { isZaloZnsConfigured, sendZaloZnsReminder } from '@/lib/zalo-zns';

function isAuthorizedCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    // Fail-closed: từ chối hoàn toàn nếu chưa thiết lập CRON_SECRET để tránh spam Telegram / đốt phí ZNS (BUG-10)
    return false;
  }

  const expected = `Bearer ${secret}`;
  const provided = request.headers.get('authorization')?.trim() || '';
  const bufA = Buffer.from(provided, 'utf8');
  const bufB = Buffer.from(expected, 'utf8');
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export async function GET(request: NextRequest) {
  if (!isAuthorizedCron(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const digest = await getDailyReminderDigest();
  if (!digest.configured) {
    return NextResponse.json({ ok: true, skipped: 'database_not_configured' });
  }

  const hasAlerts =
    digest.upcomingSessions.length > 0 ||
    digest.upcomingTrials.length > 0 ||
    digest.lowSessionEnrollments.length > 0;

  if (!hasAlerts) {
    return NextResponse.json({ ok: true, sent: false, reason: 'nothing_to_remind' });
  }

  const formatTimeVN = (iso: string) =>
    new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date(iso));

  const lines: string[] = [
    `<b>☀️ BẢN TIN LỊCH TẬP &amp; GÓI HỌC VIÊN — PROCOACHING</b>`,
    `━━━━━━━━━━━━━━━━━━`,
  ];

  if (digest.upcomingSessions.length > 0) {
    lines.push(`<b>🏋️ Buổi tập 1:1 trong 24h tới (${digest.upcomingSessions.length}):</b>`);
    for (const s of digest.upcomingSessions) {
      lines.push(`• ${formatTimeVN(s.startsAt)} — ${escapeHtml(s.clientName)} (${escapeHtml(s.clientPhone)})`);
    }
  }

  if (digest.upcomingTrials.length > 0) {
    lines.push(`\n<b>📅 Lịch hẹn tập thử / tư vấn (${digest.upcomingTrials.length}):</b>`);
    for (const t of digest.upcomingTrials) {
      lines.push(`• ${formatTimeVN(t.startsAt)} — ${escapeHtml(t.fullName)} (${escapeHtml(t.phone)}) [${t.status}]`);
    }
  }

  if (digest.lowSessionEnrollments.length > 0) {
    lines.push(`\n<b>⚠️ Học viên sắp hết buổi / sắp hết hạn gói:</b>`);
    for (const e of digest.lowSessionEnrollments) {
      lines.push(
        `• ${escapeHtml(e.clientName)} (${escapeHtml(e.packageName)}): còn <b>${e.sessionsRemaining} buổi</b>${
          e.expiresAt ? ` • Hạn ${escapeHtml(e.expiresAt)}` : ''
        }`,
      );
    }
  }

  const tgStatus = await sendRawTelegramHtml(lines.join('\n'));

  // P4.4: Nếu Coach đã kết nối Zalo OA/ZNS thì tự động gửi nhắc lịch tập cho từng học viên
  let znsSent = 0;
  let znsSkipped = true;
  if (isZaloZnsConfigured() && digest.upcomingSessions.length > 0) {
    znsSkipped = false;
    const znsResults = await Promise.all(
      digest.upcomingSessions.map((s, idx) =>
        sendZaloZnsReminder({
          phone: s.clientPhone,
          clientName: s.clientName,
          sessionTimeVN: formatTimeVN(s.startsAt),
          trackingId: `procoaching_${Date.now()}_${idx}`,
        }),
      ),
    );
    znsSent = znsResults.filter((r) => r === 'sent').length;
  }

  return NextResponse.json({
    ok: true,
    telegram: tgStatus,
    zaloZns: znsSkipped ? 'skipped' : { sent: znsSent, total: digest.upcomingSessions.length },
    counts: {
      sessions: digest.upcomingSessions.length,
      trials: digest.upcomingTrials.length,
      warnings: digest.lowSessionEnrollments.length,
    },
  });
}
