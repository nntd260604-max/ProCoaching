import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getClientSession } from '@/lib/client-auth';
import { checkRateLimit, isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { getClientPortalBundle, submitRealTestimonial } from '@/db/portal-repository';

const TestimonialSchema = z.object({
  authorRole: z.string().trim().min(2, 'VD: Nhân viên văn phòng / Sinh viên năm 3').max(80),
  content: z.string().trim().min(20, 'Chia sẻ tối thiểu 20 ký tự thực tế của bạn.').max(600),
  consentToPublish: z.literal(true, {
    error: 'Bạn cần xác nhận cho phép ProCoaching hiển thị chia sẻ này công khai.',
  }),
});

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const session = await getClientSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rl = await checkRateLimit(`client_testimonial:${session.clientId}`, 3, 3600);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Bạn đã gửi chia sẻ gần đây. Vui lòng thử lại sau nhé!' },
      { status: 429 },
    );
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }

  const parsed = TestimonialSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Nội dung đánh giá chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const bundle = await getClientPortalBundle(session.clientId);
  if (!bundle) {
    return NextResponse.json({ ok: false, error: 'Không tìm thấy hồ sơ học viên.' }, { status: 404 });
  }

  const saved = await submitRealTestimonial({
    clientId: session.clientId,
    authorName: bundle.client.fullName,
    authorRole: parsed.data.authorRole,
    segment: bundle.client.isStudent ? 'student' : 'office',
    content: parsed.data.content,
    consentToPublish: true,
  });

  return NextResponse.json(saved, { status: saved.ok ? 200 : 400 });
}
