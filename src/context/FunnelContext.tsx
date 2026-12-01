'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { PackageId } from '@/data/pt-profile';
import { buildRegistrationUrl } from '@/lib/registration-params';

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

interface PersistedFunnelSelection {
  selectedPackageId: PackageId;
  selectedSegment: 'office' | 'student';
  diagnostic: DiagnosticData | null;
}

interface FunnelContextValue {
  selectedPackageId: PackageId;
  selectedSegment: 'office' | 'student';
  diagnostic: DiagnosticData | null;
  utm: UtmTracking;
  setSelection: (params: {
    packageId?: PackageId;
    segment?: 'office' | 'student';
  }) => void;
  selectPackageAndScroll: (params: {
    packageId: PackageId;
    segment?: 'office' | 'student';
  }) => void;
  attachDiagnosticAndScroll: (data: DiagnosticData) => void;
  clearDiagnostic: () => void;
}

const UTM_STORAGE_KEY = 'pt_funnel_utm_v1';
const SELECTION_STORAGE_KEY = 'pt_funnel_selection_v1';

const defaultUtm: UtmTracking = {
  utmSource: '',
  utmMedium: '',
  utmCampaign: '',
  initialLandingPage: '/',
};

const FunnelContext = createContext<FunnelContextValue | undefined>(undefined);

function isValidPackageId(v: unknown): v is PackageId {
  return v === 'goi-cuu-non' || v === 'goi-su-tu';
}

function isValidSegment(v: unknown): v is 'office' | 'student' {
  return v === 'office' || v === 'student';
}

function persistSelection(data: PersistedFunnelSelection) {
  try {
    sessionStorage.setItem(SELECTION_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage
  }
}

export function FunnelProvider({
  children,
  defaultSegment = 'office',
}: {
  children: React.ReactNode;
  defaultSegment?: 'office' | 'student';
}) {
  const router = useRouter();
  const [selectedPackageId, setSelectedPackageId] = useState<PackageId>('goi-cuu-non');
  const [selectedSegment, setSelectedSegment] = useState<'office' | 'student'>(defaultSegment);
  const [diagnostic, setDiagnostic] = useState<DiagnosticData | null>(null);
  const [utm, setUtm] = useState<UtmTracking>(defaultUtm);

  const stateRef = useRef<PersistedFunnelSelection>({
    selectedPackageId: 'goi-cuu-non',
    selectedSegment: defaultSegment,
    diagnostic: null,
  });

  useEffect(() => {
    stateRef.current = {
      selectedPackageId,
      selectedSegment,
      diagnostic,
    };
  }, [selectedPackageId, selectedSegment, diagnostic]);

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

      // Khôi phục gói tập & chỉ số TDEE/Posture khi chuyển từ Portfolio -> Web App /dang-ky
      const savedSelRaw = sessionStorage.getItem(SELECTION_STORAGE_KEY);
      if (savedSelRaw) {
        const saved = JSON.parse(savedSelRaw) as Partial<PersistedFunnelSelection>;
        if (isValidPackageId(saved.selectedPackageId)) {
          setSelectedPackageId(saved.selectedPackageId);
        }
        if (isValidSegment(saved.selectedSegment)) {
          setSelectedSegment(saved.selectedSegment);
        }
        if (
          saved.diagnostic &&
          (saved.diagnostic.type === 'tdee' || saved.diagnostic.type === 'posture') &&
          typeof saved.diagnostic.summary === 'string'
        ) {
          setDiagnostic(saved.diagnostic);
        }
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn sessionStorage
    }
  }, []);

  const setSelection = useCallback(
    ({ packageId, segment }: { packageId?: PackageId; segment?: 'office' | 'student' }) => {
      const nextPkg = packageId ?? stateRef.current.selectedPackageId;
      const nextSeg = segment ?? stateRef.current.selectedSegment;
      if (packageId) setSelectedPackageId(packageId);
      if (segment) setSelectedSegment(segment);
      const nextState: PersistedFunnelSelection = {
        selectedPackageId: nextPkg,
        selectedSegment: nextSeg,
        diagnostic: stateRef.current.diagnostic,
      };
      stateRef.current = nextState;
      persistSelection(nextState);
    },
    [],
  );

  const navigateOrScrollToRegistration = useCallback(
    (packageId: PackageId, segment: 'office' | 'student') => {
      const el = document.getElementById('dang-ky-tu-van');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      router.push(buildRegistrationUrl({ packageId, segment }));
    },
    [router],
  );

  const selectPackageAndScroll = useCallback(
    ({
      packageId,
      segment,
    }: {
      packageId: PackageId;
      segment?: 'office' | 'student';
    }) => {
      const nextSeg = segment ?? stateRef.current.selectedSegment;
      setSelectedPackageId(packageId);
      if (segment) {
        setSelectedSegment(segment);
      }
      const nextState: PersistedFunnelSelection = {
        selectedPackageId: packageId,
        selectedSegment: nextSeg,
        diagnostic: stateRef.current.diagnostic,
      };
      stateRef.current = nextState;
      persistSelection(nextState);

      setTimeout(() => navigateOrScrollToRegistration(packageId, nextSeg), 60);
    },
    [navigateOrScrollToRegistration],
  );

  const attachDiagnosticAndScroll = useCallback(
    (data: DiagnosticData) => {
      const nextPkg = data.recommendedPackageId ?? stateRef.current.selectedPackageId;
      const nextSeg = data.audience ?? stateRef.current.selectedSegment;
      setDiagnostic(data);
      if (data.recommendedPackageId) {
        setSelectedPackageId(data.recommendedPackageId);
      }
      if (data.audience) {
        setSelectedSegment(data.audience);
      }
      const nextState: PersistedFunnelSelection = {
        selectedPackageId: nextPkg,
        selectedSegment: nextSeg,
        diagnostic: data,
      };
      stateRef.current = nextState;
      persistSelection(nextState);

      setTimeout(() => navigateOrScrollToRegistration(nextPkg, nextSeg), 60);
    },
    [navigateOrScrollToRegistration],
  );

  const clearDiagnostic = useCallback(() => {
    setDiagnostic(null);
    const nextState: PersistedFunnelSelection = {
      selectedPackageId: stateRef.current.selectedPackageId,
      selectedSegment: stateRef.current.selectedSegment,
      diagnostic: null,
    };
    stateRef.current = nextState;
    persistSelection(nextState);
  }, []);

  return (
    <FunnelContext.Provider
      value={{
        selectedPackageId,
        selectedSegment,
        diagnostic,
        utm,
        setSelection,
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
