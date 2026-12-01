import { describe, expect, it } from 'vitest';
import {
  buildRegistrationUrl,
  parseRegistrationParams,
} from '@/lib/registration-params';

describe('Two-Space Handoff: Portfolio -> /dang-ky URL params', () => {
  it('trả về mặc định an toàn khi không có query params', () => {
    expect(parseRegistrationParams({})).toEqual({
      packageId: 'goi-cuu-non',
      segment: 'office',
      tab: 'register',
      hasExplicitPackage: false,
      hasExplicitSegment: false,
    });
  });

  it('phân tích chính xác gói tập, đối tượng sinh viên và tab đặt lịch 90p', () => {
    expect(
      parseRegistrationParams({
        package: 'goi-su-tu',
        segment: 'student',
        tab: 'schedule',
      }),
    ).toEqual({
      packageId: 'goi-su-tu',
      segment: 'student',
      tab: 'schedule',
      hasExplicitPackage: true,
      hasExplicitSegment: true,
    });
  });

  it('chuẩn hóa chữ hoa/khoảng trắng và mảng query params lặp lại', () => {
    expect(
      parseRegistrationParams({
        package: ['  GOI-SU-TU  ', 'goi-cuu-non'],
        segment: [' STUDENT '],
        tab: [' SCHEDULE '],
      }),
    ).toEqual({
      packageId: 'goi-su-tu',
      segment: 'student',
      tab: 'schedule',
      hasExplicitPackage: true,
      hasExplicitSegment: true,
    });
  });

  it('tự động loại bỏ giá trị lạ hoặc độc hại và rơi về mặc định an toàn', () => {
    expect(
      parseRegistrationParams({
        package: '<script>alert(1)</script>',
        segment: 'vip-free',
        tab: 'admin-bypass',
      }),
    ).toEqual({
      packageId: 'goi-cuu-non',
      segment: 'office',
      tab: 'register',
      hasExplicitPackage: false,
      hasExplicitSegment: false,
    });
  });

  it('tạo URL /dang-ky gọn sạch, bỏ qua tab=register thừa và giữ đúng tab=schedule', () => {
    expect(buildRegistrationUrl()).toBe('/dang-ky');
    expect(buildRegistrationUrl({ tab: 'register' })).toBe('/dang-ky');
    expect(buildRegistrationUrl({ tab: 'schedule' })).toBe('/dang-ky?tab=schedule');
    expect(
      buildRegistrationUrl({
        packageId: 'goi-su-tu',
        segment: 'student',
        tab: 'register',
      }),
    ).toBe('/dang-ky?package=goi-su-tu&segment=student');
    expect(
      buildRegistrationUrl({
        packageId: 'goi-cuu-non',
        segment: 'student',
        tab: 'schedule',
      }),
    ).toBe('/dang-ky?package=goi-cuu-non&segment=student&tab=schedule');
  });
});
