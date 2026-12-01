import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, Calendar, Clock } from 'lucide-react';
import { KNOWLEDGE_ARTICLES } from '@/data/articles';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';

export const metadata: Metadata = {
  title: 'Kiến Thức Tập Luyện & Dinh Dưỡng Khoa Học',
  description:
    'Tổng hợp bài viết thực tế về tính TDEE theo bước chân, giảm mỡ giữ cơ khoa học và kỹ thuật tập gym an toàn từ Coach Ngô Nguyễn Thành Đạt — ProCoaching.',
  alternates: {
    canonical: '/kien-thuc',
  },
};

export default function KnowledgeListPage() {
  return (
    <section className="py-12 md:py-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-950 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" /> Science-Based Knowledge
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
            Kiến Thức Tập Luyện &amp; Dinh Dưỡng Thực Tế
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Góc chia sẻ ngắn gọn, dựa trên cơ sở khoa học và kinh nghiệm huấn luyện trực tiếp 1:1 của{' '}
            <strong>{PT_PROFILE.fullName}</strong> dành cho dân văn phòng và sinh viên.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {KNOWLEDGE_ARTICLES.map((article) => (
            <Link
              key={article.slug}
              href={`/kien-thuc/${article.slug}`}
              className="group rounded-3xl bg-white border border-slate-200 hover:border-emerald-500 p-6 shadow-2xs hover:shadow-lg transition-all flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800">
                    {article.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-400 font-mono">
                    <Clock className="w-3 h-3" /> {article.readingMinutes} phút đọc
                  </span>
                </div>

                <h2 className="text-lg font-extrabold text-slate-950 group-hover:text-emerald-700 transition-colors leading-snug">
                  {article.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 group-hover:translate-x-1 transition-transform">
                Đọc bài viết <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>
          ))}
        </div>

        <div className="rounded-[2rem] bg-slate-950 text-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="font-mono text-xs font-bold uppercase tracking-widest text-emerald-400">
              {PT_PROFILE.slogan}
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Muốn áp dụng thẳng vào thể trạng của riêng bạn?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Dùng công cụ tính TDEE theo bước chân miễn phí hoặc đặt lịch đánh giá 1:1 90 phút tại Thủ Dầu Một.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/#cong-cu-tdee"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
            >
              <Calculator className="w-4 h-4 text-emerald-400" />
              Tính TDEE Miễn Phí
            </Link>
            <a
              href={buildCoachingAppUrl({ path: '/dang-ky', tab: 'schedule' })}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
            >
              <Calendar className="w-4 h-4" />
              Đặt Lịch Tập Thử 90p
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
