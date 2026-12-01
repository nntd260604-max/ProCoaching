import type { PackageId } from '@/data/pt-profile';

export type RegistrationSegment = 'office' | 'student';
export type RegistrationTab = 'register' | 'schedule';

export interface ParsedRegistrationParams {
  packageId: PackageId;
  segment: RegistrationSegment;
  tab: RegistrationTab;
  hasExplicitPackage: boolean;
  hasExplicitSegment: boolean;
}

const VALID_PACKAGES = new Set<PackageId>(['goi-cuu-non', 'goi-su-tu']);
const VALID_SEGMENTS = new Set<RegistrationSegment>(['office', 'student']);
const VALID_TABS = new Set<RegistrationTab>(['register', 'schedule']);

function pickSingle(raw: string | string[] | undefined): string | undefined {
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

export function parseRegistrationParams(raw: {
  package?: string | string[];
  segment?: string | string[];
  tab?: string | string[];
}): ParsedRegistrationParams {
  const pkgRaw = pickSingle(raw.package)?.trim().toLowerCase();
  const segRaw = pickSingle(raw.segment)?.trim().toLowerCase();
  const tabRaw = pickSingle(raw.tab)?.trim().toLowerCase();

  const hasExplicitPackage = Boolean(pkgRaw && VALID_PACKAGES.has(pkgRaw as PackageId));
  const hasExplicitSegment = Boolean(segRaw && VALID_SEGMENTS.has(segRaw as RegistrationSegment));

  const packageId: PackageId = hasExplicitPackage ? (pkgRaw as PackageId) : 'goi-cuu-non';
  const segment: RegistrationSegment = hasExplicitSegment
    ? (segRaw as RegistrationSegment)
    : 'office';
  const tab: RegistrationTab =
    tabRaw && VALID_TABS.has(tabRaw as RegistrationTab) ? (tabRaw as RegistrationTab) : 'register';

  return {
    packageId,
    segment,
    tab,
    hasExplicitPackage,
    hasExplicitSegment,
  };
}

export function buildRegistrationUrl(params?: {
  packageId?: PackageId;
  segment?: RegistrationSegment;
  tab?: RegistrationTab;
}): string {
  const query = new URLSearchParams();
  if (params?.packageId && VALID_PACKAGES.has(params.packageId)) {
    query.set('package', params.packageId);
  }
  if (params?.segment && VALID_SEGMENTS.has(params.segment)) {
    query.set('segment', params.segment);
  }
  if (params?.tab && params.tab !== 'register' && VALID_TABS.has(params.tab)) {
    query.set('tab', params.tab);
  }
  const qs = query.toString();
  return qs ? `/dang-ky?${qs}` : '/dang-ky';
}
