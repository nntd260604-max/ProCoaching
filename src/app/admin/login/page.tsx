import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getAdminSession, isAdminAuthConfigured } from '@/lib/admin-auth';
import { AdminLoginForm } from '@/components/admin/AdminLoginForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Đăng Nhập Quản Trị',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session.authenticated) {
    redirect('/admin');
  }

  return (
    <AdminLoginForm
      isConfigured={isAdminAuthConfigured()}
      requiresEmail={Boolean(process.env.ADMIN_EMAIL?.trim())}
    />
  );
}
