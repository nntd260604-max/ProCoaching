import React from 'react';
import type { Metadata } from 'next';
import { BookingCalendarClient } from '@/components/booking/BookingCalendarClient';

export const metadata: Metadata = {
  title: 'Đặt Lịch Tư Vấn & Tập Thử 1:1 (90 Phút)',
  description:
    'Chọn khung giờ trống 90 phút trực tiếp cùng Ngô Nguyễn Thành Đạt tại 100 Bàu Bàng, Phường Thủ Dầu Một, TP.HCM.',
  alternates: {
    canonical: '/dat-lich',
  },
};

export default function BookingPage() {
  return <BookingCalendarClient />;
}
