import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { LEAD_STATUSES } from '@/db/schema';
import { deleteLeadInDb, updateLeadInDb } from '@/db/leads-repository';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';

const UuidSchema = z.string().uuid('Mã hồ sơ không hợp lệ.');

const UpdateLeadSchema = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  coachNote: z.string().trim().max(1000).optional(),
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
  if (!UuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: 'ID không hợp lệ.' }, { status: 400 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = UpdateLeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Dữ liệu cập nhật chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const updated = await updateLeadInDb(id, parsed.data);
  if (!updated.ok) {
    return NextResponse.json({ ok: false, error: updated.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true, lead: updated.row });
}

export async function DELETE(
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
  if (!UuidSchema.safeParse(id).success) {
    return NextResponse.json({ ok: false, error: 'ID không hợp lệ.' }, { status: 400 });
  }

  const deleted = await deleteLeadInDb(id);
  if (!deleted.ok) {
    return NextResponse.json({ ok: false, error: deleted.error }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
