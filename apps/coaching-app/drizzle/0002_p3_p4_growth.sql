-- ProCoaching Phase P3 & P4 Schema Migration (Client Portal, Plans, Check-ins, Real Testimonials, Promo Codes)

ALTER TABLE leads ADD COLUMN IF NOT EXISTS promo_code_used TEXT NOT NULL DEFAULT '';
ALTER TABLE clients ADD COLUMN IF NOT EXISTS portal_pin TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS progress_logs_client_idx ON progress_logs (client_id, logged_at DESC);

CREATE TABLE IF NOT EXISTS client_plans (
  client_id UUID PRIMARY KEY REFERENCES clients(id) ON DELETE CASCADE,
  tdee_target_kcal INTEGER,
  protein_g INTEGER,
  carbs_g INTEGER,
  fat_g INTEGER,
  workout_plan_text TEXT NOT NULL DEFAULT '',
  nutrition_plan_text TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS weekly_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  sleep_hours_avg REAL NOT NULL DEFAULT 7,
  energy_score INTEGER NOT NULL DEFAULT 4,
  adherence_score INTEGER NOT NULL DEFAULT 4,
  strength_notes TEXT NOT NULL DEFAULT '',
  challenges TEXT NOT NULL DEFAULT '',
  coach_feedback TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS weekly_checkins_client_idx ON weekly_checkins (client_id, created_at DESC);

CREATE TABLE IF NOT EXISTS testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT '',
  segment TEXT NOT NULL DEFAULT 'office',
  content TEXT NOT NULL,
  consent_to_publish BOOLEAN NOT NULL DEFAULT FALSE,
  approved_by_coach BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promo_codes (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL DEFAULT 'percent',
  discount_value INTEGER NOT NULL,
  max_uses INTEGER NOT NULL DEFAULT 50,
  used_count INTEGER NOT NULL DEFAULT 0,
  referrer_client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
