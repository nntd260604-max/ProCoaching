import { desc, eq } from 'drizzle-orm';
import { getDb, getRawSqlClient } from './index';
import { planTemplates } from './schema';
import type {
  PlanTemplateCategory,
  PlanTemplateItem,
  PlanTemplateKind,
} from '@/data/plan-templates';

let ensuredTable = false;

async function ensurePlanTemplatesTable(): Promise<void> {
  if (ensuredTable) return;
  const sql = getRawSqlClient();
  if (!sql) return;
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS plan_templates (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'both',
        category TEXT NOT NULL DEFAULT 'general',
        tdee_target_kcal INTEGER,
        protein_g INTEGER,
        carbs_g INTEGER,
        fat_g INTEGER,
        workout_plan_text TEXT NOT NULL DEFAULT '',
        nutrition_plan_text TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    ensuredTable = true;
  } catch {
    // Bỏ qua nếu DB chưa sẵn sàng
  }
}

export async function listCustomPlanTemplates(): Promise<PlanTemplateItem[]> {
  const db = getDb();
  if (!db) return [];
  try {
    await ensurePlanTemplatesTable();
    const rows = await db
      .select()
      .from(planTemplates)
      .orderBy(desc(planTemplates.createdAt))
      .limit(100);

    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      kind: (r.kind === 'workout' || r.kind === 'nutrition' ? r.kind : 'both') as PlanTemplateKind,
      category: (r.category === 'office' || r.category === 'student'
        ? r.category
        : 'general') as PlanTemplateCategory,
      isBuiltIn: false,
      tdeeTargetKcal: r.tdeeTargetKcal,
      proteinG: r.proteinG,
      carbsG: r.carbsG,
      fatG: r.fatG,
      workoutPlanText: r.workoutPlanText,
      nutritionPlanText: r.nutritionPlanText,
    }));
  } catch {
    return [];
  }
}

export async function createCustomPlanTemplate(input: {
  name: string;
  kind: PlanTemplateKind;
  category: PlanTemplateCategory;
  tdeeTargetKcal: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  workoutPlanText: string;
  nutritionPlanText: string;
}): Promise<{ ok: boolean; template?: PlanTemplateItem; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa được kết nối.' };

  try {
    await ensurePlanTemplatesTable();
    const [created] = await db
      .insert(planTemplates)
      .values({
        name: input.name,
        kind: input.kind,
        category: input.category,
        tdeeTargetKcal: input.tdeeTargetKcal,
        proteinG: input.proteinG,
        carbsG: input.carbsG,
        fatG: input.fatG,
        workoutPlanText: input.kind === 'nutrition' ? '' : input.workoutPlanText,
        nutritionPlanText: input.kind === 'workout' ? '' : input.nutritionPlanText,
      })
      .returning();

    return {
      ok: true,
      template: {
        id: created.id,
        name: created.name,
        kind: created.kind as PlanTemplateKind,
        category: created.category as PlanTemplateCategory,
        isBuiltIn: false,
        tdeeTargetKcal: created.tdeeTargetKcal,
        proteinG: created.proteinG,
        carbsG: created.carbsG,
        fatG: created.fatG,
        workoutPlanText: created.workoutPlanText,
        nutritionPlanText: created.nutritionPlanText,
      },
    };
  } catch {
    return { ok: false, error: 'Không thể lưu mẫu giáo án mới.' };
  }
}

export async function deleteCustomPlanTemplate(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa được kết nối.' };
  try {
    await ensurePlanTemplatesTable();
    await db.delete(planTemplates).where(eq(planTemplates.id, id));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể xóa mẫu giáo án.' };
  }
}
