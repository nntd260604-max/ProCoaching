const DEFAULT_DEV_PORTFOLIO_URL = 'http://localhost:3000';
const DEFAULT_PROD_PORTFOLIO_URL = 'https://procoaching-ngonguyenthanhdat.vercel.app';

/**
 * Lấy URL gốc của Web 1 (Thuần Portfolio).
 * Ưu tiên NEXT_PUBLIC_PORTFOLIO_URL; tự động rơi về localhost:3000 khi dev.
 */
export function getPortfolioBaseUrl(envOverride?: string): string {
  const configured = (envOverride ?? process.env.NEXT_PUBLIC_PORTFOLIO_URL ?? '').trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  if (process.env.NODE_ENV === 'development') {
    return DEFAULT_DEV_PORTFOLIO_URL;
  }
  return DEFAULT_PROD_PORTFOLIO_URL;
}

export function buildPortfolioUrl(path = '/', envOverride?: string): string {
  const base = getPortfolioBaseUrl(envOverride);
  if (!path || path === '/') {
    return `${base}/`;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalized}`;
}
