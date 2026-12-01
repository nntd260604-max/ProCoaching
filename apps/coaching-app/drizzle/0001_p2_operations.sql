-- ProCoaching Phase P2 Operations Migration (Trial Bookings & Coach Availability)

CREATE TABLE IF NOT EXISTS trial_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  segment TEXT NOT NULL DEFAULT 'office',
  selected_package_id TEXT NOT NULL DEFAULT 'goi-cuu-non',
  starts_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 90,
  status TEXT NOT NULL DEFAULT 'pending',
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS trial_bookings_starts_at_idx ON trial_bookings (starts_at);
CREATE INDEX IF NOT EXISTS training_sessions_starts_at_idx ON training_sessions (starts_at);

CREATE TABLE IF NOT EXISTS coach_availability (
  day_of_week INTEGER PRIMARY KEY,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  start_hour INTEGER NOT NULL DEFAULT 6,
  end_hour INTEGER NOT NULL DEFAULT 21
);

INSERT INTO coach_availability (day_of_week, is_open, start_hour, end_hour)
VALUES
  (0, FALSE, 8, 17),
  (1, TRUE, 6, 21),
  (2, TRUE, 6, 21),
  (3, TRUE, 6, 21),
  (4, TRUE, 6, 21),
  (5, TRUE, 6, 21),
  (6, TRUE, 6, 21)
ON CONFLICT (day_of_week) DO NOTHING;
