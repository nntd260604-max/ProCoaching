// ============================================================================
// CÔNG THỨC KHOA HỌC TÍNH BMR, TDEE, MACRO (CHUẨN CHÂU Á) & CHẨN ĐOÁN TƯ THẾ
// ============================================================================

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
  practicalPortionGuide: string[];
  recommendedPackageId: string;
  recommendedSummary: string;
}

/**
 * Phân loại BMI theo chuẩn WHO khu vực Châu Á - Thái Bình Dương (IDI & WPRO)
 * Ngưỡng thừa cân người Việt bắt đầu từ BMI >= 23.0 (thay vì 25.0 của phương Tây)
 */
export function classifyAsianBmi(bmi: number): {
  category: string;
  tone: 'amber' | 'emerald' | 'orange' | 'rose';
  advice: string;
} {
  if (bmi < 18.5) {
    return {
      category: 'Thiếu cân / Mỏng người (< 18.5)',
      tone: 'amber',
      advice:
        'Cơ thể đang thiếu khối lượng cơ nạc. Tuyệt đối tránh uống Mass nhiều đường gây tích mỡ bụng; hãy ưu tiên thặng dư nhẹ Calo (+250–300 kcal) kết hợp tập kháng lực tăng cơ bền vững.',
    };
  }
  if (bmi < 23.0) {
    return {
      category: 'Cân nặng chuẩn Châu Á (18.5 – 22.9)',
      tone: 'emerald',
      advice:
        'Tổng cân nặng nằm trong vùng chuẩn! Tuy nhiên, nếu bạn ngồi nhiều và thấy bụng dưới vẫn mềm/tích mỡ (tạng Skinny-Fat), chiến lược tốt nhất là Tái cấu trúc cơ thể (Body Recomposition) để tăng cơ – giảm mỡ đồng thời.',
    };
  }
  if (bmi < 25.0) {
    return {
      category: 'Thừa cân mức độ 1 Châu Á (23.0 – 24.9)',
      tone: 'orange',
      advice:
        'Theo chuẩn thể trạng người Việt Nam, ngưỡng 23–24.9 đã bắt đầu tích mỡ nội tạng vùng bụng. Chỉ cần thâm hụt thông minh 350–450 kcal/ngày + 3 buổi tập kháng lực 1:1/tuần sẽ về form rất nhanh sau 8–10 tuần.',
    };
  }
  return {
    category: 'Thừa cân mức cao (>= 25.0)',
    tone: 'rose',
    advice:
      'Ưu tiên hàng đầu là giảm mỡ an toàn đồng thời bảo vệ khớp gối và cột sống thắt lưng. Tránh chạy bộ cường độ cao gây quá tải khớp; hãy bắt đầu bằng kháng lực kiểm soát biên độ 1:1 và ăn đủ đạm.',
  };
}

/**
 * Tính toán BMR (Mifflin-St Jeor), TDEE, khóa sàn an toàn BMR và chia Macro thực tế
 */
export function calculateScientificTdee(input: TdeeInput): TdeeResult {
  const heightM = input.heightCm / 100;
  const rawBmi = input.weightKg / (heightM * heightM);
  const bmi = Math.round(rawBmi * 10) / 10;
  const bmiInfo = classifyAsianBmi(bmi);

  // Phương trình Mifflin-St Jeor (chuẩn xác nhất cho người trưởng thành hiện đại)
  const rawBmr =
    input.gender === 'male'
      ? 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age + 5
      : 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age - 161;

  const bmr = Math.round(rawBmr);
  const tdee = Math.round(rawBmr * input.activityMultiplier);

  // Ngưỡng sàn Calo an toàn khoa học: không bao giờ cắt dưới BMR hoặc dưới 1200 (nữ) / 1450 (nam)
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
        'Hệ thống đã tự động khóa sàn an toàn không tụt dưới mức Chuyển hóa cơ bản (BMR) để bảo vệ tuyến giáp, tránh rụng tóc và mất cơ. Phần thâm hụt còn lại sẽ tạo ra an toàn nhờ 3 buổi tập kháng lực/tuần!';
    } else {
      rawTarget = desiredTarget;
      calorieNote =
        'Mức thâm hụt khoa học ~15–18% TDEE giúp giảm trung bình 0.4–0.6kg mỡ thuần/tuần mà vẫn tỉnh táo làm việc & học tập.';
    }
  } else if (input.goal === 'recomp') {
    rawTarget = Math.max(safeFloor, Math.round(tdee - 100));
    calorieNote =
      'Chiến lược Tái cấu trúc (Body Recomposition): Ăn sát ngưỡng duy trì với hàm lượng Đạm cao để cơ thể lấy mỡ thừa vùng bụng nuôi phát triển cơ nạc.';
  } else {
    rawTarget = Math.round(tdee + 280);
    calorieNote =
      'Thặng dư sạch (Lean Bulk +280 kcal/ngày): Tăng cơ nạc tối đa, hạn chế tích mỡ bụng dưới như cách ăn nhồi nhét truyền thống.';
  }

  // Tính Protein theo kg cân nặng chuẩn khoa học thể thao (1.7g - 2.0g/kg)
  const proteinPerKg = input.goal === 'recomp' ? 2.0 : input.goal === 'fat-loss' ? 1.9 : 1.8;
  // Với người thừa cân nhiều (BMI >= 27), tính đạm trên cân nặng mục tiêu tương đối để không quá cao vô lý
  const effectiveWeightForProtein =
    bmi >= 27 ? Math.round(23.5 * heightM * heightM) : input.weightKg;

  const proteinG = Math.round(effectiveWeightForProtein * proteinPerKg);
  const fatCalories = Math.round(rawTarget * 0.26);
  const fatG = Math.max(40, Math.round(fatCalories / 9));
  const remainingCarbCalories = Math.max(320, rawTarget - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCarbCalories / 4);

  // Điều chỉnh lại tổng calo khớp chính xác 4-4-9
  const targetCalories = proteinG * 4 + carbsG * 4 + fatG * 9;

  // Quy đổi ra khẩu phần ăn thực tế tại Việt Nam theo đối tượng
  const bowlsOfRiceEquiv = Math.max(1.5, Math.round((carbsG / 42) * 2) / 2);
  const palmProteinEquiv = Math.max(3, Math.round(proteinG / 26));

  const practicalPortionGuide =
    input.audienceMode === 'office'
      ? [
          `Đạm (${proteinG}g/ngày): Tương đương ~${palmProteinEquiv} lòng bàn tay thịt nạc/cá/ức gà/tôm chia đều 3 bữa ăn văn phòng.`,
          `Tinh bột (${carbsG}g/ngày): Tương đương ~${bowlsOfRiceEquiv} chén cơm vừa cả ngày (vẫn ăn cơm trưa cùng đồng nghiệp bình thường, không cắt bỏ hoàn toàn!).`,
          `Mẹo công sở: Chỉ cần đổi 1 ly trà sữa/cà phê sữa đặc chiều sang trà không đường/Americano là bạn đã tiết kiệm ngay 350–450 kcal rỗng.`,
        ]
      : [
          `Đạm tiết kiệm (${proteinG}g/ngày): Ví dụ 3 quả trứng gà (~18g) + 250g ức/má đùi gà bỏ da (~58g) + 1 bìa đậu hũ & 1 bịch sữa tươi không đường (~22g) — tổng chi phí chỉ ~45k/ngày.`,
          `Tinh bột (${carbsG}g/ngày): Tương đương ~${bowlsOfRiceEquiv} chén cơm trắng hoặc bún/khoai lang — ưu tiên ăn trước giờ đi tập 60–90 phút để nâng tạ khỏe nhất.`,
          `Mẹo sinh viên: Khi ăn cơm quán/căn-tin, hãy gọi "cơm vừa + thêm 1 trứng hoặc thịt nạc, hạn chế chan nước sốt mỡ đường".`,
        ];

  const recommendedPackageId =
    input.goal === 'fat-loss' || input.audienceMode === 'student' ? 'goi-su-tu' : 'goi-cuu-non';

  const goalLabel =
    input.goal === 'fat-loss'
      ? 'Giảm mỡ giữ cơ'
      : input.goal === 'recomp'
        ? 'Tái cấu trúc (Tăng cơ - Giảm mỡ bụng)'
        : 'Tăng cơ sạch';

  const stepNote = input.stepsLabel ? ` • Vận động: ${input.stepsLabel}` : '';
  const recommendedSummary = `${input.gender === 'male' ? 'Nam' : 'Nữ'} ${input.age}t (${input.heightCm}cm, ${input.weightKg}kg${stepNote}) • BMI ${bmi} • BMR ${bmr} kcal • TDEE ${tdee} kcal -> Mục tiêu [${goalLabel}]: ${targetCalories} kcal/ngày (${proteinG}g P / ${carbsG}g C / ${fatG}g F)`;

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
    practicalPortionGuide,
    recommendedPackageId,
    recommendedSummary,
  };
}

export interface PostureEvaluation {
  totalScore: number;
  maxScore: number;
  riskLevel: 'low' | 'moderate' | 'high';
  badgeLabel: string;
  headline: string;
  explanation: string;
  actionPlan: string[];
  summaryForPt: string;
}

/**
 * Đánh giá kết quả Bài Test 60s Tư thế & Thể trạng Dân Văn Phòng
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
      badgeLabel: 'Mức độ 1 • Nền tảng Tốt (Điểm rủi ro: ' + totalScore + '/15)',
      headline: 'Cột sống & trao đổi chất của bạn đang ở ngưỡng kiểm soát tốt!',
      explanation:
        'Bạn chưa bị sai lệch tư thế nghiêm trọng. Đây là thời điểm vàng để tập kháng lực 1:1 định hình đường nét cơ thể, tăng sức bền và ngăn ngừa đau mỏi vai gáy về lâu dài.',
      actionPlan: [
        'Duy trì 2–3 buổi kháng lực toàn thân/tuần tập trung nhóm cơ chuỗi sau (Lưng – Mông).',
        'Đứng dậy vươn vai 2 phút sau mỗi 60 phút làm việc máy tính.',
      ],
      summaryForPt: `Test Tư Thế Văn Phòng: ${totalScore}/15 điểm (Rủi ro thấp) • Đặc điểm: ${selectedTags.join(', ')}`,
    };
  }

  if (totalScore <= 9) {
    return {
      totalScore,
      maxScore,
      riskLevel: 'moderate',
      badgeLabel: 'Mức độ 2 • Cảnh Báo Hội Chứng Công Sở (' + totalScore + '/15)',
      headline: 'Cơ thể đã bắt đầu mất cân bằng nhóm cơ & tích mỡ vùng bụng dưới!',
      explanation:
        'Việc ngồi lâu đang làm nhóm cơ ngực và cơ gập hông co cứng, kéo vai đổ về trước và làm yếu nhóm cơ giữ trục cột sống. Nếu tự tập tạ nặng sai kỹ thuật lúc này rất dễ bị đau thắt lưng hoặc khớp vai.',
      actionPlan: [
        'Thực hiện đánh giá biên độ khớp vai & khung chậu 1:1 trước khi lên mức tạ.',
        'Kết hợp 15 phút Mobility giải phóng cổ vai gáy + 45 phút kháng lực đốt mỡ mỗi buổi.',
        'Điều chỉnh nhẹ bữa trưa văn phòng & đồ uống chiều để giảm 4–6cm vòng eo sau 8 tuần.',
      ],
      summaryForPt: `Test Tư Thế Văn Phòng: ${totalScore}/15 điểm (Cảnh báo trung bình) • Đặc điểm: ${selectedTags.join(', ')}`,
    };
  }

  return {
    totalScore,
    maxScore,
    riskLevel: 'high',
    badgeLabel: 'Mức độ 3 • Ưu Tiên Chỉnh Dáng & Giảm Mỡ Nội Tạng (' + totalScore + '/15)',
    headline: 'Báo động đỏ: Cột sống đang chịu áp lực lớn & trao đổi chất bị đình trệ!',
    explanation:
      'Tình trạng đau mỏi cổ vai gáy/thắt lưng kèm sụt giảm năng lượng chiều cho thấy cơ thể đang quá tải tĩnh tại rõ rệt. Bạn tuyệt đối không nên tự tập nhảy/HIIT cường độ cao hay nhịn ăn tiêu cực.',
    actionPlan: [
      'Ưu tiên số 1: Đăng ký ngay buổi Đánh giá Chuyển động & Tư thế 1:1 để xác định đúng nhóm cơ đang co rút.',
      'Áp dụng phác đồ PT 1:1 Chỉnh Dáng & Phục Hồi Vận Động kết hợp giảm mỡ nội tạng an toàn (3 buổi x 60 phút/tuần).',
      'Tái thiết lập dinh dưỡng cân bằng đường huyết giúp hết buồn ngủ lúc 3h chiều chỉ sau 2 tuần đầu.',
    ],
    summaryForPt: `Test Tư Thế Văn Phòng: ${totalScore}/15 điểm (Mức độ CAO cần kèm 1:1 sát) • Đặc điểm: ${selectedTags.join(', ')}`,
  };
}
