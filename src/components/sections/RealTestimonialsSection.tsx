import React from 'react';
import { MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { listApprovedTestimonials } from '@/db/portal-repository';
import { Scroll3DSection } from '@/components/motion/Motion3D';

/**
 * P4.1: Chỉ hiển thị cảm nhận của học viên THẬT (đã tích đồng ý chia sẻ + Coach duyệt).
 * Tuyệt đối ẩn hoàn toàn (return null) khi chưa có đánh giá thật nhằm giữ nguyên tắc trung thực 100%.
 */
export async function RealTestimonialsSection() {
  const items = await listApprovedTestimonials();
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
            Mọi phản hồi dưới đây đều do học viên ProCoaching chủ động gửi từ Cổng Học Viên và đồng ý chia sẻ công khai.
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
                    {t.authorRole || (t.segment === 'student' ? 'Học viên Sinh viên' : 'Học viên Văn phòng')}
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
