# ProCoaching — Hệ Thống Website 3D & Nền Tảng Vận Hành PT 1:1 (Ngô Nguyễn Thành Đạt)

- **Website chính thức:** https://procoaching-ngonguyenthanhdat.vercel.app/
- **Đặt lịch tập thử 90 phút:** https://procoaching-ngonguyenthanhdat.vercel.app/dat-lich
- **Cổng Học Viên:** https://procoaching-ngonguyenthanhdat.vercel.app/hoc-vien/login
- **Trung tâm điều hành CRM (Coach):** https://procoaching-ngonguyenthanhdat.vercel.app/admin
- **Chuyên mục Kiến thức khoa học:** https://procoaching-ngonguyenthanhdat.vercel.app/kien-thuc
- **Slogan thương hiệu:** `No Excuses - Just Lift`

## Kiến trúc Toàn diện (Hoàn thành 100% Roadmap P0 → P4)

- **P0 — Bảo mật, Pháp lý Nghị định 13/2023 & SEO:** Form thu Lead có tích chọn đồng ý bảo mật, chống formula injection trên Sheets, dynamic OG image, JSON-LD `SportsActivityLocation` & `Person`, canonicals, `prefers-reduced-motion`, HTTP Security Headers.
- **P1 — Postgres Database, Admin CRM & Bảo mật nâng cao:** Neon Postgres + Drizzle ORM, đăng nhập `/admin` ký HMAC-SHA256 fail-closed + khóa sau 5 lần sai, Upstash Redis rate limit + Cloudflare Turnstile, CSP + HSTS, `@vercel/analytics`.
- **P2 — Vận hành Kinh doanh Thực tế:** Đặt lịch 90 phút `/dat-lich` chống trùng ca, quản lý Học viên & xác minh thẻ Sinh viên (-20%), điểm danh trừ buổi tự động, hóa đơn VietQR `/thanh-toan/[code]` + Webhook đối soát SePay/PayOS, Vercel Cron nhắc lịch 07:00 sáng hàng ngày.
- **P3 — Cổng Học Viên (`/hoc-vien`) & Giữ Chân:** Đăng nhập SĐT + PIN 6 số, tự dời lịch tuân thủ luật báo trước ≥ 4 tiếng, nhật ký cân nặng/vòng eo + biểu đồ SVG + upload ảnh tiến độ riêng tư (`@vercel/blob`), xem Giáo án & Macro Coach giao, gửi Check-in hàng tuần và nhận phản hồi từ Coach.
- **P4 — Tăng trưởng & Tự động hóa:** Cảm nhận học viên thật có xác nhận xin phép & Coach duyệt (ẩn hoàn toàn khi trống), Cookie Consent + Meta Pixel / GA4 + thống kê UTM, chuyên mục SEO `/kien-thuc`, cổng nhắc lịch Zalo OA/ZNS và hệ thống Mã ưu đãi / Giới thiệu bạn bè.

## Kích hoạt Hệ thống trên Vercel

1. Vào **Vercel Dashboard → Dự án `procoaching-ngonguyenthanhdat` → Storage → Create Database → Neon Postgres** (Miễn phí) → Vercel tự gắn `DATABASE_URL`.
2. Vào **Settings → Environment Variables**, cấu hình các biến cần thiết theo mẫu trong file `.env.example` (bắt buộc tối thiểu: `DATABASE_URL`, `ADMIN_PASSWORD`, `AUTH_SECRET`).
3. Bấm **Redeploy**, sau đó truy cập `/admin`, đăng nhập và bấm nút **"Khởi Tạo 13 Bảng Database Ngay"** 1 lần duy nhất!
