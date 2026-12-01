import { describe, expect, it } from 'vitest';
import { buildCoachingAppUrl, getCoachingAppBaseUrl } from '@/lib/coaching-app-url';
import { calculateScientificTdee, evaluatePostureQuiz } from '@/lib/fitness-math';
import { getArticleBySlug, KNOWLEDGE_ARTICLES } from '@/data/articles';

describe('Web 1 (Portfolio) -> Web 2 (Coaching App) cross-domain handoff', () => {
  it('chuẩn hóa base URL Web 2 và cắt bỏ dấu gạch chéo cuối', () => {
    expect(getCoachingAppBaseUrl('https://app.procoaching.vn///')).toBe('https://app.procoaching.vn');
    expect(getCoachingAppBaseUrl('http://localhost:3001/')).toBe('http://localhost:3001');
  });

  it('tạo link nhảy sang Web 2 kèm đầy đủ gói tập, sinh viên -20%, TDEE và UTM', () => {
    const url = buildCoachingAppUrl(
      {
        path: '/dang-ky',
        packageId: 'goi-su-tu',
        segment: 'student',
        tab: 'schedule',
        diagType: 'tdee',
        diagSummary: 'Nam 21t • TDEE 2400 kcal',
        utm: {
          utmSource: 'facebook',
          utmMedium: 'cpc',
          utmCampaign: 'sv-thudaumot',
          initialLandingPage: '/sinh-vien',
        },
      },
      'https://procoaching-app.vercel.app',
    );

    const parsed = new URL(url);
    expect(parsed.origin).toBe('https://procoaching-app.vercel.app');
    expect(parsed.pathname).toBe('/dang-ky');
    expect(parsed.searchParams.get('package')).toBe('goi-su-tu');
    expect(parsed.searchParams.get('segment')).toBe('student');
    expect(parsed.searchParams.get('tab')).toBe('schedule');
    expect(parsed.searchParams.get('diagType')).toBe('tdee');
    expect(parsed.searchParams.get('diag')).toContain('TDEE 2400');
    expect(parsed.searchParams.get('utm_source')).toBe('facebook');
    expect(parsed.searchParams.get('from')).toBe('/sinh-vien');
  });

  it('bỏ qua tab=register mặc định và cắt ngắn diagnostic quá dài an toàn', () => {
    const longText = 'A'.repeat(500);
    const url = buildCoachingAppUrl(
      {
        path: '/dang-ky',
        tab: 'register',
        diagSummary: longText,
      },
      'https://procoaching-app.vercel.app',
    );
    const parsed = new URL(url);
    expect(parsed.searchParams.get('tab')).toBeNull();
    expect(parsed.searchParams.get('diag')?.length).toBe(320);
  });

  it('tính TDEE khoa học theo bước chân và khóa sàn BMR an toàn', () => {
    const res = calculateScientificTdee({
      gender: 'female',
      age: 26,
      heightCm: 158,
      weightKg: 54,
      activityMultiplier: 1.2,
      stepsLabel: 'Dưới 4.000 bước/ngày',
      goal: 'fat-loss',
      audienceMode: 'office',
    });
    expect(res.bmrFloorProtected).toBe(true);
    expect(Math.abs(res.targetCalories - res.bmr)).toBeLessThanOrEqual(15);
    expect(res.recommendedSummary).toContain('Dưới 4.000 bước/ngày');
  });

  it('chấm điểm sàng lọc thói quen ngồi văn phòng chính xác', () => {
    const ev = evaluatePostureQuiz([3, 3, 2, 2], ['neck', 'back', 'sedentary', 'fatigue']);
    expect(ev.riskLevel).toBe('high');
    expect(ev.summaryForPt.length).toBeGreaterThan(20);
  });

  it('cung cấp danh sách bài viết kiến thức SEO hợp lệ với slug duy nhất', () => {
    expect(KNOWLEDGE_ARTICLES.length).toBeGreaterThanOrEqual(3);
    const slugs = new Set(KNOWLEDGE_ARTICLES.map((a) => a.slug));
    expect(slugs.size).toBe(KNOWLEDGE_ARTICLES.length);
    for (const article of KNOWLEDGE_ARTICLES) {
      expect(article.title.length).toBeGreaterThan(15);
      expect(article.excerpt.length).toBeGreaterThan(30);
      expect(article.sections.length).toBeGreaterThan(0);
      expect(getArticleBySlug(article.slug)?.title).toBe(article.title);
    }
  });
});
