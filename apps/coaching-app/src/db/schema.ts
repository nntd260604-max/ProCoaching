import {
  boolean,
  date,
  index,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'trial_booked',
  'won',
  'lost',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const ENROLLMENT_STATUSES = [
  'pending_payment',
  'active',
  'completed',
  'expired',
] as const;

export type EnrollmentStatus = (typeof ENROLLMENT_STATUSES)[number];

export const SESSION_STATUSES = [
  'scheduled',
  'done',
  'no_show',
  'rescheduled',
  'cancelled',
] as const;

export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const TRIAL_BOOKING_STATUSES = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
] as const;

export type TrialBookingStatus = (typeof TRIAL_BOOKING_STATUSES)[number];

export const packages = pgTable('packages', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sessionsTotal: integer('sessions_total').notNull(),
  daysPerWeek: integer('days_per_week').notNull(),
  minutesPerSession: integer('minutes_per_session').notNull(),
  priceVnd: integer('price_vnd').notNull(),
  studentPriceVnd: integer('student_price_vnd').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    segment: text('segment').notNull(),
    selectedPackageId: text('selected_package_id').notNull().default('goi-cuu-non'),
    diagnosticSummary: text('diagnostic_summary').notNull().default(''),
    goalNote: text('goal_note').notNull().default(''),
    promoCodeUsed: text('promo_code_used').notNull().default(''),
    sourcePage: text('source_page').notNull().default('/'),
    utmSource: text('utm_source').notNull().default(''),
    utmMedium: text('utm_medium').notNull().default(''),
    utmCampaign: text('utm_campaign').notNull().default(''),
    consentGiven: boolean('consent_given').notNull().default(true),
    status: text('status').notNull().default('new'),
    coachNote: text('coach_note').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('leads_status_idx').on(table.status),
    index('leads_phone_idx').on(table.phone),
    index('leads_created_at_idx').on(table.createdAt),
  ],
);

export const clients = pgTable(
  'clients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    leadId: uuid('lead_id').references(() => leads.id, { onDelete: 'set null' }),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    portalPin: text('portal_pin').notNull().default(''), // Mã truy cập 6 ký tự cho Cổng Học Viên P3.1
    isStudent: boolean('is_student').notNull().default(false),
    studentCardVerified: boolean('student_card_verified').notNull().default(false),
    healthNotes: text('health_notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('clients_phone_idx').on(table.phone)],
);

export const enrollments = pgTable('enrollments', {
  id: uuid('id').defaultRandom().primaryKey(),
  clientId: uuid('client_id')
    .notNull()
    .references(() => clients.id, { onDelete: 'cascade' }),
  packageId: text('package_id')
    .notNull()
    .references(() => packages.id),
  sessionsTotal: integer('sessions_total').notNull(),
  sessionsUsed: integer('sessions_used').notNull().default(0),
  pricePaidVnd: integer('price_paid_vnd').notNull(),
  status: text('status').notNull().default('pending_payment'),
  startDate: date('start_date'),
  expiresAt: date('expires_at'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const trainingSessions = pgTable(
  'training_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    enrollmentId: uuid('enrollment_id')
      .notNull()
      .references(() => enrollments.id, { onDelete: 'cascade' }),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    durationMinutes: integer('duration_minutes').notNull().default(90),
    status: text('status').notNull().default('scheduled'),
    coachNote: text('coach_note').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('training_sessions_starts_at_idx').on(table.startsAt)],
);

export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  enrollmentId: uuid('enrollment_id')
    .notNull()
    .references(() => enrollments.id, { onDelete: 'cascade' }),
  amountVnd: integer('amount_vnd').notNull(),
  transferCode: text('transfer_code').notNull().unique(),
  status: text('status').notNull().default('pending'),
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const trialBookings = pgTable(
  'trial_bookings',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    leadId: uuid('lead_id').references(() => leads.id, { onDelete: 'set null' }),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    segment: text('segment').notNull().default('office'),
    selectedPackageId: text('selected_package_id').notNull().default('goi-cuu-non'),
    startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
    durationMinutes: integer('duration_minutes').notNull().default(90),
    status: text('status').notNull().default('pending'),
    note: text('note').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('trial_bookings_starts_at_idx').on(table.startsAt)],
);

export const coachAvailability = pgTable('coach_availability', {
  dayOfWeek: integer('day_of_week').primaryKey(),
  isOpen: boolean('is_open').notNull().default(true),
  startHour: integer('start_hour').notNull().default(6),
  endHour: integer('end_hour').notNull().default(21),
});

/**
 * P3.2: Nhật ký tiến độ cân nặng, vòng eo & ảnh tiến độ riêng tư
 */
export const progressLogs = pgTable(
  'progress_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'cascade' }),
    loggedAt: date('logged_at').notNull(),
    weightKg: real('weight_kg'),
    waistCm: real('waist_cm'),
    photoBlobKey: text('photo_blob_key'),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('progress_logs_client_idx').on(table.clientId, table.loggedAt)],
);

/**
 * P3.3: Kế hoạch TDEE, Macro, Thực đơn & Giáo án tập theo tuần cho từng Học viên
 */
export const clientPlans = pgTable('client_plans', {
  clientId: uuid('client_id')
    .primaryKey()
    .references(() => clients.id, { onDelete: 'cascade' }),
  tdeeTargetKcal: integer('tdee_target_kcal'),
  proteinG: integer('protein_g'),
  carbsG: integer('carbs_g'),
  fatG: integer('fat_g'),
  workoutPlanText: text('workout_plan_text').notNull().default(''),
  nutritionPlanText: text('nutrition_plan_text').notNull().default(''),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * P3.4: Form Check-in hàng tuần của Học viên
 */
export const weeklyCheckins = pgTable(
  'weekly_checkins',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    clientId: uuid('client_id')
      .notNull()
      .references(() => clients.id, { onDelete: 'cascade' }),
    weekStartDate: date('week_start_date').notNull(),
    sleepHoursAvg: real('sleep_hours_avg').notNull().default(7),
    energyScore: integer('energy_score').notNull().default(4), // 1 - 5
    adherenceScore: integer('adherence_score').notNull().default(4), // 1 - 5
    strengthNotes: text('strength_notes').notNull().default(''),
    challenges: text('challenges').notNull().default(''),
    coachFeedback: text('coach_feedback').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('weekly_checkins_client_idx').on(table.clientId, table.createdAt)],
);

/**
 * P4.1: Đánh giá THẬT từ học viên (bắt buộc học viên xác nhận cho phép đăng + Coach duyệt)
 */
export const testimonials = pgTable('testimonials', {
  id: uuid('id').defaultRandom().primaryKey(),
  clientId: uuid('client_id').references(() => clients.id, { onDelete: 'set null' }),
  authorName: text('author_name').notNull(),
  authorRole: text('author_role').notNull().default(''),
  segment: text('segment').notNull().default('office'),
  content: text('content').notNull(),
  consentToPublish: boolean('consent_to_publish').notNull().default(false),
  approvedByCoach: boolean('approved_by_coach').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * P4.5: Mã giới thiệu bạn bè & Mã ưu đãi học phí
 */
export const promoCodes = pgTable('promo_codes', {
  code: text('code').primaryKey(), // VD: DATFRIENDS10
  description: text('description').notNull().default(''),
  discountType: text('discount_type').notNull().default('percent'), // 'percent' | 'fixed_vnd'
  discountValue: integer('discount_value').notNull(), // VD: 10 (10%) hoặc 100000 (100k)
  maxUses: integer('max_uses').notNull().default(50),
  usedCount: integer('used_count').notNull().default(0),
  referrerClientId: uuid('referrer_client_id').references(() => clients.id, {
    onDelete: 'set null',
  }),
  active: boolean('active').notNull().default(true),
  expiresAt: date('expires_at'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Thư viện Mẫu Giáo Án & Thực Đơn do Coach tự lưu để tái sử dụng 1 chạm
 */
export const planTemplates = pgTable('plan_templates', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  kind: text('kind').notNull().default('both'), // 'workout' | 'nutrition' | 'both'
  category: text('category').notNull().default('general'), // 'office' | 'student' | 'general'
  tdeeTargetKcal: integer('tdee_target_kcal'),
  proteinG: integer('protein_g'),
  carbsG: integer('carbs_g'),
  fatG: integer('fat_g'),
  workoutPlanText: text('workout_plan_text').notNull().default(''),
  nutritionPlanText: text('nutrition_plan_text').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export type LeadRow = typeof leads.$inferSelect;
export type ClientRow = typeof clients.$inferSelect;
export type EnrollmentRow = typeof enrollments.$inferSelect;
export type TrainingSessionRow = typeof trainingSessions.$inferSelect;
export type PaymentRow = typeof payments.$inferSelect;
export type TrialBookingRow = typeof trialBookings.$inferSelect;
export type ProgressLogRow = typeof progressLogs.$inferSelect;
export type ClientPlanRow = typeof clientPlans.$inferSelect;
export type WeeklyCheckinRow = typeof weeklyCheckins.$inferSelect;
export type TestimonialRow = typeof testimonials.$inferSelect;
export type PromoCodeRow = typeof promoCodes.$inferSelect;
export type PlanTemplateRow = typeof planTemplates.$inferSelect;
