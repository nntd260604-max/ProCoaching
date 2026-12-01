'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, Clock, Loader2, MapPin, Send } from 'lucide-react';
import { COACHING_TIERS, PackageId, PT_PROFILE } from '@/data/pt-profile';
import { useFunnel } from '@/context/FunnelContext';
import type { SlotCandidate } from '@/lib/booking-rules';
import { TurnstileWidget } from '@/components/interactive/TurnstileWidget';
import { trackConversionEvent } from '@/lib/analytics';
import { buildPortfolioUrl } from '@/lib/portfolio-url';
import { normalizeVietnamesePhone, VIETNAMESE_PHONE_REGEX } from '@/lib/validation';

const VN_DAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function buildNext14DaysVN(): { ymd: string; dayLabel: string; shortDate: string; isSun: boolean }[] {
  const list: { ymd: string; dayLabel: string; shortDate: string; isSun: boolean }[] = [];
  const now = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000 + 7 * 60 * 60 * 1000);
    const ymd = d.toISOString().slice(0, 10);
    const dow = d.getUTCDay();
    const dayNum = String(d.getUTCDate()).padStart(2, '0');
    const monNum = String(d.getUTCMonth() + 1).padStart(2, '0');
    list.push({
      ymd,
      dayLabel: VN_DAYS[dow],
      shortDate: `${dayNum}/${monNum}`,
      isSun: dow === 0,
    });
  }
  return list;
}

interface BookingCalendarClientProps {
  embedded?: boolean;
}

export function BookingCalendarClient({ embedded = false }: BookingCalendarClientProps) {
  const router = useRouter();
  const { selectedPackageId, selectedSegment, diagnostic, setSelection } = useFunnel();
  const days = useMemo(() => buildNext14DaysVN(), []);
  const firstOpenDay = useMemo(() => days.find((d) => !d.isSun)?.ymd || days[0].ymd, [days]);

  const [selectedDate, setSelectedDate] = useState<string>(firstOpenDay);
  const [slots, setSlots] = useState<SlotCandidate[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(true);
  const [selectedSlot, setSelectedSlot] = useState<SlotCandidate | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [segment, setSegment] = useState<'office' | 'student'>(selectedSegment);
  const [packageId, setPackageId] = useState<PackageId>(selectedPackageId);
  const [note, setNote] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    setSegment(selectedSegment);
  }, [selectedSegment]);

  useEffect(() => {
    setPackageId(selectedPackageId);
  }, [selectedPackageId]);

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    setSelectedSlot(null);

    fetch(`/api/bookings?date=${encodeURIComponent(selectedDate)}`, { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setSlots(Array.isArray(data.slots) ? data.slots : []);
      })
      .catch(() => {
        if (active) setSlots([]);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setErrorMsg('');

    if (!selectedSlot) {
      setErrorMsg('Vui lòng chọn 1 khung giờ trống 90 phút trước khi xác nhận.');
      return;
    }
    if (fullName.trim().length < 2) {
      setErrorMsg('Vui lòng nhập họ tên của bạn (ít nhất 2 ký tự).');
      return;
    }
    if (!VIETNAMESE_PHONE_REGEX.test(normalizeVietnamesePhone(phone))) {
      setErrorMsg('Vui lòng nhập số điện thoại Zalo 10 chữ số hợp lệ (VD: 0962708054).');
      return;
    }
    if (!consentGiven) {
      setErrorMsg('Vui lòng tích chọn đồng ý Chính sách bảo mật dữ liệu.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          segment,
          selectedPackageId: packageId,
          startsAtIso: selectedSlot.startsAtIso,
          note: [diagnostic?.summary ? `[Chỉ số] ${diagnostic.summary}` : '', note.trim()]
            .filter(Boolean)
            .join(' | '),
          consentGiven: true,
          turnstileToken,
          websiteUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Không thể đặt lịch lúc này.');
        submittingRef.current = false;
        setSubmitting(false);
        return;
      }

      const tier = COACHING_TIERS.find((t) => t.id === packageId);
      try {
        sessionStorage.setItem(
          'pt_latest_lead_v1',
          JSON.stringify({
            fullName: fullName.trim(),
            segment,
            preferredTime: `Lịch hẹn ${selectedDate} (${selectedSlot.labelVN}) • ${
              tier?.name || 'Gói 1:1'
            }`,
            packageName: tier?.name || '',
            diagnosticSummary: '',
            goalNote: note.trim(),
            delivered: Boolean(data.delivered),
          }),
        );
      } catch {
        // Bỏ qua nếu trình duyệt chặn storage
      }

      trackConversionEvent('Schedule', {
        value: tier ? (segment === 'student' ? tier.studentPriceVnd : tier.priceVnd) : undefined,
        currency: 'VND',
        content_name: tier?.name,
        segment,
      });

      router.push('/cam-on');
    } catch {
      setErrorMsg(`Lỗi kết nối. Bạn vui lòng nhắn Zalo ${PT_PROFILE.displayPhone} nhé!`);
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const calendarCard = (
    <div
      className={
        embedded
          ? 'bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-7'
          : 'bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-8 shadow-xl space-y-8'
      }
    >
          {/* Bước 1: Chọn Ngày */}
          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Bước 1 · Chọn ngày (14 ngày tới)
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {days.map((d) => {
                const active = selectedDate === d.ymd;
                return (
                  <button
                    key={d.ymd}
                    type="button"
                    onClick={() => setSelectedDate(d.ymd)}
                    className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-950 border-slate-950 text-white shadow-sm'
                        : d.isSun
                          ? 'bg-slate-50 border-slate-200 text-slate-400'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-emerald-500'
                    }`}
                  >
                    <div className="text-[11px] font-bold">{d.dayLabel}</div>
                    <div className="font-mono text-xs font-extrabold mt-0.5">{d.shortDate}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bước 2: Chọn Khung Giờ 90 Phút */}
          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-emerald-600" />
              Bước 2 · Chọn khung giờ trống (90 phút/buổi)
            </div>

            {loadingSlots ? (
              <div className="py-8 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin" /> Đang tải khung giờ trống...
              </div>
            ) : slots.length === 0 ? (
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-center text-sm text-slate-500">
                Ngày này Coach nghỉ hoặc chưa mở lịch. Bạn vui lòng chọn ngày khác (Thứ 2 – Thứ 7).
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {slots.map((slot) => {
                  const isChosen = selectedSlot?.startsAtIso === slot.startsAtIso;
                  return (
                    <button
                      key={slot.startsAtIso}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-3 px-3 rounded-2xl border text-xs sm:text-sm font-mono font-bold transition-all ${
                        !slot.available
                          ? 'bg-slate-50 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                          : isChosen
                            ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm cursor-pointer'
                            : 'bg-white border-slate-200 text-slate-900 hover:border-emerald-500 cursor-pointer'
                      }`}
                    >
                      <div>{slot.labelVN}</div>
                      {!slot.available ? (
                        <div className="font-sans text-[10px] font-normal no-underline mt-0.5">
                          {slot.reason === 'booked' ? 'Đã có lịch' : 'Đã qua'}
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Bước 3: Điền thông tin xác nhận */}
          <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t border-slate-100" noValidate>
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Bước 3 · Thông tin xác nhận lịch hẹn
            </div>

            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="bk-name" className="sr-only">
                  Họ và tên
                </label>
                <input
                  id="bk-name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Họ và tên của bạn *"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm"
                />
              </div>
              <div>
                <label htmlFor="bk-phone" className="sr-only">
                  Số điện thoại Zalo
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder="Số điện thoại Zalo *"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-mono font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSegment('office');
                  setSelection({ segment: 'office' });
                }}
                className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  segment === 'office'
                    ? 'bg-slate-950 border-slate-950 text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Dân Văn Phòng
              </button>
              <button
                type="button"
                onClick={() => {
                  setSegment('student');
                  setSelection({ segment: 'student' });
                }}
                className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                  segment === 'student'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Sinh Viên (-20%)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COACHING_TIERS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setPackageId(t.id);
                    setSelection({ packageId: t.id });
                  }}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    packageId === t.id
                      ? 'border-emerald-600 bg-emerald-50/70'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">{t.name}</div>
                  <div className="font-mono text-xs text-emerald-700 font-bold">
                    {segment === 'student' ? t.studentPrice : t.standardPrice} ({t.sessionsCount} buổi)
                  </div>
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Ghi chú ngắn (tình trạng khớp, mục tiêu...)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm"
            />

            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => {
                  setConsentGiven(e.target.checked);
                  if (errorMsg) setErrorMsg('');
                }}
                className="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0"
              />
              <span>
                Tôi đồng ý cung cấp thông tin để {PT_PROFILE.brandName} xác nhận lịch hẹn theo{' '}
                <a
                  href={buildPortfolioUrl('/chinh-sach-bao-mat')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 font-semibold underline"
                >
                  Chính sách bảo mật
                </a>
                .
              </span>
            </label>

            <TurnstileWidget onToken={setTurnstileToken} />

            {errorMsg ? (
              <div role="alert" className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-emerald-600 disabled:opacity-60 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Đang giữ lịch...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  {selectedSlot
                    ? `Xác Nhận Giữ Lịch ${selectedSlot.labelVN} (${selectedDate})`
                    : 'Xác Nhận Đặt Lịch Tư Vấn 1:1'}
                </>
              )}
            </button>
          </form>
        </div>
  );

  if (embedded) {
    return calendarCard;
  }

  return (
    <section className="py-12 md:py-16 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Calendar className="w-3.5 h-3.5" /> Đặt Lịch Trực Tiếp 1:1 • 90 Phút
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            Chọn Khung Giờ Tập Thử &amp; Tư Vấn Cùng {PT_PROFILE.shortName}
          </h1>
          <p className="text-sm text-slate-600 inline-flex items-center justify-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
            {PT_PROFILE.address}
          </p>
        </div>

        {calendarCard}
      </div>
    </section>
  );
}
