import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { upsertClientPlanRecord } from '@/db/portal-repository';

const PlanSchema = z.object({
  tdeeTargetKcal: z.number().int().min(1000).max(6000).nullable().optional(),
  proteinG: z.number().int().min(30).max(400).nullable().optional(),
  carbsG: z.number().int().min(30).max(800).nullable().optional(),
  fatG: z.number().int().min(20).max(250).nullable().optional(),
  workoutPlanText: z.string().trim().max(4000).default(''),
  nutritionPlanText: z.string().trim().max(4000).default(''),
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
    return NextResponse.json({ ok: false, error: 'ID học viên không hợp lệ.' }, { status: 400 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = PlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: 'Nội dung giáo án chưa hợp lệ.' }, { status: 400 });
  }

  const res = await upsertClientPlanRecord({
    clientId: id,
    tdeeTargetKcal: parsed.data.tdeeTargetKcal ?? null,
    proteinG: parsed.data.proteinG ?? null,
    carbsG: parsed.data.carbsG ?? null,
    fatG: parsed.data.fatG ?? null,
    workoutPlanText: parsed.data.workoutPlanText,
    nutritionPlanText: parsed.data.nutritionPlanText,
  });

  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
