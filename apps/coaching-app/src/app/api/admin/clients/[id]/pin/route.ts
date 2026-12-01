import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin } from '@/lib/security';
import { regenerateClientPin } from '@/db/portal-repository';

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
    return NextResponse.json({ ok: false, error: 'ID học viên không hợp lệ.' }, { status: 400 });
  }

  const res = await regenerateClientPin(id);
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: 'Không thể cấp lại mã PIN lúc này.' },
      { status: 500 },
    );
  }
  return NextResponse.json(res, { status: 200 });
}
