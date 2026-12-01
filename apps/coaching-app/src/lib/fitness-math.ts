// ============================================================================
// CÔNG THỨC THAM KHẢO TÍNH BMR, TDEE, MACRO (CHUẨN CHÂU Á) & SÀNG LỌC VẬN ĐỘNG
// Lưu ý: Mọi kết quả chỉ mang tính tham khảo thể chất, không thay thế tư vấn y khoa.
// ============================================================================

import type { PackageId } from '@/data/pt-profile';

export type Gender = 'male' | 'female';
export type FitnessGoal = 'fat-loss' | 'recomp' | 'muscle-gain';
export type AudienceMode = 'office' | 'student';
export type ActivityMultiplier = 1.2 | 1.375 | 1.55 | 1.725;

export interface TdeeInput {
  gender: Gender;
  age: number;
  heightCm: number;
  weightKg: number;
  activityMultiplier: ActivityMultiplier;
  stepsLabel?: string;
  goal: FitnessGoal;
  audienceMode: AudienceMode;
}

export interface TdeeResult {
  bmi: number;
  bmiCategory: string;
  bmiTone: 'amber' | 'emerald' | 'orange' | 'rose';
  bmiAdvice: string;
  bmr: number;
  tdee: number;
  targetCalories: number;
  bmrFloorProtected: boolean;
  calorieNote: string;
  macros: {
    proteinG: number;
    carbsG: number;
    fatG: number;
  };
  recommendedPackageId: PackageId;
  recommendedSummary: string;
  disclaimer: string;
}

export const FITNESS_MEDICAL_DISCLAIMER =
  'Số liệu chỉ mang tính tham khảo dinh dưỡng & vận động thể chất, không thay thế chẩn đoán hay chỉ định y khoa.';

/**
 * Phân loại BMI tham khảo theo ngưỡng WHO khu vực Châu Á - Thái Bình Dương (IDI & WPRO)
 */
export function classifyAsianBmi(bmi: number): {
  category: string;
  tone: 'amber' | 'emerald' | 'orange' | 'rose';
  advice: string;
} {
  if (bmi < 18.5) {
    return {
      category: 'Nhẹ cân (< 18.5)',
      tone: 'amber',
      advice:
        'Khối lượng cơ thể đang ở mức thấp. Nên ưu tiên thặng dư năng lượng vừa phải (+250–300 kcal) kết hợp tập kháng lực để phát triển khối cơ nạc.',
    };
  }
  if (bmi < 23.0) {
    return {
      category: 'Cân nặng chuẩn Châu Á (18.5 – 22.9)',
      tone: 'emerald',
      advice:
        'Tổng cân nặng nằm trong ngưỡng chuẩn. Nếu bạn ít vận động và muốn cơ thể săn chắc hơn, hướng Tái cấu trúc hình thể (Body Recomposition) là lựa chọn phù hợp.',
    };
  }
  if (bmi < 25.0) {
    return {
      category: 'Thừa cân mức 1 Châu Á (23.0 – 24.9)',
      tone: 'orange',
      advice:
        'Theo thang tham khảo Châu Á, ngưỡng 23.0 – 24.9 bắt đầu có xu hướng tích mỡ dự trữ. Nên áp dụng mức thâm hụt calo vừa phải kết hợp tập kháng lực 4–6 buổi/tuần.',
    };
  }
  return {
    category: 'Thừa cân mức cao (>= 25.0)',
    tone: 'rose',
    advice:
      'Nên ưu tiên kiểm soát năng lượng bền vững song song với các bài kháng lực kiểm soát kỹ thuật để giảm áp lực lên khớp gối và lưng dưới.',
  };
}

/**
 * Tính toán BMR (Mifflin-St Jeor), TDEE, khóa sàn an toàn BMR và phân bổ Macro tham khảo
 */
export function calculateScientificTdee(input: TdeeInput): TdeeResult {
  // Khóa miền an toàn phòng vệ chia cho 0 / NaN / giá trị âm (BUG-17)
  const safeAge = Number.isFinite(input.age) ? Math.min(90, Math.max(12, Math.round(input.age))) : 25;
  const safeHeightCm = Number.isFinite(input.heightCm)
    ? Math.min(230, Math.max(100, input.heightCm))
    : 168;
  const safeWeightKg = Number.isFinite(input.weightKg)
    ? Math.min(250, Math.max(25, input.weightKg))
    : 65;

  const heightM = safeHeightCm / 100;
  const rawBmi = safeWeightKg / (heightM * heightM);
  const bmi = Math.round(rawBmi * 10) / 10;
  const bmiInfo = classifyAsianBmi(bmi);

  const rawBmr =
    input.gender === 'male'
      ? 10 * safeWeightKg + 6.25 * safeHeightCm - 5 * safeAge + 5
      : 10 * safeWeightKg + 6.25 * safeHeightCm - 5 * safeAge - 161;

  const bmr = Math.round(rawBmr);
  const tdee = Math.round(rawBmr * input.activityMultiplier);

  const absoluteMinFloor = input.gender === 'female' ? 1200 : 1450;
  const safeFloor = Math.max(bmr, absoluteMinFloor);

  let rawTarget = tdee;
  let bmrFloorProtected = false;
  let calorieNote = '';

  if (input.goal === 'fat-loss') {
    const desiredTarget = Math.round(tdee - Math.min(450, tdee * 0.18));
    if (desiredTarget < safeFloor) {
      rawTarget = safeFloor;
      bmrFloorProtected = true;
      calorieNote =
        'Công cụ giữ mức ăn không thấp hơn ngưỡng Chuyển hóa cơ bản (BMR) để tránh thiếu hụt năng lượng quá mức; phần tiêu hao nên được bổ trợ qua vận động và tập kháng lực.';
    } else {
      rawTarget = desiredTarget;
      calorieNote =
        'Mức thâm hụt tham khảo ~15–18% so với TDEE giúp hỗ trợ giảm mỡ mà vẫn duy trì năng lượng sinh hoạt & làm việc.';
    }
  } else if (input.goal === 'recomp') {
    rawTarget = Math.max(safeFloor, Math.round(tdee - 100));
    calorieNote =
      'Định hướng Tái cấu trúc (Body Recomposition): ăn gần mức duy trì kết hợp lượng Protein đầy đủ và tập kháng lực đều đặn.';
  } else {
    rawTarget = Math.round(tdee + 280);
    calorieNote =
      'Mức thặng dư kiểm soát (+280 kcal/ngày) hỗ trợ xây dựng cơ bắp và hạn chế tích mỡ dư thừa.';
  }

  const proteinPerKg = input.goal === 'recomp' ? 2.0 : input.goal === 'fat-loss' ? 1.9 : 1.8;
  const effectiveWeightForProtein =
    bmi >= 27 ? Math.round(23.5 * heightM * heightM) : safeWeightKg;

  const proteinG = Math.round(effectiveWeightForProtein * proteinPerKg);
  const fatCalories = Math.round(rawTarget * 0.26);
  const fatG = Math.max(40, Math.round(fatCalories / 9));
  const remainingCarbCalories = Math.max(320, rawTarget - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCarbCalories / 4);

  const targetCalories = proteinG * 4 + carbsG * 4 + fatG * 9;

  const recommendedPackageId: PackageId =
    input.goal === 'fat-loss' || input.audienceMode === 'student' ? 'goi-su-tu' : 'goi-cuu-non';

  const goalLabel =
    input.goal === 'fat-loss'
      ? 'Giảm mỡ'
      : input.goal === 'recomp'
        ? 'Tái cấu trúc hình thể'
        : 'Tăng cơ';

  const stepNote = input.stepsLabel ? ` • Vận động: ${input.stepsLabel}` : '';
  const recommendedSummary = `${input.gender === 'male' ? 'Nam' : 'Nữ'} ${safeAge}t (${safeHeightCm}cm, ${safeWeightKg}kg${stepNote}) • BMI ${bmi} • BMR ${bmr} kcal • TDEE ${tdee} kcal -> Mục tiêu [${goalLabel}]: ${targetCalories} kcal/ngày (${proteinG}g P / ${carbsG}g C / ${fatG}g F)`;

  return {
    bmi,
    bmiCategory: bmiInfo.category,
    bmiTone: bmiInfo.tone,
    bmiAdvice: bmiInfo.advice,
    bmr,
    tdee,
    targetCalories,
    bmrFloorProtected,
    calorieNote,
    macros: { proteinG, carbsG, fatG },
    recommendedPackageId,
    recommendedSummary,
    disclaimer: FITNESS_MEDICAL_DISCLAIMER,
  };
}

export interface PostureEvaluation {
  totalScore: number;
  maxScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  badgeLabel: string;
  headline: string;
  explanation: string;
  summaryForPt: string;
  disclaimer: string;
}

/**
 * Đánh giá tham khảo Bài Sàng Lọc Thói Quen Ngồi & Vận Động Văn Phòng
 */
export function evaluatePostureQuiz(
  scores: number[],
  selectedTags: string[],
): PostureEvaluation {
  const totalScore = scores.reduce((acc, s) => acc + s, 0);
  const maxScore = 15;

  if (totalScore <= 4) {
    return {
      totalScore,
      maxScore,
      riskLevel: 'low',
      badgeLabel: `Mức tham khảo 1 • Thói quen vận động ổn (${totalScore}/15)`,
      headline: 'Nền tảng sinh hoạt và vận động hiện tại khá cân bằng.',
      explanation:
        'Bạn duy trì thói quen đi lại tương đối tốt. Việc bổ sung các buổi tập kháng lực 90 phút/buổi đúng kỹ thuật sẽ giúp tăng sức mạnh nhóm cơ lưng – mông và cải thiện vóc dáng săn chắc hơn.',
      summaryForPt: `Sàng lọc vận động văn phòng: ${totalScore}/15 điểm (Mức 1) • Ghi nhận: ${selectedTags.join(', ')}`,
      disclaimer: FITNESS_MEDICAL_DISCLAIMER,
    };
  }

  if (totalScore <= 9) {
    return {
      totalScore,
      maxScore,
      riskLevel: 'moderate',
      badgeLabel: `Mức tham khảo 2 • Ít vận động do ngồi nhiều (${totalScore}/15)`,
      headline: 'Thói quen ngồi lâu đang bắt đầu gây căng mỏi cơ và giảm tiêu hao năng lượng.',
      explanation:
        'Ngồi làm việc liên tục nhiều giờ dễ khiến vùng vai – hông kém linh hoạt và tích lũy mỡ dự trữ. Bạn nên bắt đầu với lộ trình kèm 1:1 (90 phút/buổi) kết hợp bài tập linh hoạt khớp và kháng lực cơ bản.',
      summaryForPt: `Sàng lọc vận động văn phòng: ${totalScore}/15 điểm (Mức 2) • Ghi nhận: ${selectedTags.join(', ')}`,
      disclaimer: FITNESS_MEDICAL_DISCLAIMER,
    };
  }

  return {
    totalScore,
    maxScore,
    riskLevel: 'high',
    badgeLabel: `Mức tham khảo 3 • Tĩnh tại cao, cần ưu tiên vận động (${totalScore}/15)`,
    headline: 'Thời gian ngồi tĩnh tại đang chiếm phần lớn ngày làm việc của bạn.',
    explanation:
      'Khi cơ thể ít vận động trong thời gian dài, bạn không nên tự tập quá sức đột ngột hay cắt giảm ăn uống cực đoan. Hướng đi phù hợp là tập kháng lực kiểm soát biên độ 1:1 (90 phút/buổi) kết hợp cân đối lại bữa ăn hàng ngày. (Lưu ý: nếu có cơn đau cấp tính hoặc tê lan, bạn nên thăm khám bác sĩ chuyên khoa trước khi tập).',
    summaryForPt: `Sàng lọc vận động văn phòng: ${totalScore}/15 điểm (Mức 3 - Tĩnh tại cao) • Ghi nhận: ${selectedTags.join(', ')}`,
    disclaimer: FITNESS_MEDICAL_DISCLAIMER,
  };
}
