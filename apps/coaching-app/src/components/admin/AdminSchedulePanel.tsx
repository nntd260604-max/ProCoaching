'use client';

import React, { useMemo, useState } from 'react';
import { CalendarPlus, Check, Clock, MessageCircle, XCircle } from 'lucide-react';
import type { ClientWithDetails, SessionWithClient } from '@/db/operations-repository';
import { STANDARD_VN_SLOTS, buildVnDateTime, isValidYmdDate } from '@/lib/booking-rules';

export interface SerializedTrialBooking {
  id: string;
  leadId: string | null;
  fullName: string;
  phone: string;
  segment: string;
  selectedPackageId: string;
  startsAt: string;
  durationMinutes: number;
  status: string;
  note: string;
}

interface AdminSchedulePanelProps {
  clients: ClientWithDetails[];
  sessions: SessionWithClient[];
  trialBookings: SerializedTrialBooking[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export function AdminSchedulePanel({
  clients,
  sessions,
  trialBookings,
  onRefresh,
  onToast,
}: AdminSchedulePanelProps) {
  const activeEnrollments = useMemo(() => {
    return clients.flatMap((c) =>
      c.enrollments
        .filter((e) => e.status === 'active' && e.sessionsRemaining > 0)
        .map((e) => ({
          enrollmentId: e.id,
          label: `${c.fullName} — ${e.packageName} (còn ${e.sessionsRemaining} buổi)`,
        })),
    );
  }, [clients]);

  const todayVN = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [enrollmentId, setEnrollmentId] = useState('');
  const [dateYmd, setDateYmd] = useState(todayVN);
  const [slotIdx, setSlotIdx] = useState(7); // 18:00 - 19:30
  const [coachNote, setCoachNote] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCreateSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenEnrollment = enrollmentId || activeEnrollments[0]?.enrollmentId;
    if (!chosenEnrollment) {
      onToast('Cần ít nhất 1 học viên có gói đang hoạt động (active) để xếp lịch.');
      return;
    }

    if (!isValidYmdDate(dateYmd)) {
      onToast('Vui lòng chọn ngày xếp lịch hợp lệ (YYYY-MM-DD).');
      return;
    }

    const slot = STANDARD_VN_SLOTS[slotIdx] || STANDARD_VN_SLOTS[0];
    const targetDate = buildVnDateTime(dateYmd, slot.hour, slot.minute);
    if (Number.isNaN(targetDate.getTime())) {
      onToast('Ngày hoặc khung giờ không hợp lệ.');
      return;
    }
    const startsAtIso = targetDate.toISOString();

    setBusy(true);
    try {
      const res = await fetch('/api/admin/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enrollmentId: chosenEnrollment,
          startsAtIso,
          coachNote,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setCoachNote('');
        onToast('Đã xếp lịch buổi tập 90 phút mới!');
        await onRefresh();
      } else {
        onToast(data.error || 'Không thể tạo buổi tập.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleMarkSession = async (
    sessionId: string,
    status: 'done' | 'no_show' | 'rescheduled' | 'cancelled',
    override4h = false,
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/sessions/${sessionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, coachOverride4hRule: override4h }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        onToast(
          status === 'done'
            ? `Điểm danh ĐÃ TẬP thành công (Tổng đã dùng: ${data.sessionsUsed} buổi)!`
            : status === 'no_show'
              ? `Ghi nhận VẮNG MẶT (Đã trừ buổi, tổng dùng: ${data.sessionsUsed})!`
              : 'Đã cập nhật trạng thái buổi tập.',
        );
        await onRefresh();
      } else if (status === 'rescheduled' && !override4h && data.error) {
        if (window.confirm(`${data.error}\n\nBạn có muốn dùng quyền Coach cho phép dời lịch ngoại lệ không?`)) {
          await handleMarkSession(sessionId, 'rescheduled', true);
        }
      } else {
        onToast(data.error || 'Cập nhật thất bại.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateTrial = async (id: string, status: 'confirmed' | 'completed' | 'cancelled') => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        onToast('Đã cập nhật lịch hẹn tập thử.');
        await onRefresh();
      } else {
        const data = await res.json().catch(() => ({}));
        onToast(data.error || 'Không thể cập nhật lịch hẹn tập thử.');
      }
    } finally {
      setBusy(false);
    }
  };

  const formatTimeVN = (iso: string) =>
    new Intl.DateTimeFormat('vi-VN', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date(iso));

  return (
    <div className="space-y-8">
      {/* Khu 1: Lịch hẹn Tập thử từ /dat-lich */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-950">
          Lịch Hẹn Tập Thử / Tư Vấn Từ Website ({trialBookings.length})
        </h2>
        {trialBookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-500">
            Chưa có khách nào đặt khung giờ trên <code className="font-mono font-bold text-slate-700">/dat-lich</code>.
          </div>
        ) : (
          <div className="space-y-3">
            {trialBookings.map((tb) => (
              <div
                key={tb.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-slate-950 text-emerald-400">
                      {formatTimeVN(tb.startsAt)}
                    </span>
                    <span className="font-extrabold text-sm text-slate-950">{tb.fullName}</span>
                    <span className="text-xs font-mono text-slate-600">{tb.phone}</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                      {tb.status}
                    </span>
                  </div>
                  {tb.note ? <p className="text-xs text-slate-500">Ghi chú: {tb.note}</p> : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://zalo.me/${encodeURIComponent(tb.phone)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Zalo
                  </a>
                  {tb.status === 'pending' ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleUpdateTrial(tb.id, 'confirmed')}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Xác nhận
                    </button>
                  ) : null}
                  {tb.status !== 'cancelled' ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleUpdateTrial(tb.id, 'cancelled')}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Hủy
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Khu 2: Xếp lịch buổi tập 90 phút cho Học viên đang active */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="font-extrabold text-base text-slate-950 flex items-center gap-2">
          <CalendarPlus className="w-5 h-5 text-emerald-600" />
          Xếp Buổi Tập 90 Phút Cho Học Viên Đang Tập
        </div>

        {activeEnrollments.length === 0 ? (
          <p className="text-xs text-slate-500">
            Chưa có học viên nào có gói ở trạng thái <strong>Đang tập (active)</strong>. Hãy gán gói &amp; xác nhận thanh toán ở tab <strong>Học viên</strong> trước.
          </p>
        ) : (
          <form onSubmit={handleCreateSession} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <select
              value={enrollmentId || activeEnrollments[0].enrollmentId}
              onChange={(e) => setEnrollmentId(e.target.value)}
              className="md:col-span-5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold outline-none"
            >
              {activeEnrollments.map((ae) => (
                <option key={ae.enrollmentId} value={ae.enrollmentId}>
                  {ae.label}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={dateYmd}
              onChange={(e) => setDateYmd(e.target.value)}
              className="md:col-span-3 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono outline-none"
            />
            <select
              value={slotIdx}
              onChange={(e) => setSlotIdx(Number(e.target.value))}
              className="md:col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono outline-none"
            >
              {STANDARD_VN_SLOTS.map((s, idx) => (
                <option key={s.label} value={idx}>
                  {s.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={busy}
              className="md:col-span-2 py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              + Thêm buổi
            </button>
            <input
              type="text"
              placeholder="Ghi chú bài tập dự kiến (VD: Upper Body + Core)..."
              value={coachNote}
              onChange={(e) => setCoachNote(e.target.value)}
              className="md:col-span-12 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs outline-none"
            />
          </form>
        )}
      </div>

      {/* Khu 3: Danh sách buổi tập & Điểm danh trừ buổi */}
      <div className="space-y-3">
        <h2 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
          <Clock className="w-5 h-5 text-emerald-600" />
          Danh Sách Buổi Tập &amp; Điểm Danh ({sessions.length})
        </h2>

        {sessions.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-500">
            Chưa có buổi tập nào được xếp lịch.
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {formatTimeVN(s.startsAt)}
                    </span>
                    <span className="font-extrabold text-sm text-slate-950">{s.clientName}</span>
                    <span className="text-xs text-slate-500">({s.packageName})</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        s.status === 'done'
                          ? 'bg-emerald-100 text-emerald-800'
                          : s.status === 'scheduled'
                            ? 'bg-sky-100 text-sky-800'
                            : s.status === 'no_show'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {s.status === 'done'
                        ? 'Đã tập (-1 buổi)'
                        : s.status === 'scheduled'
                          ? 'Đã lên lịch'
                          : s.status === 'no_show'
                            ? 'Vắng (-1 buổi)'
                            : s.status === 'rescheduled'
                              ? 'Đã dời lịch'
                              : 'Đã hủy'}
                    </span>
                  </div>
                  {s.coachNote ? <p className="text-xs text-slate-500">{s.coachNote}</p> : null}
                </div>

                {s.status === 'scheduled' ? (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkSession(s.id, 'done')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Điểm danh Đã Tập
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkSession(s.id, 'rescheduled')}
                      className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs font-bold cursor-pointer"
                    >
                      Dời lịch (≥4h)
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleMarkSession(s.id, 'no_show')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Vắng
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
