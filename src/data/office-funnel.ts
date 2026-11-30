// ============================================================================
// BỘ CÂU HỎI SÀNG LỌC THÓI QUEN VẬN ĐỘNG & TƯ THẾ NGỒI VĂN PHÒNG (THAM KHẢO)
// ============================================================================

export interface PostureQuestion {
  id: string;
  question: string;
  options: {
    label: string;
    score: number; // 0 (tốt) -> 3 (cần lưu ý vận động nhiều hơn)
    tag: string;
  }[];
}

export const POSTURE_QUIZ_QUESTIONS: PostureQuestion[] = [
  {
    id: 'sitting_hours',
    question: '1. Trung bình mỗi ngày bạn ngồi làm việc trước máy tính/điện thoại bao nhiêu tiếng?',
    options: [
      { label: 'Dưới 5 tiếng, có đi lại thường xuyên', score: 0, tag: 'Ít tĩnh tại' },
      { label: 'Từ 6 – 8 tiếng/ngày', score: 1, tag: 'Ngồi tiêu chuẩn công sở' },
      { label: 'Từ 8 – 10 tiếng/ngày, ít đứng dậy', score: 2, tag: 'Ngồi lâu' },
      { label: 'Trên 10 tiếng/ngày (hay tăng ca tối)', score: 3, tag: 'Ngồi rất nhiều' },
    ],
  },
  {
    id: 'pain_area',
    question: '2. Cuối ngày làm việc, bạn thường thấy căng mỏi ở vùng nào nhất?',
    options: [
      { label: 'Hầu như không căng mỏi đáng kể', score: 0, tag: 'Vận động thoải mái' },
      { label: 'Mỏi nhẹ vùng cổ vai gáy vào cuối chiều', score: 1, tag: 'Mỏi vai gáy nhẹ' },
      { label: 'Căng mỏi rõ vùng cổ vai gáy hoặc thắt lưng khi ngồi lâu', score: 2, tag: 'Căng mỏi lưng vai' },
      { label: 'Thường xuyên mỏi cứng cả vai gáy lẫn lưng dưới', score: 3, tag: 'Mỏi nhiều vùng' },
    ],
  },
  {
    id: 'belly_posture',
    question: '3. Khi đứng thả lỏng nhìn ngang trước gương, bạn thấy vóc dáng hiện tại thế nào?',
    options: [
      { label: 'Lưng thẳng, vòng eo tương đối gọn', score: 0, tag: 'Tư thế cân đối' },
      { label: 'Cân nặng bình thường nhưng vòng bụng dưới tích mỡ mềm', score: 2, tag: 'Tích mỡ bụng dưới' },
      { label: 'Vai hơi cuộn về trước hoặc lưng dưới hơi võng khi đứng lâu', score: 2, tag: 'Lệch tư thế ngồi' },
      { label: 'Vừa thừa mỡ vòng bụng, vừa dễ khom vai khi làm việc', score: 3, tag: 'Thừa mỡ & khom vai' },
    ],
  },
  {
    id: 'energy_level',
    question: '4. Mức năng lượng buổi chiều và thể lực leo cầu thang của bạn ra sao?',
    options: [
      { label: 'Tỉnh táo cả ngày, vận động nhẹ nhàng không hụt hơi', score: 0, tag: 'Thể lực tốt' },
      { label: 'Khoảng 15h chiều hay uể oải, cần thêm trà/cà phê', score: 1, tag: 'Giảm tỉnh táo chiều' },
      { label: 'Tan làm khá mệt, leo 2–3 tầng thang bộ đã thấy nhanh thở', score: 2, tag: 'Sức bền giảm' },
      { label: 'Thường xuyên căng thẳng, ngủ chưa sâu, ít có sức vận động', score: 3, tag: 'Thiếu hồi phục' },
    ],
  },
  {
    id: 'exercise_history',
    question: '5. Thói quen tập luyện của bạn trong 6 tháng gần đây?',
    options: [
      { label: 'Vẫn duy trì tập 2–3 buổi/tuần nhưng muốn tối ưu kỹ thuật hơn', score: 0, tag: 'Có nền vận động' },
      { label: 'Thỉnh thoảng đi bộ/tập tại nhà nhưng chưa đều đặn', score: 1, tag: 'Tập ngắt quãng' },
      { label: 'Từng đăng ký phòng tập nhưng nghỉ giữa chừng vì chưa rõ lộ trình', score: 2, tag: 'Cần lộ trình rõ' },
      { label: 'Hầu như chưa tập kháng lực, muốn có người chỉnh kỹ thuật từ đầu', score: 3, tag: 'Người mới bắt đầu' },
    ],
  },
];
