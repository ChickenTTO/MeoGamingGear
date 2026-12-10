# Hướng dẫn Cài đặt & Triển khai Hệ thống Quản trị MÈO GAMING GEAR

Hệ thống được thiết kế theo **Phương án 1: Vercel + Neon PostgreSQL + Cloudinary** (gắn tên miền riêng mua tại Mắt Bão). Ngoài ra, khi chạy trên máy cá nhân chưa điền `.env`, web **tự động dùng kho dữ liệu cục bộ (`.data/local-db.json`) và lưu ảnh tại `public/uploads/`** để bạn test đầy đủ mọi chức năng ngay lập tức.

---

## 1. Tài khoản Quản trị mặc định
- **Đường dẫn ẩn:** `https://<ten-mien-cua-ban>/admin` *(hoặc `http://localhost:3000/admin` khi test trên máy)*.
  > Trang chủ quảng cáo (`/`) không hiển thị bất kỳ nút "Đăng nhập" hay "Admin" nào.
- **Tên đăng nhập:** `Admin`
- **Mật khẩu:** `Hgg@123@#`
- Sau khi bàn giao, chủ shop có thể vào **`/admin` → Cài đặt Shop → Đổi tài khoản & mật khẩu quản trị** để tự đổi mật khẩu bất cứ lúc nào.

---

## 2. Chạy thử ngay trên máy cá nhân (không cần tạo tài khoản gì)
```bash
npm install
npm run dev
```
- Mở trang web quảng cáo: `http://localhost:3000`
- Mở trang quản trị shop: `http://localhost:3000/admin`

---

## 3. Tạo 2 tài khoản miễn phí để chạy thật trên Vercel (mất ~3 phút)

### Bước A — Tạo Database miễn phí trên Neon PostgreSQL
1. Truy cập https://neon.tech → Đăng ký miễn phí bằng GitHub / Google.
2. Tạo 1 Project mới (chọn Region gần Việt Nam nhất như **Singapore — `ap-southeast-1`** để tốc độ nhanh nhất).
3. Ở màn hình chính Project, bấm **Connect** → copy dòng **Connection string** (dạng `postgresql://neondb_owner:...@ep-...aws.neon.tech/neondb?sslmode=require`).
4. Đây chính là giá trị của biến `DATABASE_URL`.
   > **Lưu ý:** Bạn **không cần chạy lệnh SQL hay migration thủ công**. Ngay lần đầu web khởi động với `DATABASE_URL`, hệ thống tự động tạo đủ 7 bảng PostgreSQL và nạp sẵn toàn bộ sản phẩm, danh mục, driver, cài đặt shop và tài khoản `Admin` đã mã hóa!

### Bước B — Tạo tài khoản lưu ảnh miễn phí trên Cloudinary
1. Truy cập https://cloudinary.com → Đăng ký gói **Free** (tới 25GB lưu trữ + băng thông, tự động nén WebP/AVIF).
2. Vào **Dashboard (Programmable Media)** lấy 3 thông số:
   - `Cloud Name` → `CLOUDINARY_CLOUD_NAME`
   - `API Key` → `CLOUDINARY_API_KEY`
   - `API Secret` → `CLOUDINARY_API_SECRET`

---

## 4. Deploy lên Vercel & gắn tên miền Mắt Bão

1. Đẩy mã nguồn dự án lên **GitHub** (để repo ở chế độ Private).
2. Vào https://vercel.com → **Add New Project** → chọn repo GitHub vừa tạo.
3. Trong mục **Environment Variables**, thêm các biến sau (xem mẫu trong `.env.example`):
   - `DATABASE_URL` = *(chuỗi kết nối Neon PostgreSQL ở Bước A)*
   - `CLOUDINARY_CLOUD_NAME` = *(Cloud Name ở Bước B)*
   - `CLOUDINARY_API_KEY` = *(API Key ở Bước B)*
   - `CLOUDINARY_API_SECRET` = *(API Secret ở Bước B)*
   - `CLOUDINARY_FOLDER` = `meo-gaming-gear`
   - `ADMIN_SESSION_SECRET` = *(1 chuỗi bí mật ngẫu nhiên bất kỳ dài >= 32 ký tự)*
   - `ADMIN_DEFAULT_USERNAME` = `Admin`
   - `ADMIN_DEFAULT_PASSWORD` = `Hgg@123@#`
   - `NEXT_PUBLIC_SITE_URL` = `https://tenmiencuaban.vn`
4. Bấm **Deploy**.
5. **Gắn tên miền riêng từ Mắt Bão:**
   - Trong Vercel Project → **Settings → Domains** → nhập tên miền đã mua ở Mắt Bão (VD: `meogaminggear.vn`).
   - Vercel sẽ hiển thị 2 bản ghi DNS chuẩn:
     - Bản ghi `A` cho `@` trỏ về IP Vercel (`76.76.21.21` hoặc IP mới Vercel hiện).
     - Bản ghi `CNAME` cho `www` trỏ về `cname.vercel-dns.com`.
   - Đăng nhập trang quản trị tên miền **Mắt Bão (id.matbao.net)** → Quản lý DNS → nhập đúng 2 bản ghi trên → chờ 5–15 phút là tên miền tự có khóa bảo mật HTTPS (SSL) và chạy hoàn toàn độc lập với tên miền riêng của shop.

---

## 5. Hướng dẫn nhanh bàn giao cho chủ shop
- **Vào trang quản trị:** Gõ `tenmiencuaban.vn/admin` trên máy tính hoặc điện thoại → đăng nhập (trình duyệt tự nhớ đăng nhập 14 ngày).
- **Chỉnh tồn kho nhanh:** Ở tab **Sản phẩm**, bấm nút **`−` / `+`** trực tiếp trên từng món. Khi số lượng về `0` (hoặc chọn trạng thái **Hết hàng**), nút mua ngoài web tự động chuyển thành **"Đặt trước / Tư vấn Zalo"**.
- **Ẩn / hiện con số tồn kho:** Vào tab **Cài đặt Shop** → gạt công tắc **"Hiện con số tồn kho chính xác ngoài trang web"**.
- **Gắn link Shopee riêng cho từng sản phẩm:** Bấm **Sửa** sản phẩm → mục **3. Link mua hàng** → dán link sản phẩm trên Shopee của shop → bấm **Lưu sản phẩm**.
- **Thêm nhiều ảnh & giá sale gạch ngang:** Trong form Thêm/Sửa sản phẩm, tải ảnh đại diện + nhiều ảnh phụ ở mục **1. Hình ảnh sản phẩm**, và điền ô **Giá gốc gạch ngang** nếu đang chạy khuyến mãi.
- **Xem sản phẩm nào hút khách nhất:** Mở tab **Thống kê Click** để xem lượt khách bấm sang Shopee, Zalo, TikTok theo 7 ngày / 30 ngày / tất cả.
