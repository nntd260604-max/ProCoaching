import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getClientSession } from '@/lib/client-auth';
import { getClientPortalBundle } from '@/db/portal-repository';
import { ClientPortalDashboard } from '@/components/portal/ClientPortalDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Cổng Học Viên 1:1',
  robots: { index: false, follow: false },
};

export default async function ClientPortalPage() {
  const session = await getClientSession();
  if (!session.authenticated) {
    redirect('/hoc-vien/login');
  }

  const bundle = await getClientPortalBundle(session.clientId);
  if (!bundle) {
    redirect('/hoc-vien/login');
  }

  return <ClientPortalDashboard bundle={bundle} />;
}
