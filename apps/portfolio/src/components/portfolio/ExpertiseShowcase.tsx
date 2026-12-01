'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Brain,
  Briefcase,
  CheckCircle2,
  Clock,
  Dumbbell,
  GraduationCap,
  LineChart,
  Utensils,
} from 'lucide-react';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';
import {
  DepthLayer,
  RevealOnScroll,
  Scroll3DSection,
  Tilt3DCard,
} from '@/components/motion/Motion3D';

const EXPERTISE_CARDS = [
  {
    icon: Brain,
    tag: '01 • BIOMECHANICS',
    title: 'Cơ Sinh Học & Sửa Form 1:1 Chuẩn Khớp',
    description:
      'Mỗi cấu trúc xương đòn, độ dài đùi và biên độ vai đều khác nhau. Mình tùy chỉnh góc kéo – góc đẩy riêng theo giải phẫu của bạn để kích thích đúng nhóm cơ mục tiêu và hạn chế đau lưng dưới, mỏi vai.',
    highlights: ['Kiểm soát nhịp hạ tạ (Eccentric)', 'Kỹ thuật gồng lõi (Bracing) bảo vệ cột sống'],
  },
  {
    icon: Dumbbell,
    tag: '02 • HYPERTROPHY SCIENCE',
    title: 'Giáo Án Khoa Học & Progressive Overload',
    description:
      'Không tập theo cảm hứng hay bài tập lan truyền thiếu cơ sở. Lộ trình xây dựng có hệ thống volume – cường độ (RPE/RIR) và ghi nhận mức tạ sau từng tuần để bạn thấy cơ thể mạnh và nét hơn rõ rệt.',
    highlights: ['Lịch tập 4 buổi hoặc 6 buổi/tuần linh hoạt', 'Cân đối nhóm cơ kéo – đẩy – thân dưới'],
  },
  {
    icon: Utensils,
    tag: '03 • EVIDENCE-BASED NUTRITION',
    title: 'Dinh Dưỡng Thực Chứng — Không Nhịn Ăn',
    description:
      'Tính năng lượng dựa trên số bước chân thực tế (NEAT), cân đối lượng Đạm – Tinh bột – Chất béo phù hợp cơm văn phòng hay quán ăn sinh viên. Không cắt bỏ tinh bột cực đoan, không ép ăn ức gà luộc cả tháng.',
    highlights: ['Khóa sàn an toàn không dưới BMR', 'Chiến lược ăn tiệc / lịch học linh hoạt'],
  },
  {
    icon: LineChart,
    tag: '04 • DIGITAL CLIENT PORTAL',
    title: 'Cổng Học Viên Riêng & Theo Dõi Từng Tuần',
    description:
      'Khi đồng hành cùng ProCoaching, bạn có tài khoản Cổng Học Viên riêng để xem số buổi còn lại, tự dời lịch trước 4h, cập nhật biểu đồ cân nặng/vòng eo và nhận phản hồi check-in trực tiếp từ mình mỗi tuần.',
    highlights: ['Biểu đồ cân nặng & vòng eo trực quan', 'Giáo án & mục tiêu Macro cập nhật liên tục'],
  },
];

const SESSION_BLUEPRINT = [
  {
    id: 'warmup',
    time: '00 – 10 Phút',
    title: 'Mở Khớp & Kích Hoạt Thần Kinh Cơ',
    subtitle: 'Chuẩn bị khớp vai – hông – lưng trên cho người ngồi nhiều',
    details:
      'Kiểm tra nhanh thể trạng, mức năng lượng trong ngày và giải phóng căng cứng vùng vai gáy / hông. Khởi động tăng dần tải (warm-up sets) để hệ thần kinh sẵn sàng vào bài chính an toàn.',
    bullets: [
      'Đánh giá nhanh biên độ vận động & cảm giác khớp trong ngày',
      'Khởi động chuyên biệt đúng nhóm cơ chuẩn bị tập (không chạy máy lan man)',
    ],
  },
  {
    id: 'compound',
    time: '10 – 60 Phút',
    title: 'Bài Tập Đa Khớp (Compound) & Chỉnh Kỹ Thuật',
    subtitle: 'Trọng tâm xây dựng sức mạnh, độ săn chắc và đốt năng lượng lớn',
    details:
      'Mình đứng sát 1:1 quan sát mọi góc độ, nhắc nhịp thở – bracing – đường đi thanh tạ và đỡ tạ an toàn để bạn tự tin đẩy gần ngưỡng kích thích cơ tối ưu (RIR 1–2).',
    bullets: [
      '3–4 bài đa khớp cốt lõi bám sát giáo án cá nhân hóa',
      'Nghỉ giữa hiệp khoa học 2–3 phút để giữ chất lượng lực tối đa',
    ],
  },
  {
    id: 'accessory',
    time: '60 – 80 Phút',
    title: 'Cô Lập Nhóm Cơ Ưu Tiên & Độ Nét Vóc Dáng',
    subtitle: 'Tập trung điểm yếu hình thể (lưng, vai, mông, core)',
    details:
      'Hoàn thiện các nhóm cơ phụ trợ giúp khung người cân đối, cải thiện tư thế đứng thẳng tự tin hơn và tăng tổng khối lượng kích thích cơ bắp trong buổi tập.',
    bullets: [
      'Điều chỉnh biên độ căng cơ tối đa (Stretch-mediated hypertrophy)',
      'Tăng cường ổn định vùng cơ lõi (Core stability)',
    ],
  },
  {
    id: 'review',
    time: '80 – 90 Phút',
    title: 'Hạ Nhịp, Ghi Log Mức Tạ & Rà Soát Dinh Dưỡng',
    subtitle: 'Đo lường tiến độ thực tế và thống nhất mục tiêu tới buổi sau',
    details:
      'Giãn cơ phục hồi, cập nhật số mức tạ hôm nay, rà soát bữa ăn/số bước chân những ngày qua và thống nhất điểm cần cải thiện cho buổi kế tiếp.',
    bullets: [
      'Điểm danh minh bạch buổi tập ngay trên hệ thống',
      'Gỡ khó ngay về bữa ăn ngoài, lịch OT hoặc lịch thi',
    ],
  },
];

export function ExpertiseShowcase() {
  const [activePhase, setActivePhase] = useState(SESSION_BLUEPRINT[0].id);
  const currentPhase =
    SESSION_BLUEPRINT.find((p) => p.id === activePhase) || SESSION_BLUEPRINT[0];

  return (
    <>
      {/* PHẦN 1: HỒ SƠ NĂNG LỰC KHOA HỌC (BENTO GRID) */}
      <Scroll3DSection
        id="nang-luc-chuyen-mon"
        className="py-16 md:py-24 px-4 sm:px-6 bg-slate-50"
      >
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-extrabold uppercase tracking-[0.2em] text-emerald-700">
                <Activity className="w-4 h-4" /> Năng Lực &amp; Phương Pháp Khoa Học
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
                Huấn Luyện Dựa Trên Bằng Chứng, Cá Nhân Hóa Cho Từng Học Viên
              </h2>
            </div>
            <p className="text-sm text-slate-500 max-w-sm">
              Không sao chép giáo án đại trà — mọi quyết định về mức tạ, số hiệp và lượng calo đều xuất phát từ dữ liệu thực tế của bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {EXPERTISE_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <RevealOnScroll key={card.tag} delay={idx * 0.08}>
                  <Tilt3DCard
                    intensity={8}
                    className="rounded-[2rem] bg-white border border-slate-200/90 hover:border-emerald-400/60 p-7 sm:p-8 shadow-lg shadow-slate-900/[0.04] flex flex-col justify-between gap-5"
                  >
                    <DepthLayer depth={22} className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-slate-950 text-emerald-400 flex items-center justify-center shadow-md">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-mono text-[11px] font-bold tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                          {card.tag}
                        </span>
                      </div>
                      <h3 className="text-xl font-extrabold text-slate-950 leading-snug">
                        {card.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{card.description}</p>
                    </DepthLayer>

                    <DepthLayer
                      depth={16}
                      className="pt-4 border-t border-slate-100 space-y-1.5"
                    >
                      {card.highlights.map((hl) => (
                        <div
                          key={hl}
                          className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </DepthLayer>
                  </Tilt3DCard>
                </RevealOnScroll>
              );
            })}
          </div>

          {/* 3 Nguyên Tắc Làm Nghề Trung Thực */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
            {PT_PROFILE.corePillars.map((p, idx) => (
              <RevealOnScroll key={p.number} delay={idx * 0.07}>
                <div className="h-full rounded-3xl bg-slate-950 text-white p-6 border border-slate-800 space-y-2.5 shadow-xl">
                  <span className="font-mono text-xl font-black text-emerald-400">{p.number}</span>
                  <h3 className="text-base font-extrabold text-white">{p.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </Scroll3DSection>

      {/* PHẦN 2: GIẢI PHẪU 1 BUỔI TẬP 90 PHÚT CHUYÊN SÂU (INTERACTIVE TIMELINE) */}
      <Scroll3DSection
        id="lo-trinh-90-phut"
        className="py-16 md:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/80"
      >
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-extrabold uppercase tracking-[0.2em] text-emerald-700">
              <Clock className="w-4 h-4" /> Tiêu Chuẩn 90 Phút / Buổi 1:1
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Điều Gì Diễn Ra Trong 1 Buổi Tập Cùng Thành Đạt?
            </h2>
            <p className="text-sm text-slate-500">
              Bấm chọn từng giai đoạn để xem cách mình tối ưu trọn vẹn 90 phút kèm riêng cho bạn.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Thanh chọn 4 giai đoạn */}
            <div className="lg:col-span-5 space-y-2.5">
              {SESSION_BLUEPRINT.map((phase, idx) => {
                const isActive = phase.id === activePhase;
                return (
                  <button
                    key={phase.id}
                    type="button"
                    onClick={() => setActivePhase(phase.id)}
                    className={`relative w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? 'border-emerald-500 bg-slate-950 text-white shadow-xl'
                        : 'border-slate-200 bg-slate-50 hover:bg-white text-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-[11px] font-bold uppercase tracking-wider ${
                          isActive ? 'text-emerald-400' : 'text-emerald-700'
                        }`}
                      >
                        Giai đoạn 0{idx + 1} • {phase.time}
                      </span>
                      {isActive ? (
                        <motion.span
                          layoutId="activePhaseDot"
                          className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"
                        />
                      ) : null}
                    </div>
                    <div className="text-sm sm:text-base font-extrabold mt-1">{phase.title}</div>
                  </button>
                );
              })}
            </div>

            {/* Khung chi tiết có chuyển động AnimatePresence */}
            <div className="lg:col-span-7">
              <div className="h-full rounded-[2rem] bg-slate-950 text-white p-7 sm:p-9 border border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between">
                <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-emerald-500/15 blur-3xl" />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPhase.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.24 }}
                    className="relative z-10 space-y-5"
                  >
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 font-mono text-xs font-bold text-emerald-300">
                      <Clock className="w-3.5 h-3.5" /> {currentPhase.time}
                    </span>

                    <div>
                      <h3 className="text-2xl font-extrabold text-white leading-snug">
                        {currentPhase.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-semibold text-emerald-300/90 mt-1">
                        {currentPhase.subtitle}
                      </p>
                    </div>

                    <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                      {currentPhase.details}
                    </p>

                    <div className="space-y-2.5 pt-2">
                      {currentPhase.bullets.map((b) => (
                        <div
                          key={b}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 bg-white/[0.05] border border-white/10 p-3.5 rounded-xl"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{b}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                <div className="relative z-10 pt-6 mt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-slate-400">
                    Muốn trải nghiệm thử trực tiếp 1 buổi 90p tại 100 Bàu Bàng?
                  </span>
                  <a
                    href={buildCoachingAppUrl({ path: '/dang-ky', tab: 'schedule' })}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-400 hover:text-emerald-300"
                  >
                    Chọn khung giờ tập thử <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 2 Lộ Trình Chuyên Biệt gọn gàng cho Văn Phòng & Sinh Viên */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
            <Link href="/dan-van-phong" className="group block">
              <div className="rounded-3xl bg-slate-50 hover:bg-slate-950 border border-slate-200 hover:border-slate-800 p-6 transition-all duration-300 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-slate-950 group-hover:bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-slate-950 group-hover:text-white transition-colors">
                      Lộ Trình Dân Văn Phòng
                    </div>
                    <p className="text-xs text-slate-500 group-hover:text-slate-300 mt-0.5">
                      Bài test sàng lọc ngồi nhiều 30s, giảm mỡ bụng &amp; linh hoạt đổi lịch họp.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            </Link>

            <Link href="/sinh-vien" className="group block">
              <div className="rounded-3xl bg-emerald-50/70 hover:bg-emerald-600 border border-emerald-200 hover:border-emerald-500 p-6 transition-all duration-300 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 group-hover:bg-white/20 text-white flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-emerald-950 group-hover:text-white transition-colors">
                      Chương Trình Trợ Giá Sinh Viên (-20%)
                    </div>
                    <p className="text-xs text-emerald-800/80 group-hover:text-emerald-50 mt-0.5">
                      Chỉ 76.000đ – 80.000đ/buổi 90p kèm 1:1. Xây nền tảng kỹ thuật gốc bài bản.
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-5 h-5 text-emerald-700 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
              </div>
            </Link>
          </div>
        </div>
      </Scroll3DSection>
    </>
  );
}
