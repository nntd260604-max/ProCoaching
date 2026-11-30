'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { PackageId } from '@/data/pt-profile';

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

const UTM_STORAGE_KEY = 'pt_funnel_utm_v1';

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

  const scrollToLeadForm = useCallback(() => {
    const el = document.getElementById('dang-ky-tu-van');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const selectPackageAndScroll = useCallback(
    ({
      packageId,
      segment,
    }: {
      packageId: PackageId;
      segment?: 'office' | 'student';
    }) => {
      setSelectedPackageId(packageId);
      if (segment) {
        setSelectedSegment(segment);
      }
      setTimeout(scrollToLeadForm, 60);
    },
    [scrollToLeadForm],
  );

  const attachDiagnosticAndScroll = useCallback(
    (data: DiagnosticData) => {
      setDiagnostic(data);
      if (data.recommendedPackageId) {
        setSelectedPackageId(data.recommendedPackageId);
      }
      if (data.audience) {
        setSelectedSegment(data.audience);
      }
      setTimeout(scrollToLeadForm, 60);
    },
    [scrollToLeadForm],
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
