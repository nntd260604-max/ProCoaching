'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  LogOut,
  MessageSquarePlus,
  QrCode,
  TrendingDown,
} from 'lucide-react';
import type { PortalBundle } from '@/db/portal-repository';
import { STANDARD_VN_SLOTS, buildVnDateTime, canRescheduleSession } from '@/lib/booking-rules';
import { ProgressChart } from './ProgressChart';

interface ClientPortalDashboardProps {
  bundle: PortalBundle;
}

export function ClientPortalDashboard({ bundle }: ClientPortalDashboardProps) {
  const router = useRouter();
  const [tab, setTab] = useState<'schedule' | 'progress' | 'plan' | 'checkin'>('schedule');
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // State tự dời lịch 4h
  const todayVN = new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  const [newDateYmd, setNewDateYmd] = useState(todayVN);
  const [newSlotIdx, setNewSlotIdx] = useState(7);

  // State nhật ký tiến độ
  const [logDate, setLogDate] = useState(todayVN);
  const [weightKg, setWeightKg] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);

  // State check-in tuần
  const [sleepHours, setSleepHours] = useState(7);
  const [energyScore, setEnergyScore] = useState(4);
  const [adherenceScore, setAdherenceScore] = useState(4);
  const [strengthNotes, setStrengthNotes] = useState('');
  const [challenges, setChallenges] = useState('');

  // State đánh giá thật P4.1
  const [reviewRole, setReviewRole] = useState(
    bundle.client.isStudent ? 'Sinh viên Đại học' : 'Nhân viên văn phòng',
  );
  const [reviewContent, setReviewContent] = useState('');
  const [reviewConsent, setReviewConsent] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4500);
  };

  const handleLogout = async () => {
    await fetch('/api/client/logout', { method: 'POST' });
    router.push('/hoc-vien/login');
    router.refresh();
  };

  const handleRescheduleSubmit = async (sessionId: string) => {
    const slot = STANDARD_VN_SLOTS[newSlotIdx] || STANDARD_VN_SLOTS[0];
    const newStartsAtIso = buildVnDateTime(newDateYmd, slot.hour, slot.minute).toISOString();
    setBusy(true);
    try {
      const res = await fetch(`/api/client/sessions/${sessionId}/reschedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newStartsAtIso }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setRescheduleId(null);
        showToast('Đã dời buổi tập thành công và báo ngay cho Thành Đạt!');
        router.refresh();
      } else {
        showToast(data.error || 'Không thể dời buổi tập.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('loggedAt', logDate);
      if (weightKg) fd.append('weightKg', weightKg);
      if (waistCm) fd.append('waistCm', waistCm);
      fd.append('notes', logNotes);
      if (photoFile) fd.append('photo', photoFile);

      const res = await fetch('/api/client/progress', { method: 'POST', body: fd });
      const data = await res.json();
      if (res.ok && data.ok) {
        setWeightKg('');
        setWaistCm('');
        setLogNotes('');
        setPhotoFile(null);
        showToast('Đã lưu chỉ số tiến độ mới!');
        router.refresh();
      } else {
        showToast(data.error || 'Không thể lưu tiến độ.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCheckinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/client/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          weekStartDate: todayVN,
          sleepHoursAvg: sleepHours,
          energyScore,
          adherenceScore,
          strengthNotes,
          challenges,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStrengthNotes('');
        setChallenges('');
        showToast('Đã gửi Check-in tuần tới Thành Đạt thành công!');
        router.refresh();
      } else {
        showToast(data.error || 'Không thể gửi Check-in.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/client/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorRole: reviewRole,
          content: reviewContent,
          consentToPublish: reviewConsent,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setReviewContent('');
        setReviewConsent(false);
        showToast('Cảm ơn bạn đã gửi chia sẻ thật! Thành Đạt sẽ xem và duyệt hiển thị.');
      } else {
        showToast(data.error || 'Không thể gửi chia sẻ.');
      }
    } finally {
      setBusy(false);
    }
  };

  const weightPoints = useMemo(
    () =>
      bundle.progressLogs
        .filter((l) => typeof l.weightKg === 'number')
        .map((l) => ({ date: l.loggedAt, value: l.weightKg as number })),
    [bundle.progressLogs],
  );

  const waistPoints = useMemo(
    () =>
      bundle.progressLogs
        .filter((l) => typeof l.waistCm === 'number')
        .map((l) => ({ date: l.loggedAt, value: l.waistCm as number })),
    [bundle.progressLogs],
  );

  const formatVN = (iso: string) =>
    new Intl.DateTimeFormat('vi-VN', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(new Date(iso));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            ProCoaching • Cổng Học Viên 1:1
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mt-0.5">
            Chào {bundle.client.fullName}!
          </h1>
          <p className="text-xs font-mono text-slate-500 mt-0.5">{bundle.client.phone}</p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-950 hover:bg-rose-600 text-white text-xs font-bold self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Đăng xuất
        </button>
      </div>

      {toast ? (
        <div className="p-3.5 rounded-2xl bg-slate-950 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      ) : null}

      {/* Tổng quan gói tập đang sở hữu */}
      {bundle.enrollments.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bundle.enrollments.map((enr) => {
            const pct = Math.min(
              100,
              Math.round((enr.sessionsUsed / Math.max(1, enr.sessionsTotal)) * 100),
            );
            return (
              <div
                key={enr.id}
                className="bg-slate-950 text-white rounded-3xl p-5 sm:p-6 space-y-3 shadow-lg"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-extrabold text-lg">{enr.packageName}</div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">
                    {enr.status === 'active'
                      ? 'Đang hoạt động'
                      : enr.status === 'pending_payment'
                        ? 'Chờ thanh toán'
                        : 'Hoàn thành'}
                  </span>
                </div>
                <div className="flex items-baseline justify-between font-mono text-sm">
                  <span>
                    Còn lại:{' '}
                    <strong className="text-emerald-400 text-xl">{enr.sessionsRemaining}</strong> /{' '}
                    {enr.sessionsTotal} buổi
                  </span>
                  {enr.expiresAt ? (
                    <span className="text-xs text-slate-400">Hạn: {enr.expiresAt}</span>
                  ) : null}
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                </div>
                {enr.paymentStatus !== 'confirmed' && enr.transferCode ? (
                  <Link
                    href={`/thanh-toan/${enr.transferCode}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:underline pt-1"
                  >
                    <QrCode className="w-3.5 h-3.5" /> Bấm mở mã VietQR thanh toán ({enr.transferCode})
                  </Link>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {/* 4 Tabs của Học viên */}
      <div className="inline-flex flex-wrap p-1.5 rounded-2xl bg-slate-200/70 gap-1">
        {[
          { id: 'schedule', label: 'Lịch tập 90p', icon: <Calendar className="w-4 h-4" /> },
          { id: 'progress', label: 'Nhật ký tiến độ', icon: <TrendingDown className="w-4 h-4" /> },
          { id: 'plan', label: 'Giáo án & Dinh dưỡng', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'checkin', label: 'Check-in tuần', icon: <ClipboardCheck className="w-4 h-4" /> },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as 'schedule' | 'progress' | 'plan' | 'checkin')}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer ${
              tab === item.id ? 'bg-slate-950 text-white' : 'text-slate-700'
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: LỊCH TẬP & TỰ DỜI LỊCH >= 4 GIỜ */}
      {tab === 'schedule' ? (
        <div className="space-y-3">
          {bundle.sessions.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              Chưa có buổi tập nào được xếp lịch. Coach Thành Đạt sẽ cập nhật lịch tập cho bạn ngay sau khi thống nhất khung giờ!
            </div>
          ) : (
            bundle.sessions.map((s) => {
              const rule = canRescheduleSession(new Date(s.startsAt));
              const isEditing = rescheduleId === s.id;
              return (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-950 text-emerald-400">
                          {formatVN(s.startsAt)}
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          ({s.durationMinutes} phút)
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                          {s.status === 'scheduled'
                            ? 'Sắp tới'
                            : s.status === 'done'
                              ? 'Đã hoàn thành'
                              : s.status}
                        </span>
                      </div>
                      {s.coachNote ? <p className="text-xs text-slate-500">{s.coachNote}</p> : null}
                    </div>

                    {s.status === 'scheduled' ? (
                      rule.allowed ? (
                        <button
                          type="button"
                          onClick={() => setRescheduleId(isEditing ? null : s.id)}
                          className="px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-bold self-start cursor-pointer"
                        >
                          {isEditing ? 'Đóng' : 'Tự dời lịch (≥4h)'}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Đã dưới 4 giờ trước buổi tập (nhắn Zalo Đạt nếu khẩn cấp)
                        </span>
                      )
                    ) : null}
                  </div>

                  {isEditing ? (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2.5">
                      <input
                        type="date"
                        value={newDateYmd}
                        onChange={(e) => setNewDateYmd(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      />
                      <select
                        value={newSlotIdx}
                        onChange={(e) => setNewSlotIdx(Number(e.target.value))}
                        className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono"
                      >
                        {STANDARD_VN_SLOTS.map((sl, idx) => (
                          <option key={sl.label} value={idx}>
                            {sl.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleRescheduleSubmit(s.id)}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Xác nhận giờ mới
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      ) : null}

      {/* TAB 2: NHẬT KÝ TIẾN ĐỘ & BIỂU ĐỒ */}
      {tab === 'progress' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ProgressChart title="Biểu đồ Cân nặng" unit="kg" color="#059669" points={weightPoints} />
            <ProgressChart title="Biểu đồ Vòng eo" unit="cm" color="#0284c7" points={waistPoints} />
          </div>

          <form
            onSubmit={handleAddProgress}
            className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
          >
            <div className="font-extrabold text-base text-slate-950 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600" />
              Cập Nhật Chỉ Số Hôm Nay
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="date"
                required
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
              />
              <input
                type="number"
                step="0.1"
                placeholder="Cân nặng sáng đói (kg)"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
              />
              <input
                type="number"
                step="0.1"
                placeholder="Vòng eo ngang rốn (cm)"
                value={waistCm}
                onChange={(e) => setWaistCm(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-mono"
              />
            </div>
            <input
              type="text"
              placeholder="Ghi chú (VD: cảm thấy người nhẹ hơn, ngủ đủ giấc...)"
              value={logNotes}
              onChange={(e) => setLogNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
            />
            <div className="text-xs text-slate-600">
              <label className="block font-bold mb-1">Ảnh tiến độ riêng tư (Tùy chọn, tối đa 5MB):</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                className="text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-3 rounded-xl bg-slate-950 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              Lưu Chỉ Số Tiến Độ
            </button>
          </form>
        </div>
      ) : null}

      {/* TAB 3: GIÁO ÁN & DINH DƯỠNG */}
      {tab === 'plan' ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6">
          {!bundle.plan ? (
            <p className="text-sm text-slate-500">
              Coach Thành Đạt đang hoàn thiện mục tiêu Calo/Macro và giáo án cá nhân cho bạn.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-950 text-white">
                  <div className="text-[11px] text-slate-400">Calo mục tiêu</div>
                  <div className="font-mono text-xl font-extrabold text-emerald-400 mt-0.5">
                    {bundle.plan.tdeeTargetKcal || '—'} kcal
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Đạm (Protein)</div>
                  <div className="font-mono text-lg font-extrabold text-slate-950">
                    {bundle.plan.proteinG || '—'}g
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Tinh bột (Carbs)</div>
                  <div className="font-mono text-lg font-extrabold text-slate-950">
                    {bundle.plan.carbsG || '—'}g
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[11px] text-slate-500">Chất béo (Fat)</div>
                  <div className="font-mono text-lg font-extrabold text-slate-950">
                    {bundle.plan.fatG || '—'}g
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-slate-950">Giáo Án Tập Theo Tuần</h3>
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200 leading-relaxed">
                  {bundle.plan.workoutPlanText || 'Chưa cập nhật.'}
                </pre>
              </div>

              <div className="space-y-2">
                <h3 className="text-base font-extrabold text-slate-950">Hướng Dẫn Dinh Dưỡng</h3>
                <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200 leading-relaxed">
                  {bundle.plan.nutritionPlanText || 'Chưa cập nhật.'}
                </pre>
              </div>
            </>
          )}
        </div>
      ) : null}

      {/* TAB 4: CHECK-IN TUẦN & CHIA SẺ ĐÁNH GIÁ THẬT */}
      {tab === 'checkin' ? (
        <div className="space-y-6">
          <form
            onSubmit={handleCheckinSubmit}
            className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-slate-950">Form Check-in Cuối Tuần (60 giây)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Giấc ngủ TB: {sleepHours}h/đêm</div>
                <input
                  type="range"
                  min={4}
                  max={10}
                  step={0.5}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Năng lượng: {energyScore}/5</div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={energyScore}
                  onChange={(e) => setEnergyScore(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs font-bold text-slate-700">Bám ăn uống: {adherenceScore}/5</div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={adherenceScore}
                  onChange={(e) => setAdherenceScore(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </div>
            </div>
            <input
              type="text"
              placeholder="Tiến bộ mức tạ tuần này (VD: Squat lên thêm 5kg, kéo lưng đỡ mỏi vai...)"
              value={strengthNotes}
              onChange={(e) => setStrengthNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm"
            />
            <input
              type="text"
              placeholder="Khó khăn gặp phải (VD: đi tiệc 2 tối, ngủ muộn chạy deadline...)"
              value={challenges}
              onChange={(e) => setChallenges(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Gửi Check-in Tuần Cho Thành Đạt
            </button>
          </form>

          {bundle.weeklyCheckins.length > 0 ? (
            <div className="space-y-3">
              <div className="text-sm font-extrabold text-slate-900">Lịch Sử Check-in &amp; Phản Hồi Từ Coach</div>
              {bundle.weeklyCheckins.map((ck) => (
                <div key={ck.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2 text-xs">
                  <div className="font-mono font-bold text-slate-500">
                    Tuần {ck.weekStartDate} • Ngủ {ck.sleepHoursAvg}h • Năng lượng {ck.energyScore}/5 • Dinh dưỡng {ck.adherenceScore}/5
                  </div>
                  {ck.strengthNotes ? <p className="text-slate-700"><strong>Sức mạnh:</strong> {ck.strengthNotes}</p> : null}
                  {ck.challenges ? <p className="text-slate-700"><strong>Khó khăn:</strong> {ck.challenges}</p> : null}
                  {ck.coachFeedback ? (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                      <strong>Phản hồi từ Thành Đạt:</strong> {ck.coachFeedback}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {/* Form Gửi Đánh Giá Thật Có Xin Phép (P4.1) */}
          <form
            onSubmit={handleTestimonialSubmit}
            className="bg-slate-950 text-white rounded-3xl p-6 space-y-4"
          >
            <div className="font-extrabold text-base flex items-center gap-2 text-emerald-400">
              <MessageSquarePlus className="w-5 h-5" />
              Gửi Cảm Nhận Thực Tế Sau Quá Trình Tập (Tùy chọn)
            </div>
            <input
              type="text"
              required
              placeholder="Công việc / Vai trò (VD: Nhân viên IT / Sinh viên năm 3)"
              value={reviewRole}
              onChange={(e) => setReviewRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs sm:text-sm text-white outline-none"
            />
            <textarea
              rows={3}
              required
              placeholder="Chia sẻ trải nghiệm thực tế của bạn khi đồng hành 1:1 cùng Thành Đạt..."
              value={reviewContent}
              onChange={(e) => setReviewContent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-xs sm:text-sm text-white outline-none"
            />
            <label className="flex items-start gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={reviewConsent}
                onChange={(e) => setReviewConsent(e.target.checked)}
                className="mt-0.5 accent-emerald-500"
              />
              <span>
                Tôi xác nhận đây là trải nghiệm thật của mình và đồng ý cho ProCoaching hiển thị công khai trên website.
              </span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer"
            >
              Gửi Chia Sẻ Thực Tế
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
