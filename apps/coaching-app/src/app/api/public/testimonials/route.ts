import { NextResponse } from 'next/server';
import { listApprovedTestimonials } from '@/db/portal-repository';

export const dynamic = 'force-dynamic';

/**
 * Endpoint công khai chỉ trả về các cảm nhận học viên THẬT đã được Coach duyệt
 * để Web 1 (Portfolio không dùng DB) có thể hiển thị tự động khi có đánh giá thật.
 */
export async function GET() {
  try {
    const testimonials = await listApprovedTestimonials();
    return NextResponse.json(
      { testimonials },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        },
      },
    );
  } catch {
    return NextResponse.json({ testimonials: [] });
  }
}
