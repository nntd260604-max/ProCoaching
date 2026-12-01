'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { PackageId } from '@/data/pt-profile';
import type { ParsedRegistrationParams } from '@/lib/registration-params';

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

interface PersistedSelection {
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
  hydrateInboundParams: (params: ParsedRegistrationParams) => void;
  clearDiagnostic: () => void;
}

const UTM_STORAGE_KEY = 'pt_app_utm_v1';
const SELECTION_STORAGE_KEY = 'pt_app_selection_v1';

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

function persistSelection(data: PersistedSelection) {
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
  const [selectedPackageId, setSelectedPackageId] = useState<PackageId>('goi-cuu-non');
  const [selectedSegment, setSelectedSegment] = useState<'office' | 'student'>(defaultSegment);
  const [diagnostic, setDiagnostic] = useState<DiagnosticData | null>(null);
  const [utm, setUtm] = useState<UtmTracking>(defaultUtm);

  const stateRef = useRef<PersistedSelection>({
    selectedPackageId: 'goi-cuu-non',
    selectedSegment: defaultSegment,
    diagnostic: null,
  });

  useEffect(() => {
    stateRef.current = { selectedPackageId, selectedSegment, diagnostic };
  }, [selectedPackageId, selectedSegment, diagnostic]);

  useEffect(() => {
    try {
      const existingRaw = sessionStorage.getItem(UTM_STORAGE_KEY);
      const urlParams = new URLSearchParams(window.location.search);
      const currentSource = urlParams.get('utm_source') || '';
      const currentMedium = urlParams.get('utm_medium') || '';
      const currentCampaign = urlParams.get('utm_campaign') || '';
      const fromPortfolio = urlParams.get('from') || '';

      if (existingRaw) {
        const parsed = JSON.parse(existingRaw) as UtmTracking;
        const merged: UtmTracking = {
          utmSource: currentSource || parsed.utmSource || '',
          utmMedium: currentMedium || parsed.utmMedium || '',
          utmCampaign: currentCampaign || parsed.utmCampaign || '',
          initialLandingPage: fromPortfolio || parsed.initialLandingPage || window.location.pathname,
        };
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
        setUtm(merged);
      } else {
        const initial: UtmTracking = {
          utmSource: currentSource,
          utmMedium: currentMedium,
          utmCampaign: currentCampaign,
          initialLandingPage: fromPortfolio || window.location.pathname,
        };
        sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(initial));
        setUtm(initial);
      }

      const savedSelRaw = sessionStorage.getItem(SELECTION_STORAGE_KEY);
      if (savedSelRaw) {
        const saved = JSON.parse(savedSelRaw) as Partial<PersistedSelection>;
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
      const nextState: PersistedSelection = {
        selectedPackageId: nextPkg,
        selectedSegment: nextSeg,
        diagnostic: stateRef.current.diagnostic,
      };
      stateRef.current = nextState;
      persistSelection(nextState);
    },
    [],
  );

  const hydrateInboundParams = useCallback((params: ParsedRegistrationParams) => {
    const nextPkg = params.hasExplicitPackage
      ? params.packageId
      : stateRef.current.selectedPackageId;
    const nextSeg = params.hasExplicitSegment
      ? params.segment
      : stateRef.current.selectedSegment;
    const nextDiag: DiagnosticData | null = params.diagSummary
      ? {
          type: params.diagType,
          summary: params.diagSummary,
          recommendedPackageId: nextPkg,
          audience: nextSeg,
        }
      : stateRef.current.diagnostic;

    if (params.hasExplicitPackage) setSelectedPackageId(nextPkg);
    if (params.hasExplicitSegment) setSelectedSegment(nextSeg);
    if (params.diagSummary && nextDiag) setDiagnostic(nextDiag);

    const nextState: PersistedSelection = {
      selectedPackageId: nextPkg,
      selectedSegment: nextSeg,
      diagnostic: nextDiag,
    };
    stateRef.current = nextState;
    persistSelection(nextState);

    if (params.utmSource || params.utmMedium || params.utmCampaign || params.sourceFrom) {
      setUtm((prev) => {
        const merged: UtmTracking = {
          utmSource: params.utmSource || prev.utmSource,
          utmMedium: params.utmMedium || prev.utmMedium,
          utmCampaign: params.utmCampaign || prev.utmCampaign,
          initialLandingPage: params.sourceFrom || prev.initialLandingPage,
        };
        try {
          sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore
        }
        return merged;
      });
    }
  }, []);

  const clearDiagnostic = useCallback(() => {
    setDiagnostic(null);
    const nextState: PersistedSelection = {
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
        hydrateInboundParams,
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
