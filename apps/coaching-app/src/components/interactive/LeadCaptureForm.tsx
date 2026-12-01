'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { CheckCircle2, Loader2, MapPin, MessageCircle, Send, Sparkles, Tag, X } from 'lucide-react';
import { COACHING_TIERS, PackageId, PT_PROFILE } from '@/data/pt-profile';
import { useFunnel } from '@/context/FunnelContext';
import { Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';
import { TurnstileWidget } from '@/components/interactive/TurnstileWidget';
import { trackConversionEvent } from '@/lib/analytics';
import { buildPortfolioUrl } from '@/lib/portfolio-url';
import { normalizeVietnamesePhone, VIETNAMESE_PHONE_REGEX } from '@/lib/validation';

interface LeadCaptureFormProps {
  defaultSegment?: 'office' | 'student';
  embedded?: boolean;
}

export function LeadCaptureForm({
  defaultSegment = 'office',
  embedded = false,
}: LeadCaptureFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedPackageId, selectedSegment, diagnostic, utm, setSelection, clearDiagnostic } =
    useFunnel();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [segment, setSegment] = useState<'office' | 'student'>(defaultSegment);
  const [packageChoice, setPackageChoice] = useState<PackageId>('goi-cuu-non');
  const [goalNote, setGoalNote] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState<{
    checking: boolean;
    valid?: boolean;
    message?: string;
    verifiedCode?: string;
  }>({ checking: false });
  const [consentGiven, setConsentGiven] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (selectedSegment === 'office' || selectedSegment === 'student') {
      setSegment(selectedSegment);
    }
  }, [selectedSegment]);

  useEffect(() => {
    if (selectedPackageId) {
      setPackageChoice(selectedPackageId);
    }
  }, [selectedPackageId]);

  const chosenTier = COACHING_TIERS.find((t) => t.id === packageChoice);

  const handleCheckPromo = async () => {
    const trimmed = promoCode.trim().toUpperCase();
    if (!trimmed) {
      setPromoStatus({ checking: false });
      return;
    }
    setPromoStatus({ checking: true });
    try {
      const res = await fetch(`/api/promo/validate?code=${encodeURIComponent(trimmed)}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (data.valid) {
        const discountLabel =
          data.discountType === 'percent'
            ? `giảm ${Math.min(50, Number(data.discountValue))}%`
            : `giảm ${Number(data.discountValue).toLocaleString('vi-VN')}đ`;
        setPromoStatus({
          checking: false,
          valid: true,
          verifiedCode: data.code || trimmed,
          message: `Áp dụng mã ${data.code || trimmed} thành công (${discountLabel}${
            data.description ? ` — ${data.description}` : ''
          }).`,
        });
      } else {
        setPromoStatus({
          checking: false,
          valid: false,
          message: data.error || 'Mã ưu đãi không hợp lệ.',
        });
      }
    } catch {
      setPromoStatus({
        checking: false,
        valid: false,
        message: 'Không thể kiểm tra mã lúc này.',
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setErrorMsg('');

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg('Vui lòng nhập họ tên hoặc tên gọi của bạn (ít nhất 2 ký tự).');
      return;
    }

    const normalizedPhone = normalizeVietnamesePhone(phone);
    if (!VIETNAMESE_PHONE_REGEX.test(normalizedPhone)) {
      setErrorMsg('Vui lòng nhập số điện thoại Zalo hợp lệ gồm 10 chữ số (VD: 0962708054).');
      return;
    }

    if (!consentGiven) {
      setErrorMsg('Vui lòng tích chọn đồng ý Chính sách bảo mật dữ liệu trước khi gửi.');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const payload = {
        fullName,
        phone,
        segment,
        selectedPackageId: packageChoice,
        goalNote,
        diagnosticSummary: diagnostic?.summary || '',
        sourcePage: utm.initialLandingPage || pathname || '/dang-ky',
        utmSource: utm.utmSource,
        utmMedium: utm.utmMedium,
        utmCampaign: utm.utmCampaign,
        promoCodeUsed: promoStatus.valid
          ? promoStatus.verifiedCode || promoCode.trim().toUpperCase()
          : promoCode.trim().toUpperCase(),
        consentGiven: true as const,
        turnstileToken,
        websiteUrl,
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Vui lòng kiểm tra lại thông tin đăng ký.');
        submittingRef.current = false;
        setIsSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          'pt_latest_lead_v1',
          JSON.stringify({
            fullName: fullName.trim(),
            segment,
            preferredTime: chosenTier
              ? `${chosenTier.name} (${
                  segment === 'student' ? chosenTier.studentPrice : chosenTier.standardPrice
                })`
              : 'Tư vấn gói tập 1:1',
            packageName: chosenTier?.name || '',
            diagnosticSummary: diagnostic?.summary || '',
            goalNote: goalNote.trim(),
            delivered: Boolean(data.delivered),
          }),
        );
      } catch {
        // Bỏ qua nếu trình duyệt chặn storage
      }

      trackConversionEvent('Lead', {
        value: chosenTier
          ? segment === 'student'
            ? chosenTier.studentPriceVnd
            : chosenTier.priceVnd
          : undefined,
        currency: 'VND',
        content_name: chosenTier?.name,
        segment,
      });

      router.push('/cam-on');
    } catch {
      setErrorMsg(
        `Lỗi kết nối mạng. Bạn vui lòng bấm nhắn trực tiếp Zalo ${PT_PROFILE.displayPhone} bên dưới nhé!`,
      );
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const formCardBody = (
    <>
          <div className="flex items-center gap-3.5 pb-6 border-b border-slate-100">
            <div className="relative w-12 h-12 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
              <Image
                src={PT_PROFILE.avatarImage}
                alt={PT_PROFILE.fullName}
                fill
                sizes="48px"
                className="object-cover object-center"
              />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Đăng Ký Tập 1:1 Cùng {PT_PROFILE.shortName}
              </h2>
              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                {PT_PROFILE.address}
              </p>
            </div>
          </div>

          {diagnostic ? (
            <div className="mt-5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2 text-xs text-emerald-900">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{diagnostic.summary}</span>
              </div>
              <button
                type="button"
                onClick={clearDiagnostic}
                className="text-emerald-700 p-0.5 cursor-pointer"
                aria-label="Xóa chỉ số đính kèm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4"
            noValidate
            aria-describedby={errorMsg ? 'lead-form-error' : undefined}
          >
            <div className="hidden" aria-hidden="true">
              <label htmlFor="hp-website">Website</label>
              <input
                id="hp-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="lead-fullname" className="sr-only">
                  Họ và tên của bạn
                </label>
                <input
                  id="lead-fullname"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder="Họ và tên của bạn *"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-medium text-slate-900"
                />
              </div>

              <div>
                <label htmlFor="lead-phone" className="sr-only">
                  Số điện thoại Zalo
                </label>
                <input
                  id="lead-phone"
                  name="tel"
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
                  className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-mono font-semibold text-slate-900"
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
                className={`py-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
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
                className={`py-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  segment === 'student'
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Sinh Viên (-20%)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {COACHING_TIERS.map((t) => {
                const active = packageChoice === t.id;
                const displayPrice = segment === 'student' ? t.studentPrice : t.standardPrice;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setPackageChoice(t.id);
                      setSelection({ packageId: t.id });
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/70 ring-1 ring-emerald-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-extrabold text-slate-900">{t.name}</div>
                    <div className="font-mono text-xs font-bold text-emerald-700 mt-0.5">
                      {displayPrice} • {t.sessionsCount} buổi
                    </div>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="lead-goal" className="sr-only">
                Mục tiêu tập luyện ngắn gọn
              </label>
              <input
                id="lead-goal"
                type="text"
                placeholder="Mục tiêu ngắn gọn (VD: muốn giảm mỡ bụng, tập khung 18h...)"
                value={goalNote}
                onChange={(e) => setGoalNote(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm text-slate-900"
              />
            </div>

            {/* P4.5: Mã ưu đãi / Mã giới thiệu bạn bè (tùy chọn) */}
            <div className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <label htmlFor="lead-promo" className="sr-only">
                    Mã ưu đãi hoặc mã giới thiệu bạn bè (không bắt buộc)
                  </label>
                  <input
                    id="lead-promo"
                    type="text"
                    placeholder="Mã ưu đãi / giới thiệu"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value.toUpperCase());
                      if (promoStatus.message) setPromoStatus({ checking: false });
                    }}
                    className="w-full pl-10 pr-3 py-3 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-xs sm:text-sm font-mono uppercase text-slate-900"
                  />
                </div>
                <button
                  type="button"
                  disabled={!promoCode.trim() || promoStatus.checking}
                  onClick={handleCheckPromo}
                  className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-800 text-xs font-bold shrink-0 cursor-pointer"
                >
                  {promoStatus.checking ? 'Đang kiểm...' : 'Áp dụng'}
                </button>
              </div>
              {promoStatus.message ? (
                <p
                  className={`text-xs font-semibold flex items-center gap-1.5 px-1 ${
                    promoStatus.valid ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {promoStatus.valid ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : null}
                  {promoStatus.message}
                </p>
              ) : null}
            </div>

            {/* Tích chọn đồng ý xử lý dữ liệu theo Nghị định 13/2023/NĐ-CP */}
            <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => {
                  setConsentGiven(e.target.checked);
                  if (errorMsg) setErrorMsg('');
                }}
                className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-emerald-600 shrink-0"
              />
              <span>
                Tôi đồng ý cung cấp thông tin liên hệ và chỉ số tham khảo để{' '}
                <strong>{PT_PROFILE.brandName}</strong> tư vấn gói tập theo{' '}
                <a
                  href={buildPortfolioUrl('/chinh-sach-bao-mat')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 font-semibold underline underline-offset-2"
                >
                  Chính sách bảo mật
                </a>
                .
              </span>
            </label>

            <TurnstileWidget onToken={setTurnstileToken} />

            {errorMsg ? (
              <div
                id="lead-form-error"
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold space-y-2"
              >
                <div>{errorMsg}</div>
                <a
                  href={`https://zalo.me/${PT_PROFILE.zaloPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-800 underline font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Nhắn trực tiếp Zalo {PT_PROFILE.displayPhone}
                </a>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-emerald-600 disabled:opacity-60 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Đang xử lý...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Hoàn Tất Đăng Ký Tập 1:1
                </>
              )}
            </button>
          </form>
    </>
  );

  if (embedded) {
    return (
      <div
        id="dang-ky-tu-van"
        className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm"
      >
        {formCardBody}
      </div>
    );
  }

  return (
    <Scroll3DSection id="dang-ky-tu-van" className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <Tilt3DCard
          intensity={6}
          className="rounded-[2.25rem] bg-white border border-slate-200 p-6 sm:p-10 shadow-2xl shadow-slate-900/10"
        >
          {formCardBody}
        </Tilt3DCard>
      </div>
    </Scroll3DSection>
  );
}
