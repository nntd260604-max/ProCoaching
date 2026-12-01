import { and, asc, desc, eq, gte, inArray, lte, ne } from 'drizzle-orm';
import { timingSafeEqual } from 'crypto';
import { getDb } from './index';
import {
  clientPlans,
  clients,
  coachAvailability,
  enrollments,
  payments,
  progressLogs,
  testimonials,
  trainingSessions,
  trialBookings,
  weeklyCheckins,
} from './schema';
import { COACHING_TIERS } from '@/data/pt-profile';
import {
  canRescheduleSession,
  getVnDateParts,
  intervalsOverlap,
  SESSION_DURATION_MINUTES,
} from '@/lib/booking-rules';
import { generateClientPortalPin } from '@/lib/client-auth';

export interface PortalBundle {
  client: {
    id: string;
    fullName: string;
    phone: string;
    isStudent: boolean;
    healthNotes: string;
  };
  enrollments: {
    id: string;
    packageName: string;
    sessionsTotal: number;
    sessionsUsed: number;
    sessionsRemaining: number;
    status: string;
    startDate: string | null;
    expiresAt: string | null;
    transferCode?: string;
    paymentStatus?: string;
  }[];
  sessions: {
    id: string;
    enrollmentId: string;
    startsAt: string;
    durationMinutes: number;
    status: string;
    coachNote: string;
  }[];
  plan: {
    tdeeTargetKcal: number | null;
    proteinG: number | null;
    carbsG: number | null;
    fatG: number | null;
    workoutPlanText: string;
    nutritionPlanText: string;
    updatedAt: string;
  } | null;
  progressLogs: {
    id: string;
    loggedAt: string;
    weightKg: number | null;
    waistCm: number | null;
    photoBlobKey: string | null;
    notes: string;
  }[];
  weeklyCheckins: {
    id: string;
    weekStartDate: string;
    sleepHoursAvg: number;
    energyScore: number;
    adherenceScore: number;
    strengthNotes: string;
    challenges: string;
    coachFeedback: string;
    createdAt: string;
  }[];
}

function getTierName(packageId: string): string {
  return COACHING_TIERS.find((t) => t.id === packageId)?.name || 'Gói tập 1:1';
}

export async function regenerateClientPin(clientId: string): Promise<{ ok: boolean; pin?: string }> {
  const db = getDb();
  if (!db) return { ok: false };
  const pin = generateClientPortalPin();
  await db.update(clients).set({ portalPin: pin }).where(eq(clients.id, clientId));
  return { ok: true, pin };
}

export async function authenticateClientByPhoneAndPin(
  normalizedPhone: string,
  pin: string,
): Promise<{ ok: boolean; clientId?: string; fullName?: string; phone?: string }> {
  const db = getDb();
  if (!db) return { ok: false };

  try {
    const matches = await db
      .select()
      .from(clients)
      .where(eq(clients.phone, normalizedPhone))
      .limit(5);

    const trimmedPin = pin.trim();
    if (!trimmedPin) return { ok: false };

    for (const c of matches) {
      if (!c.portalPin) continue;
      const a = Buffer.from(trimmedPin, 'utf8');
      const b = Buffer.from(c.portalPin.trim(), 'utf8');
      if (a.length === b.length && timingSafeEqual(a, b)) {
        return { ok: true, clientId: c.id, fullName: c.fullName, phone: c.phone };
      }
    }
    return { ok: false };
  } catch {
    return { ok: false };
  }
}

export async function getClientPortalBundle(clientId: string): Promise<PortalBundle | null> {
  const db = getDb();
  if (!db) return null;

  try {
    const [client] = await db.select().from(clients).where(eq(clients.id, clientId)).limit(1);
    if (!client) return null;

    const [enrRows, planRows, logRows, checkinRows] = await Promise.all([
      db.select().from(enrollments).where(eq(enrollments.clientId, clientId)).orderBy(desc(enrollments.createdAt)),
      db.select().from(clientPlans).where(eq(clientPlans.clientId, clientId)).limit(1),
      db.select().from(progressLogs).where(eq(progressLogs.clientId, clientId)).orderBy(asc(progressLogs.loggedAt)),
      db.select().from(weeklyCheckins).where(eq(weeklyCheckins.clientId, clientId)).orderBy(desc(weeklyCheckins.createdAt)).limit(20),
    ]);

    const enrIds = enrRows.map((e) => e.id);
    const [sessionRows, payRows] =
      enrIds.length > 0
        ? await Promise.all([
            db
              .select()
              .from(trainingSessions)
              .where(inArray(trainingSessions.enrollmentId, enrIds))
              .orderBy(desc(trainingSessions.startsAt))
              .limit(60),
            db.select().from(payments).where(inArray(payments.enrollmentId, enrIds)),
          ])
        : [[], []];

    const payByEnr = new Map(payRows.map((p) => [p.enrollmentId, p]));

    return {
      client: {
        id: client.id,
        fullName: client.fullName,
        phone: client.phone,
        isStudent: client.isStudent,
        healthNotes: client.healthNotes,
      },
      enrollments: enrRows.map((e) => {
        const pay = payByEnr.get(e.id);
        return {
          id: e.id,
          packageName: getTierName(e.packageId),
          sessionsTotal: e.sessionsTotal,
          sessionsUsed: e.sessionsUsed,
          sessionsRemaining: Math.max(0, e.sessionsTotal - e.sessionsUsed),
          status: e.status,
          startDate: e.startDate,
          expiresAt: e.expiresAt,
          transferCode: pay?.transferCode,
          paymentStatus: pay?.status,
        };
      }),
      sessions: sessionRows.map((s) => ({
        id: s.id,
        enrollmentId: s.enrollmentId,
        startsAt: s.startsAt.toISOString(),
        durationMinutes: s.durationMinutes,
        status: s.status,
        coachNote: s.coachNote,
      })),
      plan: planRows[0]
        ? {
            tdeeTargetKcal: planRows[0].tdeeTargetKcal,
            proteinG: planRows[0].proteinG,
            carbsG: planRows[0].carbsG,
            fatG: planRows[0].fatG,
            workoutPlanText: planRows[0].workoutPlanText,
            nutritionPlanText: planRows[0].nutritionPlanText,
            updatedAt: planRows[0].updatedAt.toISOString(),
          }
        : null,
      progressLogs: logRows.map((l) => ({
        id: l.id,
        loggedAt: l.loggedAt,
        weightKg: l.weightKg,
        waistCm: l.waistCm,
        photoBlobKey: l.photoBlobKey,
        notes: l.notes,
      })),
      weeklyCheckins: checkinRows.map((c) => ({
        id: c.id,
        weekStartDate: c.weekStartDate,
        sleepHoursAvg: c.sleepHoursAvg,
        energyScore: c.energyScore,
        adherenceScore: c.adherenceScore,
        strengthNotes: c.strengthNotes,
        challenges: c.challenges,
        coachFeedback: c.coachFeedback,
        createdAt: c.createdAt.toISOString(),
      })),
    };
  } catch {
    return null;
  }
}

/**
 * P3.1: Học viên tự dời buổi tập của mình (chặt chẽ: kiểm tra sở hữu + báo trước >= 4h + không trùng lịch Coach)
 */
export async function rescheduleSessionByClient(params: {
  clientId: string;
  sessionId: string;
  newStartsAtIso: string;
}): Promise<{ ok: boolean; clientName?: string; oldStartsAtIso?: string; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Hệ thống dữ liệu chưa sẵn sàng.' };

  const newDate = new Date(params.newStartsAtIso);
  if (Number.isNaN(newDate.getTime()) || newDate.getTime() < Date.now() + 2 * 60 * 60 * 1000) {
    return { ok: false, error: 'Khung giờ mới phải cách thời điểm hiện tại ít nhất 2 giờ.' };
  }

  try {
    const [session] = await db
      .select()
      .from(trainingSessions)
      .where(eq(trainingSessions.id, params.sessionId))
      .limit(1);

    if (!session) return { ok: false, error: 'Không tìm thấy buổi tập.' };
    if (session.status !== 'scheduled') {
      return { ok: false, error: 'Chỉ có thể dời các buổi đang ở trạng thái Đã lên lịch.' };
    }

    const [enr] = await db
      .select()
      .from(enrollments)
      .where(and(eq(enrollments.id, session.enrollmentId), eq(enrollments.clientId, params.clientId)))
      .limit(1);

    if (!enr) return { ok: false, error: 'Bạn không có quyền thao tác buổi tập này.' };

    const rule = canRescheduleSession(session.startsAt);
    if (!rule.allowed) {
      return { ok: false, error: rule.message };
    }

    // Kiểm tra ngày mới không rơi vào ngày nghỉ (Chủ Nhật), trong giờ làm việc & không quá hạn gói (BUG-11)
    const { ymd: newYmd, dayOfWeek, startDecimalHour } = getVnDateParts(newDate);
    let isOpen = dayOfWeek !== 0;
    let startHour = 6;
    let endHour = 21;
    try {
      const [avail] = await db
        .select()
        .from(coachAvailability)
        .where(eq(coachAvailability.dayOfWeek, dayOfWeek))
        .limit(1);
      if (avail) {
        isOpen = avail.isOpen;
        startHour = avail.startHour;
        endHour = avail.endHour;
      }
    } catch {
      // Dùng lịch mặc định Thứ 2 - Thứ 7
    }
    if (!isOpen) {
      return {
        ok: false,
        error: 'Ngày bạn chọn là ngày nghỉ của Coach (Chủ Nhật). Vui lòng chọn Thứ 2 – Thứ 7.',
      };
    }
    if (startDecimalHour < startHour || startDecimalHour + 1.5 > endHour + 0.01) {
      return {
        ok: false,
        error: `Khung giờ mới nằm ngoài giờ mở lịch (${startHour}:00 – ${endHour}:00).`,
      };
    }
    if (enr.expiresAt && newYmd > enr.expiresAt) {
      return {
        ok: false,
        error: `Không thể dời buổi tập vượt quá hạn gói (${enr.expiresAt}).`,
      };
    }

    // Kiểm tra trùng khung giờ mới với các buổi khác
    const winStart = new Date(newDate.getTime() - 2 * 60 * 60 * 1000);
    const winEnd = new Date(newDate.getTime() + 2 * 60 * 60 * 1000);

    const [otherSessions, otherTrials] = await Promise.all([
      db
        .select()
        .from(trainingSessions)
        .where(
          and(
            ne(trainingSessions.id, session.id),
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

    const conflict = [...otherSessions, ...otherTrials].some((item) =>
      intervalsOverlap(
        newDate.getTime(),
        SESSION_DURATION_MINUTES,
        item.startsAt.getTime(),
        item.durationMinutes,
      ),
    );

    if (conflict) {
      return { ok: false, error: 'Khung giờ mới bạn chọn đã trùng lịch khác của Coach. Vui lòng chọn khung giờ khác!' };
    }

    const oldStartsAtIso = session.startsAt.toISOString();

    await db
      .update(trainingSessions)
      .set({
        startsAt: newDate,
        coachNote: session.coachNote
          ? `${session.coachNote} (HV tự dời lịch)`
          : 'Học viên tự dời lịch qua Cổng Học Viên',
      })
      .where(eq(trainingSessions.id, session.id));

    const [cli] = await db.select().from(clients).where(eq(clients.id, params.clientId)).limit(1);

    return { ok: true, clientName: cli?.fullName || 'Học viên', oldStartsAtIso };
  } catch {
    return { ok: false, error: 'Không thể dời buổi tập lúc này.' };
  }
}

export async function addProgressLogEntry(params: {
  clientId: string;
  loggedAt: string;
  weightKg?: number | null;
  waistCm?: number | null;
  photoBlobKey?: string | null;
  notes: string;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa sẵn sàng.' };
  try {
    const [created] = await db
      .insert(progressLogs)
      .values({
        clientId: params.clientId,
        loggedAt: params.loggedAt,
        weightKg: params.weightKg ?? null,
        waistCm: params.waistCm ?? null,
        photoBlobKey: params.photoBlobKey ?? null,
        notes: params.notes,
      })
      .returning({ id: progressLogs.id });
    return { ok: true, id: created.id };
  } catch {
    return { ok: false, error: 'Không thể lưu nhật ký tiến độ.' };
  }
}

export async function upsertClientPlanRecord(params: {
  clientId: string;
  tdeeTargetKcal: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  workoutPlanText: string;
  nutritionPlanText: string;
}): Promise<{ ok: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa sẵn sàng.' };
  try {
    await db
      .insert(clientPlans)
      .values({
        clientId: params.clientId,
        tdeeTargetKcal: params.tdeeTargetKcal,
        proteinG: params.proteinG,
        carbsG: params.carbsG,
        fatG: params.fatG,
        workoutPlanText: params.workoutPlanText,
        nutritionPlanText: params.nutritionPlanText,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: clientPlans.clientId,
        set: {
          tdeeTargetKcal: params.tdeeTargetKcal,
          proteinG: params.proteinG,
          carbsG: params.carbsG,
          fatG: params.fatG,
          workoutPlanText: params.workoutPlanText,
          nutritionPlanText: params.nutritionPlanText,
          updatedAt: new Date(),
        },
      });
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể lưu giáo án & thực đơn.' };
  }
}

export async function createWeeklyCheckinRecord(params: {
  clientId: string;
  weekStartDate: string;
  sleepHoursAvg: number;
  energyScore: number;
  adherenceScore: number;
  strengthNotes: string;
  challenges: string;
}): Promise<{ ok: boolean; id?: string; updated?: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa sẵn sàng.' };
  try {
    // Chống tạo trùng nhiều check-in cùng 1 ngày/tuần (BUG-14): nếu đã có thì cập nhật bản ghi đó
    const existing = await db
      .select({ id: weeklyCheckins.id })
      .from(weeklyCheckins)
      .where(
        and(
          eq(weeklyCheckins.clientId, params.clientId),
          eq(weeklyCheckins.weekStartDate, params.weekStartDate),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(weeklyCheckins)
        .set({
          sleepHoursAvg: params.sleepHoursAvg,
          energyScore: params.energyScore,
          adherenceScore: params.adherenceScore,
          strengthNotes: params.strengthNotes,
          challenges: params.challenges,
        })
        .where(eq(weeklyCheckins.id, existing[0].id));
      return { ok: true, id: existing[0].id, updated: true };
    }

    const [created] = await db
      .insert(weeklyCheckins)
      .values({
        clientId: params.clientId,
        weekStartDate: params.weekStartDate,
        sleepHoursAvg: params.sleepHoursAvg,
        energyScore: params.energyScore,
        adherenceScore: params.adherenceScore,
        strengthNotes: params.strengthNotes,
        challenges: params.challenges,
      })
      .returning({ id: weeklyCheckins.id });
    return { ok: true, id: created.id, updated: false };
  } catch {
    return { ok: false, error: 'Không thể gửi check-in hàng tuần.' };
  }
}

export async function listWeeklyCheckinsForAdmin() {
  const db = getDb();
  if (!db) return [];
  try {
    const [rows, cliRows] = await Promise.all([
      db.select().from(weeklyCheckins).orderBy(desc(weeklyCheckins.createdAt)).limit(60),
      db.select().from(clients),
    ]);
    const cliMap = new Map(cliRows.map((c) => [c.id, c]));
    return rows.map((r) => ({
      id: r.id,
      clientId: r.clientId,
      clientName: cliMap.get(r.clientId)?.fullName || 'Học viên',
      clientPhone: cliMap.get(r.clientId)?.phone || '',
      weekStartDate: r.weekStartDate,
      sleepHoursAvg: r.sleepHoursAvg,
      energyScore: r.energyScore,
      adherenceScore: r.adherenceScore,
      strengthNotes: r.strengthNotes,
      challenges: r.challenges,
      coachFeedback: r.coachFeedback,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function replyToWeeklyCheckin(checkinId: string, coachFeedback: string) {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa sẵn sàng.' };
  try {
    await db
      .update(weeklyCheckins)
      .set({ coachFeedback })
      .where(eq(weeklyCheckins.id, checkinId));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể lưu phản hồi.' };
  }
}

/**
 * P4.1: Testimonial THẬT (bắt buộc học viên xác nhận cho phép đăng + Coach duyệt)
 */
export async function submitRealTestimonial(params: {
  clientId: string;
  authorName: string;
  authorRole: string;
  segment: 'office' | 'student';
  content: string;
  consentToPublish: boolean;
}) {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa sẵn sàng.' };
  try {
    const [created] = await db
      .insert(testimonials)
      .values({
        clientId: params.clientId,
        authorName: params.authorName,
        authorRole: params.authorRole,
        segment: params.segment,
        content: params.content,
        consentToPublish: params.consentToPublish,
        approvedByCoach: false,
      })
      .returning({ id: testimonials.id });
    return { ok: true, id: created.id };
  } catch {
    return { ok: false, error: 'Không thể gửi đánh giá.' };
  }
}

export async function listApprovedTestimonials() {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db
      .select()
      .from(testimonials)
      .where(
        and(eq(testimonials.consentToPublish, true), eq(testimonials.approvedByCoach, true)),
      )
      .orderBy(desc(testimonials.createdAt))
      .limit(12);
    return rows.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      authorRole: r.authorRole,
      segment: r.segment,
      content: r.content,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function listAllTestimonialsForAdmin() {
  const db = getDb();
  if (!db) return [];
  try {
    const rows = await db.select().from(testimonials).orderBy(desc(testimonials.createdAt)).limit(50);
    return rows.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      authorRole: r.authorRole,
      segment: r.segment,
      content: r.content,
      consentToPublish: r.consentToPublish,
      approvedByCoach: r.approvedByCoach,
      createdAt: r.createdAt.toISOString(),
    }));
  } catch {
    return [];
  }
}

export async function toggleApproveTestimonial(id: string, approved: boolean) {
  const db = getDb();
  if (!db) return { ok: false, error: 'Database chưa sẵn sàng.' };
  try {
    await db
      .update(testimonials)
      .set({ approvedByCoach: approved })
      .where(eq(testimonials.id, id));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Không thể cập nhật trạng thái duyệt.' };
  }
}
