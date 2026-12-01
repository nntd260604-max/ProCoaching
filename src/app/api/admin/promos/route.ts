import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { isValidYmdDate } from '@/lib/booking-rules';
import {
  createPromoCodeRecord,
  listPromoCodesForAdmin,
  togglePromoCodeActive,
} from '@/db/growth-repository';

const CreatePromoSchema = z
  .object({
    code: z.string().trim().min(3).max(24),
    description: z.string().trim().max(200).optional().default(''),
    discountType: z.enum(['percent', 'fixed_vnd']),
    discountValue: z.number().int().min(1).max(2000000),
    maxUses: z.number().int().min(1).max(1000).default(50),
    expiresAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .refine(isValidYmdDate, 'Ngày hết hạn không tồn tại trên lịch.')
      .nullable()
      .optional(),
  })
  .superRefine((val, ctx) => {
    if (val.discountType === 'percent' && val.discountValue > 50) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Mã giảm theo phần trăm chỉ được phép tối đa 50%.',
        path: ['discountValue'],
      });
    }
  });

const TogglePromoSchema = z.object({
  code: z.string().trim().min(3).max(24),
  active: z.boolean(),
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

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }

  const parsed = CreatePromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Thông tin mã ưu đãi chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const res = await createPromoCodeRecord(parsed.data);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}

export async function PATCH(request: NextRequest) {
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

  const parsed = TogglePromoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Yêu cầu cập nhật mã không hợp lệ.' }, { status: 400 });
  }

  const res = await togglePromoCodeActive(parsed.data.code, parsed.data.active);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
