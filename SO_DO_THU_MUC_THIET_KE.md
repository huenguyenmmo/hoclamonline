# SƠ ĐỒ TOÀN BỘ CẤU TRÚC THƯ MỤC THIẾT KẾ WEBSITE HOCLAMONLINE.COM

> **Đường dẫn thư mục dự án:** `D:\THIẾT KẾ WEBSITE\hoclamonline`  
> **Phiên bản:** v0.3.0 (Modern Gitiho-Style Midnight/Coral Layout + Gen-Z Editorial UI, Keeping All Content & Tools Intact; Rollback Tag: `v0.2.0`)  
> **Công nghệ nền tảng:** Next.js 16.3.5 (Turbopack), React 19.2.8, Tailwind CSS v4, ONNX Runtime AI, Python 3.12 Engine.

---

## 1. CÂY THƯ MỤC TOÀN DIỆN (FULL DIRECTORY TREE)

```text
D:\THIẾT KẾ WEBSITE\hoclamonline/
│
├── 📁 models/                                  # Chứa các mô hình AI phục vụ công cụ trực tuyến
│   ├── 📄 rmbg-1.4.onnx (167 MB)               # Mô hình AI RMBG-1.4 tách nền chuẩn 1024x1024
│   └── 📄 u2netp.onnx (4.4 MB)                 # Mô hình AI U2-Net mini dự phòng
│
├── 📁 scripts/                                 # Các worker backend xử lý AI in-memory
│   └── 📄 remove_bg_worker.py (7 KB)           # Worker xử lý tách nền, khử viền lem, giữ nguyên khổ ảnh
│
├── 📁 public/                                  # Tài nguyên tĩnh công khai (Static Assets)
│   ├── 📁 downloads/                           # Tài liệu học viên tải về miễn phí
│   │   ├── 📄 bang-kiem-hoc-lieu.txt           # Bảng checklist kiểm tra quy trình
│   │   └── 📄 mau-yeu-cau-ai.txt               # Mẫu prompt câu lệnh AI mẫu
│   │
│   ├── 📁 images/                              # Toàn bộ hình ảnh thiết kế chuẩn của website
│   │   ├── 📄 agent-1-researcher.jpg           # Trợ lý 01: Researcher Agent
│   │   ├── 📄 agent-2-copywriter.jpg           # Trợ lý 02: Copywriter Agent
│   │   ├── 📄 agent-3-producer.jpg             # Trợ lý 03: Video Producer Agent
│   │   ├── 📄 agent-4-sales.jpg                # Trợ lý 04: Sales Funnel Agent
│   │   ├── 📄 blog-ai-agent-system.jpg         # Ảnh minh họa bài viết Hệ thống AI Agent
│   │   ├── 📄 blog-sales-funnel-vietqr.jpg     # Ảnh minh họa bài viết Phễu bán hàng VietQR
│   │   ├── 📄 blog-video-automation.jpg        # Ảnh minh họa bài viết Tự động hóa video
│   │   ├── 📄 course-ai-agent-team.jpg         # Thumbnail khóa Đội ngũ Trợ lý AI
│   │   ├── 📄 course-featured-vn.jpg           # Thumbnail khóa AI thực chiến đột phá doanh số
│   │   ├── 📄 course-seo-youtube.jpg           # Thumbnail khóa Quy trình xây kênh chuẩn SEO
│   │   ├── 📄 hue-nguyen-portrait.jpg          # Chân dung chính thức Huệ Nguyễn (chuyên gia)
│   │   ├── 📄 pain-1-vn.jpg                    # Ảnh minh họa vấn đề 01 người dùng gặp phải
│   │   ├── 📄 pain-2-vn.jpg                    # Ảnh minh họa vấn đề 02
│   │   ├── 📄 pain-3-vn.jpg                    # Ảnh minh họa vấn đề 03
│   │   ├── 📄 pain-4-vn.jpg                    # Ảnh minh họa vấn đề 04
│   │   ├── 📄 quy-trinh-seo-diagram.png        # Sơ đồ quy trình SEO đa kênh
│   │   ├── 📄 sales-dashboard.jpg              # Giao diện đo lường chuyển đổi doanh số
│   │   ├── 📄 sample-product-before.png        # Ảnh mẫu Trước: Chai nước hoa cao cấp trên bệ đá
│   │   ├── 📄 sample-product-after.png         # Ảnh mẫu Sau: Chai nước hoa tách nền trong suốt
│   │   ├── 📄 slide-ai-agent-workflow.png      # Slide 1 Header: Sơ đồ dòng chảy tự động hóa AI
│   │   ├── 📄 slide-ai-video-creator.jpg       # Slide 2 Header: Trực quan dựng video AI
│   │   ├── 📄 tool-cutout-product.jpg          # Ảnh demo mẫu công cụ tách nền nước hoa Bleu
│   │   ├── 📄 tool-personal-color.jpg          # Ảnh demo mẫu công cụ Phân tích màu cá nhân
│   │   └── 📄 vietqr-bidv-nguyen-thi-minh-hue.jpg # Mã VietQR chuyển khoản học phí BIDV
│   │
│   ├── 📄 gift-box-clean.png                   # Biểu tượng Hộp quà tri ân tinh xảo (Ebook quy trình)
│   ├── 📄 logo-v3.png                          # Logo 3D màu xanh Cyan electric, đai vàng, play button
│   ├── 📄 logo-light.png                       # Logo phiên bản sáng
│   └── 📄 logo-dark-text.png                   # Logo phiên bản chữ đậm
│
├── 📁 src/                                     # Toàn bộ mã nguồn giao diện và tính năng (Source Code)
│   ├── 📁 app/                                 # App Router của Next.js (Pages & API Routes)
│   │   ├── 📁 api/                             # API Endpoints xử lý dữ liệu và AI
│   │   │   ├── 📁 admin/                       # APIs quản trị viên (Khóa học, Đơn hàng, Coupons, Users)
│   │   │   ├── 📁 auth/                        # APIs xác thực người dùng
│   │   │   ├── 📁 checkout/                    # APIs tạo đơn hàng và xác nhận thanh toán VietQR / PayOS
│   │   │   ├── 📁 coupons/                     # API xác thực mã giảm giá
│   │   │   ├── 📁 courses/                     # APIs danh sách và chi tiết khóa học
│   │   │   ├── 📁 tools/                       # APIs cho các công cụ tương tác
│   │   │   │   └── 📁 remove-bg/               # API Xóa nền ảnh AI trực tiếp trong RAM (Zero-Storage)
│   │   │   │       └── 📄 route.ts
│   │   │   └── 📁 webhooks/                    # Webhook tự động kích hoạt khóa học khi nhận tiền SePay / PayOS
│   │   │
│   │   ├── 📁 admin/                           # Khu vực Dashboard Quản Trị Viên (Admin Panel)
│   │   │   ├── 📁 blog/                        # Quản lý bài viết và Case Study
│   │   │   ├── 📁 cai-dat/                     # Cấu hình website và thông tin thanh toán
│   │   │   ├── 📁 coupons/                     # Quản lý mã ưu đãi giảm giá
│   │   │   ├── 📁 don-hang/                    # Quản lý đơn hàng và duyệt học viên
│   │   │   ├── 📁 giang-vien/                  # Quản lý hồ sơ chuyên gia / giảng viên
│   │   │   ├── 📁 khoa-hoc/                    # Thêm mới và chỉnh sửa khóa học
│   │   │   └── 📄 page.tsx                     # Dashboard tổng quan doanh số & thống kê
│   │   │
│   │   ├── 📁 blog/                            # Trang danh sách bài viết chia sẻ kinh nghiệm AI
│   │   ├── 📁 chinh-sach-bao-mat/              # Trang Điều khoản dịch vụ & Chính sách bảo mật
│   │   ├── 📁 cong-cu-ai/                      # Trang khám phá Kho công cụ AI miễn phí
│   │   ├── 📁 dang-ky/                         # Trang đăng ký tài khoản học viên
│   │   ├── 📁 dang-nhap/                       # Trang đăng nhập học viên
│   │   ├── 📁 gio-hang/                        # Trang giỏ hàng khóa học
│   │   ├── 📁 gioi-thieu/                      # Trang giới thiệu về Học Làm Online & Huệ Nguyễn
│   │   ├── 📁 khoa-hoc/                        # Trang danh mục tất cả khóa học
│   │   │   ├── 📁 [slug]/                      # Trang chi tiết một khóa học cụ thể
│   │   │   │   └── 📁 hoc/                     # Giao diện phòng học trực tuyến (LMS Player)
│   │   ├── 📁 lien-he/                         # Trang liên hệ và hỗ trợ
│   │   ├── 📁 tai-khoan/                       # Trang quản lý hồ sơ cá nhân và khóa học đã mua
│   │   ├── 📄 layout.tsx                       # Layout dùng chung toàn website (Metadata, Fonts)
│   │   ├── 📄 page.tsx                         # Trang chủ (Homepage) gọi component AiAcademyWeb
│   │   └── 📄 globals.css                      # Định nghĩa CSS toàn cục (Tailwind v4)
│   │
│   ├── 📁 components/                          # Các thành phần giao diện React (Components)
│   │   ├── 📄 AiAcademyWeb.tsx                 # GIAO DIỆN CHÍNH TOÀN DIỆN CỦA WEBSITE HOCLAMONLINE (205 KB)
│   │   │                                       # Bao gồm: Header, Slide, 4 Trợ Lý AI, Bảng so sánh,
│   │   │                                       # Kho công cụ, Khóa học, Section Chuyên Gia, Hộp quà, Footer
│   │   ├── 📄 AiBackgroundRemoverModal.tsx     # MODAL XÓA NỀN ẢNH CHUYÊN NGHIỆP (37 KB)
│   │   │                                       # Thiết kế chuẩn ảnh 1, kéo thả, Before/After Slider,
│   │   │                                       # Đổi màu nền, tải ảnh PNG trong suốt không watermark
│   │   ├── 📁 common/                          # Các component dùng chung (Modal, Card, Toast)
│   │   ├── 📁 courses/                         # Component liên quan đến hiển thị khóa học
│   │   ├── 📁 home/                            # Các block con của trang chủ
│   │   ├── 📁 layout/                          # Header, Footer, BrandLogo, MobileMenu
│   │   ├── 📁 modals/                          # Modal thanh toán VietQR tự động (PaymentModal)
│   │   └── 📁 ui/                              # Button, Badge, SearchBar, Input
│   │
│   ├── 📁 config/                              # Cấu hình website
│   │   └── 📄 navigation.ts                    # Cấu hình menu và đường dẫn
│   │
│   ├── 📁 context/                             # React Context lưu trữ trạng thái người dùng
│   │   ├── 📄 AuthContext.tsx                  # Quản lý phiên đăng nhập & quyền hạn
│   │   └── 📄 CartContext.tsx                  # Quản lý giỏ hàng
│   │
│   ├── 📁 data/                                # Dữ liệu tĩnh, mock data và danh mục
│   │   ├── 📄 aiToolsData.ts                   # Dữ liệu 12 công cụ AI miễn phí
│   │   ├── 📄 catalog.ts                       # Danh mục ngành nghề & công cụ
│   │   ├── 📄 homeData.ts                      # Dữ liệu nội dung hiển thị trang chủ
│   │   └── 📄 site-settings.json               # Cấu hình số hotline, email, thương hiệu
│   │
│   ├── 📁 lib/                                 # Các thư viện bổ trợ và bảo mật
│   │   ├── 📁 supabase/                        # Kết nối Supabase Database & Auth
│   │   ├── 📁 rbac/                            # Phân quyền Admin / Giảng viên / Học viên
│   │   ├── 📄 order-payment.ts                 # Xử lý logic đơn hàng & thanh toán
│   │   └── 📄 telegram.ts                      # Bắn thông báo đơn hàng mới về Telegram
│   │
│   └── 📁 types/                               # TypeScript Definitions
│       ├── 📄 database.types.ts                # Định kiểu cho database Supabase
│       └── 📄 index.ts                         # Định kiểu cho Course, User, Cart, Tool
│
├── 📁 supabase/                                # Cấu hình hạ tầng cơ sở dữ liệu Supabase
│   └── 📄 schema_hoclamonline.sql              # SQL Schema tạo bảng, hàm RPC và phân quyền bảo mật RLS
│
├── 📁 standalone-prototype/                    # Bản prototype ban đầu để tham chiếu độc lập
│   ├── 📁 src/
│   │   └── 📄 App.tsx                          # Mã giao diện sơ khởi ban đầu
│   ├── 📄 package.json
│   └── 📄 vite.config.ts
│
├── 📄 .env.local                               # Biến môi trường (Supabase URL, Keys, PayOS, SePay)
├── 📄 .env.example                             # Mẫu biến môi trường
├── 📄 .gitignore                               # Quy tắc loại trừ tệp khi commit Git
├── 📄 next.config.ts                           # Cấu hình Next.js (Turbopack, Tối ưu hóa ảnh)
├── 📄 package.json                             # Khai báo các gói thư viện phụ thuộc (Dependencies)
├── 📄 postcss.config.mjs                       # Cấu hình PostCSS cho Tailwind v4
└── 📄 tsconfig.json                            # Cấu hình TypeScript nghiêm ngặt (Strict TypeCheck)
```

---

## 2. CHI TIẾT CÁC THÀNH PHẦN THIẾT KẾ CỐT LÕI

### 1. File Giao Diện Chính: `src/components/AiAcademyWeb.tsx`
* **Header & Banner Trượt:** 
  * Logo v3 (3D xanh Cyan electric với đai vàng và nút play).
  * Menu tinh gọn: Khóa học, Trợ lý AI, Công cụ miễn phí, Blog, Liên hệ.
  * Ô tìm kiếm gọn gàng bám sát nội dung.
  * Slide 1: Sơ đồ dòng chảy tự động hóa AI Agent đa kênh.
  * Slide 2: Công xưởng sản xuất video ngắn AI chi phí 0đ.
* **4 Trợ Lý AI Agent (Khung Bo Góc Cam Đánh Số Thứ Tự):**
  * Trợ lý 01: Researcher Agent (Nghiên cứu & Quét xu hướng).
  * Trợ lý 02: Copywriter Agent (Sáng tạo kịch bản triệu view).
  * Trợ lý 03: Producer Agent (Sản xuất video ngắn tự động).
  * Trợ lý 04: Sales Funnel Agent (Chốt đơn & vận hành phễu tự động).
* **Bảng So Sánh AI 2025 vs 2026:**
  * Tiêu đề: "Bảng So Sánh". Cột: "Làm Theo Cách Cũ (2025)" vs "Xây Dựng Cỗ Máy AI Agent (2026)".
  * Cỡ chữ chuẩn 15px, tiêu đề cột 18px sắc nét, phân tích hiệu quả rõ ràng.
* **Kho Công Cụ AI Miễn Phí:**
  * Tích hợp tính năng tương tác thật 100%: Xóa nền ảnh AI, Tạo hiệu ứng âm thanh SFX, Cắt video tỉ lệ chuẩn, Viết kịch bản video ngắn, Tạo mã QR ngân hàng.
* **Khóa Học AI Thực Chiến Đột Phá Doanh Số:**
  * Hình ảnh minh họa thuần người Việt.
  * Khóa featured + khóa Quy trình xây kênh chuẩn SEO YouTube 3D.
* **Khu Vực Chuyên Gia Huệ Nguyễn:**
  * Phối cảnh hòa quyện giữa ảnh nhân vật studio sắc nét và nền điện ảnh ấm áp.
  * Bỏ icon bóng đèn/biểu đồ, kiểu chữ 15px thanh lịch.
* **Khu Vực Hộp Quà Tặng Tri Ân:**
  * Hộp quà 3D tinh xảo đặt góc trên bên trái, bên phải là tiêu đề Ebook quy trình và danh sách checklist quyền lợi trực quan.
* **Footer Chuyên Nghiệp:**
  * Đầy đủ thông tin pháp lý: Điều khoản sử dụng & Chính sách bảo mật chuyển vào mục THÔNG TIN.
  * Dòng bản quyền `© 2026 Học Làm Online Mỗi Ngày` căn chỉnh ngang hàng với Website, loại bỏ khoảng trắng thừa.

---

### 2. File Công Cụ Xóa Nền AI: `src/components/AiBackgroundRemoverModal.tsx`
* Thiết kế mô phỏng chính xác giao diện chuẩn:
  * Meta bar: `499 người đã dùng • Lưu • Chia sẻ`.
  * Tiêu đề nghệ thuật: `Xóa *nền* ảnh online` với chữ *nền* in nghiêng phong cách serif italic.
  * Thẻ TRƯỚC (Chai nước hoa cao cấp trên bệ đá) $\rightarrow$ Thẻ SAU (Tách nền trên caro trong suốt).
  * Hỗ trợ kéo thả ảnh, dán `Ctrl+V`, mở file picker (JPG, PNG, WEBP).
  * Thanh trượt so sánh Before/After mượt mà.
  * Bộ thử màu nền linh hoạt (Caro trong suốt, Trắng, Đen, Đỏ, Xanh dương, Vàng amber, Tím gradient).
  * Nút `TẢI ẢNH PNG` xuất file PNG trong suốt độ nét cao, **không watermark**.
  * **Cam kết bảo mật Zero-Storage:** Không lưu trữ trên ổ cứng máy chủ, không ghi database.

---

### 3. Backend Engine Xử Lý AI: `scripts/remove_bg_worker.py` & `/api/tools/remove-bg`
* **Mô hình:** Tích hợp mô hình `RMBG-1.4.onnx` (167MB) chạy trên `onnxruntime` tối ưu đa luồng.
* **Khử viền lem (Chroma De-Spill):** Loại bỏ hoàn toàn viền màu xanh (green fringe) hoặc viền màu nền cũ bám trên tóc và trang phục.
* **Bảo toàn tỷ lệ khổ ảnh:** Tự động giữ nguyên 100% kích thước ảnh gốc dù là khổ dọc (portrait) hay khổ ngang (landscape).
* **RAM In-Memory:** Xử lý qua luồng `stdin` $\rightarrow$ xuất binary PNG qua `stdout` và giải phóng RAM ngay lập tức.

---

## 3. HƯỚNG DẪN KHỞI CHẠY VÀ KIỂM THỬ

1. **Khởi chạy môi trường phát triển (Development):**
   ```bash
   cd "D:\THIẾT KẾ WEBSITE\hoclamonline"
   npm run dev -- -p 3000
   ```
   Truy cập: `http://localhost:3000`

2. **Kiểm tra cú pháp & tính toàn vẹn TypeScript:**
   ```bash
   npm run typecheck
   ```

3. **Đóng gói phiên bản phát hành (Production Build):**
   ```bash
   npm run build
   ```
