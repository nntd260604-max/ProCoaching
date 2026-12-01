import { desc, eq } from 'drizzle-orm';
import { getDb, getRawSqlClient } from './index';
import { leads, LeadRow, LeadStatus, packages } from './schema';
import { COACHING_TIERS } from '@/data/pt-profile';
import type { ValidatedLead } from '@/lib/validation';

/**
 * Tạo đầy đủ các bảng Postgres nếu chưa tồn tại và seed 2 gói tập mặc định (idempotent)
 */
export async function bootstrapDatabaseSchema(): Promise<{ ok: boolean; error?: string }> {
  const sql = getRawSqlClient();
  if (!sql) {
    return { ok: false, error: 'Chưa cấu hình biến môi trường DATABASE_URL.' };
  }

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS packages (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        sessions_total INTEGER NOT NULL,
        days_per_week INTEGER NOT NULL,
        minutes_per_session INTEGER NOT NULL,
        price_vnd INTEGER NOT NULL,
        student_price_vnd INTEGER NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS leads (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        segment TEXT NOT NULL,
        selected_package_id TEXT NOT NULL DEFAULT 'goi-cuu-non',
        diagnostic_summary TEXT NOT NULL DEFAULT '',
        goal_note TEXT NOT NULL DEFAULT '',
        source_page TEXT NOT NULL DEFAULT '/',
        utm_source TEXT NOT NULL DEFAULT '',
        utm_medium TEXT NOT NULL DEFAULT '',
        utm_campaign TEXT NOT NULL DEFAULT '',
        consent_given BOOLEAN NOT NULL DEFAULT TRUE,
        status TEXT NOT NULL DEFAULT 'new',
        coach_note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status)`;
    await sql`CREATE INDEX IF NOT EXISTS leads_phone_idx ON leads (phone)`;
    await sql`CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC)`;

    await sql`
      CREATE TABLE IF NOT EXISTS clients (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
        full_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        is_student BOOLEAN NOT NULL DEFAULT FALSE,
        student_card_verified BOOLEAN NOT NULL DEFAULT FALSE,
        health_notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS enrollments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
        package_id TEXT NOT NULL REFERENCES packages(id),
        sessions_total INTEGER NOT NULL,
        sessions_used INTEGER NOT NULL DEFAULT 0,
        price_paid_vnd INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending_payment',
        start_date DATE,
        expires_at DATE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS training_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
        starts_at TIMESTAMPTZ NOT NULL,
        duration_minutes INTEGER NOT NULL DEFAULT 90,
        status TEXT NOT NULL DEFAULT 'scheduled',
        coach_note TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        enrollment_id UUID NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
        amount_vnd INTEGER NOT NULL,
        transfer_code TEXT NOT NULL UNIQUE,
        status TEXT NOT NULL DEFAULT 'pending',
        confirmed_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS progress_logs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
        logged_at DATE NOT NULL,
        weight_kg REAL,
        waist_cm REAL,
        photo_blob_key TEXT,
        notes TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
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
      )
    `;
    await sql`CREATE INDEX IF NOT EXISTS trial_bookings_starts_at_idx ON trial_bookings (starts_at)`;
    await sql`CREATE INDEX IF NOT EXISTS training_sessions_starts_at_idx ON training_sessions (starts_at)`;

    await sql`
      CREATE TABLE IF NOT EXISTS coach_availability (
        day_of_week INTEGER PRIMARY KEY,
        is_open BOOLEAN NOT NULL DEFAULT TRUE,
        start_hour INTEGER NOT NULL DEFAULT 6,
        end_hour INTEGER NOT NULL DEFAULT 21
      )
    `;

    await sql`
      INSERT INTO coach_availability (day_of_week, is_open, start_hour, end_hour)
      VALUES
        (0, FALSE, 8, 17),
        (1, TRUE, 6, 21),
        (2, TRUE, 6, 21),
        (3, TRUE, 6, 21),
        (4, TRUE, 6, 21),
        (5, TRUE, 6, 21),
        (6, TRUE, 6, 21)
      ON CONFLICT (day_of_week) DO NOTHING
    `;

    await sql`ALTER TABLE leads ADD COLUMN IF NOT EXISTS promo_code_used TEXT NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE clients ADD COLUMN IF NOT EXISTS portal_pin TEXT NOT NULL DEFAULT ''`;

    await sql`
      CREATE TABLE IF NOT EXISTS client_plans (
        client_id UUID PRIMARY KEY REFERENCES clients(id) ON DELETE CASCADE,
        tdee_target_kcal INTEGER,
        protein_g INTEGER,
        carbs_g INTEGER,
        fat_g INTEGER,
        workout_plan_text TEXT NOT NULL DEFAULT '',
        nutrition_plan_text TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;

    await sql`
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
      )
    `;

    await sql`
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
      )
    `;

    await sql`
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
      )
    `;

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

    const db = getDb();
    if (db) {
      for (const tier of COACHING_TIERS) {
        await db
          .insert(packages)
          .values({
            id: tier.id,
            name: tier.name,
            sessionsTotal: tier.sessionsCount,
            daysPerWeek: tier.daysPerWeek,
            minutesPerSession: tier.minutesPerSession,
            priceVnd: tier.priceVnd,
            studentPriceVnd: tier.studentPriceVnd,
            active: true,
          })
          .onConflictDoNothing();
      }
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Lỗi khi khởi tạo bảng cơ sở dữ liệu.',
    };
  }
}

export async function createLeadInDb(
  lead: ValidatedLead,
): Promise<{ status: 'saved' | 'skipped' | 'failed'; id?: string }> {
  const db = getDb();
  if (!db) {
    return { status: 'skipped' };
  }

  try {
    const [inserted] = await db
      .insert(leads)
      .values({
        fullName: lead.fullName,
        phone: lead.phone,
        segment: lead.segment,
        selectedPackageId: lead.selectedPackageId,
        diagnosticSummary: lead.diagnosticSummary,
        goalNote: lead.goalNote,
        sourcePage: lead.sourcePage,
        utmSource: lead.utmSource,
        utmMedium: lead.utmMedium,
        utmCampaign: lead.utmCampaign,
        promoCodeUsed: lead.promoCodeUsed || '',
        consentGiven: lead.consentGiven,
        status: 'new',
      })
      .returning({ id: leads.id });

    return { status: 'saved', id: inserted?.id };
  } catch {
    return { status: 'failed' };
  }
}

export async function listLeadsFromDb(limit = 200): Promise<{
  ok: boolean;
  rows: LeadRow[];
  needsBootstrap?: boolean;
  error?: string;
}> {
  const db = getDb();
  if (!db) {
    return { ok: false, rows: [], error: 'DATABASE_URL chưa được cấu hình.' };
  }

  try {
    const rows = await db
      .select()
      .from(leads)
      .orderBy(desc(leads.createdAt))
      .limit(limit);
    return { ok: true, rows };
  } catch (err) {
    const errObj = err as { message?: string; cause?: { message?: string; code?: string } };
    const combined = `${errObj?.message || ''} ${errObj?.cause?.message || ''} ${errObj?.cause?.code || ''}`;
    const missingTable =
      combined.includes('does not exist') ||
      combined.includes('42P01') ||
      errObj?.cause?.code === '42P01';
    return {
      ok: false,
      rows: [],
      needsBootstrap: missingTable,
      error: missingTable
        ? 'Bảng dữ liệu chưa được khởi tạo trong Postgres.'
        : 'Không thể đọc danh sách khách hàng từ Postgres.',
    };
  }
}

export async function updateLeadInDb(
  id: string,
  patch: { status?: LeadStatus; coachNote?: string },
): Promise<{ ok: boolean; row?: LeadRow; error?: string }> {
  const db = getDb();
  if (!db) {
    return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };
  }

  try {
    const [updated] = await db
      .update(leads)
      .set({
        ...(patch.status ? { status: patch.status } : {}),
        ...(patch.coachNote !== undefined ? { coachNote: patch.coachNote } : {}),
        updatedAt: new Date(),
      })
      .where(eq(leads.id, id))
      .returning();

    if (!updated) {
      return { ok: false, error: 'Không tìm thấy hồ sơ khách hàng.' };
    }
    return { ok: true, row: updated };
  } catch {
    return { ok: false, error: 'Không thể cập nhật trạng thái khách hàng.' };
  }
}

export async function deleteLeadInDb(id: string): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) {
    return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };
  }

  try {
    await db.delete(leads).where(eq(leads.id, id));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể xóa hồ sơ khách hàng.' };
  }
}
