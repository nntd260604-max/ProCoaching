import type { PackageId } from '@/data/pt-profile';

export type RegistrationSegment = 'office' | 'student';
export type RegistrationTab = 'register' | 'schedule';
export type DiagnosticType = 'tdee' | 'posture';

export interface CrossDomainUtm {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  initialLandingPage?: string;
}

const VALID_PACKAGES = new Set<PackageId>(['goi-cuu-non', 'goi-su-tu']);
const VALID_SEGMENTS = new Set<RegistrationSegment>(['office', 'student']);
const VALID_TABS = new Set<RegistrationTab>(['register', 'schedule']);

const DEFAULT_DEV_APP_URL = 'http://localhost:3001';
const DEFAULT_PROD_APP_URL = 'https://procoaching-app.vercel.app';

/**
 * Lấy base URL của Web 2 (Web App Đăng Ký & Lịch Tập Ăn Uống).
 * Ưu tiên biến môi trường NEXT_PUBLIC_COACHING_APP_URL; tự động rơi về localhost:3001 khi dev.
 */
export function getCoachingAppBaseUrl(envOverride?: string): string {
  const configured = (envOverride ?? process.env.NEXT_PUBLIC_COACHING_APP_URL ?? '').trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  if (process.env.NODE_ENV === 'development') {
    return DEFAULT_DEV_APP_URL;
  }
  return DEFAULT_PROD_APP_URL;
}

/**
 * Tạo đường dẫn tuyệt đối chuyển từ Web 1 (Portfolio) sang Web 2 (Coaching Web App),
 * tự động mang theo gói tập, đối tượng sinh viên (-20%), chỉ số TDEE/Posture và UTM nguồn quảng cáo.
 */
export function buildCoachingAppUrl(
  options?: {
    path?: '/' | '/dang-ky' | '/dat-lich' | '/hoc-vien/login' | '/hoc-vien';
    packageId?: PackageId;
    segment?: RegistrationSegment;
    tab?: RegistrationTab;
    diagType?: DiagnosticType;
    diagSummary?: string;
    utm?: CrossDomainUtm;
  },
  envOverride?: string,
): string {
  const base = getCoachingAppBaseUrl(envOverride);
  const path = options?.path ?? '/dang-ky';
  const query = new URLSearchParams();

  if (options?.packageId && VALID_PACKAGES.has(options.packageId)) {
    query.set('package', options.packageId);
  }
  if (options?.segment && VALID_SEGMENTS.has(options.segment)) {
    query.set('segment', options.segment);
  }
  if (options?.tab && options.tab !== 'register' && VALID_TABS.has(options.tab)) {
    query.set('tab', options.tab);
  }
  if (options?.diagSummary && options.diagSummary.trim()) {
    if (options.diagType === 'tdee' || options.diagType === 'posture') {
      query.set('diagType', options.diagType);
    }
    query.set('diag', options.diagSummary.trim().slice(0, 320));
  }
  if (options?.utm?.utmSource?.trim()) {
    query.set('utm_source', options.utm.utmSource.trim().slice(0, 80));
  }
  if (options?.utm?.utmMedium?.trim()) {
    query.set('utm_medium', options.utm.utmMedium.trim().slice(0, 80));
  }
  if (options?.utm?.utmCampaign?.trim()) {
    query.set('utm_campaign', options.utm.utmCampaign.trim().slice(0, 100));
  }
  if (options?.utm?.initialLandingPage?.trim()) {
    query.set('from', options.utm.initialLandingPage.trim().slice(0, 100));
  }

  const qs = query.toString();
  const normalizedPath = path === '/' ? '' : path;
  return qs ? `${base}${normalizedPath}?${qs}` : `${base}${normalizedPath || '/'}`;
}
