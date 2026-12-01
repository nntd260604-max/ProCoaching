// ============================================================================
// KHO MẪU GIÁO ÁN & THỰC ĐƠN SCIENCE-BASED MẶC ĐỊNH CỦA PROCOACHING
// Giúp Coach Ngô Nguyễn Thành Đạt nạp khung chuẩn trong 1 chạm rồi tinh chỉnh nhanh
// ============================================================================

export type PlanTemplateKind = 'workout' | 'nutrition' | 'both';
export type PlanTemplateCategory = 'office' | 'student' | 'general';

export interface PlanTemplateItem {
  id: string;
  name: string;
  kind: PlanTemplateKind;
  category: PlanTemplateCategory;
  isBuiltIn: boolean;
  tdeeTargetKcal: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  workoutPlanText: string;
  nutritionPlanText: string;
}

export const BUILTIN_PLAN_TEMPLATES: PlanTemplateItem[] = [
  {
    id: 'builtin-workout-ul-4d',
    name: 'Upper / Lower 4 Buổi (Gói Cừu Non — Chuẩn Khoa Học)',
    kind: 'workout',
    category: 'general',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: `LỊCH TẬP 4 BUỔI/TUẦN (90 PHÚT/BUỔI — GÓI CỪU NON)
Nguyên tắc: Khởi động khớp 10p • Nghỉ 2–3p bài đa khớp, 90s bài cô lập • Giữ RIR 1–2 (còn dư 1–2 reps chuẩn form).

• BUỔI 1 (UPPER A — Đẩy & Kéo ngang):
  1. Incline Dumbbell Press: 3 x 8–10
  2. Chest-Supported Machine Row: 3 x 8–10
  3. Lat Pulldown (Medium Grip): 3 x 10–12
  4. Seated DB Shoulder Press: 3 x 10–12
  5. Cable Lateral Raise: 3 x 12–15
  6. Rope Triceps Pushdown + DB Curl: 3 x 12

• BUỔI 2 (LOWER A — Ưu tiên Đùi trước & Core):
  1. Hack Squat / Goblet-Barbell Squat: 3 x 6–8
  2. Romanian Deadlift (DB/BB): 3 x 8–10
  3. Bulgarian Split Squat: 3 x 10 mỗi chân
  4. Seated Leg Curl: 3 x 10–12
  5. Standing Calf Raise: 3 x 12–15
  6. Dead Bug / Cable Crunch: 3 x 12–15

• BUỔI 3 (UPPER B — Lưng rộng & Vai sau):
  1. Neutral-Grip Lat Pulldown / Assisted Pull-up: 3 x 8–10
  2. Flat Machine Chest Press: 3 x 8–10
  3. Seated Cable Row: 3 x 10–12
  4. Pec Deck Fly: 3 x 12–15
  5. Face Pull / Reverse Pec Deck: 3 x 15
  6. Incline DB Curl + Overhead Triceps Ext: 3 x 12

• BUỔI 4 (LOWER B — Ưu tiên Chuỗi sau & Mông):
  1. Hip Thrust (Machine/BB): 3 x 8–10
  2. Leg Press (Chân đặt cao vừa): 3 x 10–12
  3. Lying Leg Curl: 3 x 10–12
  4. Leg Extension: 3 x 12–15
  5. Hyperextension / Plank Bracing: 3 x 12–15`,
    nutritionPlanText: '',
  },
  {
    id: 'builtin-workout-office-4d',
    name: 'Văn Phòng Mở Vai – Khỏe Lưng – Giảm Mỡ (4 Buổi)',
    kind: 'workout',
    category: 'office',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: `GIÁO ÁN DÂN VĂN PHÒNG (4 BUỔI × 90 PHÚT — MỞ KHỚP VAI & HÔNG)
Lưu ý: 10 phút đầu mở ngực (Thoracic Opener), kích hoạt cơ mông & vai sau trước khi nâng tạ.

• BUỔI 1 (LƯNG TRÊN – VAI SAU – NGỰC):
  1. Chest-Supported Row: 3 x 10–12 (ép bả vai kiểm soát 2s)
  2. Incline DB Press (ghế 30°): 3 x 10
  3. Lat Pulldown (tay rộng vừa): 3 x 10–12
  4. Cable Face Pull (xoay ngoài vai): 4 x 15
  5. Cable Lateral Raise: 3 x 12–15
  6. Bird-Dog + Dead Bug: 3 x 10 mỗi bên

• BUỔI 2 (MÔNG – ĐÙI SAU – ỔN ĐỊNH THẮT LƯNG):
  1. Dumbbell Romanian Deadlift: 3 x 10 (gồng lõi bracing kỹ)
  2. Goblet Squat / Leg Press: 3 x 10–12
  3. Glute Bridge / Hip Thrust: 3 x 10–12
  4. Seated Leg Curl: 3 x 12
  5. Pallof Press (chống xoay cột sống): 3 x 12 mỗi bên

• BUỔI 3 (THÂN TRÊN CÂN BẰNG):
  1. Seated Cable Row (tay trung lập): 3 x 10–12
  2. Machine Chest Press: 3 x 10–12
  3. Single-Arm Lat Pulldown: 3 x 10–12
  4. Reverse Pec Deck: 3 x 15
  5. Hammer Curl + Triceps Pushdown: 3 x 12

• BUỔI 4 (TOÀN THÂN & TIÊU HAO NĂNG LƯỢNG):
  1. Split Squat / Walking Lunge: 3 x 10 mỗi chân
  2. Cable Pull-Through / Kettlebell Hinge: 3 x 12
  3. Assisted Dip / Push-up nghiêng: 3 x 10–12
  4. Farmer's Walk (tư thế thẳng lưng): 3 x 30m
  5. Đi bộ dốc nhẹ (Incline Walk 8–10%): 12–15 phút cuối buổi`,
    nutritionPlanText: '',
  },
  {
    id: 'builtin-workout-ppl-6d',
    name: 'Push / Pull / Legs x2 — 6 Buổi (Gói Sư Tử)',
    kind: 'workout',
    category: 'general',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: `LỊCH TẬP 6 BUỔI/TUẦN (90 PHÚT/BUỔI — GÓI SƯ TỬ)
Chu kỳ: Push A → Pull A → Legs A → Push B → Pull B → Legs B → Nghỉ Chủ Nhật.

• PUSH A (Ngực – Vai trước/ngang – Tay sau):
  1. Incline Barbell / DB Press: 3 x 6–8
  2. Flat Machine Chest Press: 3 x 8–10
  3. Cable Fly (từ dưới lên): 3 x 12–15
  4. Seated DB Shoulder Press: 3 x 8–10
  5. Cable Lateral Raise: 4 x 12–15
  6. Overhead Cable Triceps Ext: 3 x 10–12

• PULL A (Lưng xô – Lưng dày – Tay trước):
  1. Weighted / Assisted Pull-up hoặc Lat Pulldown: 3 x 8–10
  2. Chest-Supported T-Bar / Machine Row: 3 x 8–10
  3. Single-Arm Cable Row: 3 x 10–12
  4. Reverse Pec Deck / Face Pull: 3 x 15
  5. Incline DB Curl: 3 x 10–12
  6. Hammer Curl: 3 x 12

• LEGS A (Ưu tiên Đùi trước & Bắp chân):
  1. Hack Squat / Barbell Squat: 3 x 6–8
  2. Leg Press: 3 x 10–12
  3. Leg Extension: 3 x 12–15
  4. Seated Leg Curl: 3 x 10–12
  5. Standing Calf Raise: 4 x 12–15
  6. Hanging Knee Raise / Cable Crunch: 3 x 12–15

• PUSH B (Ưu tiên Vai – Ngực trên):
  1. Overhead Machine / DB Press: 3 x 8–10
  2. Incline Machine Press: 3 x 8–10
  3. Pec Deck Fly: 3 x 12–15
  4. DB Lateral Raise: 4 x 12–15
  5. Rope Pushdown: 3 x 10–12
  6. Single-Arm Triceps Kickback (Cable): 2 x 12–15

• PULL B (Ưu tiên Độ dày lưng & Chuỗi sau):
  1. Seated Cable Row (rộng tay cho lưng trên): 3 x 8–10
  2. Neutral-Grip Lat Pulldown: 3 x 10–12
  3. Straight-Arm Cable Pulldown: 3 x 12–15
  4. Rear Delt Cable Fly: 3 x 15
  5. EZ-Bar / Preacher Curl: 3 x 10–12
  6. Cable Hammer Curl: 2 x 12–15

• LEGS B (Ưu tiên Đùi sau & Mông):
  1. Romanian Deadlift (BB/DB): 3 x 6–8
  2. Hip Thrust: 3 x 8–10
  3. Bulgarian Split Squat: 3 x 10 mỗi chân
  4. Lying Leg Curl: 3 x 10–12
  5. Seated Calf Raise: 4 x 12–15`,
    nutritionPlanText: '',
  },
  {
    id: 'builtin-workout-beginner-4d',
    name: 'Nền Tảng Kỹ Thuật Gốc — Người Mới / Sinh Viên (4 Buổi)',
    kind: 'workout',
    category: 'student',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: `LỘ TRÌNH XÂY KỸ THUẬT GỐC 4 BUỔI/TUẦN (SINH VIÊN / NGƯỜI MỚI)
Mục tiêu 4 tuần đầu: Chuẩn biên độ chuyển động, kiểm soát nhịp hạ tạ 2–3 giây và tăng tạ an toàn từng tuần.

• BUỔI 1 (UPPER FOUNDATION):
  1. Dumbbell Bench Press: 3 x 8–10
  2. Lat Pulldown: 3 x 10–12
  3. Seated Cable Row: 3 x 10–12
  4. Dumbbell Lateral Raise: 3 x 12–15
  5. Cable Triceps Pushdown + DB Curl: 3 x 12

• BUỔI 2 (LOWER FOUNDATION):
  1. Goblet Squat → Barbell Squat: 3 x 8–10
  2. Dumbbell Romanian Deadlift: 3 x 10
  3. Leg Press: 3 x 10–12
  4. Seated Leg Curl: 3 x 12
  5. Plank Bracing: 3 x 40–60 giây

• BUỔI 3 (UPPER PROGRESSION):
  1. Incline DB Press: 3 x 8–10
  2. Chest-Supported Row: 3 x 10–12
  3. Seated DB Shoulder Press: 3 x 10
  4. Face Pull: 3 x 15
  5. Hammer Curl + Overhead Triceps Ext: 3 x 12

• BUỔI 4 (LOWER & CORE):
  1. Split Squat / Reverse Lunge: 3 x 10 mỗi chân
  2. Hip Thrust: 3 x 10–12
  3. Leg Extension: 3 x 12–15
  4. Standing Calf Raise: 3 x 15
  5. Cable Crunch: 3 x 12–15`,
    nutritionPlanText: '',
  },
  {
    id: 'builtin-nutrition-office-cut',
    name: 'Thực Đơn Văn Phòng Ăn Ngoài — Giảm Mỡ Khoa Học',
    kind: 'nutrition',
    category: 'office',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: '',
    nutritionPlanText: `HƯỚNG DẪN DINH DƯỠNG DÂN VĂN PHÒNG (KHÔNG NHỊN ĂN — DỄ GỌI MÓN NGOÀI)
• Mục tiêu NEAT: Duy trì tối thiểu 7.000 – 8.000 bước/ngày (đi bộ 10p sau bữa trưa & tối).
• Nước uống: 2.2 – 2.8 lít/ngày • Ưu tiên cà phê đen / trà không đường (tránh trà sữa, nước ngọt có đường).

• BỮA SÁNG (Nhanh gọn 5 phút — giàu đạm):
  - Chọn 1: 2–3 trứng ốp la/luộc + 1 ổ bánh mì vừa | Hoặc 1 tô phở tái nạc ít bánh phở (hớt mỡ nổi) | Hoặc 1 muỗng Whey + 1 trái chuối.

• BỮA TRƯA VĂN PHÒNG (Ưu tiên nạc – luộc/nướng/hấp):
  - Cơm trưa quán: 1 chén cơm vừa (150–180g chín) + 150–180g đạm nạc (ức gà, thịt thăn kho ít mỡ, cá kho/hấp, đậu hũ nhồi thịt) + 1 phần rau xanh lớn.
  - Mẹo gọi món: Cơm tấm chọn sườn nạc bỏ mỡ/bỏ bì, xin ít mỡ hành; cơm gà chọn ức/đùi bỏ da.

• BỮA PHỤ TRƯỚC TẬP 60–90 PHÚT (Tránh hụt sức lúc 18h):
  - 1 trái chuối / 1 lát bánh mì đen + 1 hộp sữa chua Hy Lạp hoặc sữa tươi không đường.

• BỮA TỐI SAU TẬP (Phục hồi cơ bắp):
  - 1 chén cơm vừa (hoặc 200g khoai lang) + 150–200g thịt/cá/trứng/đậu hũ + rau luộc/canh rau.

• XỬ LÝ TIỆC CÔNG TY:
  - Giữ đủ đạm ở bữa sáng/trưa, ưu tiên đồ nướng/hấp/hải sản trên bàn tiệc, ngày hôm sau ăn lại bình thường — tuyệt đối không nhịn ăn bù.`,
  },
  {
    id: 'builtin-nutrition-student-budget',
    name: 'Thực Đơn Sinh Viên Tiết Kiệm — Độ Dáng & Giữ Cơ',
    kind: 'nutrition',
    category: 'student',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: '',
    nutritionPlanText: `THỰC ĐƠN SINH VIÊN TỐI ƯU CHI PHÍ (ĐỦ ĐẠM — DỄ MUA Ở CHỢ / SIÊU THỊ)
• Mục tiêu bước chân: 7.500 – 9.000 bước/ngày • Ngủ đủ 7–8 tiếng (hạn chế thức quá khuya làm giảm phục hồi).

• NGUỒN ĐẠM RẺ & HIỆU QUẢ NHẤT:
  - Ức gà (65–80k/kg), trứng gà, thịt nạc vai/thăn heo, cá nục/cá basa bỏ mỡ bụng, đậu hũ trắng.
  - Mẹo chuẩn bị nhanh: Ướp 1kg ức gà chia 5 phần áp chảo ít dầu (nồi chiên không dầu 180°C trong 14 phút).

• KHUNG BỮA ĂN GỢI Ý MỖI NGÀY:
  - Sáng: 3 quả trứng luộc/ốp la + 1 gói xôi nhỏ hoặc 1 ổ bánh mì ốp la ít sốt.
  - Trưa (Cơm bình dân / tự nấu): 1.5 chén cơm + 150–180g ức gà/thịt nạc/cá + 1 đĩa rau luộc hoặc canh.
  - Trước tập 60p: 1–2 trái chuối hoặc 1 củ khoai lang nhỏ + nước lọc đủ.
  - Tối sau tập: 1–1.5 chén cơm + 150–200g đạm (trứng + đậu hũ + thịt nạc/gà) + rau xanh.

• LƯU Ý:
  - Không cần mua thực phẩm bổ sung đắt tiền nếu chưa ăn đủ cơm – thịt – trứng cơ bản. Nếu bận học không đủ đạm, chỉ cần cân nhắc Whey/Creatine cơ bản sau khi hỏi Thành Đạt.`,
  },
  {
    id: 'builtin-nutrition-lean-bulk',
    name: 'Dinh Dưỡng Tăng Cơ Sạch (Lean Bulk — Hạn Chế Tích Mỡ)',
    kind: 'nutrition',
    category: 'general',
    isBuiltIn: true,
    tdeeTargetKcal: null,
    proteinG: null,
    carbsG: null,
    fatG: null,
    workoutPlanText: '',
    nutritionPlanText: `CHIẾN LƯỢC TĂNG CƠ SẠCH (THẶNG DƯ KIỂM SOÁT +250–300 KCAL/NGÀY)
• Tốc độ tăng cân mục tiêu: ~0.25 – 0.4 kg/tuần (tăng quá nhanh sẽ chủ yếu tích mỡ bụng).
• Đủ Đạm: 1.8 – 2.0g/kg cân nặng chia đều 3–4 bữa để tối ưu tổng hợp đạm cơ (MPS).

• PHÂN BỔ TINH BỘT QUANH BUỔI TẬP (Tối ưu hiệu suất nâng tạ):
  - Trước tập 60–90p: 40–60g Carbs dễ tiêu (cơm trắng, chuối, bánh mì, yến mạch) + 25–30g Protein.
  - Sau tập trong 2 giờ: Bữa chính giàu cơm + thịt nạc/cá/trứng + rau củ.

• NẾU KHÓ ĂN ĐỦ CALO:
  - Ưu tiên cơm trắng dẻo, mì/phở, sữa tươi, chuối + bơ đậu phộng tự nhiên (1–2 muỗng) thay vì đồ chiên dầu công nghiệp hoặc nước ngọt.
  - Theo dõi cân nặng trung bình mỗi sáng 3–4 ngày/tuần trên Cổng Học Viên để Thành Đạt điều chỉnh ±150 kcal kịp thời.`,
  },
];

/**
 * Tự động bóc tách nhanh Giới tính, Tuổi, Chiều cao, Cân nặng từ ghi chú sức khỏe/TDEE đã đính kèm của khách
 * VD: "Nam 28t (172cm, 74kg • Vận động: 4.000 – 7.500 bước/ngày)..."
 */
export function parseQuickMetricsFromHealthNotes(healthNotes: string): {
  gender?: 'male' | 'female';
  age?: number;
  heightCm?: number;
  weightKg?: number;
} {
  if (!healthNotes) return {};
  const result: {
    gender?: 'male' | 'female';
    age?: number;
    heightCm?: number;
    weightKg?: number;
  } = {};

  if (/(?<!\p{L})Nữ(?!\p{L})/iu.test(healthNotes)) result.gender = 'female';
  else if (/(?<!\p{L})Nam(?!\p{L})/iu.test(healthNotes)) result.gender = 'male';

  const ageMatch = healthNotes.match(/\b(\d{2})\s*t\b/i);
  if (ageMatch) {
    const a = Number(ageMatch[1]);
    if (a >= 14 && a <= 75) result.age = a;
  }

  const heightMatch = healthNotes.match(/\b(1\d{2}|2[0-2]\d)\s*cm\b/i);
  if (heightMatch) {
    result.heightCm = Number(heightMatch[1]);
  }

  const weightMatch = healthNotes.match(/\b(\d{2,3}(?:\.\d)?)\s*kg\b/i);
  if (weightMatch) {
    const w = Number(weightMatch[1]);
    if (w >= 30 && w <= 200) result.weightKg = w;
  }

  return result;
}
