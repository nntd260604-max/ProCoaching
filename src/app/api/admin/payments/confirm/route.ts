import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { confirmPaymentByCode } from '@/db/operations-repository';

const ConfirmSchema = z.object({
  transferCode: z.string().trim().min(4).max(24),
});

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = ConfirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Mã chuyển khoản không hợp lệ.' }, { status: 400 });
  }

  const res = await confirmPaymentByCode({ transferCode: parsed.data.transferCode });
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
