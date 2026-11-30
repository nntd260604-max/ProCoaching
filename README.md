# ProCoaching — Hệ Thống Website 3D & CRM Quản Trị PT Ngô Nguyễn Thành Đạt

Website chính thức: **https://procoaching-ngonguyenthanhdat.vercel.app/**  
Trang quản trị CRM: **https://procoaching-ngonguyenthanhdat.vercel.app/admin**  
Slogan thương hiệu: **`No Excuses - Just Lift`**

## Kiến trúc Hệ thống (Đã hoàn thành P0 + P1)

- **Public Funnels**: `/`, `/dan-van-phong`, `/sinh-vien`, `/cam-on`, `/chinh-sach-bao-mat`
- **Admin CRM (`/admin` & `/admin/login`)**: Quản lý danh sách khách đăng ký (pipeline 5 trạng thái), lưu ghi chú tư vấn của Coach, bấm mở nhanh Zalo/Gọi, xem trạng thái kết nối hạ tầng và khởi tạo 7 bảng Database bằng 1 chạm.
- **Database Schema (`src/db/schema.ts` & `drizzle/0000_init_procoaching.sql`)**: Postgres + Drizzle ORM gồm 7 bảng: `packages`, `leads`, `clients`, `enrollments`, `training_sessions`, `payments`, `progress_logs`.

## Kích hoạt Database & Trang `/admin` trên Vercel trong 2 Phút

1. Vào **Vercel Dashboard → Dự án `procoaching-ngonguyenthanhdat` → Storage → Create Database → Neon Postgres** (Miễn phí) → Vercel tự gắn `DATABASE_URL`.
2. Vào **Settings → Environment Variables**, thêm:
   - `ADMIN_PASSWORD`: Mật khẩu quản trị do bạn tự đặt (ví dụ mật khẩu mạnh dài >= 12 ký tự).
   - `AUTH_SECRET`: Một chuỗi ký tự ngẫu nhiên dài >= 32 ký tự để ký phiên đăng nhập.
   - *(Tùy chọn)* `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
3. Bấm **Redeploy**, sau đó truy cập `/admin`, đăng nhập và bấm nút **"Khởi Tạo Bảng Database Ngay"** 1 lần duy nhất!
