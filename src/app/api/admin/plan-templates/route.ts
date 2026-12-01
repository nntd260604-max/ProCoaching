import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import {
  createCustomPlanTemplate,
  listCustomPlanTemplates,
} from '@/db/templates-repository';

const CreateTemplateSchema = z
  .object({
    name: z.string().trim().min(2, 'Tên mẫu tối thiểu 2 ký tự.').max(120),
    kind: z.enum(['workout', 'nutrition', 'both']).default('both'),
    category: z.enum(['office', 'student', 'general']).default('general'),
    tdeeTargetKcal: z.number().int().min(1000).max(6000).nullable().optional(),
    proteinG: z.number().int().min(30).max(400).nullable().optional(),
    carbsG: z.number().int().min(30).max(800).nullable().optional(),
    fatG: z.number().int().min(20).max(250).nullable().optional(),
    workoutPlanText: z.string().trim().max(4000).optional().default(''),
    nutritionPlanText: z.string().trim().max(4000).optional().default(''),
  })
  .superRefine((val, ctx) => {
    const hasWorkout = val.workoutPlanText.trim().length > 0;
    const hasNutrition = val.nutritionPlanText.trim().length > 0;
    if (val.kind === 'workout' && !hasWorkout) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Mẫu lịch tập cần có nội dung giáo án tập luyện.',
        path: ['workoutPlanText'],
      });
    } else if (val.kind === 'nutrition' && !hasNutrition) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Mẫu thực đơn cần có nội dung hướng dẫn dinh dưỡng.',
        path: ['nutritionPlanText'],
      });
    } else if (val.kind === 'both' && !hasWorkout && !hasNutrition) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Vui lòng nhập ít nhất nội dung Lịch tập hoặc Thực đơn trước khi lưu mẫu.',
        path: ['workoutPlanText'],
      });
    }
  });

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const templates = await listCustomPlanTemplates();
  return NextResponse.json({ ok: true, templates });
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

  const parsed = CreateTemplateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Nội dung mẫu giáo án chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const res = await createCustomPlanTemplate({
    name: parsed.data.name,
    kind: parsed.data.kind,
    category: parsed.data.category,
    tdeeTargetKcal: parsed.data.tdeeTargetKcal ?? null,
    proteinG: parsed.data.proteinG ?? null,
    carbsG: parsed.data.carbsG ?? null,
    fatG: parsed.data.fatG ?? null,
    workoutPlanText: parsed.data.workoutPlanText,
    nutritionPlanText: parsed.data.nutritionPlanText,
  });

  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
