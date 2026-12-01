import React from 'react';
import {
  Award,
  Clock,
  Dumbbell,
  Flame,
  GraduationCap,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';

interface HorizontalSloganBannerProps {
  direction?: 'left' | 'right';
  variant?: 'dark' | 'emerald';
}

const ITEMS = Array.from({ length: 10 });

/**
 * Banner chạy NGANG — chỉ hiển thị duy nhất câu Slogan "No Excuses - Just Lift"
 * Nâng cấp chữ viền rỗng (stroke) xen kẽ chữ đặc + hiệu ứng ánh sáng viền cao cấp.
 */
export function HorizontalSloganBanner({
  direction = 'left',
  variant = 'dark',
}: HorizontalSloganBannerProps) {
  const isDark = variant === 'dark';

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden select-none py-4 border-y marquee-hover-pause ${
        isDark
          ? 'bg-[#050914] text-white border-emerald-500/25 shadow-[0_0_40px_rgba(16,185,129,0.08)]'
          : 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 text-slate-950 border-emerald-300/60 shadow-[0_10px_35px_rgba(16,185,129,0.25)]'
      }`}
    >
      <div className={direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'}>
        {[0, 1].map((group) => (
          <div key={group} className="flex items-center shrink-0">
            {ITEMS.map((_, idx) => {
              const isOutline = idx % 2 === 1;
              return (
                <span
                  key={idx}
                  className="inline-flex items-center gap-7 px-5 shrink-0"
                >
                  <span
                    className={`font-mono text-sm sm:text-base font-black uppercase tracking-[0.26em] ${
                      isOutline
                        ? isDark
                          ? 'text-stroke-emerald'
                          : 'text-stroke-dark'
                        : isDark
                          ? 'text-white drop-shadow-[0_0_10px_rgba(16,185,129,0.35)]'
                          : 'text-slate-950'
                    }`}
                  >
                    {PT_PROFILE.slogan}
                  </span>
                  <span
                    className={`w-2 h-2 rotate-45 shrink-0 ${
                      isDark
                        ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]'
                        : 'bg-slate-950'
                    }`}
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Dải Ruy-băng Slogan Đôi Xoay Chéo (Dual-Angled Kinetic Ribbon) phong cách Portfolio Awwwards.
 * Chỉ hiển thị khẩu hiệu thương hiệu "No Excuses - Just Lift".
 */
export function DualAngledSloganRibbon() {
  return (
    <div
      aria-hidden="true"
      className="relative w-full overflow-hidden py-8 sm:py-10 bg-[#050914] select-none"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.16),transparent_68%)]" />

      {/* Dải nền chéo hướng lên */}
      <div className="-mx-8 -rotate-[1.6deg] bg-slate-900/90 border-y border-emerald-500/30 py-3.5 shadow-2xl">
        <div className="animate-marquee-right">
          {[0, 1].map((group) => (
            <div key={group} className="flex items-center shrink-0">
              {ITEMS.map((_, idx) => (
                <span key={idx} className="inline-flex items-center gap-8 px-6 shrink-0">
                  <span className="font-mono text-sm sm:text-base font-black uppercase tracking-[0.28em] text-stroke-emerald">
                    {PT_PROFILE.slogan}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Dải ánh kim xanh ngọc chéo ngược đè nổi phía trên */}
      <div className="-mx-8 -mt-4 sm:-mt-5 rotate-[1.4deg] bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 border-y border-white/50 py-4 shadow-[0_12px_40px_rgba(16,185,129,0.35)]">
        <div className="animate-marquee-left">
          {[0, 1].map((group) => (
            <div key={group} className="flex items-center shrink-0">
              {ITEMS.map((_, idx) => (
                <span key={idx} className="inline-flex items-center gap-8 px-6 shrink-0">
                  <span
                    className={`font-mono text-sm sm:text-lg font-black uppercase tracking-[0.28em] ${
                      idx % 2 === 1 ? 'text-stroke-dark' : 'text-slate-950'
                    }`}
                  >
                    {PT_PROFILE.slogan}
                  </span>
                  <span className="w-2.5 h-2.5 rotate-45 bg-slate-950" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const PROMO_ROW_1 = [
  {
    icon: 'flame',
    badge: 'ĐỀ XUẤT • 16 BUỔI',
    title: 'Gói Cừu Non 1:1 — 1.600.000đ',
    sub: '4 ngày/tuần · 90 phút/buổi · 100k/buổi',
    accent: 'from-emerald-400 to-teal-300',
    href: '#goi-huan-luyen',
  },
  {
    icon: 'award',
    badge: 'CHUYÊN SÂU • 24 BUỔI',
    title: 'Gói Sư Tử 1:1 — 2.280.000đ',
    sub: '6 ngày/tuần · 90 phút/buổi · Tối ưu 95k/buổi',
    accent: 'from-amber-300 to-emerald-300',
    href: '#goi-huan-luyen',
  },
  {
    icon: 'student',
    badge: 'TRỢ GIÁ ĐẶC BIỆT -20%',
    title: 'Ưu Đãi Sinh Viên Chỉ Từ 76.000đ/Buổi',
    sub: 'Gói Cừu Non 1.280k · Gói Sư Tử 1.824k (Xuất trình thẻ SV)',
    accent: 'from-cyan-300 to-emerald-400',
    href: '#goi-huan-luyen',
  },
  {
    icon: 'shield',
    badge: 'SCIENCE-BASED COACH',
    title: 'Ngô Nguyễn Thành Đạt • 3+ Năm Kinh Nghiệm',
    sub: 'Nutrition & Training Coach — Phương pháp đã kiểm chứng',
    accent: 'from-emerald-300 to-sky-300',
    href: '#nang-luc-chuyen-mon',
  },
] as const;

const PROMO_ROW_2 = [
  {
    icon: 'dumbbell',
    badge: 'CAM KẾT CHẤT LƯỢNG',
    title: '100% Kèm Riêng 1 Kèm 1 — Không Ghép Nhóm',
    sub: 'Toàn bộ 90 phút tập trung tối đa vào kỹ thuật của bạn',
    href: '#lo-trinh-90-phut',
  },
  {
    icon: 'clock',
    badge: 'LINH HOẠT DÂN VĂN PHÒNG',
    title: 'Chủ Động Dời Lịch Tập Trước 4 Giờ',
    sub: 'Tự dời lịch dễ dàng qua Web App Học Viên hoặc nhắn Zalo Đạt',
    href: buildCoachingAppUrl({ path: '/dang-ky', tab: 'schedule' }),
  },
  {
    icon: 'sparkles',
    badge: 'WEB APP HỌC VIÊN RIÊNG',
    title: 'Theo Dõi Biểu Đồ Cân Nặng, Vòng Eo & Macro',
    sub: 'Giáo án cá nhân hóa + Thực đơn & Check-in hàng tuần',
    href: buildCoachingAppUrl({ path: '/dang-ky' }),
  },
  {
    icon: 'map',
    badge: 'ĐỊA ĐIỂM TẬP TRỰC TIẾP',
    title: '100 Bàu Bàng, Phường Thủ Dầu Một, TP.HCM',
    sub: 'Zalo hỗ trợ trực tiếp: 0962.708.054',
    href: buildCoachingAppUrl({ path: '/dang-ky' }),
  },
] as const;

function renderPromoIcon(name: string) {
  switch (name) {
    case 'flame':
      return <Flame className="w-4 h-4 text-emerald-300" />;
    case 'award':
      return <Award className="w-4 h-4 text-amber-300" />;
    case 'student':
      return <GraduationCap className="w-4 h-4 text-cyan-300" />;
    case 'shield':
      return <ShieldCheck className="w-4 h-4 text-emerald-300" />;
    case 'dumbbell':
      return <Dumbbell className="w-4 h-4 text-emerald-300" />;
    case 'clock':
      return <Clock className="w-4 h-4 text-sky-300" />;
    case 'map':
      return <MapPin className="w-4 h-4 text-emerald-300" />;
    default:
      return <Sparkles className="w-4 h-4 text-teal-300" />;
  }
}

/**
 * Banner Quảng Cáo Hoa Mỹ Chạy 2 Tầng Ngược Chiều (Ornate Kinetic Promo Marquee)
 * Dừng nhẹ khi người dùng rê chuột để đọc kỹ ưu đãi và bấm nhảy thẳng đến gói tập.
 */
export function PromoShowcaseBanner() {
  return (
    <section
      aria-label="Ưu đãi và điểm nổi bật tại ProCoaching"
      className="relative py-14 sm:py-16 overflow-hidden bg-[#050914] border-y border-emerald-500/20 marquee-hover-pause"
    >
      {/* Nền lưới khoa học + ánh sáng aurora mượt */}
      <div className="pointer-events-none absolute inset-0 bg-science-grid opacity-55" />
      <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl animate-aurora" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl animate-aurora" />

      {/* Che mờ 2 mép trái phải cho hiệu ứng trượt mượt sang trọng */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-28 z-20 bg-gradient-to-r from-[#050914] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-28 z-20 bg-gradient-to-l from-[#050914] to-transparent" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-mono text-[11px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> ProCoaching Spotlight • Đặc Quyền 1:1
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2 tracking-tight">
            Giá Trị Thực &amp; Chính Sách Minh Bạch 100%
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Rê chuột để dừng xem chi tiết • Bấm thẻ bất kỳ để chọn gói ngay
        </p>
      </div>

      <div className="relative z-10 space-y-4">
        {/* Tầng 1: Trượt sang trái (Các gói & ưu đãi nổi bật) */}
        <div className="overflow-hidden">
          <div className="animate-marquee-slow-left">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-stretch gap-4 pr-4 shrink-0">
                {PROMO_ROW_1.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.href}
                    className="group relative w-[310px] sm:w-[360px] shrink-0 rounded-2xl p-[1px] bg-gradient-to-br from-emerald-400/50 via-white/10 to-cyan-400/40 hover:from-emerald-300 hover:to-cyan-300 transition-all duration-300 hover:-translate-y-1 shadow-[0_8px_30px_rgba(0,0,0,0.45)]"
                  >
                    <div className="h-full rounded-[15px] bg-slate-950/95 backdrop-blur-xl px-5 py-4 flex flex-col justify-between gap-2.5 btn-shimmer">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-extrabold uppercase tracking-widest text-emerald-300">
                          {renderPromoIcon(item.icon)}
                          {item.badge}
                        </span>
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                      </div>
                      <div
                        className={`text-sm sm:text-base font-extrabold bg-gradient-to-r ${item.accent} bg-clip-text text-transparent`}
                      >
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-400 leading-relaxed">{item.sub}</div>
                    </div>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Tầng 2: Trượt ngược sang phải (Đặc quyền trải nghiệm 1:1) */}
        <div className="overflow-hidden">
          <div className="animate-marquee-slow-right">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-stretch gap-4 pr-4 shrink-0">
                {PROMO_ROW_2.map((item, idx) => (
                  <a
                    key={idx}
                    href={item.href}
                    className="group w-[300px] sm:w-[350px] shrink-0 rounded-2xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-emerald-400/50 backdrop-blur-md px-5 py-4 flex flex-col justify-between gap-2 transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-slate-300">
                      {renderPromoIcon(item.icon)}
                      {item.badge}
                    </div>
                    <div className="text-sm font-extrabold text-white group-hover:text-emerald-300 transition-colors">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-400">{item.sub}</div>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Hai dải Banner chạy DỌC hai bên mép Trái & Phải — chỉ hiển thị duy nhất "No Excuses - Just Lift"
 * Lưu ý CSS writing-mode: vertical-rl khiến trục block là trục ngang -> phải dùng paddingTop/Bottom vật lý
 * để tránh dính chữ giữa các vòng lặp (BUG-03).
 */
export function VerticalSloganRails() {
  const verticalItems = Array.from({ length: 12 });

  return (
    <>
      {/* Dải chạy dọc bên TRÁI (chạy từ dưới lên trên) */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed top-16 bottom-0 left-0 w-9 z-30 pointer-events-none select-none overflow-hidden bg-[#050914] text-white border-r border-emerald-500/20 items-center justify-center"
      >
        <div className="animate-marquee-up">
          {[0, 1].map((group) => (
            <div key={group} className="flex flex-col items-center shrink-0">
              {verticalItems.map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    writingMode: 'vertical-rl',
                    paddingTop: '2.25rem',
                    paddingBottom: '2.25rem',
                  }}
                  className={`rotate-180 block font-mono text-[11px] font-extrabold uppercase tracking-[0.25em] shrink-0 whitespace-nowrap ${
                    idx % 2 === 1 ? 'text-emerald-400/80' : 'text-white'
                  }`}
                >
                  {PT_PROFILE.slogan}
                </span>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* Dải chạy dọc bên PHẢI (chạy từ trên xuống dưới) */}
      <aside
        aria-hidden="true"
        className="hidden md:flex fixed top-16 bottom-0 right-0 w-9 z-30 pointer-events-none select-none overflow-hidden bg-[#050914] text-white border-l border-emerald-500/20 items-center justify-center"
      >
        <div className="animate-marquee-down">
          {[0, 1].map((group) => (
            <div key={group} className="flex flex-col items-center shrink-0">
              {verticalItems.map((_, idx) => (
                <span
                  key={idx}
                  style={{
                    writingMode: 'vertical-rl',
                    paddingTop: '2.25rem',
                    paddingBottom: '2.25rem',
                  }}
                  className={`block font-mono text-[11px] font-extrabold uppercase tracking-[0.25em] shrink-0 whitespace-nowrap ${
                    idx % 2 === 1 ? 'text-emerald-400/80' : 'text-white'
                  }`}
                >
                  {PT_PROFILE.slogan}
                </span>
              ))}
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}
