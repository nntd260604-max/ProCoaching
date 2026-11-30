'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface DiagnosticData {
  type: 'tdee' | 'posture';
  summary: string;
  recommendedPackageId?: string;
  recommendedMode?: 'offline-1on1' | 'online-1on1';
  audience?: 'office' | 'student';
}

export interface UtmTracking {
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  initialLandingPage: string;
}

interface FunnelContextValue {
  selectedPackageId: string;
  selectedMode: 'offline-1on1' | 'online-1on1' | 'undecided';
  selectedSegment: 'office' | 'student' | 'other';
  diagnostic: DiagnosticData | null;
  utm: UtmTracking;
  selectPackageAndScroll: (params: {
    packageId: string;
    mode: 'offline-1on1' | 'online-1on1';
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
  defaultSegment?: 'office' | 'student' | 'other';
}) {
  const [selectedPackageId, setSelectedPackageId] = useState<string>('');
  const [selectedMode, setSelectedMode] = useState<'offline-1on1' | 'online-1on1' | 'undecided'>('undecided');
  const [selectedSegment, setSelectedSegment] = useState<'office' | 'student' | 'other'>(defaultSegment);
  const [diagnostic, setDiagnostic] = useState<DiagnosticData | null>(null);
  const [utm, setUtm] = useState<UtmTracking>(defaultUtm);

  // Bảo toàn UTM quảng cáo xuyên suốt phiên truy cập dù khách chuyển qua lại giữa các trang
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
      mode,
      segment,
    }: {
      packageId: string;
      mode: 'offline-1on1' | 'online-1on1';
      segment?: 'office' | 'student';
    }) => {
      setSelectedPackageId(packageId);
      setSelectedMode(mode);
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
      if (data.recommendedMode) {
        setSelectedMode(data.recommendedMode);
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
        selectedMode,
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
