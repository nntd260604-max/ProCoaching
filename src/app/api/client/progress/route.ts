import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { z } from 'zod';
import { getClientSession } from '@/lib/client-auth';
import { isAllowedOrigin } from '@/lib/security';
import { addProgressLogEntry } from '@/db/portal-repository';

const ProgressSchema = z.object({
  loggedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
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

  try {
    const contentType = request.headers.get('content-type') || '';
    let loggedAt = '';
    let weightKg: number | null = null;
    let waistCm: number | null = null;
    let notes = '';
    let photoBlobKey: string | null = null;

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData();
      loggedAt = String(formData.get('loggedAt') || '');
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

        if (process.env.BLOB_READ_WRITE_TOKEN?.trim()) {
          const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
          const blob = await put(
            `progress/${session.clientId}/${loggedAt}-${Date.now()}.${ext}`,
            file,
            { access: 'private' },
          );
          photoBlobKey = blob.pathname;
        }
      }
    } else {
      const json = await request.json();
      loggedAt = String(json.loggedAt || '');
      weightKg = json.weightKg !== undefined && json.weightKg !== null ? Number(json.weightKg) : null;
      waistCm = json.waistCm !== undefined && json.waistCm !== null ? Number(json.waistCm) : null;
      notes = String(json.notes || '');
    }

    const parsed = ProgressSchema.safeParse({ loggedAt, weightKg, waistCm, notes });
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Chỉ số cân nặng / vòng eo hoặc ngày ghi nhận chưa hợp lệ.' },
        { status: 400 },
      );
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
