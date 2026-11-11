# Học Làm Online — Website v0.3.0 (`hoclamonline`)

Nền tảng đào tạo AI thực chiến, bán khóa học (VietQR) và kho công cụ AI miễn phí trực tuyến tại `hoclamonline.com`.

## Lịch sử phiên bản & Khôi phục
- **`v0.2.0`** (đã sao lưu trước khi đổi layout): File nén `D:\THIẾT KẾ WEBSITE\hoclamonline_v0.2.rar` và Git tag `v0.2.0` (`git checkout v0.2.0`).
- **`v0.3.0`** (hiện tại): Tối ưu toàn bộ bố cục giao diện hiện đại lấy cảm hứng từ `claude.gitiho.com` (Midnight Ink `#0A0317` + Warm Coral-Orange `#FF914D -> #C45050` + Blush `#FFF0ED` / `#FFF8F6`), giữ nguyên 100% nội dung các mục.

## Nội dung giao diện & tính năng `v0.3.0`
- **Header & Dark Ambient Hero**: Sticky navbar `#0A0317`, CTA pill gradient, headline nổi bật, sân khấu trình diễn 3 slide tương tác và thanh tìm kiếm nhanh.
- **11 Section Trang Chủ tối ưu cho giới trẻ**: Thực trạng 4 vấn đề, So sánh AI 2025 vs Agentic AI 2026 (badge VS), Đội ngũ 4 AI Agent với số góc sóng `01–04` & bảng so sánh bo viền nét đứt, Đối tượng phù hợp, Kho công cụ miễn phí, Khóa học thực chiến, Lead Magnet Ebook (Conversion Split Card), Tin tức AI, Chuyên gia Huệ Nguyễn (Portrait + Quote Card + 3 Stat Boxes), FAQ Accordion, Footer `#0A0317`.
- **Kho 9 Công Cụ Miễn Phí (Tab Công Cụ)** với minh họa **TRƯỚC ➔ SAU** dưới tên & mô tả, bộ đếm danh mục/nghề động.

## Hướng dẫn cài đặt & chạy

Yêu cầu: **Node.js >= 20**

```bash
cd hoclamonline
npm install
npm run dev
```

Mở trình duyệt tại: `http://localhost:3000`

### Kiểm tra & Build Production

```bash
npm run typecheck
npm run build
npm run start
```
