import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { z } from 'zod';
import { getClientSession } from '@/lib/client-auth';
import { checkRateLimit, isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { isValidYmdDate } from '@/lib/booking-rules';
import { addProgressLogEntry } from '@/db/portal-repository';

const ProgressSchema = z.object({
  loggedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ngày ghi nhận không đúng định dạng YYYY-MM-DD.')
    .refine(isValidYmdDate, 'Ngày ghi nhận không tồn tại trên lịch.'),
  weightKg: z.number().min(30).max(250).nullable().optional(),
  waistCm: z.number().min(40).max(200).nullable().optional(),
  notes: z.string().trim().max(400).optional().default(''),
});

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const session = await getClientSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const rl = await checkRateLimit(`client_progress:${session.clientId}`, 20, 600);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.' },
      { status: 429 },
    );
  }

  try {
    const contentType = request.headers.get('content-type') || '';
    let loggedAt = '';
    let weightKg: number | null = null;
    let waistCm: number | null = null;
    let notes = '';
    let pendingFile: File | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      loggedAt = String(formData.get('loggedAt') || '').trim();
      const wRaw = String(formData.get('weightKg') || '').trim();
      const waRaw = String(formData.get('waistCm') || '').trim();
      weightKg = wRaw ? Number(wRaw) : null;
      waistCm = waRaw ? Number(waRaw) : null;
      notes = String(formData.get('notes') || '');

      const file = formData.get('photo');
      if (file instanceof File && file.size > 0) {
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
          return NextResponse.json(
            { ok: false, error: 'Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc WebP.' },
            { status: 400 },
          );
        }
        if (file.size > MAX_IMAGE_BYTES) {
          return NextResponse.json(
            { ok: false, error: 'Dung lượng ảnh tối đa 5MB.' },
            { status: 400 },
          );
        }
        pendingFile = file;
      }
    } else {
      const json = await parseJsonBody(request);
      if (!json) {
        return NextResponse.json(
          { ok: false, error: 'Dữ liệu gửi lên không đúng định dạng JSON.' },
          { status: 400 },
        );
      }
      loggedAt = String(json.loggedAt || '').trim();
      const wVal = json.weightKg;
      const waVal = json.waistCm;
      weightKg = wVal !== undefined && wVal !== null && String(wVal).trim() !== '' ? Number(wVal) : null;
      waistCm = waVal !== undefined && waVal !== null && String(waVal).trim() !== '' ? Number(waVal) : null;
      notes = String(json.notes || '');
    }

    // Bước 1: Validate toàn bộ dữ liệu TRƯỚC khi upload Blob (chống path traversal & ảnh rác BUG-08)
    const parsed = ProgressSchema.safeParse({ loggedAt, weightKg, waistCm, notes });
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error:
            parsed.error.issues[0]?.message ||
            'Chỉ số cân nặng (30–250kg), vòng eo (40–200cm) hoặc ngày ghi nhận chưa hợp lệ.',
        },
        { status: 400 },
      );
    }

    const hasAnyMetric =
      parsed.data.weightKg !== null && parsed.data.weightKg !== undefined
        ? true
        : parsed.data.waistCm !== null && parsed.data.waistCm !== undefined
          ? true
          : parsed.data.notes.length > 0 || Boolean(pendingFile);

    if (!hasAnyMetric) {
      return NextResponse.json(
        { ok: false, error: 'Vui lòng nhập ít nhất Cân nặng, Vòng eo, Ghi chú hoặc đính kèm ảnh.' },
        { status: 400 },
      );
    }

    // Bước 2: Upload ảnh lên Vercel Blob riêng tư sau khi mọi trường đều hợp lệ
    let photoBlobKey: string | null = null;
    if (pendingFile) {
      if (!process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
        return NextResponse.json(
          {
            ok: false,
            error:
              'Hệ thống chưa kích hoạt lưu trữ ảnh riêng tư (Vercel Blob). Bạn hãy bỏ chọn ảnh để lưu chỉ số cân nặng/vòng eo trước nhé!',
          },
          { status: 503 },
        );
      }
      const ext =
        pendingFile.type === 'image/png'
          ? 'png'
          : pendingFile.type === 'image/webp'
            ? 'webp'
            : 'jpg';
      const blob = await put(
        `progress/${session.clientId}/${parsed.data.loggedAt}-${Date.now()}.${ext}`,
        pendingFile,
        { access: 'private' },
      );
      photoBlobKey = blob.pathname;
    }

    const saved = await addProgressLogEntry({
      clientId: session.clientId,
      loggedAt: parsed.data.loggedAt,
      weightKg: parsed.data.weightKg ?? null,
      waistCm: parsed.data.waistCm ?? null,
      photoBlobKey,
      notes: parsed.data.notes,
    });

    return NextResponse.json(saved, { status: saved.ok ? 200 : 400 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Lỗi lưu nhật ký tiến độ.' }, { status: 500 });
  }
}
