import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calculator, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { getArticleBySlug, KNOWLEDGE_ARTICLES } from '@/data/articles';
import { PT_PROFILE } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://procoaching-ngonguyenthanhdat.vercel.app';

export function generateStaticParams() {
  return KNOWLEDGE_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return { title: 'Không tìm thấy bài viết' };
  }

  return {
    title: article.title,
    description: article.excerpt,
    keywords: article.keywords,
    alternates: {
      canonical: `/kien-thuc/${article.slug}`,
    },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.excerpt,
      url: `${siteUrl}/kien-thuc/${article.slug}`,
      publishedTime: article.publishedAt,
      authors: [PT_PROFILE.fullName],
    },
  };
}

export default async function ArticleDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const article = getArticleBySlug(slug);
  if (!article) {
    notFound();
  }

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    author: {
      '@type': 'Person',
      name: PT_PROFILE.fullName,
      url: siteUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: PT_PROFILE.brandName,
      url: siteUrl,
    },
    mainEntityOfPage: `${siteUrl}/kien-thuc/${article.slug}`,
  };

  return (
    <article className="py-10 md:py-16 px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />

      <div className="max-w-3xl mx-auto space-y-8">
        <Link
          href="/kien-thuc"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại Kiến thức khoa học
        </Link>

        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 font-mono">
              <Clock className="w-3.5 h-3.5" /> {article.readingMinutes} phút đọc
            </span>
            <span className="text-slate-400 font-mono">• {article.publishedAt}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight">
            {article.title}
          </h1>

          <p className="text-base text-slate-600 leading-relaxed">{article.excerpt}</p>

          <div className="flex items-center gap-3 pt-2 border-t border-slate-200">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200 shrink-0">
              <Image
                src={PT_PROFILE.avatarImage}
                alt={PT_PROFILE.fullName}
                fill
                sizes="40px"
                className="object-cover object-center"
              />
            </div>
            <div className="text-xs">
              <div className="font-extrabold text-slate-950">{PT_PROFILE.fullName}</div>
              <div className="text-slate-500">
                Founder tại {PT_PROFILE.brandName} • Science-based lifter &amp; Nutrition &amp; Training Coach
              </div>
            </div>
          </div>
        </header>

        <div className="bg-white rounded-[2rem] border border-slate-200 p-6 sm:p-10 space-y-7 shadow-2xs">
          {article.sections.map((sec, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-950">{sec.heading}</h2>
              {sec.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
              {sec.bullets ? (
                <ul className="space-y-2 pt-1">
                  {sec.bullets.map((b, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              Tóm tắt áp dụng ngay
            </div>
            <p className="text-sm font-semibold text-emerald-950 leading-relaxed">
              {article.takeaway}
            </p>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed border-t border-slate-100 pt-4">
            * Lưu ý: Nội dung chia sẻ nhằm mục đích tham khảo kiến thức thể chất &amp; dinh dưỡng cơ bản, không thay thế chẩn đoán hay chỉ định y khoa.
          </p>
        </div>

        <div className="rounded-3xl bg-slate-950 text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-base sm:text-lg font-extrabold">
              Cần Coach kèm sát kỹ thuật &amp; dinh dưỡng 1:1?
            </div>
            <p className="text-xs text-slate-300">
              {PT_PROFILE.address} • Zalo {PT_PROFILE.displayPhone}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/#cong-cu-tdee"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
            >
              <Calculator className="w-4 h-4 text-emerald-400" /> Tính TDEE
            </Link>
            <a
              href={buildCoachingAppUrl({ path: '/dang-ky', tab: 'schedule' })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold"
            >
              <Calendar className="w-4 h-4" /> Đặt Lịch 90p
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
