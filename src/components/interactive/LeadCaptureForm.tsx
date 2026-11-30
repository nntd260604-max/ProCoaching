'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Loader2, MapPin, Send, Sparkles, X } from 'lucide-react';
import { COACHING_TIERS, PT_PROFILE } from '@/data/pt-profile';
import { useFunnel } from '@/context/FunnelContext';
import { Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

interface LeadCaptureFormProps {
  defaultSegment?: 'office' | 'student';
}

export function LeadCaptureForm({ defaultSegment = 'office' }: LeadCaptureFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedPackageId, selectedSegment, diagnostic, utm, clearDiagnostic } = useFunnel();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [segment, setSegment] = useState<'office' | 'student'>(defaultSegment);
  const [packageChoice, setPackageChoice] = useState<string>('goi-cuu-non');
  const [goalNote, setGoalNote] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const payload = {
        fullName,
        phone,
        segment,
        coachingMode: 'offline-1on1' as const,
        preferredTime:
          segment === 'student' ? 'Áp dụng ưu đãi Sinh viên (-20%)' : 'Lịch linh hoạt Dân văn phòng',
        goalNote,
        selectedPackageId: packageChoice,
        diagnosticSummary: diagnostic?.summary || '',
        sourcePage: pathname || '/',
        utmSource: utm.utmSource,
        utmMedium: utm.utmMedium,
        utmCampaign: utm.utmCampaign,
        websiteUrl,
      };

      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Vui lòng kiểm tra lại số điện thoại.');
        setIsSubmitting(false);
        return;
      }

      try {
        sessionStorage.setItem(
          'pt_latest_lead_v1',
          JSON.stringify({
            fullName: fullName.trim(),
            segment,
            coachingMode: 'offline-1on1',
            preferredTime: chosenTier
              ? `${chosenTier.name} (${
                  segment === 'student' ? chosenTier.studentPrice : chosenTier.standardPrice
                })`
              : 'Tư vấn gói tập 1:1',
            packageName: chosenTier?.name || '',
            diagnosticSummary: diagnostic?.summary || '',
            goalNote: goalNote.trim(),
          }),
        );
      } catch {
        // Bỏ qua nếu không lưu được sessionStorage
      }

      router.push('/cam-on');
    } catch {
      setErrorMsg('Lỗi kết nối. Bạn vui lòng nhắn trực tiếp Zalo 0962.708.054 nhé!');
      setIsSubmitting(false);
    }
  };

  return (
    <Scroll3DSection id="dang-ky-tu-van" className="py-16 md:py-24 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <Tilt3DCard
          intensity={6}
          className="rounded-[2.25rem] bg-white border border-slate-200 p-6 sm:p-10 shadow-2xl shadow-slate-900/10"
        >
          {/* Đầu form có mặt chính chủ Ngô Nguyễn Thành Đạt */}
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
                Đăng Ký Tập 1:1 Cùng Thành Đạt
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
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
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
              <input
                type="text"
                required
                placeholder="Họ và tên của bạn *"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-medium text-slate-900"
              />
              <input
                type="tel"
                inputMode="tel"
                required
                placeholder="Số điện thoại Zalo *"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm font-mono font-semibold text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setSegment('office')}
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
                onClick={() => setSegment('student')}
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
                    onClick={() => setPackageChoice(t.id)}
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

            <input
              type="text"
              placeholder="Mục tiêu ngắn gọn (VD: muốn giảm 5kg mỡ bụng, tập khung 18h...)"
              value={goalNote}
              onChange={(e) => setGoalNote(e.target.value)}
              className="w-full px-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-600 outline-none text-sm text-slate-900"
            />

            {errorMsg ? (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-emerald-600 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Đang gửi...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Hoàn Tất Đăng Ký Tập 1:1
                </>
              )}
            </button>
          </form>
        </Tilt3DCard>
      </div>
    </Scroll3DSection>
  );
}
