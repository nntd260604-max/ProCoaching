import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin } from '@/lib/security';
import { createPromoCodeRecord, listPromoCodesForAdmin } from '@/db/growth-repository';

const CreatePromoSchema = z.object({
  code: z.string().trim().min(3).max(24),
  description: z.string().trim().max(200).optional().default(''),
  discountType: z.enum(['percent', 'fixed_vnd']),
  discountValue: z.number().int().min(1).max(2000000),
  maxUses: z.number().int().min(1).max(1000).default(50),
  expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  const promos = await listPromoCodesForAdmin();
  return NextResponse.json({ ok: true, promos });
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CreatePromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Thông tin mã ưu đãi chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const res = await createPromoCodeRecord(parsed.data);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
