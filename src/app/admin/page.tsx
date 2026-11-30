import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/admin-auth';
import { isDatabaseConfigured } from '@/db';
import { listLeadsFromDb } from '@/db/leads-repository';
import { isTurnstileConfigured, isUpstashConfigured } from '@/lib/security';
import {
  AdminLeadsDashboard,
  SerializedLead,
} from '@/components/admin/AdminLeadsDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Quản Trị Khách Hàng',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session.authenticated) {
    redirect('/admin/login');
  }

  const dbConfigured = isDatabaseConfigured();
  const listRes = dbConfigured
    ? await listLeadsFromDb(200)
    : { ok: false, rows: [], needsBootstrap: false, error: null };

  const serializedLeads: SerializedLead[] = listRes.rows.map((r) => ({
    id: r.id,
    fullName: r.fullName,
    phone: r.phone,
    segment: r.segment,
    selectedPackageId: r.selectedPackageId,
    diagnosticSummary: r.diagnosticSummary,
    goalNote: r.goalNote,
    sourcePage: r.sourcePage,
    utmSource: r.utmSource,
    utmCampaign: r.utmCampaign,
    status: r.status,
    coachNote: r.coachNote,
    createdAt: r.createdAt.toISOString(),
  }));

  return (
    <AdminLeadsDashboard
      adminEmail={session.email}
      initialLeads={serializedLeads}
      initialNeedsBootstrap={Boolean(listRes.needsBootstrap)}
      initialDbError={listRes.ok ? null : listRes.error || null}
      systemStatus={{
        postgres: dbConfigured,
        telegram: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID),
        googleSheets: Boolean(process.env.GOOGLE_SHEET_WEBHOOK_URL),
        upstashRedis: isUpstashConfigured(),
        turnstile: isTurnstileConfigured(),
      }}
    />
  );
}
