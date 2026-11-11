# DỰ ÁN HỌC LÀM ONLINE (hoclamonline.com)
**Học Viện & Nền Tảng Đào Tạo AI Thực Chiến, Bán Khóa Học & Công Cụ Số**

---

## 📌 1. TỔNG QUAN DỰ ÁN
* **Thư mục làm việc chính:** `D:\THIẾT KẾ WEBSITE\hoclamonline`
* **Công nghệ cốt lõi:**
  * **Framework:** Next.js 16 (App Router + Turbopack) & React 19
  * **Styling:** Tailwind CSS v4 & Lucide Icons
  * **Database & Auth:** Supabase (PostgreSQL, Supabase SSR, Row-Level Security)
  * **Thanh toán:** Tích hợp VietQR tự động qua SePay & PayOS (kích hoạt tức thì)
  * **Thông báo:** Telegram Bot Webhook
  * **AI:** Google Gemini API

---

## 🎨 2. CẤU TRÚC GIAO DIỆN & CÁC TAB CHÍNH
1. **Trang Chủ (`/`):**
   * **Hero Section:** Thông điệp giá trị, CTAs chuyển đổi cao, quy trình làm video AI 3 bước tự động và bằng chứng kết quả (1.2M views, +350 đơn).
   * **3 Đối Tượng Mục Tiêu:** Người kinh doanh online, AI Freelancer kiếm 15-30tr/tháng, Người xây nhân hiệu.
   * **Khóa Học Nổi Bật:** Khóa học thực chiến & Starter Kits với modal thanh toán VietQR tự động.
   * **Ebook Mồi Câu (Lead Magnet):** Thu thập data SĐT/Email khách hàng tiềm năng.
   * **Tin Tức AI:** Case study thực tế, kinh nghiệm MMO & AI.
   * **Về Huệ Nguyễn:** Chân dung chuyên gia, triết lý đào tạo thực chiến và con số bảo chứng.
2. **Công Cụ (`/cong-cu-ai`):**
   * Kho công cụ miễn phí 100% làm mồi câu (style colorME tools) với các thẻ bo góc màu pastel dịu mắt.
   * Trải nghiệm tương tác trực tuyến: Sinh kịch bản TikTok 3s, tạo mã QR ngân hàng/kênh.
   * Cầu nối chuyển tiếp sang các Bộ công cụ nâng cao có phí (style LMS Thanh Tú Academy).
3. **Khóa Học (`/khoa-hoc`):**
   * Danh mục khóa học thực chiến và các gói tài nguyên tải về ngay.
4. **Tin Tức (`/blog`):**
   * Thư viện bài viết chuyên sâu tối ưu chuẩn SEO Google.
5. **Về Huệ Nguyễn (`/gioi-thieu`):**
   * Trang giới thiệu thương hiệu và thông tin liên hệ tư vấn 1:1.

---

## 🚀 3. LỘ TRÌNH TRIỂN KHAI CÁC PHIÊN TIẾP THEO

### Bước 1: Kết nối Cơ Sở Dữ Liệu Supabase
1. Đăng ký/đăng nhập dự án tại [supabase.com](https://supabase.com).
2. Lấy thông tin kết nối và điền vào file `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
3. Chạy các file migration trong thư mục `supabase/` để tạo sẵn bảng: `users`, `courses`, `orders`, `ai_tools`, `posts`, `coupons`.

### Bước 2: Quản lý Mã Nguồn trên GitHub
1. Khởi tạo Git repo trong thư mục `D:\THIẾT KẾ WEBSITE\hoclamonline`:
   ```bash
   git init
   git add .
   git commit -m "feat: Khoi tao giao dien Hoc Lam Online & Cong cu AI"
   ```
2. Tạo Repository mới trên GitHub (Private hoặc Public).
3. Đẩy code lên GitHub:
   ```bash
   git remote add origin https://github.com/<your-username>/hoclamonline.git
   git branch -M main
   git push -u origin main
   ```

### Bước 3: Triển khai lên Vercel & Kết nối Tên Miền (Custom Domain)
1. Đăng nhập [vercel.com](https://vercel.com) bằng tài khoản GitHub.
2. Bấm **"Add New Project"** -> Chọn repository `hoclamonline`.
3. Điền các biến môi trường từ `.env.local` vào phần **Environment Variables** trên Vercel.
4. Bấm **Deploy** -> Vercel tự động build và xuất bản trang web với chứng chỉ SSL HTTPS miễn phí.
5. **Cấu hình Tên miền (Domain):**
   * Vào mục **Settings -> Domains** trên Vercel, nhập tên miền của chị (VD: `hoclamonline.com`).
   * Trỏ bản ghi DNS tại nhà cung cấp tên miền:
     * **A Record:** `@` trỏ về IP của Vercel `76.76.21.21`
     * **CNAME Record:** `www` trỏ về `cname.vercel-dns.com`
   * Website sẽ chính thức hoạt động công khai trên toàn cầu!
