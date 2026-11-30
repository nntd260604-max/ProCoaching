# ProCoaching — Hệ Thống Website 3D PT Freelancer Ngô Nguyễn Thành Đạt

Website chính thức: **https://procoaching-ngonguyenthanhdat.vercel.app/**  
Slogan thương hiệu: **`No Excuses - Just Lift`**

## Kiến trúc Chuyên trang

- `/` — Trang chủ **ProCoaching** (Giới thiệu Founder Ngô Nguyễn Thành Đạt, phân nhánh đối tượng, Gói Cừu Non & Sư Tử, Công cụ tính TDEE theo bước chân hàng ngày).
- `/dan-van-phong` — Lộ trình 1:1 cho Dân văn phòng kèm bài sàng lọc thói quen ngồi 30 giây.
- `/sinh-vien` — Lộ trình 1:1 cho Sinh viên với trợ giá trực tiếp `-20%`.
- `/cam-on` — Xác nhận đăng ký và sao chép nhanh tin nhắn kết nối Zalo `0962.708.054`.
- `/chinh-sach-bao-mat` — Chính sách bảo mật dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP.

## Cấu hình Thông tin Trung tâm

Mọi thông tin cá nhân, SĐT Zalo, Facebook, địa chỉ phòng tập và đơn giá số/chuỗi của 2 gói tập nằm tại `src/data/pt-profile.ts`.

## Kết nối Nhận Thông Báo Khách Đăng Ký Trên Vercel

Vào **Vercel Dashboard → Project Settings → Environment Variables** và cài đặt:
1. `TELEGRAM_BOT_TOKEN` và `TELEGRAM_CHAT_ID` (để nhận tin nhắn khách đăng ký ngay trên điện thoại).
2. Hoặc `GOOGLE_SHEET_WEBHOOK_URL` và `GOOGLE_SHEET_WEBHOOK_SECRET` theo hướng dẫn đầu file `scripts/google-apps-script.js`.
