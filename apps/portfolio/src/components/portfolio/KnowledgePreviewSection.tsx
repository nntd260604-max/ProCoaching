import React from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import { KNOWLEDGE_ARTICLES } from '@/data/articles';
import { RevealOnScroll, Scroll3DSection, Tilt3DCard } from '@/components/motion/Motion3D';

/**
 * Góc Nghiên Cứu & Kiến Thức Khoa Học hiển thị ngay trên Portfolio trang chủ
 * giúp khách hàng thấy rõ chiều sâu chuyên môn trước khi quyết định đăng ký.
 */
export function KnowledgePreviewSection() {
  return (
    <Scroll3DSection id="kien-thuc-khoa-hoc" className="py-16 md:py-24 px-4 sm:px-6 bg-white border-y border-slate-200/80">
      <div className="max-w-5xl mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-extrabold uppercase tracking-[0.2em] text-emerald-700">
              <BookOpen className="w-4 h-4" /> Góc Chuyên Môn Science-Based
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Bài Viết Chia Sẻ Kiến Thức Thực Tế
            </h2>
          </div>
          <Link
            href="/kien-thuc"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 hover:text-emerald-800 shrink-0"
          >
            Xem tất cả bài viết <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {KNOWLEDGE_ARTICLES.map((article, idx) => (
            <RevealOnScroll key={article.slug} delay={idx * 0.08}>
              <Link href={`/kien-thuc/${article.slug}`} className="group block h-full">
                <Tilt3DCard
                  intensity={7}
                  className="rounded-3xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-emerald-500 p-6 shadow-xs hover:shadow-xl transition-all flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                        {article.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400 font-mono">
                        <Clock className="w-3 h-3" /> {article.readingMinutes}p đọc
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-extrabold text-slate-950 group-hover:text-emerald-700 transition-colors leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/80 inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 group-hover:translate-x-1 transition-transform">
                    Đọc chi tiết <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Tilt3DCard>
              </Link>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </Scroll3DSection>
  );
}
