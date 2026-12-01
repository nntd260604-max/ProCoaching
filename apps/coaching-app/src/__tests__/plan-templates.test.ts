import { NextRequest } from 'next/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BUILTIN_PLAN_TEMPLATES,
  parseQuickMetricsFromHealthNotes,
} from '@/data/plan-templates';
import { ADMIN_COOKIE_NAME, createAdminSessionToken } from '@/lib/admin-auth';
import {
  GET as planTemplatesGET,
  POST as planTemplatesPOST,
} from '@/app/api/admin/plan-templates/route';

const cookieMap = new Map<string, string>();

vi.mock('next/headers', () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => {
      const val = cookieMap.get(name);
      return val ? { name, value: val } : undefined;
    },
  })),
}));

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  cookieMap.clear();
});

describe('Admin Plan Templates & TDEE Quick Metrics Parser (Combo 1+2+3)', () => {
  it('provides built-in workout and nutrition templates with unique IDs and non-empty copy', () => {
    const workouts = BUILTIN_PLAN_TEMPLATES.filter((t) => t.kind === 'workout');
    const nutritions = BUILTIN_PLAN_TEMPLATES.filter((t) => t.kind === 'nutrition');

    expect(workouts.length).toBeGreaterThanOrEqual(4);
    expect(nutritions.length).toBeGreaterThanOrEqual(3);
    expect(new Set(BUILTIN_PLAN_TEMPLATES.map((t) => t.id)).size).toBe(
      BUILTIN_PLAN_TEMPLATES.length,
    );

    for (const w of workouts) expect(w.workoutPlanText.length).toBeGreaterThan(100);
    for (const n of nutritions) expect(n.nutritionPlanText.length).toBeGreaterThan(100);
  });

  it('extracts gender, age, height, and weight from attached TDEE diagnostic health notes', () => {
    const parsedMale = parseQuickMetricsFromHealthNotes(
      'Nam 28t (172cm, 74.5kg • Vận động: 4.000 – 7.500 bước/ngày) • BMI 25.2',
    );
    expect(parsedMale).toEqual({
      gender: 'male',
      age: 28,
      heightCm: 172,
      weightKg: 74.5,
    });

    const parsedFemale = parseQuickMetricsFromHealthNotes('Nữ 21t (158cm, 52kg) • Sinh viên');
    expect(parsedFemale).toEqual({
      gender: 'female',
      age: 21,
      heightCm: 158,
      weightKg: 52,
    });
  });

  it('protects /api/admin/plan-templates with 401 and rejects empty template content with 400', async () => {
    process.env.ADMIN_PASSWORD = 'StrongTestPassword2026!';
    process.env.AUTH_SECRET = 'plan-templates-secret-2026-long';

    // Chưa đăng nhập -> 401
    expect((await planTemplatesGET()).status).toBe(401);

    // Đã đăng nhập nhưng gửi mẫu trống -> 400
    cookieMap.set(ADMIN_COOKIE_NAME, createAdminSessionToken('admin@procoaching.vn')!);
    const badReq = new NextRequest(
      'https://procoaching-ngonguyenthanhdat.vercel.app/api/admin/plan-templates',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://procoaching-ngonguyenthanhdat.vercel.app',
          host: 'procoaching-ngonguyenthanhdat.vercel.app',
        },
        body: JSON.stringify({
          name: 'Mẫu trống',
          kind: 'workout',
          workoutPlanText: '   ',
        }),
      },
    );
    expect((await planTemplatesPOST(badReq)).status).toBe(400);
  });
});
