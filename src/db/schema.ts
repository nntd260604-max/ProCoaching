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

/**
 * 1. Bảng Gói Huấn Luyện (Gói Cừu Non, Gói Sư Tử)
 */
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

/**
 * 2. Bảng Leads (Khách đăng ký tư vấn từ hệ thống Landing Page)
 */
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

/**
 * 3. Bảng Học Viên Chính Thức (P2.1)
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
 * 4. Bảng Đăng Ký Gói Tập & Đếm Số Buổi (P2.2)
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
  status: text('status').notNull().default('pending_payment'),
  startDate: date('start_date'),
  expiresAt: date('expires_at'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * 5. Bảng Buổi Tập 90 Phút & Điểm Danh Học Viên (P2.4)
 */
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

/**
 * 6. Bảng Thanh Toán VietQR (P2.5)
 */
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

/**
 * 7. Bảng Đặt Lịch Tư Vấn / Tập Thử Trực Tuyến từ Khách Mới (P2.3)
 */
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

/**
 * 8. Bảng Khung Giờ Làm Việc Mở Của Coach (P2.3)
 */
export const coachAvailability = pgTable('coach_availability', {
  dayOfWeek: integer('day_of_week').primaryKey(), // 0 (CN) -> 6 (T7)
  isOpen: boolean('is_open').notNull().default(true),
  startHour: integer('start_hour').notNull().default(6), // 06:00
  endHour: integer('end_hour').notNull().default(21), // 21:00
});

/**
 * 9. Bảng Nhật Ký Tiến Độ Học Viên (Chuẩn bị sẵn cho P3)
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
export type ClientRow = typeof clients.$inferSelect;
export type EnrollmentRow = typeof enrollments.$inferSelect;
export type TrainingSessionRow = typeof trainingSessions.$inferSelect;
export type PaymentRow = typeof payments.$inferSelect;
export type TrialBookingRow = typeof trialBookings.$inferSelect;
export type CoachAvailabilityRow = typeof coachAvailability.$inferSelect;
