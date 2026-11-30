import { describe, expect, it } from 'vitest';
import {
  calculateScientificTdee,
  classifyAsianBmi,
  evaluatePostureQuiz,
} from '@/lib/fitness-math';
import { LeadSubmissionSchema, normalizeVietnamesePhone } from '@/lib/validation';
import { formatTelegramHtmlMessage } from '@/lib/notifications';

describe('Asian-Pacific BMI & Scientific TDEE Engine', () => {
  it('classifies BMI 23.4 as Asian Overweight Tier 1 instead of Western normal', () => {
    const info = classifyAsianBmi(23.4);
    expect(info.tone).toBe('orange');
    expect(info.category).toContain('23.0 – 24.9');
  });

  it('protects petite female office workers/students from dropping calories below safe BMR floor', () => {
    const res = calculateScientificTdee({
      gender: 'female',
      age: 22,
      heightCm: 152,
      weightKg: 45,
      activityMultiplier: 1.2,
      goal: 'fat-loss',
      audienceMode: 'student',
    });

    expect(res.bmrFloorProtected).toBe(true);
    expect(res.targetCalories).toBeGreaterThanOrEqual(1200);
    expect(res.targetCalories).toBeGreaterThanOrEqual(res.bmr);
  });

  it('calculates realistic macros and recommends tailored 1:1 package by audience mode', () => {
    const officeRes = calculateScientificTdee({
      gender: 'male',
      age: 30,
      heightCm: 172,
      weightKg: 76,
      activityMultiplier: 1.2,
      stepsLabel: 'Dưới 4.000 bước/ngày',
      goal: 'fat-loss',
      audienceMode: 'office',
    });

    expect(officeRes.bmi).toBe(25.7);
    expect(officeRes.recommendedPackageId).toBe('goi-su-tu');
    expect(officeRes.recommendedSummary).toContain('Dưới 4.000 bước/ngày');
    expect(officeRes.macros.proteinG).toBeGreaterThan(110);
  });

  it('scores 60s posture quiz accurately across risk tiers', () => {
    const low = evaluatePostureQuiz([0, 1, 0, 1, 0], ['Ít tĩnh tại']);
    expect(low.riskLevel).toBe('low');

    const high = evaluatePostureQuiz([3, 3, 2, 2, 2], ['Ngồi lâu', 'Cổ rùa']);
    expect(high.riskLevel).toBe('high');
    expect(high.totalScore).toBe(12);
  });
});

describe('Vietnamese Phone Validation & Telegram HTML Safety', () => {
  it('normalizes +84 and formatted phone numbers cleanly', () => {
    expect(normalizeVietnamesePhone('+84 901.234.567')).toBe('0901234567');
    expect(normalizeVietnamesePhone('84987654321')).toBe('0987654321');
  });

  it('validates legitimate lead payload and rejects invalid phone numbers', () => {
    const valid = LeadSubmissionSchema.safeParse({
      fullName: 'Trần Minh Khôi',
      phone: '+84 912-345-678',
      segment: 'student',
      coachingMode: 'online-1on1',
      goalNote: 'Muốn giảm < 5kg mỡ bụng & tăng cơ vai',
    });

    expect(valid.success).toBe(true);
    if (valid.success) {
      expect(valid.data.phone).toBe('0912345678');
      const tgMsg = formatTelegramHtmlMessage(valid.data, '30/11/2026 20:15:00');
      expect(tgMsg).toContain('&lt; 5kg mỡ bụng &amp; tăng cơ vai');
      expect(tgMsg).toContain('https://zalo.me/0912345678');
    }

    const invalid = LeadSubmissionSchema.safeParse({
      fullName: 'A',
      phone: '012345',
      segment: 'office',
      coachingMode: 'offline-1on1',
    });
    expect(invalid.success).toBe(false);
  });
});
