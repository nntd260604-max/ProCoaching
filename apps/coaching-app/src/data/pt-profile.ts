// ============================================================================
// HỒ SƠ CHÍNH CHỦ HỆ THỐNG PROCOACHING — NGÔ NGUYỄN THÀNH ĐẠT
// ============================================================================

export type PackageId = 'goi-cuu-non' | 'goi-su-tu';

export interface CoachingTier {
  id: PackageId;
  name: string;
  badge: string;
  scheduleSummary: string;
  sessionsCount: number;
  daysPerWeek: number;
  minutesPerSession: number;
  // Giá trị số chuẩn phục vụ Database / VietQR / Thanh toán
  priceVnd: number;
  perSessionVnd: number;
  studentPriceVnd: number;
  studentPerSessionVnd: number;
  // Chuỗi hiển thị UI
  standardPrice: string;
  standardPerSession: string;
  studentDiscountLabel: string;
  studentPrice: string;
  studentPerSession: string;
  features: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
  category?: 'general' | 'office' | 'student';
}

export const PT_PROFILE = {
  brandName: 'ProCoaching',
  slogan: 'No Excuses - Just Lift',
  shortName: 'Thành Đạt',
  fullName: 'Ngô Nguyễn Thành Đạt',
  roleTitle: 'Founder tại ProCoaching • Nutrition & Training Coach',
  zaloPhone: '0962708054',
  displayPhone: '0962.708.054',
  facebookUrl: 'https://www.facebook.com/ngo.nguyen.at.550096',
  address: '100 Bàu Bàng, Phường Thủ Dầu Một, TP. Hồ Chí Minh',
  portraitImage: '/images/thanh-dat-original.jpg',
  avatarImage: '/images/thanh-dat-avatar-original.jpg',

  stats: [
    { value: '3+ Năm', label: 'Kinh nghiệm Science-Based' },
    { value: '90 Phút', label: 'Kèm sát 1:1 mỗi buổi' },
    { value: '-20%', label: 'Trợ giá riêng Sinh viên' },
    { value: '1 : 1', label: 'Trực tiếp đồng hành' },
  ],

  ownerStatement:
    'Mình là Ngô Nguyễn Thành Đạt — Founder tại ProCoaching, Science-based lifter và Nutrition & Training Coach với hơn 3 năm kinh nghiệm. Mình trực tiếp đồng hành và tối ưu hóa hành trình thay đổi hình thể của bạn bằng những phương pháp đã được kiểm chứng.',

  corePillars: [
    {
      number: '01',
      title: 'Trực Tiếp Đồng Hành 1 Kèm 1',
      description:
        'Làm việc với ai nhận thù lao trực tiếp từ người đó. Tuyệt đối không ghép nhóm 2–3 người chia nhỏ chất lượng buổi tập.',
    },
    {
      number: '02',
      title: '3+ Năm Science-Based Training & Nutrition',
      description:
        'Tối ưu hóa quá trình giảm mỡ và cải thiện hình thể dựa trên các phương pháp khoa học đã được kiểm chứng, không nhịn ăn tiêu cực.',
    },
    {
      number: '03',
      title: 'Trung Thực & Minh Bạch 100%',
      description:
        'Công khai rõ ràng học phí ngay trên web, không vẽ vời chèo kéo, hỗ trợ giảm trực tiếp 20% học phí cho các bạn Sinh viên.',
    },
  ],
};

export const COACHING_TIERS: CoachingTier[] = [
  {
    id: 'goi-cuu-non',
    name: 'Gói Cừu Non',
    badge: 'Đề xuất',
    scheduleSummary: '16 buổi · 4 ngày/tuần · 90 phút/buổi',
    sessionsCount: 16,
    daysPerWeek: 4,
    minutesPerSession: 90,
    priceVnd: 1600000,
    perSessionVnd: 100000,
    studentPriceVnd: 1280000,
    studentPerSessionVnd: 80000,
    standardPrice: '1.600.000đ',
    standardPerSession: '100.000đ',
    studentDiscountLabel: 'Giá sinh viên (-20%)',
    studentPrice: '1.280.000đ',
    studentPerSession: '80.000đ/buổi đối với sinh viên',
    features: [
      '16 buổi kèm riêng 1:1 trực tiếp cùng Thành Đạt (90 phút/buổi)',
      'Tần suất 4 ngày/tuần nắm vững kỹ thuật gốc & kích hoạt giảm mỡ',
      'Hướng dẫn kiểm soát Calo bữa ăn hàng ngày dễ áp dụng',
      'Sửa chi tiết từng chuyển động, bảo vệ khớp vai & lưng dưới',
    ],
  },
  {
    id: 'goi-su-tu',
    name: 'Gói Sư Tử',
    badge: 'Đề xuất',
    scheduleSummary: '24 buổi · 6 ngày/tuần · 90 phút/buổi',
    sessionsCount: 24,
    daysPerWeek: 6,
    minutesPerSession: 90,
    priceVnd: 2280000,
    perSessionVnd: 95000,
    studentPriceVnd: 1824000,
    studentPerSessionVnd: 76000,
    standardPrice: '2.280.000đ',
    standardPerSession: '95.000đ',
    studentDiscountLabel: 'Giá sinh viên (-20%)',
    studentPrice: '1.824.000đ',
    studentPerSession: '76.000đ/buổi đối với sinh viên',
    features: [
      '24 buổi kèm riêng 1:1 chuyên sâu cùng Thành Đạt (90 phút/buổi)',
      'Tần suất 6 ngày/tuần tối ưu tiêu hao năng lượng & cải thiện hình thể',
      'Theo dõi sát cân nặng, tinh chỉnh mức tạ và khẩu phần từng tuần',
      'Đơn giá tối ưu nhất: chỉ 95.000đ/buổi (76.000đ/buổi với Sinh viên)',
    ],
  },
];

export const GENERAL_FAQS: FaqItem[] = [
  {
    category: 'general',
    question: 'Khi đăng ký tại ProCoaching thì ai trực tiếp dạy mình?',
    answer:
      'Chính mình — Ngô Nguyễn Thành Đạt — là Founder tại ProCoaching và trực tiếp kèm bạn 1:1 suốt 90 phút mỗi buổi tại 100 Bàu Bàng, Phường Thủ Dầu Một, TP.HCM.',
  },
  {
    category: 'general',
    question: 'Có nhận ghép nhóm 2–3 người chia tiền không?',
    answer:
      'Không. Mình chỉ làm việc 1 kèm 1 độc lập với từng người để đảm bảo chất lượng sửa kỹ thuật tốt nhất. Các bạn Sinh viên đã có sẵn mức trợ giá riêng giảm trực tiếp 20%.',
  },
  {
    category: 'office',
    question: 'Dân văn phòng bận họp đột xuất có dời buổi tập được không?',
    answer:
      'Được hoàn toàn! Bạn chỉ cần nhắn trước tối thiểu 4 tiếng qua Zalo 0962.708.054 hoặc Facebook cá nhân của Đạt để xếp lịch bù thuận tiện trong tuần.',
  },
  {
    category: 'student',
    question: 'Điều kiện nhận ưu đãi -20% cho Sinh viên là gì?',
    answer:
      'Bạn chỉ cần xuất trình Thẻ Sinh Viên còn hạn khi đăng ký tập trực tiếp là được áp dụng ngay mức 1.280.000đ (Gói Cừu Non) hoặc 1.824.000đ (Gói Sư Tử).',
  },
];
