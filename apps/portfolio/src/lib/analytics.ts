export const CONSENT_STORAGE_KEY = 'procoaching_cookie_consent_v1';

export type CookieConsentDecision = 'accepted' | 'declined' | null;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

export function getStoredCookieConsent(): CookieConsentDecision {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === 'accepted' || val === 'declined') return val;
    return null;
  } catch {
    return null;
  }
}

export function setStoredCookieConsent(decision: 'accepted' | 'declined'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, decision);
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

/**
 * P4.2: Chỉ gửi sự kiện chuyển đổi sang Meta Pixel / GA4 nếu khách đã bấm đồng ý cookie.
 */
export function trackConversionEvent(
  eventName: 'Lead' | 'Schedule',
  payload?: {
    value?: number;
    currency?: string;
    content_name?: string;
    segment?: string;
  },
): void {
  if (typeof window === 'undefined') return;
  if (getStoredCookieConsent() !== 'accepted') return;

  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, {
        value: payload?.value,
        currency: payload?.currency || 'VND',
        content_name: payload?.content_name,
        content_category: payload?.segment,
      });
    }

    if (typeof window.gtag === 'function') {
      const gaEvent = eventName === 'Schedule' ? 'schedule_trial' : 'generate_lead';
      window.gtag('event', gaEvent, {
        value: payload?.value,
        currency: payload?.currency || 'VND',
        item_name: payload?.content_name,
        user_segment: payload?.segment,
      });
    }
  } catch {
    // Không bao giờ để lỗi analytics ảnh hưởng luồng đăng ký khách hàng
  }
}
