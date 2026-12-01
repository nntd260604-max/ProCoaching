'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { PackageId } from '@/data/pt-profile';
import { buildCoachingAppUrl } from '@/lib/coaching-app-url';

export interface DiagnosticData {
  type: 'tdee' | 'posture';
  summary: string;
  recommendedPackageId?: PackageId;
  audience?: 'office' | 'student';
}

export interface UtmTracking {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  initialLandingPage: string;
}

interface FunnelContextValue {
  selectedPackageId: PackageId;
  selectedSegment: 'office' | 'student';
  diagnostic: DiagnosticData | null;
  utm: UtmTracking;
  selectPackageAndScroll: (params: {
    packageId: PackageId;
    segment?: 'office' | 'student';
  }) => void;
  attachDiagnosticAndScroll: (data: DiagnosticData) => void;
  clearDiagnostic: () => void;
}

const UTM_STORAGE_KEY = 'pt_portfolio_utm_v1';

const defaultUtm: UtmTracking = {
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  initialLandingPage: '/',
};

const FunnelContext = createContext<FunnelContextValue | undefined>(undefined);

export function FunnelProvider({
  children,
  defaultSegment = 'office',
}: {
  children: React.ReactNode;
  defaultSegment?: 'office' | 'student';
}) {
  const [selectedPackageId, setSelectedPackageId] = useState<PackageId>('goi-cuu-non');
  const [selectedSegment, setSelectedSegment] = useState<'office' | 'student'>(defaultSegment);
  const [diagnostic, setDiagnostic] = useState<DiagnosticData | null>(null);
  const [utm, setUtm] = useState<UtmTracking>(defaultUtm);

  const stateRef = useRef({
    selectedPackageId: 'goi-cuu-non' as PackageId,
    selectedSegment: defaultSegment,
    diagnostic: null as DiagnosticData | null,
    utm: defaultUtm,
  });

  useEffect(() => {
    stateRef.current = { selectedPackageId, selectedSegment, diagnostic, utm };
  }, [selectedPackageId, selectedSegment, diagnostic, utm]);

  useEffect(() => {
    try {
      const existingRaw = sessionStorage.getItem(UTM_STORAGE_KEY);
      const urlParams = new URLSearchParams(window.location.search);
      const currentSource = urlParams.get('utm_source') || '';
      const currentMedium = urlParams.get('utm_medium') || '';
      const currentCampaign = urlParams.get('utm_campaign') || '';

      if (existingRaw) {
        const parsed = JSON.parse(existingRaw) as UtmTracking;
        const merged: UtmTracking = {
          utmSource: currentSource || parsed.utmSource || '',
          utmMedium: currentMedium || parsed.utmMedium || '',
          utmCampaign: currentCampaign || parsed.utmCampaign || '',
          initialLandingPage: parsed.initialLandingPage || window.location.pathname,
        };
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
        setUtm(merged);
      } else {
        const initial: UtmTracking = {
          utmSource: currentSource,
          utmMedium: currentMedium,
          utmCampaign: currentCampaign,
          initialLandingPage: window.location.pathname,
        };
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initial));
        setUtm(initial);
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
  }, []);

  /**
   * Chuyển hẳn sang Web 2 (Web App Đăng Ký & Lịch Tập Ăn Uống) kèm gói chọn,
   * ưu đãi sinh viên, chỉ số TDEE/tư thế và UTM để khách không phải nhập lại.
   */
  const redirectToCoachingApp = useCallback(
    (params: {
      packageId: PackageId;
      segment: 'office' | 'student';
      diag?: DiagnosticData | null;
    }) => {
      const targetUrl = buildCoachingAppUrl({
        path: '/dang-ky',
        packageId: params.packageId,
        segment: params.segment,
        diagType: params.diag?.type,
        diagSummary: params.diag?.summary,
        utm: stateRef.current.utm,
      });
      window.location.assign(targetUrl);
    },
    [],
  );

  const selectPackageAndScroll = useCallback(
    ({
      packageId,
      segment,
    }: {
      packageId: PackageId;
      segment?: 'office' | 'student';
    }) => {
      const nextSegment = segment ?? stateRef.current.selectedSegment;
      setSelectedPackageId(packageId);
      if (segment) setSelectedSegment(segment);
      redirectToCoachingApp({
        packageId,
        segment: nextSegment,
        diag: stateRef.current.diagnostic,
      });
    },
    [redirectToCoachingApp],
  );

  const attachDiagnosticAndScroll = useCallback(
    (data: DiagnosticData) => {
      const nextPkg = data.recommendedPackageId ?? stateRef.current.selectedPackageId;
      const nextSeg = data.audience ?? stateRef.current.selectedSegment;
      setDiagnostic(data);
      if (data.recommendedPackageId) setSelectedPackageId(data.recommendedPackageId);
      if (data.audience) setSelectedSegment(data.audience);
      redirectToCoachingApp({
        packageId: nextPkg,
        segment: nextSeg,
        diag: data,
      });
    },
    [redirectToCoachingApp],
  );

  const clearDiagnostic = useCallback(() => {
    setDiagnostic(null);
  }, []);

  return (
    <FunnelContext.Provider
      value={{
        selectedPackageId,
        selectedSegment,
        diagnostic,
        utm,
        selectPackageAndScroll,
        attachDiagnosticAndScroll,
        clearDiagnostic,
      }}
    >
      {children}
    </FunnelContext.Provider>
  );
}

export function useFunnel() {
  const ctx = useContext(FunnelContext);
  if (!ctx) {
    throw new Error('useFunnel must be used inside a FunnelProvider');
  }
  return ctx;
}
