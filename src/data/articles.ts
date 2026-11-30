export interface KnowledgeArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: 'Dinh dưỡng khoa học' | 'Kỹ thuật tập luyện' | 'Văn phòng & Sinh viên';
  readingMinutes: number;
  publishedAt: string;
  keywords: string[];
  sections: {
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }[];
  takeaway: string;
}

export const KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    slug: 'tinh-tdee-theo-buoc-chan-dan-van-phong-sinh-vien',
    title: 'Vì Sao Tính TDEE Theo Số Bước Chân Mỗi Ngày Chuẩn Hơn “Chọn Mức Vận Động”?',
    excerpt:
      'Ngồi văn phòng 8–9 tiếng nhưng đi tập gym 4 buổi/tuần không có nghĩa bạn là người vận động cao. Hiểu đúng NEAT giúp tính calo thực tế hơn.',
    category: 'Dinh dưỡng khoa học',
    readingMinutes: 4,
    publishedAt: '2026-11-28',
    keywords: ['tính TDEE theo bước chân', 'NEAT là gì', 'giảm mỡ dân văn phòng', 'ProCoaching'],
    sections: [
      {
        heading: 'Sai lầm phổ biến khi ước tính TDEE',
        paragraphs: [
          'Hầu hết các công cụ tính TDEE truyền thống chỉ hỏi bạn “tập mấy buổi mỗi tuần”. Một nhân viên văn phòng ngồi máy tính 9 tiếng (khoảng 3.000 bước/ngày) nhưng đi tập 4 buổi thường chọn nhầm mức “vận động vừa”, dẫn đến con số calo duy trì bị ước tính cao hơn thực tế 250–400 kcal.',
          'Kết quả là dù bạn ăn đúng con số công cụ gợi ý, cân nặng vẫn đứng yên suốt 3–4 tuần và gây nản chí.',
        ],
      },
      {
        heading: 'NEAT — Mảnh ghép quyết định tổng năng lượng tiêu hao',
        paragraphs: [
          'NEAT (Non-Exercise Activity Thermogenesis) là toàn bộ năng lượng cơ thể tiêu hao cho các hoạt động ngoài giờ tập gym: đi lại giữa các phòng họp, leo cầu thang, dọn dẹp hay đi bộ trong khuôn viên trường.',
          'Trong huấn luyện dựa trên bằng chứng khoa học (science-based coaching), số bước chân trung bình mỗi ngày trên điện thoại hoặc đồng hồ là chỉ báo khách quan nhất cho mức NEAT của bạn.',
        ],
        bullets: [
          'Dưới 4.000 bước/ngày: Ngồi nhiều — nên chọn hệ số nền thấp và ưu tiên tăng nhẹ lên 6.000–7.000 bước trước khi cắt calo quá sâu.',
          'Từ 7.000 – 10.000 bước/ngày: Mức vận động nền lành mạnh, giúp giữ nhịp trao đổi chất ổn định khi giảm mỡ.',
          'Trên 10.000 bước/ngày: Năng lượng tiêu hao đáng kể — cần bổ sung đủ tinh bột (carbs) quanh buổi tập để duy trì hiệu suất nâng tạ.',
        ],
      },
      {
        heading: 'Cách áp dụng thực tế cho người bận rộn',
        paragraphs: [
          'Hãy lấy trung bình số bước 7 ngày gần nhất trong ứng dụng Sức khỏe trên điện thoại và nhập vào công cụ tính TDEE tại ProCoaching. Sau đó giữ ổn định mức calo mục tiêu 14 ngày, cân vào buổi sáng sau khi đi vệ sinh để hiệu chỉnh thêm ±100–150 kcal nếu cần.',
        ],
      },
    ],
    takeaway:
      'Đừng đoán mức vận động theo cảm giác. Đo số bước chân trung bình 7 ngày giúp bạn tính TDEE sát thực tế và giảm mỡ bền vững hơn.',
  },
  {
    slug: 'giam-mo-giu-co-khoa-hoc-khong-nhin-an',
    title: 'Nguyên Tắc Giảm Mỡ Giữ Cơ Khoa Học: Không Cắt Tinh Bột Cực Đoan, Không Nhịn Ăn',
    excerpt:
      'Cắt tinh bột hoàn toàn chỉ khiến cân nặng giảm nhanh trong tuần đầu do mất nước & glycogen, nhưng lại dễ hụt sức tập và tăng cân ngược.',
    category: 'Dinh dưỡng khoa học',
    readingMinutes: 5,
    publishedAt: '2026-11-29',
    keywords: ['giảm mỡ giữ cơ', 'protein mỗi ngày', 'thâm hụt calo an toàn', 'nutrition coach'],
    sections: [
      {
        heading: 'Thâm hụt calo vừa phải luôn thắng chế độ ăn khắt khe',
        paragraphs: [
          'Để giảm mỡ mà không đánh mất khối cơ và sức tập, mức thâm hụt calo hợp lý thường nằm quanh 10–20% dưới TDEE (khoảng 300–450 kcal/ngày tùy thể trạng), tuyệt đối không kéo lượng ăn xuống dưới ngưỡng BMR cơ bản của cơ thể.',
          'Khi ăn quá ít trong thời gian dài, cơ thể có xu hướng giảm vận động vô thức (giảm NEAT), tăng cảm giác thèm ăn và khiến buổi tập 90 phút trở nên mệt mỏi.',
        ],
      },
      {
        heading: '3 trụ cột dinh dưỡng cho người đi làm & sinh viên',
        paragraphs: [
          'Thay vì mang theo hộp ức gà luộc khô khan mỗi ngày, bạn chỉ cần quản lý tốt 3 yếu tố nền tảng sau:',
        ],
        bullets: [
          'Đủ Protein (khoảng 1.6 – 2.2g/kg cân nặng mục tiêu): Giúp duy trì mô cơ, tăng cảm giác no lâu. Linh hoạt từ ức gà, thịt thăn heo, trứng, cá, đậu hũ hoặc sữa chua Hy Lạp.',
          'Tập kháng lực có cấu trúc (Progressive Overload): Phát tín hiệu rõ ràng cho cơ thể biết rằng cơ bắp là cần thiết và cần được giữ lại trong quá trình thâm hụt calo.',
          'Ngủ đủ 7–8 tiếng mỗi đêm: Thiếu ngủ làm tăng hormone đói và giảm khả năng phục hồi thần kinh sau buổi tập nặng.',
        ],
      },
      {
        heading: 'Xử lý tiệc công ty hay ăn quán sinh viên thế nào?',
        paragraphs: [
          'Một bữa ăn ngoài không phá hỏng nỗ lực cả tháng. Nguyên tắc thực tế là giữ lượng protein ổn định trong các bữa còn lại trong ngày, ưu tiên món nướng/hấp/luộc thay vì chiên ngập dầu và quay lại nhịp ăn uống bình thường ngay ngày hôm sau — không tự phạt mình bằng cách nhịn ăn bù.',
        ],
      },
    ],
    takeaway:
      'Chế độ ăn tốt nhất là chế độ bạn có thể duy trì đều đặn cùng lịch học và làm việc thực tế, đủ đạm, thâm hụt vừa phải và kết hợp nâng tạ đúng kỹ thuật.',
  },
  {
    slug: '4-loi-ky-thuat-nguoi-moi-tap-gym-thu-dau-mot',
    title: '4 Lỗi Kỹ Thuật Khiến Người Mới Tập Gym Dễ Mỏi Lưng, Đau Vai Và Chậm Tiến Bộ',
    excerpt:
      'Tập nặng khi chưa kiểm soát được biên độ và nhịp thở là lý do phổ biến khiến nhiều bạn tập 3–6 tháng vẫn chưa cảm nhận đúng nhóm cơ.',
    category: 'Kỹ thuật tập luyện',
    readingMinutes: 4,
    publishedAt: '2026-11-30',
    keywords: ['kỹ thuật tập gym cơ bản', 'PT 1:1 Thủ Dầu Một', 'sửa form tập tạ', 'ProCoaching'],
    sections: [
      {
        heading: '1. Đuổi theo mức tạ nặng thay vì kiểm soát nhịp hạ tạ (Eccentric)',
        paragraphs: [
          'Thả rơi tạ tự do ở pha hạ làm mất đi phần lớn kích thích cơ học lên sợi cơ đồng thời tạo lực giật lên khớp vai và cột sống thắt lưng. Chỉ cần chậm lại 2–3 giây ở pha hạ tạ và dừng nhẹ ở điểm căng nhất, bạn sẽ thấy mức tạ nhẹ hơn vẫn mang lại cảm nhận cơ rõ rệt hơn.',
        ],
      },
      {
        heading: '2. Không gồng lõi (Bracing) đúng cách khi Squat hoặc Hinge',
        paragraphs: [
          'Nhiều người mới nghĩ rằng “hóp bụng vào” là gồng bụng. Thực tế, kỹ thuật bracing đúng là hít sâu bằng cơ hoành mở rộng 360 độ quanh vòng eo rồi gồng chặt như chuẩn bị đỡ một cú chạm nhẹ vào bụng — giúp cột sống ổn định suốt chuyển động.',
        ],
      },
      {
        heading: '3. Tập quá nhiều bài rời rạc, không ghi chép mức tạ',
        paragraphs: [
          'Mỗi tuần đổi một giáo án khác nhau từ mạng xã hội khiến bạn không thể đo được mình có đang mạnh lên hay không. Một buổi tập 90 phút khoa học chỉ cần 5–6 bài cốt lõi, nghỉ giữa hiệp đủ 2–3 phút cho bài đa khớp và ghi lại số mức tạ/số lần lặp sau từng tuần.',
        ],
      },
      {
        heading: '4. Bỏ qua khởi động khớp đặc thù trước khi vào hiệp chính',
        paragraphs: [
          'Dành 8–10 phút đầu buổi để làm nóng khớp vai, hông và tập 1–2 hiệp khởi động tăng dần mức tạ giúp hệ thần kinh sẵn sàng và giảm rõ rệt cảm giác căng cứng cho dân văn phòng ngồi lâu cả ngày.',
        ],
      },
    ],
    takeaway:
      'Xây chuẩn kỹ thuật gốc ngay từ những tháng đầu tiên sẽ giúp bạn tiết kiệm hàng năm trời thử-sai và tự tin tập luyện an toàn lâu dài.',
  },
];

export function getArticleBySlug(slug: string): KnowledgeArticle | undefined {
  return KNOWLEDGE_ARTICLES.find((a) => a.slug === slug);
}
