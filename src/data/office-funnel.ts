// ============================================================================
// DỮ LIỆU CHUYÊN BIỆT NHÁNH LANDING PAGE #1: DÂN VĂN PHÒNG (/dan-van-phong)
// ============================================================================

export interface OfficePainCard {
  code: string;
  title: string;
  symptom: string;
  scientificCause: string;
  targetedFix: string;
}

export interface PostureQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    score: number; // 0 (tốt) -> 3 (rủi ro cao)
    tag: string;
  }[];
}

export const OFFICE_HERO = {
  eyebrow: 'CHUYÊN BIỆT CHO DÂN VĂN PHÒNG • IT • NGÂN HÀNG • QUẢN LÝ',
  headline: 'Ngồi Máy Tính 8 Tiếng Mỗi Ngày Không Có Nghĩa Là Bạn Phải Chấp Nhận Bụng Mỡ & Đau Mỏi Vai Gáy.',
  subheadline:
    'Lộ trình PT 1 kèm 1 cá nhân hóa chỉ 3 giờ/tuần: Giải phóng cơ co cứng cột sống, đánh bay mỡ nội tạng công sở mà vẫn ăn cơm trưa cùng đồng nghiệp, linh hoạt 100% khi bạn họp muộn hay đi công tác.',
  primaryCta: 'Đánh Giá Tư Thế & Nhận Lộ Trình 1:1',
  secondaryCta: 'Làm Bài Test Cổ Vai Gáy 60s',
  trustPoints: [
    'Đổi lịch linh hoạt trước 4h khi họp đột xuất',
    '100% kèm riêng 1:1 • Không chèo kéo mua gói',
    'Chỉnh tư thế kết hợp giảm mỡ an toàn cho cột sống',
  ],
};

export const OFFICE_SYNDROMES: OfficePainCard[] = [
  {
    code: 'Hội chứng #01',
    title: 'Cổ Rùa & Gù Lưng Trên (Upper Crossed Syndrome)',
    symptom: 'Đầu nhô về trước màn hình, hai vai cuộn tròn vào trong, căng cứng mỏi nhức vùng gáy – bả vai mỗi chiều.',
    scientificCause:
      'Cơ ngực bé & cơ thang trên bị co rút liên tục suốt 8 tiếng gõ phím, trong khi nhóm cơ gập cổ sâu và cơ lưng giữa (Rhomboids/Lower Traps) bị yếu đi.',
    targetedFix:
      'Mở khớp ngực chủ động + kích hoạt nhóm cơ kéo bả vai tỉ lệ 2 Kéo : 1 Đẩy giúp trả lại trục cổ thẳng tự nhiên.',
  },
  {
    code: 'Hội chứng #02',
    title: 'Võng Thắt Lưng & Mông "Ngủ Quên" (Lower Crossed Syndrome)',
    symptom: 'Đứng nghiêng thấy bụng dưới ưỡn ra trước dù người không quá béo, đứng lâu hoặc ngồi lâu đều ê ẩm thắt lưng.',
    scientificCause:
      'Ngồi ghế liên tục làm cơ gập hông (Hip Flexors) co ngắn kéo đổ khung chậu ra trước, đồng thời cơ mông và cơ bụng sâu mất khả năng gồng giữ cột sống.',
    targetedFix:
      'Giải phóng cơ gập hông + huấn luyện gồng Core 360 độ (Bracing) & đánh thức nhóm cơ mông bảo vệ đĩa đệm lưng dưới.',
  },
  {
    code: 'Hội chứng #03',
    title: 'Mỡ Bụng Dưới & Mỡ Nội Tạng Do Cortisol Công Sở',
    symptom: 'Tay chân vẫn gọn nhưng vòng bụng ngày càng chật cạp quần âu/chân váy, xét nghiệm sức khỏe định kỳ cảnh báo mỡ máu/gan nhiễm mỡ nhẹ.',
    scientificCause:
      'Căng thẳng KPI, thiếu ngủ kết hợp calo ẩn từ trà sữa chiều, cà phê sữa đá và ít vận động (NEAT thấp) khiến cơ thể ưu tiên tích mỡ vùng bụng.',
    targetedFix:
      'Tập kháng lực 1:1 nhóm cơ lớn tăng độ nhạy Insulin + tinh chỉnh thông minh bữa trưa văn phòng giúp giảm 6–10cm vòng eo không cần nhịn đói.',
  },
  {
    code: 'Hội chứng #04',
    title: 'Sập Nguồn Năng Lượng Lúc 15:00 Chiều',
    symptom: 'Sau bữa trưa rất dễ buồn ngủ, mất tập trung, tan làm chỉ muốn nằm dài trên sofa không còn sức bước tới phòng tập.',
    scientificCause:
      'Bữa trưa nạp quá nhanh tinh bột tinh chế gây tăng – tụt đường huyết đột ngột, cộng thêm tuần hoàn máu kém do ngồi bất động.',
    targetedFix:
      'Sắp xếp thứ tự ăn (Rau -> Đạm -> Tinh bột) giữ tỉnh táo suốt chiều & thiết kế buổi tập vừa ngưỡng hồi phục giúp ngủ sâu giấc hơn.',
  },
];

export const OFFICE_MEAL_SOLUTIONS = [
  {
    situation: 'Bữa sáng vội trước giờ chấm công',
    trap: 'Bánh mì pate nhiều sốt bơ hoặc nhịn sáng uống ly cà phê sữa đặc lớn (400 kcal rỗng, thiếu đạm).',
    smartSwap: 'Phở bò nạm/tái ít bánh phở hoặc Bánh mì 2 trứng ốp la + Cà phê đen/Americano ít sữa tươi (~380 kcal, 24g Protein no tới trưa).',
  },
  {
    situation: 'Cơm trưa văn phòng cùng đồng nghiệp',
    trap: 'Cơm tấm sườn bì chả mỡ hành đẫm nước mắm ngọt hoặc cơm phần đầy ắp cơm trắng, thịt kho tàu nhiều mỡ (~850–1.000 kcal).',
    smartSwap: 'Vẫn đi ăn cùng team bình thường: gọi thêm 1 đĩa rau luộc, ưu tiên thịt nạc/cá/đậu hũ/gà bỏ da, bớt 1/3 lượng cơm trắng (~520 kcal, không bị lạc lõng).',
  },
  {
    situation: 'Trà chiều văn phòng & Tiệc tiếp khách tối',
    trap: 'Trà sữa trân châu kem cheese (550 kcal) hoặc nhịn ăn cả ngày rồi tối đi nhậu ăn bù quá đà.',
    smartSwap: 'Trà ô long/trà trái cây không đường (hoặc sữa hạt không đường). Khi có lịch tiếp khách tối: ăn nhẹ đạm trước khi đi và ưu tiên mồi hải sản/thịt nướng thay vì đồ chiên bột.',
  },
];

export const POSTURE_QUIZ_QUESTIONS: PostureQuestion[] = [
  {
    id: 'sitting_hours',
    question: '1. Trung bình mỗi ngày bạn ngồi làm việc trước máy tính/điện thoại bao nhiêu tiếng?',
    options: [
      { label: 'Dưới 5 tiếng, có đi lại thường xuyên', score: 0, tag: 'Ít tĩnh tại' },
      { label: 'Từ 6 – 8 tiếng/ngày', score: 1, tag: 'Ngồi tiêu chuẩn công sở' },
      { label: 'Từ 8 – 10 tiếng/ngày, ít đứng dậy', score: 2, tag: 'Ngồi lâu nguy cơ cao' },
      { label: 'Trên 10 tiếng/ngày (hay OT tối)', score: 3, tag: 'Quá tải tĩnh tại' },
    ],
  },
  {
    id: 'pain_area',
    question: '2. Cơ thể bạn đang xuất hiện cảm giác căng mỏi ở vùng nào thường xuyên nhất?',
    options: [
      { label: 'Hầu như không đau mỏi đáng kể', score: 0, tag: 'Cơ xương khớp ổn' },
      { label: 'Mỏi nhẹ cổ vai gáy vào cuối ngày làm việc', score: 1, tag: 'Mỏi vai gáy nhẹ' },
      { label: 'Đau mỏi rõ vùng cổ vai gáy HOẶC ê thắt lưng khi ngồi/đứng lâu', score: 2, tag: 'Sai lệch tư thế rõ' },
      { label: 'Đau nhức cả cổ vai gáy lẫn thắt lưng, đôi khi tê mỏi xuống vai/tay', score: 3, tag: 'Cần can thiệp chỉnh tư thế sớm' },
    ],
  },
  {
    id: 'belly_posture',
    question: '3. Khi đứng thả lỏng nhìn ngang trước gương, bạn nhận thấy dáng người mình thế nào?',
    options: [
      { label: 'Lưng thẳng, bụng phẳng tương đối cân đối', score: 0, tag: 'Trục cơ thể cân bằng' },
      { label: 'Cân nặng bình thường nhưng bụng dưới tích mỡ mềm khó giảm', score: 2, tag: 'Mỡ bụng dưới công sở' },
      { label: 'Đầu hơi vươn ra trước, vai cuộn tròn hoặc lưng dưới hơi võng', score: 2, tag: 'Cổ rùa / Võng lưng' },
      { label: 'Vừa thừa mỡ vòng bụng rõ rệt, vừa gù vai/võng lưng làm dáng nặng nề', score: 3, tag: 'Tổ hợp lệch trục & thừa mỡ nội tạng' },
    ],
  },
  {
    id: 'energy_level',
    question: '4. Mức năng lượng làm việc buổi chiều và giấc ngủ của bạn hiện ra sao?',
    options: [
      { label: 'Tỉnh táo cả ngày, tối ngủ sâu giấc', score: 0, tag: 'Trao đổi chất tốt' },
      { label: 'Tầm 14h30 – 16h hay ngáp, phải uống thêm trà/cà phê mới tập trung được', score: 1, tag: 'Tụt năng lượng chiều' },
      { label: 'Tan làm là rã rời, leo 2–3 tầng cầu thang đã thấy hụt hơi', score: 2, tag: 'Thể lực suy giảm' },
      { label: 'Thường xuyên căng thẳng, khó ngủ sâu, sáng dậy vẫn uể oải đau người', score: 3, tag: 'Stress & thiếu hồi phục' },
    ],
  },
  {
    id: 'exercise_history',
    question: '5. Kinh nghiệm tập luyện trong 6 tháng gần đây của bạn?',
    options: [
      { label: 'Vẫn duy trì vận động 2–3 buổi/tuần nhưng muốn tối ưu kết quả hơn', score: 0, tag: 'Đã có thói quen nền' },
      { label: 'Thỉnh thoảng chạy bộ/yoga tại nhà nhưng không đều đặn', score: 1, tag: 'Vận động ngắt quãng' },
      { label: 'Từng mua thẻ phòng gym nhưng bỏ dở vì không biết tập sao cho đúng', score: 2, tag: 'Thiếu lộ trình cá nhân' },
      { label: 'Gần như không tập gì suốt hơn 6 tháng qua, rất sợ tập sai gây chấn thương', score: 3, tag: 'Người mới cần kèm 1:1 sát sao' },
    ],
  },
];
