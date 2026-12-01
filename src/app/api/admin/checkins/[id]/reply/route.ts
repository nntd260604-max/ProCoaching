import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { replyToWeeklyCheckin } from '@/db/portal-repository';

const ReplySchema = z.object({
  coachFeedback: z.string().trim().min(2).max(1000),
});

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ ok: false, error: 'ID check-in không hợp lệ.' }, { status: 400 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = ReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Vui lòng nhập phản hồi.' }, { status: 400 });
  }

  const res = await replyToWeeklyCheckin(id, parsed.data.coachFeedback);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
