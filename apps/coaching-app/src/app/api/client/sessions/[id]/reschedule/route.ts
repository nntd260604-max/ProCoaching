import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientSession } from '@/lib/client-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { rescheduleSessionByClient } from '@/db/portal-repository';
import { escapeHtml, sendRawTelegramHtml } from '@/lib/notifications';

const RescheduleSchema = z.object({
  newStartsAtIso: z.string().datetime('Khung giờ mới chưa hợp lệ.'),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const session = await getClientSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ ok: false, error: 'ID buổi tập không hợp lệ.' }, { status: 400 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = RescheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Thời gian mới không hợp lệ.' }, { status: 400 });
  }

  const res = await rescheduleSessionByClient({
    clientId: session.clientId,
    sessionId: id,
    newStartsAtIso: parsed.data.newStartsAtIso,
  });

  if (!res.ok) {
    return NextResponse.json({ ok: false, error: res.error }, { status: 400 });
  }

  const fmtVN = (iso: string) =>
    new Intl.DateTimeFormat('vi-VN', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date(iso));

  const tgMsg = [
    `<b>🔄 HỌC VIÊN TỰ DỜI LỊCH TẬP (HỢP LỆ ≥ 4 GIỜ)</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `• <b>Học viên:</b> ${escapeHtml(res.clientName || '')} (<code>${escapeHtml(session.phone)}</code>)`,
    res.oldStartsAtIso ? `• <b>Giờ cũ:</b> ${escapeHtml(fmtVN(res.oldStartsAtIso))}` : null,
    `• <b>Giờ mới:</b> <b>${escapeHtml(fmtVN(parsed.data.newStartsAtIso))}</b>`,
  ]
    .filter(Boolean)
    .join('\n');

  await sendRawTelegramHtml(tgMsg);

  return NextResponse.json({ ok: true });
}
