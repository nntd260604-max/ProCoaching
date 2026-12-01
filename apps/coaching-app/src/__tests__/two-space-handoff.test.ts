import { describe, expect, it } from 'vitest';
import {
  buildRegistrationUrl,
  parseRegistrationParams,
} from '@/lib/registration-params';
import { buildPortfolioUrl, getPortfolioBaseUrl } from '@/lib/portfolio-url';

describe('Web 2 (Coaching App) inbound cross-domain handoff & Portfolio linkback', () => {
  it('trả về mặc định an toàn khi không có query params', () => {
    expect(parseRegistrationParams({})).toEqual({
      packageId: 'goi-cuu-non',
      segment: 'office',
      tab: 'register',
      hasExplicitPackage: false,
      hasExplicitSegment: false,
      diagType: 'tdee',
      diagSummary: '',
      sourceFrom: '',
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
    });
  });

  it('giữ nguyên gói tập, sinh viên -20%, tab 90p, TDEE và UTM gửi từ Web 1 (Portfolio)', () => {
    expect(
      parseRegistrationParams({
        package: 'goi-su-tu',
        segment: 'student',
        tab: 'schedule',
        diagType: 'posture',
        diag: 'Ngồi 8h/ngày • Đau mỏi vai gáy',
        from: '/dan-van-phong',
        utm_source: 'facebook',
        utm_medium: 'cpc',
        utm_campaign: 'office-q4',
      }),
    ).toEqual({
      packageId: 'goi-su-tu',
      segment: 'student',
      tab: 'schedule',
      hasExplicitPackage: true,
      hasExplicitSegment: true,
      diagType: 'posture',
      diagSummary: 'Ngồi 8h/ngày • Đau mỏi vai gáy',
      sourceFrom: '/dan-van-phong',
      utmSource: 'facebook',
      utmMedium: 'cpc',
      utmCampaign: 'office-q4',
    });
  });

  it('lọc bỏ ký tự HTML/độc hại và giá trị lạ khỏi query params', () => {
    const parsed = parseRegistrationParams({
      package: '<script>alert(1)</script>',
      segment: 'vip-free',
      tab: 'admin-bypass',
      diag: '<b>TDEE</b> 2100 kcal',
    });
    expect(parsed.packageId).toBe('goi-cuu-non');
    expect(parsed.segment).toBe('office');
    expect(parsed.tab).toBe('register');
    expect(parsed.diagSummary).not.toContain('<');
    expect(parsed.diagSummary).not.toContain('>');
  });

  it('tạo link quay về Web 1 (Portfolio) và Chính sách bảo mật chính xác', () => {
    expect(getPortfolioBaseUrl('https://procoaching-ngonguyenthanhdat.vercel.app///')).toBe(
      'https://procoaching-ngonguyenthanhdat.vercel.app',
    );
    expect(
      buildPortfolioUrl('/chinh-sach-bao-mat', 'https://procoaching-ngonguyenthanhdat.vercel.app'),
    ).toBe('https://procoaching-ngonguyenthanhdat.vercel.app/chinh-sach-bao-mat');
    expect(buildRegistrationUrl({ packageId: 'goi-su-tu', segment: 'student' })).toBe(
      '/dang-ky?package=goi-su-tu&segment=student',
    );
  });
});
