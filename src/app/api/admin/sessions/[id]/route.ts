import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { SESSION_STATUSES } from '@/db/schema';
import { updateTrainingSession } from '@/db/operations-repository';

const PatchSessionSchema = z.object({
  status: z.enum(SESSION_STATUSES).optional(),
  newStartsAtIso: z.string().datetime().optional(),
  coachNote: z.string().trim().max(500).optional(),
  coachOverride4hRule: z.boolean().optional().default(false),
});

export async function PATCH(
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
    return NextResponse.json({ ok: false, error: 'ID buổi tập không hợp lệ.' }, { status: 400 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = PatchSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu cập nhật chưa hợp lệ.' }, { status: 400 });
  }

  const res = await updateTrainingSession({
    sessionId: id,
    ...parsed.data,
  });

  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
