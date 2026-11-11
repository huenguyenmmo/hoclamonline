# Học Làm Online — Website v0.2.0 (`hoclamonline`)

Nền tảng đào tạo AI thực chiến, bán khóa học (VietQR) và kho công cụ AI miễn phí trực tuyến tại `hoclamonline.com`.

## Nội dung gói `v0.2.0`
- **Trang chủ & Giao diện chính** (`src/components/AiAcademyWeb.tsx`): Hero carousel, 4 AI Agents, bảng so sánh, khóa học thực chiến, thanh toán VietQR, hộp quà tri ân, footer tối ưu.
- **Kho 9 Công Cụ Miễn Phí (Tab Công Cụ)**:
  - Tạo Kịch Bản Video Ngắn (`src/lib/ai-script-engine.ts`, `/api/tools/generate-script`)
  - Viết Tiêu Đề Viral Giật Tít
  - Xoá nền ảnh AI (`src/components/AiBackgroundRemoverModal.tsx`, `models/`, `scripts/remove_bg_worker.py`, `/api/tools/remove-bg`)
  - Sound Effects Studio (`/sound-effects`, `/admin/sound-effects`, `storage/sfx-audio/`, `storage/sfx-metadata/`)
  - Tăng độ phân giải, Gợi ý ghép font, Tạo mã QR, Trích xuất bảng màu, Tăng độ phân giải video
  - Toàn bộ 9 thẻ công cụ có ảnh minh họa so sánh **TRƯỚC ➔ SAU** đặt dưới tên & mô tả, cùng bộ đếm danh mục/theo nghề tính động chính xác.

## Hướng dẫn cài đặt và chạy sau khi giải nén

Yêu cầu: **Node.js >= 20** (và Python 3 nếu chạy worker tách nền phía server).

```bash
cd hoclamonline
npm install
```

Kiểm tra biến môi trường trong `.env.local` (tham khảo `.env.example` nếu chưa có), sau đó chạy môi trường phát triển:

```bash
npm run dev
```

Mở trình duyệt tại: `http://localhost:3000`

### Build & chạy bản Production

```bash
npm run typecheck
npm run build
npm run start
```
