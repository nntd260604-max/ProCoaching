// ============================================================================
// NGHIỆP VỤ LỊCH TẬP 90 PHÚT & QUY TẮC DỜI LỊCH TRƯỚC 4 GIỜ (PROCOACHING P2)
// ============================================================================

export const SESSION_DURATION_MINUTES = 90;
export const RESCHEDULE_MIN_NOTICE_HOURS = 4;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

export interface SlotCandidate {
  startsAtIso: string; // ISO UTC (VD: 2026-12-02T11:00:00.000Z = 18:00 VN)
  labelVN: string; // VD: "18:00 – 19:30"
  available: boolean;
  reason?: 'past' | 'booked';
}

export interface BookedInterval {
  startsAt: Date;
  durationMinutes: number;
}

/**
 * Các khung giờ chuẩn 90 phút/buổi của Thành Đạt (theo giờ Việt Nam UTC+7)
 */
export const STANDARD_VN_SLOTS: { hour: number; minute: number; label: string }[] = [
  { hour: 6, minute: 0, label: '06:00 – 07:30' },
  { hour: 7, minute: 30, label: '07:30 – 09:00' },
  { hour: 9, minute: 0, label: '09:00 – 10:30' },
  { hour: 10, minute: 30, label: '10:30 – 12:00' },
  { hour: 13, minute: 30, label: '13:30 – 15:00' },
  { hour: 15, minute: 0, label: '15:00 – 16:30' },
  { hour: 16, minute: 30, label: '16:30 – 18:00' },
  { hour: 18, minute: 0, label: '18:00 – 19:30' },
  { hour: 19, minute: 30, label: '19:30 – 21:00' },
];

/**
 * Kiểm tra chuỗi ngày "YYYY-MM-DD" có tồn tại thật trên lịch hay không (chặn 2026-02-31, chuỗi rỗng...)
 */
export function isValidYmdDate(dateYmd: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) return false;
  const [y, m, d] = dateYmd.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const check = new Date(Date.UTC(y, m - 1, d));
  return (
    check.getUTCFullYear() === y &&
    check.getUTCMonth() === m - 1 &&
    check.getUTCDate() === d
  );
}

/**
 * Chuyển ngày "YYYY-MM-DD" + giờ/phút VN (UTC+7) thành đối tượng Date (UTC chuẩn)
 */
export function buildVnDateTime(dateYmd: string, hourVN: number, minuteVN: number): Date {
  if (!isValidYmdDate(dateYmd)) {
    return new Date(Number.NaN);
  }
  const [y, m, d] = dateYmd.split('-').map(Number);
  const utcMs = Date.UTC(y, m - 1, d, hourVN, minuteVN, 0) - VN_OFFSET_MS;
  return new Date(utcMs);
}

/**
 * Trích xuất ngày YYYY-MM-DD, thứ trong tuần (0=CN..6=T7) và giờ bắt đầu theo giờ VN (UTC+7)
 */
export function getVnDateParts(date: Date): {
  ymd: string;
  dayOfWeek: number;
  startDecimalHour: number;
} {
  const vn = new Date(date.getTime() + VN_OFFSET_MS);
  const ymd = vn.toISOString().slice(0, 10);
  const dayOfWeek = vn.getUTCDay();
  const startDecimalHour = vn.getUTCHours() + vn.getUTCMinutes() / 60;
  return { ymd, dayOfWeek, startDecimalHour };
}

/**
 * Lấy thứ trong tuần theo giờ Việt Nam (0 = Chủ Nhật ... 6 = Thứ 7)
 */
export function getVnDayOfWeek(dateYmd: string): number {
  if (!isValidYmdDate(dateYmd)) return -1;
  const [y, m, d] = dateYmd.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();
}

/**
 * Kiểm tra 2 khoảng thời gian có bị trùng nhau không
 */
export function intervalsOverlap(
  aStartMs: number,
  aDurationMin: number,
  bStartMs: number,
  bDurationMin: number,
): boolean {
  const aEndMs = aStartMs + aDurationMin * 60 * 1000;
  const bEndMs = bStartMs + bDurationMin * 60 * 1000;
  return aStartMs < bEndMs && bStartMs < aEndMs;
}

/**
 * Sinh danh sách khung giờ 90 phút cho 1 ngày cụ thể, tự động khóa giờ quá khứ (< 2h tới) & giờ đã có lịch
 */
export function computeDaySlots(params: {
  dateYmd: string;
  isOpen: boolean;
  startHour: number;
  endHour: number;
  bookedIntervals: BookedInterval[];
  now?: Date;
}): SlotCandidate[] {
  if (!params.isOpen || !isValidYmdDate(params.dateYmd)) {
    return [];
  }

  const nowMs = (params.now || new Date()).getTime();
  const minLeadTimeMs = 2 * 60 * 60 * 1000; // Đặt lịch tập thử trước ít nhất 2 tiếng

  return STANDARD_VN_SLOTS.filter((s) => {
    const startDec = s.hour + s.minute / 60;
    return startDec >= params.startHour && startDec + 1.5 <= params.endHour + 0.01;
  }).map((s) => {
    const slotDate = buildVnDateTime(params.dateYmd, s.hour, s.minute);
    const slotMs = slotDate.getTime();

    if (slotMs < nowMs + minLeadTimeMs) {
      return {
        startsAtIso: slotDate.toISOString(),
        labelVN: s.label,
        available: false,
        reason: 'past',
      };
    }

    const hasConflict = params.bookedIntervals.some((b) =>
      intervalsOverlap(slotMs, SESSION_DURATION_MINUTES, b.startsAt.getTime(), b.durationMinutes),
    );

    if (hasConflict) {
      return {
        startsAtIso: slotDate.toISOString(),
        labelVN: s.label,
        available: false,
        reason: 'booked',
      };
    }

    return {
      startsAtIso: slotDate.toISOString(),
      labelVN: s.label,
      available: true,
    };
  });
}

/**
 * Kiểm tra quy tắc dời buổi tập trước tối thiểu 4 tiếng (khớp cam kết FAQ)
 */
export function canRescheduleSession(
  startsAt: Date,
  now: Date = new Date(),
): { allowed: boolean; hoursRemaining: number; message: string } {
  const diffMs = startsAt.getTime() - now.getTime();
  const hoursRemaining = Math.round((diffMs / (60 * 60 * 1000)) * 10) / 10;

  if (diffMs < RESCHEDULE_MIN_NOTICE_HOURS * 60 * 60 * 1000) {
    return {
      allowed: false,
      hoursRemaining,
      message: `Chỉ hỗ trợ dời lịch miễn phí khi báo trước tối thiểu ${RESCHEDULE_MIN_NOTICE_HOURS} giờ (hiện còn ${Math.max(0, hoursRemaining)} giờ).`,
    };
  }

  return {
    allowed: true,
    hoursRemaining,
    message: 'Đủ điều kiện dời lịch hợp lệ (trước 4 giờ).',
  };
}

/**
 * Tính ngày hết hạn gói tập (Gói Cừu Non 16 buổi -> 45 ngày; Gói Sư Tử 24 buổi -> 60 ngày)
 */
export function computePackageDates(
  packageId: string,
  startDateInput?: Date,
): { startDate: string; expiresAt: string } {
  const start = startDateInput ? new Date(startDateInput) : new Date();
  const validityDays = packageId === 'goi-su-tu' ? 60 : 45;
  const end = new Date(start.getTime() + validityDays * 24 * 60 * 60 * 1000);

  const toYmd = (d: Date) =>
    new Date(d.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

  return {
    startDate: toYmd(start),
    expiresAt: toYmd(end),
  };
}
