import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAdminSession } from '@/lib/admin-auth';
import { isAllowedOrigin, parseJsonBody } from '@/lib/security';
import {
  listSessionsWithClients,
  listTrialBookingsFromDb,
  scheduleTrainingSession,
} from '@/db/operations-repository';

const CreateSessionSchema = z.object({
  enrollmentId: z.string().uuid(),
  startsAtIso: z.string().datetime(),
  coachNote: z.string().trim().max(400).optional().default(''),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const [sessions, trialBookings] = await Promise.all([
    listSessionsWithClients(),
    listTrialBookingsFromDb(),
  ]);

  return NextResponse.json({ ok: true, sessions, trialBookings });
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
  const parsed = CreateSessionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Dữ liệu lịch tập chưa hợp lệ.' },
      { status: 400 },
    );
  }

  const res = await scheduleTrainingSession(parsed.data);
  return NextResponse.json(res, { status: res.ok ? 200 : 400 });
}
