import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import {
  listAllTestimonialsForAdmin,
  listWeeklyCheckinsForAdmin,
} from '@/db/portal-repository';
import {
  getUtmAttributionSummary,
  listPromoCodesForAdmin,
} from '@/db/growth-repository';

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const [checkins, testimonials, utmSummary, promos] = await Promise.all([
    listWeeklyCheckinsForAdmin(),
    listAllTestimonialsForAdmin(),
    getUtmAttributionSummary(),
    listPromoCodesForAdmin(),
  ]);

  return NextResponse.json({
    ok: true,
    checkins,
    testimonials,
    utmSummary,
    promos,
  });
}
