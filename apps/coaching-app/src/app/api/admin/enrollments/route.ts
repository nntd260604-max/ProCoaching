import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { createEnrollmentWithPayment } from '@/db/operations-repository';

const CreateEnrollmentSchema = z.object({
  clientId: z.string().uuid(),
  packageId: z.enum(['goi-cuu-non', 'goi-su-tu']),
  applyStudentDiscount: z.boolean().default(false),
  markPaidImmediately: z.boolean().optional().default(false),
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
  const parsed = CreateEnrollmentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Thông tin gán gói tập chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const res = await createEnrollmentWithPayment(parsed.data);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
