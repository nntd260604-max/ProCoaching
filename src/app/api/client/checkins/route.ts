import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientSession } from '@/lib/client-auth';
import { checkRateLimit, isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { isValidYmdDate } from '@/lib/booking-rules';
import { createWeeklyCheckinRecord, getClientPortalBundle } from '@/db/portal-repository';
import { escapeHtml, sendRawTelegramHtml } from '@/lib/notifications';

const CheckinSchema = z.object({
  weekStartDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(isValidYmdDate, 'Ngày check-in không hợp lệ.'),
  sleepHoursAvg: z.number().min(2).max(14),
  energyScore: z.number().int().min(1).max(5),
  adherenceScore: z.number().int().min(1).max(5),
  strengthNotes: z.string().trim().max(500).optional().default(''),
  challenges: z.string().trim().max(500).optional().default(''),
});

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const session = await getClientSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rl = await checkRateLimit(`client_checkin:${session.clientId}`, 5, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Bạn đã gửi check-in quá nhiều lần liên tiếp. Vui lòng thử lại sau ít phút.' },
      { status: 429 },
    );
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }

  const parsed = CheckinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Vui lòng điền đầy đủ thông tin check-in tuần.' },
      { status: 400 },
    );
  }

  const res = await createWeeklyCheckinRecord({
    clientId: session.clientId,
    ...parsed.data,
  });

  if (!res.ok) {
    return NextResponse.json(res, { status: 400 });
  }

  const bundle = await getClientPortalBundle(session.clientId);
  const clientName = bundle?.client.fullName || session.phone;

  const tgMsg = [
    `<b>📝 CHECK-IN HÀNG TUẦN ${res.updated ? '(CẬP NHẬT)' : 'MỚI'} TỪ HỌC VIÊN</b>`,
    `━━━━━━━━━━━━━━━━━━`,
    `• <b>Học viên:</b> ${escapeHtml(clientName)} (<code>${escapeHtml(session.phone)}</code>)`,
    `• <b>Tuần:</b> ${escapeHtml(parsed.data.weekStartDate)}`,
    `• <b>Giấc ngủ TB:</b> ${parsed.data.sleepHoursAvg} giờ/đêm`,
    `• <b>Năng lượng:</b> ${parsed.data.energyScore}/5 • <b>Bám dinh dưỡng:</b> ${parsed.data.adherenceScore}/5`,
    parsed.data.strengthNotes ? `• <b>Mức tạ / Sức mạnh:</b> ${escapeHtml(parsed.data.strengthNotes)}` : null,
    parsed.data.challenges ? `• <b>Khó khăn tuần qua:</b> ${escapeHtml(parsed.data.challenges)}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  await sendRawTelegramHtml(tgMsg);
  return NextResponse.json({ ok: true, id: res.id, updated: Boolean(res.updated) });
}
