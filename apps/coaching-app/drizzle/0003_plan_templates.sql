-- ProCoaching Plan Templates Table (Combo 1: Reusable Workout & Nutrition Templates)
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
);
