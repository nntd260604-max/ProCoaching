import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import { normalizeVietnamesePhone, VIETNAMESE_PHONE_REGEX } from '@/lib/validation';
import {
  convertLeadToClient,
  createDirectClient,
  listClientsWithDetails,
} from '@/db/operations-repository';

const ConvertSchema = z.object({
  mode: z.literal('from_lead'),
  leadId: z.string().uuid(),
  studentCardVerified: z.boolean().optional().default(false),
  healthNotes: z.string().trim().max(1000).optional(),
});

const DirectSchema = z.object({
  mode: z.literal('direct'),
  fullName: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .transform(normalizeVietnamesePhone)
    .refine((v) => VIETNAMESE_PHONE_REGEX.test(v), {
      message: 'SĐT Việt Nam không hợp lệ.',
    }),
  isStudent: z.boolean().default(false),
  studentCardVerified: z.boolean().default(false),
  healthNotes: z.string().trim().max(1000).optional().default(''),
});

const CreateClientSchema = z.discriminatedUnion('mode', [ConvertSchema, DirectSchema]);

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const res = await listClientsWithDetails();
  return NextResponse.json(res);
}

export async function POST(request: NextRequest) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const body = await parseJsonBody(request);
  if (!body) {
    return NextResponse.json({ ok: false, error: 'Dữ liệu JSON không hợp lệ.' }, { status: 400 });
  }
  const parsed = CreateClientSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Dữ liệu học viên không hợp lệ.' },
      { status: 400 },
    );
  }

  const result =
    parsed.data.mode === 'from_lead'
      ? await convertLeadToClient(parsed.data)
      : await createDirectClient(parsed.data);

  if (!result.ok) {
    return NextResponse.json(result, { status: 400 });
  }

  return NextResponse.json(result);
}
