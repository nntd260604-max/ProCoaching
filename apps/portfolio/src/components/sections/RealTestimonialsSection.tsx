import React from 'react';
import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { Scroll3DSection } from '@/components/motion/Motion3D';
import { getCoachingAppBaseUrl } from '@/lib/coaching-app-url';

interface PublicTestimonial {
  id: string;
  authorName: string;
  authorRole?: string | null;
  segment: string;
  content: string;
}

/**
 * Web 1 (Portfolio) hoàn toàn KHÔNG kết nối Database.
 * Thành phần này gọi nhẹ API công khai từ Web 2 để hiển thị đánh giá học viên THẬT (nếu có);
 * nếu chưa có đánh giá hoặc Web 2 chưa trực tuyến -> tự ẩn sạch (return null), 0 lỗi, 0 dữ liệu ảo.
 */
export async function RealTestimonialsSection() {
  let items: PublicTestimonial[] = [];
  try {
    const appBase = getCoachingAppBaseUrl();
    const res = await fetch(`${appBase}/api/public/testimonials`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(2500),
    });
    if (res.ok) {
      const data = (await res.json()) as { testimonials?: PublicTestimonial[] };
      if (Array.isArray(data.testimonials)) {
        items = data.testimonials;
      }
    }
  } catch {
    items = [];
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <Scroll3DSection className="py-14 md:py-20 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" /> Đánh Giá Từ Học Viên Thật
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            Chia Sẻ Thực Tế Sau Quá Trình Kèm 1:1
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Mọi phản hồi dưới đây đều do học viên ProCoaching chủ động gửi từ Web App Học Viên và đồng ý chia sẻ công khai.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((t) => (
            <article
              key={t.id}
              className="rounded-3xl bg-white border border-slate-200 p-6 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <MessageSquareQuote className="w-6 h-6 text-emerald-600/80" />
                <p className="text-sm text-slate-700 leading-relaxed">“{t.content}”</p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-slate-950">{t.authorName}</div>
                  <div className="text-xs text-slate-500">
                    {t.authorRole ||
                      (t.segment === 'student' ? 'Học viên Sinh viên' : 'Học viên Văn phòng')}
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                  Đã xác thực
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </Scroll3DSection>
  );
}
