# Hệ Thống Đa Landing Page Thương Hiệu Cá Nhân PT Freelancer (1:1 Coaching)

Hệ thống Landing Page đa luồng chuyển đổi cao dành riêng cho **PT Freelancer dạy kèm 1:1 độc lập** (Offline 1:1 & Online Coaching 1:1), tập trung khai thác sâu 2 nhóm khách hàng mục tiêu: **Dân Văn Phòng** và **Sinh Viên**.

## Cấu trúc 4 Chuyên trang trong Hệ thống

1. **Trang chủ Thương hiệu Cá nhân (`/`)**: Định vị uy tín chuyên gia độc lập, bảng so sánh 3 cột làm nổi bật nguyên tắc kèm 1:1 không ghép nhóm, máy tính TDEE Châu Á, Case Studies có bộ lọc và phân luồng thông minh.
2. **Landing Page Dân Văn Phòng (`/dan-van-phong`)**: Khai thác trực diện 4 hội chứng ngồi máy tính 8 tiếng (Cổ rùa, Võng lưng, Mỡ bụng Cortisol, Sập nguồn chiều), Bài Test Tư Thế 60 giây, Thực đơn Cơm văn phòng thông minh & Gói PT 1:1 linh hoạt lịch họp.
3. **Landing Page Sinh Viên (`/sinh-vien`)**: Bóc trần 4 bẫy mất tiền oan ở phòng gym, thực đơn sinh viên ~45k/ngày đủ Protein, Máy tính TDEE chế độ Sinh viên & Gói Online Coaching 1:1 / Nền tảng khung giờ ban ngày.
4. **Trang Xác nhận Chuyển đổi (`/cam-on`)**: Tạo sẵn đoạn giới thiệu kèm chỉ số cơ thể vừa tính để khách bấm **1 chạm sao chép & mở thẳng Zalo** của PT mà không làm lộ SĐT trên URL.

## Cách Thay Đổi Thông Tin Cá Nhân Của Bạn (Chỉ sửa 1 file duy nhất!)

Mở file `src/data/pt-profile.ts` để thay:
- `brandName`, `fullName`, `zaloPhone`, `displayPhone`, `operatingArea`
- Bằng cấp chứng chỉ (`certifications`), số suất trống theo khung giờ (`slotAvailability`)
- Khung học phí tham khảo (`COACHING_TIERS`) và câu chuyện học viên (`CASE_STUDIES`)

## Chạy Dự Án Trên Máy

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

## Kết Nối Bắn Lead Về Điện Thoại (Telegram + Google Sheets)

1. Sao chép `.env.example` thành `.env.local`.
2. Điền `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` để nhận thông báo khách đăng ký ngay lập tức trên điện thoại.
3. Mở `scripts/google-apps-script.js` và làm theo 6 dòng hướng dẫn đầu file để tự động đổ danh sách khách hàng vào Google Sheets miễn phí trọn đời.
