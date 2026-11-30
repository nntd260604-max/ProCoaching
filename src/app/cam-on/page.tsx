import React from 'react';
import type { Metadata } from 'next';
import { ThankYouClient } from '@/components/conversion/ThankYouClient';

export const metadata: Metadata = {
  title: 'Xác Nhận Đăng Ký Tư Vấn 1:1',
  robots: {
    index: false,
    follow: false,
  },
};

export default function ThankYouPage() {
  return <ThankYouClient />;
}
