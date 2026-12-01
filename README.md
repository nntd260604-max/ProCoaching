# ProCoaching — Hệ Thống 2 Trang Web Độc Lập

Dự án của **Ngô Nguyễn Thành Đạt** (`Founder tại ProCoaching • No Excuses - Just Lift`) được tổ chức thành **2 ứng dụng Next.js 16 hoàn toàn độc lập** trong cùng một repository để triển khai thành **2 trang web riêng biệt trên Vercel**:

| Ứng dụng | Thư mục | Mục đích | Cơ sở dữ liệu | Cổng Local |
| :--- | :--- | :--- | :--- | :--- |
| **Web 1 — Portfolio Cá Nhân** | `apps/portfolio` | Giới thiệu bản thân, năng lực khoa học, lộ trình 90p, bảng giá gói Cừu Non / Sư Tử (-20% SV), tính TDEE, blog kiến thức SEO | **Không dùng DB** (100% tĩnh/SSG) | `http://localhost:3000` |
| **Web 2 — Web App Đăng Ký & Lịch Tập Ăn Uống** | `apps/coaching-app` | Đăng ký gói tập 1:1, chọn khung giờ tập thử 90p, VietQR, **Cổng Học Viên** (lịch tập, giáo án, thực đơn Macro, tiến độ), **Coach Admin CRM & Quick Plan Builder** | **Neon Postgres** (Drizzle ORM) | `http://localhost:3001` |

---

## 1. Chạy song song 2 trang web ở máy Local

Mở 2 cửa sổ terminal tại thư mục gốc:

```bash
# Terminal 1 — Chạy Web 1 (Portfolio) tại http://localhost:3000
npm run dev:portfolio

# Terminal 2 — Chạy Web 2 (Web App Đăng ký & Lịch tập ăn uống) tại http://localhost:3001
npm run dev:app
```

Khi chạy local, bấm **Đăng Ký 1:1 / Chọn Gói / Đính kèm TDEE** trên `localhost:3000` sẽ tự động chuyển sang `localhost:3001/dang-ky?...` kèm đầy đủ gói tập, ưu đãi sinh viên và chỉ số TDEE.

Chạy toàn bộ kiểm thử & build cho cả 2 trang web:

```bash
npm run test:all
npm run build:all
```

---

## 2. Triển khai thành 2 Project Vercel hoàn toàn riêng biệt

### Bước A — Cập nhật Project Vercel 1 (`procoaching-ngonguyenthanhdat.vercel.app`) thành Web 1 (Portfolio)
1. Mở **Vercel Dashboard → Project `procoaching-ngonguyenthanhdat` → Settings → General**.
2. Ở mục **Root Directory**, nhấn **Edit**, điền: `apps/portfolio` rồi **Save**.
3. Sau khi có link của Project 2 ở Bước B, vào **Settings → Environment Variables** thêm:
   - `NEXT_PUBLIC_SITE_URL` = `https://procoaching-ngonguyenthanhdat.vercel.app`
   - `NEXT_PUBLIC_COACHING_APP_URL` = `<URL của Project 2>` (VD: `https://procoaching-app.vercel.app`)
4. Nhấn **Redeploy**.

### Bước B — Tạo Project Vercel 2 cho Web 2 (Web App Đăng Ký & Lịch Tập Ăn Uống)
1. Tại **Vercel Dashboard**, bấm **Add New → Project → Import** repo `nntd260604-max/ProCoaching`.
2. Đặt **Project Name** (VD: `procoaching-app`).
3. Ở mục **Root Directory**, chọn: `apps/coaching-app`.
4. Thêm các biến môi trường bắt buộc trong **Environment Variables** (lấy từ Project 1 cũ):
   - `DATABASE_URL` (chuỗi Neon Postgres hiện tại — giữ nguyên toàn bộ 13+ bảng dữ liệu)
   - `ADMIN_PASSWORD` (mật khẩu mạnh đăng nhập `/admin`)
   - `AUTH_SECRET` (chuỗi bí mật >= 32 ký tự ký phiên đăng nhập)
   - `NEXT_PUBLIC_PORTFOLIO_URL` = `https://procoaching-ngonguyenthanhdat.vercel.app`
   - `NEXT_PUBLIC_SITE_URL` = `https://procoaching-app.vercel.app` *(đổi đúng theo domain Vercel cấp cho Project 2)*
5. Nhấn **Deploy**. Xong quay lại Bước A điền `NEXT_PUBLIC_COACHING_APP_URL` vào Project 1 và **Redeploy**.
