'use client';

import React, { useEffect, useState } from 'react';
import Script from 'next/script';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import {
  CookieConsentDecision,
  getStoredCookieConsent,
  setStoredCookieConsent,
} from '@/lib/analytics';

const RAW_META_PIXEL_ID = (process.env.NEXT_PUBLIC_META_PIXEL_ID || '').trim();
const RAW_GA_ID = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim();

const SAFE_META_PIXEL_ID = /^\d{6,20}$/.test(RAW_META_PIXEL_ID) ? RAW_META_PIXEL_ID : '';
const SAFE_GA_ID = /^G-[A-Z0-9]{4,16}$/i.test(RAW_GA_ID) ? RAW_GA_ID : '';

/**
 * P4.2: Banner xin phép Cookie tối giản (chỉ hiện khi Coach cấu hình Meta Pixel hoặc GA4).
 * Tuyệt đối không nạp script tracking trước khi khách hàng đồng ý.
 */
export function CookieConsentAnalytics() {
  const [decision, setDecision] = useState<CookieConsentDecision>('declined');
  const [hydrated, setHydrated] = useState(false);

  const hasTrackingConfigured = Boolean(SAFE_META_PIXEL_ID || SAFE_GA_ID);

  useEffect(() => {
    if (!hasTrackingConfigured) return;
    setDecision(getStoredCookieConsent());
    setHydrated(true);
  }, [hasTrackingConfigured]);

  if (!hasTrackingConfigured || !hydrated) {
    return null;
  }

  const handleChoice = (choice: 'accepted' | 'declined') => {
    setStoredCookieConsent(choice);
    setDecision(choice);
  };

  return (
    <>
      {decision === 'accepted' && SAFE_META_PIXEL_ID ? (
        <Script id="procoaching-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${SAFE_META_PIXEL_ID}');fbq('track','PageView');`}
        </Script>
      ) : null}

      {decision === 'accepted' && SAFE_GA_ID ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${SAFE_GA_ID}`}
            strategy="afterInteractive"
          />
          <Script id="procoaching-ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${SAFE_GA_ID}',{anonymize_ip:true});`}
          </Script>
        </>
      ) : null}

      {decision === null ? (
        <aside
          aria-label="Thông báo cookie đo lường"
          className="fixed bottom-4 left-4 z-40 max-w-sm rounded-2xl bg-slate-950/95 backdrop-blur-md text-white border border-slate-800 p-4 shadow-2xl space-y-3"
        >
          <div className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-200">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <p>
              ProCoaching sử dụng cookie đo lường ẩn danh để cải thiện trải nghiệm đặt lịch (tuân thủ{' '}
              <Link href="/chinh-sach-bao-mat" className="underline text-emerald-400">
                Chính sách bảo mật
              </Link>
              ).
            </p>
          </div>
          <div className="flex items-center gap-2 justify-end">
            <button
              type="button"
              onClick={() => handleChoice('declined')}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
            >
              Từ chối
            </button>
            <button
              type="button"
              onClick={() => handleChoice('accepted')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              Đồng ý
            </button>
          </div>
        </aside>
      ) : null}
    </>
  );
}
