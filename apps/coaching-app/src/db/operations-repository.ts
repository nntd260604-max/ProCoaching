import { and, asc, desc, eq, gte, inArray, lte } from 'drizzle-orm';
import { getDb } from './index';
import {
  clientPlans,
  clients,
  coachAvailability,
  enrollments,
  leads,
  payments,
  SessionStatus,
  trainingSessions,
  trialBookings,
  TrialBookingStatus,
} from './schema';
import { COACHING_TIERS, PackageId } from '@/data/pt-profile';
import {
  BookedInterval,
  buildVnDateTime,
  canRescheduleSession,
  computeDaySlots,
  computePackageDates,
  getVnDateParts,
  getVnDayOfWeek,
  intervalsOverlap,
  SESSION_DURATION_MINUTES,
  SlotCandidate,
} from '@/lib/booking-rules';
import { generateTransferCode } from '@/lib/vietqr';
import { generateClientPortalPin } from '@/lib/client-auth';

export interface ClientWithDetails {
  id: string;
  leadId: string | null;
  fullName: string;
  phone: string;
  portalPin: string;
  isStudent: boolean;
  studentCardVerified: boolean;
  healthNotes: string;
  createdAt: string;
  plan?: {
    tdeeTargetKcal: number | null;
    proteinG: number | null;
    carbsG: number | null;
    fatG: number | null;
    workoutPlanText: string;
    nutritionPlanText: string;
    updatedAt: string;
  } | null;
  enrollments: {
    id: string;
    packageId: string;
    packageName: string;
    sessionsTotal: number;
    sessionsUsed: number;
    sessionsRemaining: number;
    pricePaidVnd: number;
    status: string;
    startDate: string | null;
    expiresAt: string | null;
    payment?: {
      id: string;
      transferCode: string;
      amountVnd: number;
      status: string;
      confirmedAt: string | null;
    };
  }[];
}

export interface SessionWithClient {
  id: string;
  enrollmentId: string;
  clientName: string;
  clientPhone: string;
  packageName: string;
  startsAt: string;
  durationMinutes: number;
  status: string;
  coachNote: string;
}

function getTierById(packageId: string) {
  return COACHING_TIERS.find((t) => t.id === packageId) || COACHING_TIERS[0];
}

/**
 * P2.1: Lấy danh sách toàn bộ Học viên kèm Gói tập & Trạng thái Thanh toán VietQR
 */
export async function listClientsWithDetails(): Promise<{
  ok: boolean;
  clients: ClientWithDetails[];
  error?: string;
}> {
  const db = getDb();
  if (!db) return { ok: false, clients: [], error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    const [clientRows, enrollmentRows, paymentRows, planRows] = await Promise.all([
      db.select().from(clients).orderBy(desc(clients.createdAt)).limit(200),
      db.select().from(enrollments).orderBy(desc(enrollments.createdAt)),
      db.select().from(payments).orderBy(desc(payments.createdAt)),
      db.select().from(clientPlans).catch(() => []),
    ]);

    const paymentByEnrollment = new Map<string, (typeof paymentRows)[number]>();
    for (const p of paymentRows) {
      if (!paymentByEnrollment.has(p.enrollmentId)) {
        paymentByEnrollment.set(p.enrollmentId, p);
      }
    }

    const planByClient = new Map<string, (typeof planRows)[number]>();
    for (const pl of planRows) {
      planByClient.set(pl.clientId, pl);
    }

    const result: ClientWithDetails[] = clientRows.map((c) => {
      const cEnrollments = enrollmentRows
        .filter((e) => e.clientId === c.id)
        .map((e) => {
          const tier = getTierById(e.packageId);
          const pay = paymentByEnrollment.get(e.id);
          return {
            id: e.id,
            packageId: e.packageId,
            packageName: tier.name,
            sessionsTotal: e.sessionsTotal,
            sessionsUsed: e.sessionsUsed,
            sessionsRemaining: Math.max(0, e.sessionsTotal - e.sessionsUsed),
            pricePaidVnd: e.pricePaidVnd,
            status: e.status,
            startDate: e.startDate,
            expiresAt: e.expiresAt,
            payment: pay
              ? {
                  id: pay.id,
                  transferCode: pay.transferCode,
                  amountVnd: pay.amountVnd,
                  status: pay.status,
                  confirmedAt: pay.confirmedAt ? pay.confirmedAt.toISOString() : null,
                }
              : undefined,
          };
        });

      const pl = planByClient.get(c.id);
      return {
        id: c.id,
        leadId: c.leadId,
        fullName: c.fullName,
        phone: c.phone,
        portalPin: c.portalPin || '',
        isStudent: c.isStudent,
        studentCardVerified: c.studentCardVerified,
        healthNotes: c.healthNotes,
        createdAt: c.createdAt.toISOString(),
        plan: pl
          ? {
              tdeeTargetKcal: pl.tdeeTargetKcal,
              proteinG: pl.proteinG,
              carbsG: pl.carbsG,
              fatG: pl.fatG,
              workoutPlanText: pl.workoutPlanText,
              nutritionPlanText: pl.nutritionPlanText,
              updatedAt: pl.updatedAt.toISOString(),
            }
          : null,
        enrollments: cEnrollments,
      };
    });

    return { ok: true, clients: result };
  } catch {
    return { ok: false, clients: [], error: 'Không thể tải danh sách học viên.' };
  }
}

/**
 * P2.1: Chuyển đổi 1 Lead thành Học viên chính thức (tự đánh dấu Lead = won, tránh tạo trùng)
 */
export async function convertLeadToClient(params: {
  leadId: string;
  studentCardVerified?: boolean;
  healthNotes?: string;
}): Promise<{ ok: boolean; clientId?: string; alreadyExists?: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    const [lead] = await db.select().from(leads).where(eq(leads.id, params.leadId)).limit(1);
    if (!lead) {
      return { ok: false, error: 'Không tìm thấy hồ sơ Lead.' };
    }

    const existing = await db
      .select()
      .from(clients)
      .where(eq(clients.leadId, lead.id))
      .limit(1);

    if (existing.length > 0) {
      return { ok: true, clientId: existing[0].id, alreadyExists: true };
    }

    const [created] = await db
      .insert(clients)
      .values({
        leadId: lead.id,
        fullName: lead.fullName,
        phone: lead.phone,
        portalPin: generateClientPortalPin(),
        isStudent: lead.segment === 'student',
        studentCardVerified: Boolean(params.studentCardVerified),
        healthNotes:
          params.healthNotes ??
          [lead.diagnosticSummary, lead.goalNote].filter(Boolean).join(' | '),
      })
      .returning({ id: clients.id });

    await db
      .update(leads)
      .set({ status: 'won', updatedAt: new Date() })
      .where(eq(leads.id, lead.id));

    return { ok: true, clientId: created.id };
  } catch {
    return { ok: false, error: 'Không thể chuyển Lead thành Học viên.' };
  }
}

/**
 * P2.1: Tạo mới Học viên trực tiếp & cập nhật hồ sơ sức khỏe / xác minh thẻ sinh viên
 */
export async function createDirectClient(input: {
  fullName: string;
  phone: string;
  isStudent: boolean;
  studentCardVerified: boolean;
  healthNotes: string;
}): Promise<{ ok: boolean; clientId?: string; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    const existing = await db
      .select({ id: clients.id, fullName: clients.fullName })
      .from(clients)
      .where(eq(clients.phone, input.phone))
      .limit(1);

    if (existing.length > 0) {
      return {
        ok: false,
        error: `SĐT ${input.phone} đã thuộc hồ sơ học viên "${existing[0].fullName}". Vui lòng kiểm tra lại danh sách.`,
      };
    }

    const [created] = await db
      .insert(clients)
      .values({
        fullName: input.fullName,
        phone: input.phone,
        portalPin: generateClientPortalPin(),
        isStudent: input.isStudent,
        studentCardVerified: input.studentCardVerified,
        healthNotes: input.healthNotes,
      })
      .returning({ id: clients.id });
    return { ok: true, clientId: created.id };
  } catch {
    return { ok: false, error: 'Không thể tạo học viên mới.' };
  }
}

export async function updateClientProfile(
  clientId: string,
  patch: { isStudent?: boolean; studentCardVerified?: boolean; healthNotes?: string },
): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    await db
      .update(clients)
      .set({
        ...(patch.isStudent !== undefined ? { isStudent: patch.isStudent } : {}),
        ...(patch.studentCardVerified !== undefined
          ? { studentCardVerified: patch.studentCardVerified }
          : {}),
        ...(patch.healthNotes !== undefined ? { healthNotes: patch.healthNotes } : {}),
      })
      .where(eq(clients.id, clientId));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể cập nhật thông tin học viên.' };
  }
}

/**
 * P2.2 + P2.5: Gán gói tập cho Học viên & tạo mã VietQR thanh toán (hoặc kích hoạt ngay nếu đã thu tiền mặt)
 */
export async function createEnrollmentWithPayment(params: {
  clientId: string;
  packageId: PackageId;
  applyStudentDiscount: boolean;
  markPaidImmediately?: boolean;
}): Promise<{
  ok: boolean;
  enrollmentId?: string;
  transferCode?: string;
  amountVnd?: number;
  error?: string;
}> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    const tier = getTierById(params.packageId);
    const amountVnd = params.applyStudentDiscount ? tier.studentPriceVnd : tier.priceVnd;
    const dates = computePackageDates(tier.id);
    const transferCode = generateTransferCode();
    const isPaid = Boolean(params.markPaidImmediately);

    const [createdEnrollment] = await db
      .insert(enrollments)
      .values({
        clientId: params.clientId,
        packageId: tier.id,
        sessionsTotal: tier.sessionsCount,
        sessionsUsed: 0,
        pricePaidVnd: amountVnd,
        status: isPaid ? 'active' : 'pending_payment',
        startDate: isPaid ? dates.startDate : null,
        expiresAt: isPaid ? dates.expiresAt : null,
      })
      .returning({ id: enrollments.id });

    await db.insert(payments).values({
      enrollmentId: createdEnrollment.id,
      amountVnd,
      transferCode,
      status: isPaid ? 'confirmed' : 'pending',
      confirmedAt: isPaid ? new Date() : null,
    });

    return {
      ok: true,
      enrollmentId: createdEnrollment.id,
      transferCode,
      amountVnd,
    };
  } catch {
    return { ok: false, error: 'Không thể tạo gói tập (hãy chắc chắn đã bấm Khởi tạo bảng Database).' };
  }
}

/**
 * P2.5: Tra cứu hóa đơn VietQR công khai theo transferCode (chỉ trả thông tin cần để quét QR, không lộ SĐT/ghi chú sức khỏe)
 */
export async function getPublicPaymentByCode(transferCode: string): Promise<{
  found: boolean;
  data?: {
    transferCode: string;
    amountVnd: number;
    status: string;
    clientFirstName: string;
    packageName: string;
    scheduleSummary: string;
    confirmedAt: string | null;
  };
}> {
  const db = getDb();
  if (!db) return { found: false };

  try {
    const [pay] = await db
      .select()
      .from(payments)
      .where(eq(payments.transferCode, transferCode.toUpperCase()))
      .limit(1);

    if (!pay) return { found: false };

    const [enr] = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.id, pay.enrollmentId))
      .limit(1);

    if (!enr) return { found: false };

    const [cli] = await db
      .select()
      .from(clients)
      .where(eq(clients.id, enr.clientId))
      .limit(1);

    const tier = getTierById(enr.packageId);

    return {
      found: true,
      data: {
        transferCode: pay.transferCode,
        amountVnd: pay.amountVnd,
        status: pay.status,
        clientFirstName: cli?.fullName || 'Học viên ProCoaching',
        packageName: tier.name,
        scheduleSummary: tier.scheduleSummary,
        confirmedAt: pay.confirmedAt ? pay.confirmedAt.toISOString() : null,
      },
    };
  } catch {
    return { found: false };
  }
}

/**
 * P2.5: Xác nhận thanh toán (dùng cho cả Webhook SePay/PayOS lẫn xác nhận thủ công trong Admin)
 */
export async function confirmPaymentByCode(params: {
  transferCode: string;
  receivedAmountVnd?: number;
}): Promise<{
  ok: boolean;
  alreadyConfirmed?: boolean;
  clientName?: string;
  packageName?: string;
  amountVnd?: number;
  error?: string;
}> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    const code = params.transferCode.trim().toUpperCase();
    const [pay] = await db
      .select()
      .from(payments)
      .where(eq(payments.transferCode, code))
      .limit(1);

    if (!pay) {
      return { ok: false, error: 'Không tìm thấy mã giao dịch.' };
    }

    if (pay.status === 'confirmed') {
      return { ok: true, alreadyConfirmed: true, amountVnd: pay.amountVnd };
    }

    if (
      params.receivedAmountVnd !== undefined &&
      params.receivedAmountVnd < pay.amountVnd
    ) {
      return {
        ok: false,
        error: `Số tiền chuyển (${params.receivedAmountVnd}) nhỏ hơn học phí gói (${pay.amountVnd}).`,
      };
    }

    const [enr] = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.id, pay.enrollmentId))
      .limit(1);

    if (!enr) {
      return { ok: false, error: 'Không tìm thấy gói tập tương ứng.' };
    }

    const dates = computePackageDates(enr.packageId);

    await db
      .update(payments)
      .set({ status: 'confirmed', confirmedAt: new Date() })
      .where(eq(payments.id, pay.id));

    await db
      .update(enrollments)
      .set({
        status: 'active',
        startDate: enr.startDate || dates.startDate,
        expiresAt: enr.expiresAt || dates.expiresAt,
      })
      .where(eq(enrollments.id, enr.id));

    const [cli] = await db
      .select()
      .from(clients)
      .where(eq(clients.id, enr.clientId))
      .limit(1);

    return {
      ok: true,
      clientName: cli?.fullName || 'Học viên',
      packageName: getTierById(enr.packageId).name,
      amountVnd: pay.amountVnd,
    };
  } catch {
    return { ok: false, error: 'Không thể xác nhận giao dịch thanh toán.' };
  }
}

/**
 * P2.3: Lấy các khung giờ 90 phút còn trống cho 1 ngày YYYY-MM-DD (kiểm tra trùng với cả buổi học viên & lịch hẹn thử)
 */
export async function getAvailableSlotsForDate(dateYmd: string): Promise<{
  ok: boolean;
  slots: SlotCandidate[];
  dayOfWeek: number;
  isOpen: boolean;
}> {
  const dayOfWeek = getVnDayOfWeek(dateYmd);
  // Mặc định: Thứ 2 - Thứ 7 mở 06:00-21:00, Chủ Nhật nghỉ
  let isOpen = dayOfWeek !== 0;
  let startHour = 6;
  let endHour = 21;

  const db = getDb();
  const bookedIntervals: BookedInterval[] = [];

  if (db) {
    try {
      const [availRow] = await db
        .select()
        .from(coachAvailability)
        .where(eq(coachAvailability.dayOfWeek, dayOfWeek))
        .limit(1);

      if (availRow) {
        isOpen = availRow.isOpen;
        startHour = availRow.startHour;
        endHour = availRow.endHour;
      }

      const dayStart = buildVnDateTime(dateYmd, 0, 0);
      const dayEnd = buildVnDateTime(dateYmd, 23, 59);

      const [sessionRows, trialRows] = await Promise.all([
        db
          .select()
          .from(trainingSessions)
          .where(
            and(
              gte(trainingSessions.startsAt, dayStart),
              lte(trainingSessions.startsAt, dayEnd),
              inArray(trainingSessions.status, ['scheduled', 'done']),
            ),
          ),
        db
          .select()
          .from(trialBookings)
          .where(
            and(
              gte(trialBookings.startsAt, dayStart),
              lte(trialBookings.startsAt, dayEnd),
              inArray(trialBookings.status, ['pending', 'confirmed']),
            ),
          ),
      ]);

      for (const s of sessionRows) {
        bookedIntervals.push({ startsAt: s.startsAt, durationMinutes: s.durationMinutes });
      }
      for (const t of trialRows) {
        bookedIntervals.push({ startsAt: t.startsAt, durationMinutes: t.durationMinutes });
      }
    } catch {
      // Nếu chưa tạo bảng vẫn trả khung giờ mặc định mượt mà cho khách
    }
  }

  const slots = computeDaySlots({
    dateYmd,
    isOpen,
    startHour,
    endHour,
    bookedIntervals,
  });

  return { ok: true, slots, dayOfWeek, isOpen };
}

async function verifyCoachWorkingWindow(
  db: NonNullable<ReturnType<typeof getDb>>,
  startsAt: Date,
): Promise<{ ok: boolean; error?: string }> {
  const { dayOfWeek, startDecimalHour } = getVnDateParts(startsAt);
  let isOpen = dayOfWeek !== 0;
  let startHour = 6;
  let endHour = 21;

  try {
    const [availRow] = await db
      .select()
      .from(coachAvailability)
      .where(eq(coachAvailability.dayOfWeek, dayOfWeek))
      .limit(1);
    if (availRow) {
      isOpen = availRow.isOpen;
      startHour = availRow.startHour;
      endHour = availRow.endHour;
    }
  } catch {
    // Dùng khung mặc định Thứ 2 – Thứ 7 (06:00 - 21:00)
  }

  if (!isOpen) {
    return { ok: false, error: 'Ngày bạn chọn là ngày nghỉ của Coach (Chủ Nhật). Vui lòng chọn Thứ 2 – Thứ 7.' };
  }

  if (startDecimalHour < startHour || startDecimalHour + 1.5 > endHour + 0.01) {
    return {
      ok: false,
      error: `Khung giờ nằm ngoài giờ mở lịch của Coach (${startHour}:00 – ${endHour}:00).`,
    };
  }

  return { ok: true };
}

/**
 * P2.3: Khách đặt lịch tập thử / tư vấn 90 phút trực tiếp trên /dat-lich
 */
export async function createTrialBookingRecord(input: {
  fullName: string;
  phone: string;
  segment: 'office' | 'student';
  selectedPackageId: PackageId;
  startsAtIso: string;
  note: string;
}): Promise<{ ok: boolean; savedToDb: boolean; bookingId?: string; error?: string }> {
  const startsAt = new Date(input.startsAtIso);
  if (Number.isNaN(startsAt.getTime())) {
    return { ok: false, savedToDb: false, error: 'Thời gian đặt lịch không hợp lệ.' };
  }

  // Chặn đặt lịch quá khứ hoặc sát giờ (< 2 tiếng) ở tầng server (BUG-11)
  if (startsAt.getTime() < Date.now() + 2 * 60 * 60 * 1000) {
    return {
      ok: false,
      savedToDb: false,
      error: 'Khung giờ đặt lịch phải cách thời điểm hiện tại ít nhất 2 tiếng.',
    };
  }

  const db = getDb();
  if (!db) {
    const { dayOfWeek, startDecimalHour } = getVnDateParts(startsAt);
    if (dayOfWeek === 0 || startDecimalHour < 6 || startDecimalHour + 1.5 > 21.01) {
      return {
        ok: false,
        savedToDb: false,
        error: 'Khung giờ nằm ngoài lịch làm việc (Thứ 2 – Thứ 7, 06:00 – 21:00).',
      };
    }
    return { ok: true, savedToDb: false };
  }

  try {
    const windowCheck = await verifyCoachWorkingWindow(db, startsAt);
    if (!windowCheck.ok) {
      return { ok: false, savedToDb: false, error: windowCheck.error };
    }

    // Kiểm tra trùng khung giờ 90 phút
    const windowStart = new Date(startsAt.getTime() - 2 * 60 * 60 * 1000);
    const windowEnd = new Date(startsAt.getTime() + 2 * 60 * 60 * 1000);

    const [conflictSessions, conflictTrials] = await Promise.all([
      db
        .select()
        .from(trainingSessions)
        .where(
          and(
            gte(trainingSessions.startsAt, windowStart),
            lte(trainingSessions.startsAt, windowEnd),
            inArray(trainingSessions.status, ['scheduled']),
          ),
        ),
      db
        .select()
        .from(trialBookings)
        .where(
          and(
            gte(trialBookings.startsAt, windowStart),
            lte(trialBookings.startsAt, windowEnd),
            inArray(trialBookings.status, ['pending', 'confirmed']),
          ),
        ),
    ]);

    const overlaps = [...conflictSessions, ...conflictTrials].some((item) =>
      intervalsOverlap(
        startsAt.getTime(),
        SESSION_DURATION_MINUTES,
        item.startsAt.getTime(),
        item.durationMinutes,
      ),
    );

    if (overlaps) {
      return {
        ok: false,
        savedToDb: false,
        error: 'Khung giờ này vừa có người đặt trước. Bạn vui lòng chọn khung giờ trống khác nhé!',
      };
    }

    // Tự động ghi 1 Lead trạng thái trial_booked để CRM thống nhất dữ liệu
    const [leadInserted] = await db
      .insert(leads)
      .values({
        fullName: input.fullName,
        phone: input.phone,
        segment: input.segment,
        selectedPackageId: input.selectedPackageId,
        goalNote: input.note,
        sourcePage: '/dat-lich',
        status: 'trial_booked',
        consentGiven: true,
      })
      .returning({ id: leads.id });

    const [booking] = await db
      .insert(trialBookings)
      .values({
        leadId: leadInserted?.id || null,
        fullName: input.fullName,
        phone: input.phone,
        segment: input.segment,
        selectedPackageId: input.selectedPackageId,
        startsAt,
        durationMinutes: SESSION_DURATION_MINUTES,
        status: 'pending',
        note: input.note,
      })
      .returning({ id: trialBookings.id });

    return { ok: true, savedToDb: true, bookingId: booking?.id };
  } catch {
    return {
      ok: false,
      savedToDb: false,
      error: 'Không thể lưu lịch hẹn lúc này. Bạn vui lòng thử lại hoặc nhắn trực tiếp Zalo!',
    };
  }
}

export async function listTrialBookingsFromDb() {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select()
      .from(trialBookings)
      .orderBy(desc(trialBookings.startsAt))
      .limit(100);
    return rows.map((r) => ({
      id: r.id,
      leadId: r.leadId,
      fullName: r.fullName,
      phone: r.phone,
      segment: r.segment,
      selectedPackageId: r.selectedPackageId,
      startsAt: r.startsAt.toISOString(),
      durationMinutes: r.durationMinutes,
      status: r.status,
      note: r.note,
    }));
  } catch {
    return [];
  }
}

export async function updateTrialBookingStatus(
  id: string,
  status: TrialBookingStatus,
): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    await db.update(trialBookings).set({ status }).where(eq(trialBookings.id, id));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể cập nhật trạng thái lịch hẹn.' };
  }
}

/**
 * P2.4: Lên lịch buổi tập 90 phút cho Học viên đang active & Điểm danh trừ buổi tự động
 */
export async function listSessionsWithClients(): Promise<SessionWithClient[]> {
  const db = getDb();
  if (!db) return [];

  try {
    const [sessionRows, enrollmentRows, clientRows] = await Promise.all([
      db.select().from(trainingSessions).orderBy(desc(trainingSessions.startsAt)).limit(150),
      db.select().from(enrollments),
      db.select().from(clients),
    ]);

    const enrMap = new Map(enrollmentRows.map((e) => [e.id, e]));
    const cliMap = new Map(clientRows.map((c) => [c.id, c]));

    return sessionRows.map((s) => {
      const enr = enrMap.get(s.enrollmentId);
      const cli = enr ? cliMap.get(enr.clientId) : undefined;
      return {
        id: s.id,
        enrollmentId: s.enrollmentId,
        clientName: cli?.fullName || 'Học viên',
        clientPhone: cli?.phone || '',
        packageName: enr ? getTierById(enr.packageId).name : '',
        startsAt: s.startsAt.toISOString(),
        durationMinutes: s.durationMinutes,
        status: s.status,
        coachNote: s.coachNote,
      };
    });
  } catch {
    return [];
  }
}

export async function scheduleTrainingSession(params: {
  enrollmentId: string;
  startsAtIso: string;
  coachNote?: string;
}): Promise<{ ok: boolean; sessionId?: string; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  const startsAt = new Date(params.startsAtIso);
  if (Number.isNaN(startsAt.getTime())) {
    return { ok: false, error: 'Thời gian buổi tập không hợp lệ.' };
  }

  try {
    const [enr] = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.id, params.enrollmentId))
      .limit(1);

    if (!enr) return { ok: false, error: 'Không tìm thấy gói tập.' };
    if (enr.status !== 'active') {
      return { ok: false, error: 'Gói tập chưa ở trạng thái hoạt động (cần xác nhận thanh toán trước).' };
    }

    const todayVN = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
    if (enr.expiresAt && enr.expiresAt < todayVN) {
      return { ok: false, error: `Gói tập này đã hết hạn sử dụng (${enr.expiresAt}).` };
    }

    // Đếm cả các buổi đang ở trạng thái scheduled để tránh xếp vượt quá tổng số buổi gói (BUG-11)
    const scheduledRows = await db
      .select({ id: trainingSessions.id })
      .from(trainingSessions)
      .where(
        and(
          eq(trainingSessions.enrollmentId, enr.id),
          eq(trainingSessions.status, 'scheduled'),
        ),
      );

    if (enr.sessionsUsed + scheduledRows.length >= enr.sessionsTotal) {
      return {
        ok: false,
        error: `Gói tập đã dùng ${enr.sessionsUsed} và có sẵn ${scheduledRows.length} buổi đã xếp lịch (đủ ${enr.sessionsTotal}/${enr.sessionsTotal} buổi).`,
      };
    }

    // Kiểm tra trùng khung giờ 90 phút với lịch tập / tập thử khác của Coach (BUG-11)
    const winStart = new Date(startsAt.getTime() - 2 * 60 * 60 * 1000);
    const winEnd = new Date(startsAt.getTime() + 2 * 60 * 60 * 1000);
    const [otherSessions, otherTrials] = await Promise.all([
      db
        .select()
        .from(trainingSessions)
        .where(
          and(
            gte(trainingSessions.startsAt, winStart),
            lte(trainingSessions.startsAt, winEnd),
            inArray(trainingSessions.status, ['scheduled']),
          ),
        ),
      db
        .select()
        .from(trialBookings)
        .where(
          and(
            gte(trialBookings.startsAt, winStart),
            lte(trialBookings.startsAt, winEnd),
            inArray(trialBookings.status, ['pending', 'confirmed']),
          ),
        ),
    ]);

    const hasConflict = [...otherSessions, ...otherTrials].some((item) =>
      intervalsOverlap(
        startsAt.getTime(),
        SESSION_DURATION_MINUTES,
        item.startsAt.getTime(),
        item.durationMinutes,
      ),
    );
    if (hasConflict) {
      return {
        ok: false,
        error: 'Khung giờ 90 phút này đã bị trùng với một buổi tập hoặc lịch hẹn thử khác!',
      };
    }

    const [created] = await db
      .insert(trainingSessions)
      .values({
        enrollmentId: enr.id,
        startsAt,
        durationMinutes: SESSION_DURATION_MINUTES,
        status: 'scheduled',
        coachNote: params.coachNote || '',
      })
      .returning({ id: trainingSessions.id });

    return { ok: true, sessionId: created.id };
  } catch {
    return { ok: false, error: 'Không thể tạo buổi tập mới.' };
  }
}

export async function updateTrainingSession(params: {
  sessionId: string;
  status?: SessionStatus;
  newStartsAtIso?: string;
  coachNote?: string;
  coachOverride4hRule?: boolean;
}): Promise<{ ok: boolean; sessionsUsed?: number; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'DATABASE_URL chưa được cấu hình.' };

  try {
    const [existing] = await db
      .select()
      .from(trainingSessions)
      .where(eq(trainingSessions.id, params.sessionId))
      .limit(1);

    if (!existing) {
      return { ok: false, error: 'Không tìm thấy buổi tập.' };
    }

    // Kiểm tra quy tắc dời lịch trước 4 tiếng (trừ khi Coach chủ động override)
    if (params.status === 'rescheduled' && !params.coachOverride4hRule) {
      const rule = canRescheduleSession(existing.startsAt);
      if (!rule.allowed) {
        return { ok: false, error: rule.message };
      }
    }

    let nextStartsAt = existing.startsAt;
    if (params.newStartsAtIso) {
      const parsedDate = new Date(params.newStartsAtIso);
      if (!Number.isNaN(parsedDate.getTime())) {
        nextStartsAt = parsedDate;
      }
    }

    await db
      .update(trainingSessions)
      .set({
        ...(params.status ? { status: params.status } : {}),
        ...(params.newStartsAtIso ? { startsAt: nextStartsAt } : {}),
        ...(params.coachNote !== undefined ? { coachNote: params.coachNote } : {}),
      })
      .where(eq(trainingSessions.id, existing.id));

    // Tính lại chính xác số buổi đã sử dụng (done + no_show) từ toàn bộ sessions của gói (100% chống cộng trùng!)
    const allEnrSessions = await db
      .select()
      .from(trainingSessions)
      .where(eq(trainingSessions.enrollmentId, existing.enrollmentId));

    const usedCount = allEnrSessions.filter(
      (s) => s.status === 'done' || s.status === 'no_show',
    ).length;

    const [enr] = await db
      .select()
      .from(enrollments)
      .where(eq(enrollments.id, existing.enrollmentId))
      .limit(1);

    if (enr) {
      const nextEnrollmentStatus =
        usedCount >= enr.sessionsTotal
          ? 'completed'
          : enr.status === 'completed'
            ? 'active'
            : enr.status;

      await db
        .update(enrollments)
        .set({
          sessionsUsed: usedCount,
          status: nextEnrollmentStatus,
        })
        .where(eq(enrollments.id, enr.id));
    }

    return { ok: true, sessionsUsed: usedCount };
  } catch {
    return { ok: false, error: 'Không thể cập nhật trạng thái buổi tập.' };
  }
}

/**
 * P2.6: Tổng hợp lịch tập 24h tới & cảnh báo gói sắp hết buổi / sắp hết hạn cho Vercel Cron
 */
export async function getDailyReminderDigest() {
  const db = getDb();
  if (!db) {
    return {
      configured: false,
      upcomingSessions: [],
      upcomingTrials: [],
      lowSessionEnrollments: [],
    };
  }

  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in5DaysYmd = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [sessions24h, trials24h, allEnrollments, allClients] = await Promise.all([
    db
      .select()
      .from(trainingSessions)
      .where(
        and(
          gte(trainingSessions.startsAt, now),
          lte(trainingSessions.startsAt, in24h),
          eq(trainingSessions.status, 'scheduled'),
        ),
      )
      .orderBy(asc(trainingSessions.startsAt)),
    db
      .select()
      .from(trialBookings)
      .where(
        and(
          gte(trialBookings.startsAt, now),
          lte(trialBookings.startsAt, in24h),
          inArray(trialBookings.status, ['pending', 'confirmed']),
        ),
      )
      .orderBy(asc(trialBookings.startsAt)),
    db.select().from(enrollments),
    db.select().from(clients),
  ]);

  const cliMap = new Map(allClients.map((c) => [c.id, c]));
  const enrMap = new Map(allEnrollments.map((e) => [e.id, e]));
  const activeEnrollments = allEnrollments.filter((e) => e.status === 'active');

  const upcomingSessions = sessions24h.map((s) => {
    const enr = enrMap.get(s.enrollmentId);
    const cli = enr ? cliMap.get(enr.clientId) : undefined;
    return {
      startsAt: s.startsAt.toISOString(),
      clientName: cli?.fullName || 'Học viên',
      clientPhone: cli?.phone || '',
    };
  });

  const upcomingTrials = trials24h.map((t) => ({
    startsAt: t.startsAt.toISOString(),
    fullName: t.fullName,
    phone: t.phone,
    status: t.status,
  }));

  const lowSessionEnrollments = activeEnrollments
    .filter((e) => {
      const remaining = e.sessionsTotal - e.sessionsUsed;
      const expiringSoon = Boolean(e.expiresAt && e.expiresAt <= in5DaysYmd);
      return remaining <= 2 || expiringSoon;
    })
    .map((e) => {
      const cli = cliMap.get(e.clientId);
      return {
        clientName: cli?.fullName || 'Học viên',
        clientPhone: cli?.phone || '',
        packageName: getTierById(e.packageId).name,
        sessionsRemaining: Math.max(0, e.sessionsTotal - e.sessionsUsed),
        expiresAt: e.expiresAt,
      };
    });

  return {
    configured: true,
    upcomingSessions,
    upcomingTrials,
    lowSessionEnrollments,
  };
}
