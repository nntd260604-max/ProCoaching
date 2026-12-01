import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/admin-auth';
import { isDatabaseConfigured } from '@/db';
import { listLeadsFromDb } from '@/db/leads-repository';
import { isTurnstileConfigured, isUpstashConfigured } from '@/lib/security';

export async function GET() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }

  const dbConfigured = isDatabaseConfigured();
  const listRes = dbConfigured
    ? await listLeadsFromDb(200)
    : { ok: false, rows: [], needsBootstrap: false, error: 'Chưa kết nối DATABASE_URL.' };

  return NextResponse.json({
    ok: true,
    leads: listRes.rows,
    needsBootstrap: Boolean(listRes.needsBootstrap),
    dbError: listRes.ok ? null : listRes.error || null,
    systemStatus: {
      postgres: dbConfigured,
      telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
      googleSheets: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
      upstashRedis: isUpstashConfigured(),
      turnstile: isTurnstileConfigured(),
    },
  });
}
