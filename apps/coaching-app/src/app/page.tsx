import React from 'react';
import type { Metadata } from 'next';
import { CoachingAppHub } from '@/components/app-shell/CoachingAppHub';
import { parseRegistrationParams } from '@/lib/registration-params';
import { PT_PROFILE } from '@/data/pt-profile';

export const metadata: Metadata = {
  title: 'Đăng Ký Gói Tập 1:1 & Đặt Lịch 90 Phút',
  description: `Đăng ký gói huấn luyện 1:1, chọn lịch tập thử 90 phút và quản lý giáo án ăn uống cùng ${PT_PROFILE.fullName}.`,
  alternates: {
    canonical: '/',
  },
};

export default async function AppHomePage(props: {
  searchParams: Promise<{
    package?: string | string[];
    segment?: string | string[];
    tab?: string | string[];
    diagType?: string | string[];
    diag?: string | string[];
    from?: string | string[];
    utm_source?: string | string[];
    utm_medium?: string | string[];
    utm_campaign?: string | string[];
  }>;
}) {
  const rawParams = await props.searchParams;
  const parsed = parseRegistrationParams(rawParams);

  return <CoachingAppHub initialParams={parsed} />;
}
