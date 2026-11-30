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

/**
 * 1. Bảng Gói Huấn Luyện (Gói Cừu Non, Gói Sư Tử) — dùng chung cho Landing, Booking & VietQR
 */
export const packages = pgTable('packages', {
  id: text('id').primaryKey(), // 'goi-cuu-non' | 'goi-su-tu'
  name: text('name').notNull(),
  sessionsTotal: integer('sessions_total').notNull(),
  daysPerWeek: integer('days_per_week').notNull(),
  minutesPerSession: integer('minutes_per_session').notNull(),
  priceVnd: integer('price_vnd').notNull(),
  studentPriceVnd: integer('student_price_vnd').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 2. Bảng Leads (Khách đăng ký tư vấn từ hệ thống Landing Page)
 */
export const leads = pgTable(
  'leads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    segment: text('segment').notNull(), // 'office' | 'student'
    selectedPackageId: text('selected_package_id').notNull().default('goi-cuu-non'),
    diagnosticSummary: text('diagnostic_summary').notNull().default(''),
    goalNote: text('goal_note').notNull().default(''),
    sourcePage: text('source_page').notNull().default('/'),
    utmSource: text('utm_source').notNull().default(''),
    utmMedium: text('utm_medium').notNull().default(''),
    utmCampaign: text('utm_campaign').notNull().default(''),
    consentGiven: boolean('consent_given').notNull().default(true),
    status: text('status').notNull().default('new'), // LeadStatus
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

/**
 * 3. Bảng Học Viên Chính Thức (Chuẩn bị sẵn cho Giai đoạn P2)
 */
export const clients = pgTable(
  'clients',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    leadId: uuid('lead_id').references(() => leads.id, { onDelete: 'set null' }),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    isStudent: boolean('is_student').notNull().default(false),
    studentCardVerified: boolean('student_card_verified').notNull().default(false),
    healthNotes: text('health_notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('clients_phone_idx').on(table.phone)],
);

/**
 * 4. Bảng Đăng Ký Gói Tập (Enrollment & Đếm buổi còn lại — Chuẩn bị sẵn cho P2)
 */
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
  status: text('status').notNull().default('pending_payment'), // 'pending_payment' | 'active' | 'completed' | 'expired'
  startDate: date('start_date'),
  expiresAt: date('expires_at'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 5. Bảng Buổi Tập (Lịch hẹn & Điểm danh — Chuẩn bị sẵn cho P2)
 */
export const trainingSessions = pgTable('training_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  enrollmentId: uuid('enrollment_id')
    .notNull()
    .references(() => enrollments.id, { onDelete: 'cascade' }),
  startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
  durationMinutes: integer('duration_minutes').notNull().default(90),
  status: text('status').notNull().default('scheduled'), // 'scheduled' | 'done' | 'no_show' | 'rescheduled' | 'cancelled'
  coachNote: text('coach_note').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 6. Bảng Thanh Toán VietQR (Chuẩn bị sẵn cho P2)
 */
export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  enrollmentId: uuid('enrollment_id')
    .notNull()
    .references(() => enrollments.id, { onDelete: 'cascade' }),
  amountVnd: integer('amount_vnd').notNull(),
  transferCode: text('transfer_code').notNull().unique(),
  status: text('status').notNull().default('pending'), // 'pending' | 'confirmed'
  confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 7. Bảng Nhật Ký Tiến Độ Học Viên (Chuẩn bị sẵn cho P3)
 */
export const progressLogs = pgTable('progress_logs', {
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
});

export type LeadRow = typeof leads.$inferSelect;
export type NewLeadRow = typeof leads.$inferInsert;
export type PackageRow = typeof packages.$inferSelect;
