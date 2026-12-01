'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { getPortfolioBaseUrl } from '@/lib/portfolio-url';
import { Tilt3DCard } from '@/components/motion/Motion3D';

interface StoredLeadSummary {
  fullName: string;
  segment: 'office' | 'student';
  preferredTime: string;
  packageName: string;
  diagnosticSummary: string;
  goalNote: string;
  delivered?: boolean;
}

export function ThankYouClient() {
  const [lead, setLead] = useState<StoredLeadSummary | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('pt_latest_lead_v1');
      if (raw) {
        setLead(JSON.parse(raw) as StoredLeadSummary);
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }, []);

  const segmentLabel = lead?.segment === 'student' ? 'Sinh viên (-20%)' : 'Dân văn phòng';

  const prefilledZaloGreeting = lead
    ? `Chào anh Thành Đạt, mình là ${lead.fullName} (${segmentLabel}) vừa đăng ký trên web ProCoaching. Mình quan tâm [${lead.preferredTime}].${
        lead.diagnosticSummary ? ` Chỉ số tham khảo: ${lead.diagnosticSummary}.` : ''
      }${lead.goalNote ? ` Mục tiêu: ${lead.goalNote}.` : ''} Nhờ anh tư vấn lịch tập 1:1 giúp mình nhé!`
    : `Chào anh Thành Đạt, mình vừa xem thông tin trên website ProCoaching và muốn tư vấn lịch tập 1:1. Nhờ anh hỗ trợ giúp mình nhé!`;

  const zaloUrl = `https://zalo.me/${PT_PROFILE.zaloPhone}`;
  const serverDelivered = Boolean(lead?.delivered);

  const handleCopyAndOpenZalo = async () => {
    try {
      await navigator.clipboard.writeText(prefilledZaloGreeting);
      setCopied(true);
      setTimeout(() => setCopied(false), 4000);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
    window.open(zaloUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="py-14 md:py-24 px-4 sm:px-6 min-h-[80vh] flex items-center">
      <div className="max-w-xl mx-auto w-full">
        <Tilt3DCard
          intensity={7}
          className="bg-white rounded-[2.25rem] p-7 sm:p-10 border border-slate-200 shadow-2xl space-y-6"
        >
          <div className="flex items-center justify-between">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div className="relative w-12 h-12 rounded-full overflow-hidden border border-slate-200">
              <Image
                src={PT_PROFILE.avatarImage}
                alt={PT_PROFILE.fullName}
                fill
                sizes="48px"
                className="object-cover object-center"
              />
            </div>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950">
              {serverDelivered
                ? `Đã gửi hồ sơ tới ${PT_PROFILE.fullName}!`
                : `Hồ sơ của ${lead?.fullName || 'bạn'} đã sẵn sàng!`}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 leading-relaxed">
              {serverDelivered
                ? `Chính mình sẽ trực tiếp xem thông tin và nhắn Zalo phản hồi cho ${lead?.fullName || 'bạn'} trong ít phút tới.`
                : `Bấm nút bên dưới để sao chép tóm tắt vừa điền và gửi trực tiếp vào Zalo ${PT_PROFILE.displayPhone} của Thành Đạt để được xếp lịch ngay lập tức!`}
            </p>
          </div>

          <div className="rounded-3xl bg-slate-950 text-white p-5 sm:p-6 space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              {serverDelivered
                ? 'Hoặc chủ động nhắn Zalo ngay không cần chờ'
                : 'Bước cuối: Bấm Copy & Mở Zalo gửi cho Thành Đạt'}
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed font-mono">
              {prefilledZaloGreeting}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={handleCopyAndOpenZalo}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                Copy &amp; Mở Zalo ({PT_PROFILE.displayPhone})
              </button>

              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(prefilledZaloGreeting);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 3000);
                }}
                className="py-3.5 px-4 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copied ? 'Đã copy' : 'Copy chữ'}
              </button>
            </div>

            <a
              href={PT_PROFILE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 border border-white/10 transition-colors"
            >
              Hoặc nhắn qua Facebook chính chủ {PT_PROFILE.fullName}
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            </a>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
            <a
              href={getPortfolioBaseUrl()}
              className="inline-flex items-center gap-1.5 font-bold text-slate-800 hover:text-emerald-700"
            >
              <ArrowLeft className="w-4 h-4" />
              Về trang Portfolio
            </a>
            <span>100 Bàu Bàng, Thủ Dầu Một</span>
          </div>
        </Tilt3DCard>
      </div>
    </section>
  );
}
