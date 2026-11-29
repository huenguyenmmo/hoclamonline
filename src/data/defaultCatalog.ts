// Shared default datasets for 12 Skills and 18 AI Tools
// Synchronized between Web Storefront, Supabase Database and Admin CMS

export interface DefaultSkillItem {
  id: string;
  db_id?: string;
  num: string;
  title: string;
  hall: string;
  category: 'Thiết kế & Ảnh' | 'Video & Kịch bản' | 'Bán hàng 24/7';
  badge: string;
  engineBadge: string;
  price: number;
  originalPrice: number;
  usageMetric: string;
  thumbnail: string;
  toolId: string;
  posterHeadline: string;
  shortLabel: string;
  summary: string;
  promptContent: string;
  markdownContent: string;
  outputs: string[];
}

export interface DefaultToolItem {
  id: string;
  db_id?: string;
  slug?: string;
  num: string;
  title: string;
  subtitle: string;
  shortDesc: string;
  group: string;
  category: 'free' | 'sales-video' | 'edu-video' | 'brand-video' | string;
  categoryLabel: string;
  price: number;
  originalPrice: number;
  badge: string;
  discountText: string;
  toolUrl: string;
  thumbnail: string;
  beforeImage?: string;
  afterImage?: string;
  summary: string;
  profession?: string;
  professionLabel?: string;
  bgClass?: string;
  visualType?: string;
  features?: string[];
}

export const DEFAULT_SKILLS_DATA: DefaultSkillItem[] = [
  {
    "id": "skill-brand-studio",
    "num": "01",
    "title": "Xưởng Ảnh Thương Hiệu Cá Nhân",
    "hall": "Thiết kế & Ảnh",
    "category": "Thiết kế & Ảnh",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/skill-char-main.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "XƯỞNG ẢNH THƯƠNG HIỆU",
    "shortLabel": "Thiết kế & Ảnh",
    "summary": "Quy trình chuẩn hóa tạo ảnh chân dung KOL, chèn chữ tiêu đề + badge thương hiệu HoclamOnline sắc nét để đăng bài đa kênh.",
    "promptContent": "# SKILL: XƯỞNG ẢNH THƯƠNG HIỆU CÁ NHÂN HOCLAMONLINE\n\n1. Giữ nguyên nét mặt, mái tóc và trang phục gắn thương hiệu.\n2. Căn lề khoảng thở 20% phía trên khung ảnh.\n3. Xuất tỷ lệ 3:4 hoặc 4:5, ánh sáng golden-hour chuyên nghiệp.",
    "markdownContent": "# SKILL: XƯỞNG ẢNH THƯƠNG HIỆU CÁ NHÂN HOCLAMONLINE\n\n1. Giữ nguyên nét mặt, mái tóc và trang phục gắn thương hiệu.\n2. Căn lề khoảng thở 20% phía trên khung ảnh.\n3. Xuất tỷ lệ 3:4 hoặc 4:5, ánh sáng golden-hour chuyên nghiệp.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-design-cutout",
    "num": "02",
    "title": "Tách Nền Sản Phẩm Trong Suốt 4K",
    "hall": "Thiết kế & Ảnh",
    "category": "Thiết kế & Ảnh",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/tool-cutout-product.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "TÁCH NỀN TRONG SUỐT",
    "shortLabel": "Thiết kế & Ảnh",
    "summary": "Tách chủ thể sản phẩm và chân dung sắc nét, khử hoàn toàn viền lem màu nền cũ, giữ nguyên chi tiết vật thể và tỷ lệ khung ảnh gốc.",
    "promptContent": "# SKILL: TÁCH NỀN ẢNH CHUẨN STUDIO\n\n1. Nhận diện chủ thể không cắt phạm vật thể.\n2. Làm sạch viền halo xung quanh mép.\n3. Xuất định dạng PNG không watermark.",
    "markdownContent": "# SKILL: TÁCH NỀN ẢNH CHUẨN STUDIO\n\n1. Nhận diện chủ thể không cắt phạm vật thể.\n2. Làm sạch viền halo xung quanh mép.\n3. Xuất định dạng PNG không watermark.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-poster-sync",
    "num": "03",
    "title": "Bộ 10 Poster Sản Phẩm Đồng Bộ",
    "hall": "Thiết kế & Ảnh",
    "category": "Thiết kế & Ảnh",
    "badge": "PRO",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/tool-personal-color.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "POSTER SẢN PHẨM ĐỒNG BỘ",
    "shortLabel": "Thiết kế & Ảnh",
    "summary": "Từ 1 ảnh sản phẩm thô, xuất ra bộ 10 layout poster quảng cáo Shopee/Facebook đồng bộ màu sắc, typography và điểm nhấn ưu đãi.",
    "promptContent": "# SKILL: BỘ 10 POSTER SẢN PHẨM ĐỒNG BỘ\n\n1. Trích xuất 3 mã màu HEX chủ đạo từ ảnh sản phẩm.\n2. Phối 10 biến thể poster quảng cáo đa kênh.\n3. Xuất kèm gợi ý cặp font tiếng Việt.",
    "markdownContent": "# SKILL: BỘ 10 POSTER SẢN PHẨM ĐỒNG BỘ\n\n1. Trích xuất 3 mã màu HEX chủ đạo từ ảnh sản phẩm.\n2. Phối 10 biến thể poster quảng cáo đa kênh.\n3. Xuất kèm gợi ý cặp font tiếng Việt.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-font-color",
    "num": "04",
    "title": "Ghép Font & Bảng Màu Thương Hiệu",
    "hall": "Thiết kế & Ảnh",
    "category": "Thiết kế & Ảnh",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/pain-ref-4.jpg",
    "toolId": "color-palette",
    "posterHeadline": "GHÉP FONT & MÀU THƯƠNG HIỆU",
    "shortLabel": "Thiết kế & Ảnh",
    "summary": "Gợi ý cặp font tiếng Việt gõ đủ dấu hài hòa cùng bộ màu nền - chữ - nút CTA đạt độ tương phản cao trên mọi màn hình.",
    "promptContent": "# SKILL: GHÉP FONT & MÀU THƯƠNG HIỆU\n\n1. Tiêu đề chính font đậm tương phản cao.\n2. Nội dung chi tiết dễ đọc.\n3. Điểm nhấn CTA cam san hô chuyển sắc.",
    "markdownContent": "# SKILL: GHÉP FONT & MÀU THƯƠNG HIỆU\n\n1. Tiêu đề chính font đậm tương phản cao.\n2. Nội dung chi tiết dễ đọc.\n3. Điểm nhấn CTA cam san hô chuyển sắc.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-viral-script",
    "num": "05",
    "title": "Kịch Bản Video Ngắn Hook 3s",
    "hall": "Video & Kịch bản",
    "category": "Video & Kịch bản",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/skill-char-video.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "KỊCH BẢN VIRAL HOOK 3S",
    "shortLabel": "Video & Kịch bản",
    "summary": "Đóng gói sẵn tư duy viết kịch bản video ngắn theo đúng thời lượng yêu cầu (15s/30s/45s/60s), tự chia từng cảnh giây và chèn CTA bán hàng.",
    "promptContent": "# SKILL: TẠO KỊCH BẢN VIDEO NGẮN CHUYỂN ĐỔI CAO\n\n1. Trích xuất chủ đề và thời lượng chuẩn.\n2. Chia bố cục thời gian khớp 100% thời lượng.\n3. Xuất cột lời thoại, cảnh quay và text màn hình.",
    "markdownContent": "# SKILL: TẠO KỊCH BẢN VIDEO NGẮN CHUYỂN ĐỔI CAO\n\n1. Trích xuất chủ đề và thời lượng chuẩn.\n2. Chia bố cục thời gian khớp 100% thời lượng.\n3. Xuất cột lời thoại, cảnh quay và text màn hình.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-auto-video",
    "num": "06",
    "title": "Dựng Video AI Không Cần Lộ Mặt",
    "hall": "Video & Kịch bản",
    "category": "Video & Kịch bản",
    "badge": "PRO",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/slide-ai-video-creator.jpg",
    "toolId": "auto-sales-video",
    "posterHeadline": "DỰNG VIDEO AI TỰ ĐỘNG",
    "shortLabel": "Video & Kịch bản",
    "summary": "Biến ảnh tĩnh và kịch bản văn bản thành video nói mượt mà 1080x1920, chèn phụ đề karaoke phát sáng và xuất bản trong 60 giây.",
    "promptContent": "# SKILL: DỰNG VIDEO AI KHÔNG CẦN LỘ MẶT\n\n1. Nạp ảnh nhân vật thương hiệu.\n2. Sinh giọng đọc AI tiếng Việt tự nhiên.\n3. Chèn phụ đề karaoke vàng phát sáng.",
    "markdownContent": "# SKILL: DỰNG VIDEO AI KHÔNG CẦN LỘ MẶT\n\n1. Nạp ảnh nhân vật thương hiệu.\n2. Sinh giọng đọc AI tiếng Việt tự nhiên.\n3. Chèn phụ đề karaoke vàng phát sáng.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-viral-headline",
    "num": "07",
    "title": "Bộ 5 Tiêu Đề Giật Tít Chuẩn SEO",
    "hall": "Video & Kịch bản",
    "category": "Video & Kịch bản",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/pain-ref-2.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "TIÊU ĐỀ VIRAL GIẬT TÍT",
    "shortLabel": "Video & Kịch bản",
    "summary": "Sinh ngay 5 biến thể tiêu đề kích thích tò mò chuẩn tâm lý khách hàng Việt và tối ưu từ khóa tìm kiếm TikTok, Reels & YouTube Shorts.",
    "promptContent": "# SKILL: VIẾT TIÊU ĐỀ VIRAL & CHUẨN SEO\n\n1. Sai lầm phổ biến.\n2. Kết quả + Thời gian.\n3. So sánh đối lập trực quan.",
    "markdownContent": "# SKILL: VIẾT TIÊU ĐỀ VIRAL & CHUẨN SEO\n\n1. Sai lầm phổ biến.\n2. Kết quả + Thời gian.\n3. So sánh đối lập trực quan.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-sfx-capcut",
    "num": "08",
    "title": "Âm Thanh Hot CapCut & ASMR",
    "hall": "Video & Kịch bản",
    "category": "Video & Kịch bản",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/blog-video-automation.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "SOUND EFFECTS STUDIO",
    "shortLabel": "Video & Kịch bản",
    "summary": "Chọn và phối chuẩn xác hiệu ứng âm lướt Whoosh, Pop-up, Ting chốt đơn và tiếng gõ cơ học đúng giây chuyển cảnh để giữ nhịp dồn dập.",
    "promptContent": "# SKILL: ÂM THANH HOT CAPCUT & ASMR STUDIO\n\n1. Cắt khoảng lặng lời thoại dưới 0.2s.\n2. Chèn Whoosh / Pop chuyển cảnh và Ting chốt đơn.",
    "markdownContent": "# SKILL: ÂM THANH HOT CAPCUT & ASMR STUDIO\n\n1. Cắt khoảng lặng lời thoại dưới 0.2s.\n2. Chèn Whoosh / Pop chuyển cảnh và Ting chốt đơn.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-sales-funnel",
    "num": "09",
    "title": "Phễu Bán Hàng VietQR Tự Động 24/7",
    "hall": "Bán hàng 24/7",
    "category": "Bán hàng 24/7",
    "badge": "PRO",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 490000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/skill-char-agent.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "PHỄU VIETQR BÁN HÀNG 24/7",
    "shortLabel": "Bán hàng 24/7",
    "summary": "Đóng gói kịch bản dẫn dắt khách hàng từ video ngắn sang quà tặng Ebook mồi câu, chăm sóc tự động và tạo mã QR chuyển khoản tức thì.",
    "promptContent": "# SKILL: VẬN HÀNH PHỄU BÁN HÀNG TỰ ĐỘNG 24/7\n\n1. Thu hút bằng nội dung giá trị + CTA nhận quà.\n2. Gửi tài liệu tự động qua Zalo/Email.\n3. Tạo mã QR thanh toán tức thì.",
    "markdownContent": "# SKILL: VẬN HÀNH PHỄU BÁN HÀNG TỰ ĐỘNG 24/7\n\n1. Thu hút bằng nội dung giá trị + CTA nhận quà.\n2. Gửi tài liệu tự động qua Zalo/Email.\n3. Tạo mã QR thanh toán tức thì.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-multi-agent",
    "num": "10",
    "title": "Đội Ngũ 4 AI Agent Chạy Việc Tự Động",
    "hall": "Bán hàng 24/7",
    "category": "Bán hàng 24/7",
    "badge": "PRO",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 490000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/slide-ai-agent-workflow.png",
    "toolId": "remove-bg",
    "posterHeadline": "ĐỘI NGŨ 4 AI AGENT",
    "shortLabel": "Bán hàng 24/7",
    "summary": "Phối hợp nhịp nhàng 4 Agent: Quét xu hướng ➔ Biên kịch ➔ Sản xuất video ➔ Chốt đơn 24/7, thay thế cả phòng ban chi phí 0đ.",
    "promptContent": "# SKILL: ĐỘI NGŨ 4 AI AGENT THỰC THI\n\n1. Researcher quét từ khóa đối thủ.\n2. Copywriter biên kịch Hook 3s.\n3. Producer xuất file MP4 1080x1920.\n4. Sales Funnel chốt đơn qua VietQR.",
    "markdownContent": "# SKILL: ĐỘI NGŨ 4 AI AGENT THỰC THI\n\n1. Researcher quét từ khóa đối thủ.\n2. Copywriter biên kịch Hook 3s.\n3. Producer xuất file MP4 1080x1920.\n4. Sales Funnel chốt đơn qua VietQR.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-keyword-researcher",
    "num": "11",
    "title": "Researcher Quét Từ Khóa & Trend Ngách",
    "hall": "Bán hàng 24/7",
    "category": "Bán hàng 24/7",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 490000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/agent-1-researcher.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "QUÉT TỪ KHÓA NGÁCH SEO",
    "shortLabel": "Bán hàng 24/7",
    "summary": "Giải mã cấu trúc giữ chân của video triệu view cùng ngành và lập danh sách 30 chủ đề chuyển đổi cao cho 1 tháng đăng đều đặn.",
    "promptContent": "# SKILL: QUÉT TỪ KHÓA & TREND NGÁCH\n\n1. Phân loại 3 nhóm nội dung tiếp cận.\n2. Lập kế hoạch 30 chủ đề quay dựng.",
    "markdownContent": "# SKILL: QUÉT TỪ KHÓA & TREND NGÁCH\n\n1. Phân loại 3 nhóm nội dung tiếp cận.\n2. Lập kế hoạch 30 chủ đề quay dựng.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  },
  {
    "id": "skill-qr-brand",
    "num": "12",
    "title": "Tạo Mã QR Thương Hiệu Chốt Đơn Nhanh",
    "hall": "Bán hàng 24/7",
    "category": "Bán hàng 24/7",
    "badge": "MIỄN PHÍ",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 490000,
    "usageMetric": "4.9 ★ • 2.5k lượt dùng",
    "thumbnail": "/images/agent-4-sales.jpg",
    "toolId": "remove-bg",
    "posterHeadline": "MÃ QR THƯƠNG HIỆU",
    "shortLabel": "Bán hàng 24/7",
    "summary": "Tạo mã QR tùy biến màu sắc, chèn logo thương hiệu ở tâm mã QR và gắn link landing page / thanh toán đặt hàng trong vài giây.",
    "promptContent": "# SKILL: TẠO MÃ QR THƯƠNG HIỆU CHỐT ĐƠN\n\n1. Chọn đích đến tài khoản ngân hàng / link bio.\n2. Tùy chỉnh màu sắc thương hiệu và chèn logo trung tâm.",
    "markdownContent": "# SKILL: TẠO MÃ QR THƯƠNG HIỆU CHỐT ĐƠN\n\n1. Chọn đích đến tài khoản ngân hàng / link bio.\n2. Tùy chỉnh màu sắc thương hiệu và chèn logo trung tâm.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ]
  }
];

export const DEFAULT_TOOLS_CATALOG: DefaultToolItem[] = [
  {
    "id": "remove-bg",
    "slug": "remove-bg",
    "num": "01",
    "title": "Xoá Nền Ảnh Tự Động (AI Cutout)",
    "subtitle": "Tách người và sản phẩm chuẩn từng sợi tóc trong 2 giây, xuất file PNG trong suốt độ nét cao sẵn sàng ghép banner quảng cáo.",
    "shortDesc": "Tách người và sản phẩm chuẩn từng sợi tóc trong 2 giây, xuất file PNG trong suốt độ nét cao sẵn sàng ghép banner quảng cáo.",
    "group": "Công cụ miễn phí",
    "category": "free",
    "categoryLabel": "Công cụ miễn phí",
    "price": 0,
    "originalPrice": 0,
    "badge": "HOT 0Đ",
    "discountText": "HOT 0Đ",
    "toolUrl": "https://hoclamonline.com/tools/remove-bg",
    "thumbnail": "/images/tool-cutout-product.jpg",
    "beforeImage": "/images/sample-product-before.png",
    "afterImage": "/images/sample-product-after.png",
    "summary": "Tách người và sản phẩm chuẩn từng sợi tóc trong 2 giây, xuất file PNG trong suốt độ nét cao sẵn sàng ghép banner quảng cáo.",
    "profession": "design",
    "professionLabel": "Thiết kế đồ hoạ",
    "bgClass": "bg-[#f4f1fb]",
    "visualType": "perfume-cutout",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "color-palette",
    "slug": "color-palette",
    "num": "02",
    "title": "Trích Xuất Bảng Màu & Bánh Xe Màu",
    "subtitle": "Trích xuất mã màu HEX tự động từ ảnh mẫu tham chiếu và bánh xe màu cá nhân 4 mùa giúp đồng bộ nhận diện thương hiệu.",
    "shortDesc": "Trích xuất mã màu HEX tự động từ ảnh mẫu tham chiếu và bánh xe màu cá nhân 4 mùa giúp đồng bộ nhận diện thương hiệu.",
    "group": "Công cụ miễn phí",
    "category": "free",
    "categoryLabel": "Công cụ miễn phí",
    "price": 0,
    "originalPrice": 0,
    "badge": "MIỄN PHÍ",
    "discountText": "MIỄN PHÍ",
    "toolUrl": "https://hoclamonline.com/tools/color-palette",
    "thumbnail": "/images/tool-personal-color.jpg",
    "beforeImage": "/images/tool-personal-color.jpg",
    "afterImage": "/images/tool-personal-color.jpg",
    "summary": "Trích xuất mã màu HEX tự động từ ảnh mẫu tham chiếu và bánh xe màu cá nhân 4 mùa giúp đồng bộ nhận diện thương hiệu.",
    "profession": "design",
    "professionLabel": "Thiết kế đồ hoạ",
    "bgClass": "bg-[#f4f1fb]",
    "visualType": "palette-deck",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "sfx-ai",
    "slug": "sfx-ai",
    "num": "03",
    "title": "Sound Effects Studio (ASMR & Hiệu Ứng)",
    "subtitle": "Kho hiệu ứng âm thanh chuyển cảnh Whoosh, Pop-up, Ting chốt đơn và tiếng gõ phím cơ học chuẩn âm lượng phát trên TikTok.",
    "shortDesc": "Kho hiệu ứng âm thanh chuyển cảnh Whoosh, Pop-up, Ting chốt đơn và tiếng gõ phím cơ học chuẩn âm lượng phát trên TikTok.",
    "group": "Công cụ miễn phí",
    "category": "free",
    "categoryLabel": "Công cụ miễn phí",
    "price": 0,
    "originalPrice": 0,
    "badge": "MIỄN PHÍ",
    "discountText": "MIỄN PHÍ",
    "toolUrl": "https://hoclamonline.com/tools/sfx-ai",
    "thumbnail": "/images/blog-video-automation.jpg",
    "beforeImage": "/images/blog-video-automation.jpg",
    "afterImage": "/images/blog-video-automation.jpg",
    "summary": "Kho hiệu ứng âm thanh chuyển cảnh Whoosh, Pop-up, Ting chốt đơn và tiếng gõ phím cơ học chuẩn âm lượng phát trên TikTok.",
    "profession": "design",
    "professionLabel": "Thiết kế đồ hoạ",
    "bgClass": "bg-[#f4f1fb]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "qr-code",
    "slug": "qr-code",
    "num": "04",
    "title": "Tạo Mã QR Thương Hiệu & VietQR",
    "subtitle": "Tạo mã QR tùy biến màu sắc thương hiệu, chèn logo ở tâm và hỗ trợ quét chuyển khoản ngân hàng VietQR tức thì không lỗi.",
    "shortDesc": "Tạo mã QR tùy biến màu sắc thương hiệu, chèn logo ở tâm và hỗ trợ quét chuyển khoản ngân hàng VietQR tức thì không lỗi.",
    "group": "Công cụ miễn phí",
    "category": "free",
    "categoryLabel": "Công cụ miễn phí",
    "price": 0,
    "originalPrice": 0,
    "badge": "HOT 0Đ",
    "discountText": "HOT 0Đ",
    "toolUrl": "https://hoclamonline.com/tools/qr-code",
    "thumbnail": "/images/tool-qr-art.jpg",
    "beforeImage": "/images/tool-qr-art.jpg",
    "afterImage": "/images/tool-qr-art.jpg",
    "summary": "Tạo mã QR tùy biến màu sắc thương hiệu, chèn logo ở tâm và hỗ trợ quét chuyển khoản ngân hàng VietQR tức thì không lỗi.",
    "profession": "design",
    "professionLabel": "Thiết kế đồ hoạ",
    "bgClass": "bg-[#f4f1fb]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "font-pairing",
    "slug": "font-pairing",
    "num": "05",
    "title": "Gợi Ý Ghép Font Tiêu Đề & Nội Dung",
    "subtitle": "Gợi ý các cặp font tiếng Việt gõ đủ dấu hiển thị sang trọng, dễ đọc trên cả điện thoại và máy tính, kèm mã CSS nhúng web.",
    "shortDesc": "Gợi ý các cặp font tiếng Việt gõ đủ dấu hiển thị sang trọng, dễ đọc trên cả điện thoại và máy tính, kèm mã CSS nhúng web.",
    "group": "Công cụ miễn phí",
    "category": "free",
    "categoryLabel": "Công cụ miễn phí",
    "price": 0,
    "originalPrice": 0,
    "badge": "MIỄN PHÍ",
    "discountText": "MIỄN PHÍ",
    "toolUrl": "https://hoclamonline.com/tools/font-pairing",
    "thumbnail": "/images/pain-ref-4.jpg",
    "beforeImage": "/images/pain-ref-4.jpg",
    "afterImage": "/images/pain-ref-4.jpg",
    "summary": "Gợi ý các cặp font tiếng Việt gõ đủ dấu hiển thị sang trọng, dễ đọc trên cả điện thoại và máy tính, kèm mã CSS nhúng web.",
    "profession": "design",
    "professionLabel": "Thiết kế đồ hoạ",
    "bgClass": "bg-[#f4f1fb]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "upscale-img",
    "slug": "upscale-img",
    "num": "06",
    "title": "Tăng Độ Phân Giải Ảnh AI",
    "subtitle": "Nâng độ phân giải ảnh sản phẩm và ảnh chụp mờ nhòe lên chuẩn 4K siêu nét, khử nhiễu và làm mịn chi tiết tự nhiên.",
    "shortDesc": "Nâng độ phân giải ảnh sản phẩm và ảnh chụp mờ nhòe lên chuẩn 4K siêu nét, khử nhiễu và làm mịn chi tiết tự nhiên.",
    "group": "Công cụ miễn phí",
    "category": "free",
    "categoryLabel": "Công cụ miễn phí",
    "price": 0,
    "originalPrice": 0,
    "badge": "HOT 0Đ",
    "discountText": "HOT 0Đ",
    "toolUrl": "https://hoclamonline.com/tools/upscale-img",
    "thumbnail": "/images/pain-ref-3.jpg",
    "beforeImage": "/images/pain-ref-3.jpg",
    "afterImage": "/images/pain-ref-3.jpg",
    "summary": "Nâng độ phân giải ảnh sản phẩm và ảnh chụp mờ nhòe lên chuẩn 4K siêu nét, khử nhiễu và làm mịn chi tiết tự nhiên.",
    "profession": "design",
    "professionLabel": "Thiết kế đồ hoạ",
    "bgClass": "bg-[#f4f1fb]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "sales-hook-ai",
    "slug": "sales-hook-ai",
    "num": "07",
    "title": "AI Viết Kịch Bản Hook 3s Bán Hàng",
    "subtitle": "Tự động tạo 10 cấu trúc mở đầu giật gân, khơi gợi nhu cầu, kích thích tò mò và phá vỡ lướt qua trong 3 giây.",
    "shortDesc": "Tự động tạo 10 cấu trúc mở đầu giật gân, khơi gợi nhu cầu, kích thích tò mò và phá vỡ lướt qua trong 3 giây.",
    "group": "Công cụ tạo video bán hàng",
    "category": "sales-video",
    "categoryLabel": "Công cụ tạo video bán hàng",
    "price": 190000,
    "originalPrice": 290000,
    "badge": "TIẾT KIỆM 50%",
    "discountText": "TIẾT KIỆM 50%",
    "toolUrl": "https://hoclamonline.com/tools/sales-hook-ai",
    "thumbnail": "/images/skill-char-video.jpg",
    "beforeImage": "/images/skill-char-video.jpg",
    "afterImage": "/images/skill-char-video.jpg",
    "summary": "Tự động tạo 10 cấu trúc mở đầu giật gân, khơi gợi nhu cầu, kích thích tò mò và phá vỡ lướt qua trong 3 giây.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fff6f0]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "auto-sales-video",
    "slug": "auto-sales-video",
    "num": "08",
    "title": "Dựng Video Bán Hàng CapCut 1-Click",
    "subtitle": "Tự động ráp timeline, chèn B-roll góc cận sản phẩm, zoom giật nhịp dập và ghép nhạc nền ASMR kích thích mua hàng.",
    "shortDesc": "Tự động ráp timeline, chèn B-roll góc cận sản phẩm, zoom giật nhịp dập và ghép nhạc nền ASMR kích thích mua hàng.",
    "group": "Công cụ tạo video bán hàng",
    "category": "sales-video",
    "categoryLabel": "Công cụ tạo video bán hàng",
    "price": 290000,
    "originalPrice": 390000,
    "badge": "Ưu đãi -35%",
    "discountText": "Ưu đãi -35%",
    "toolUrl": "https://hoclamonline.com/tools/auto-sales-video",
    "thumbnail": "/images/slide-ai-video-creator.jpg",
    "beforeImage": "/images/slide-ai-video-creator.jpg",
    "afterImage": "/images/slide-ai-video-creator.jpg",
    "summary": "Tự động ráp timeline, chèn B-roll góc cận sản phẩm, zoom giật nhịp dập và ghép nhạc nền ASMR kích thích mua hàng.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fff6f0]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "karaoke-sub-ai",
    "slug": "karaoke-sub-ai",
    "num": "09",
    "title": "Tạo Phụ Đề Karaoke Chữ Phát Sáng",
    "subtitle": "Nhận diện giọng nói chuẩn tiếng Việt, tự động đồng bộ phụ đề từng chữ đổi màu phát sáng kinetic giữ mắt người xem liên tục.",
    "shortDesc": "Nhận diện giọng nói chuẩn tiếng Việt, tự động đồng bộ phụ đề từng chữ đổi màu phát sáng kinetic giữ mắt người xem liên tục.",
    "group": "Công cụ tạo video bán hàng",
    "category": "sales-video",
    "categoryLabel": "Công cụ tạo video bán hàng",
    "price": 150000,
    "originalPrice": 250000,
    "badge": "MỚI 2026",
    "discountText": "MỚI 2026",
    "toolUrl": "https://hoclamonline.com/tools/karaoke-sub-ai",
    "thumbnail": "/images/course-seo-youtube.jpg",
    "beforeImage": "/images/course-seo-youtube.jpg",
    "afterImage": "/images/course-seo-youtube.jpg",
    "summary": "Nhận diện giọng nói chuẩn tiếng Việt, tự động đồng bộ phụ đề từng chữ đổi màu phát sáng kinetic giữ mắt người xem liên tục.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fff6f0]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "affiliate-review-ai",
    "slug": "affiliate-review-ai",
    "num": "10",
    "title": "AI Video Review Sản Phẩm Không Lộ Mặt",
    "subtitle": "Biến link sản phẩm Shopee, TikTok Shop thành video review triệu view sinh động bằng giọng đọc AI và ảnh bối cảnh chân thực.",
    "shortDesc": "Biến link sản phẩm Shopee, TikTok Shop thành video review triệu view sinh động bằng giọng đọc AI và ảnh bối cảnh chân thực.",
    "group": "Công cụ tạo video bán hàng",
    "category": "sales-video",
    "categoryLabel": "Công cụ tạo video bán hàng",
    "price": 250000,
    "originalPrice": 350000,
    "badge": "HOT DEAL",
    "discountText": "HOT DEAL",
    "toolUrl": "https://hoclamonline.com/tools/affiliate-review-ai",
    "thumbnail": "/images/course-featured-vn.jpg",
    "beforeImage": "/images/course-featured-vn.jpg",
    "afterImage": "/images/course-featured-vn.jpg",
    "summary": "Biến link sản phẩm Shopee, TikTok Shop thành video review triệu view sinh động bằng giọng đọc AI và ảnh bối cảnh chân thực.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fff6f0]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "edu-script-ai",
    "slug": "edu-script-ai",
    "num": "11",
    "title": "AI Soạn Bài Giảng & Kịch Bản Đào Tạo 3 Phút",
    "subtitle": "Chuyển tài liệu chuyên môn dài ngoằng thành các bài học vi mô súc tích, mở bài hấp dẫn, đúc kết hành động rõ ràng.",
    "shortDesc": "Chuyển tài liệu chuyên môn dài ngoằng thành các bài học vi mô súc tích, mở bài hấp dẫn, đúc kết hành động rõ ràng.",
    "group": "Công cụ tạo video giáo dục",
    "category": "edu-video",
    "categoryLabel": "Công cụ tạo video giáo dục",
    "price": 190000,
    "originalPrice": 290000,
    "badge": "GIÁO DỤC PRO",
    "discountText": "GIÁO DỤC PRO",
    "toolUrl": "https://hoclamonline.com/tools/edu-script-ai",
    "thumbnail": "/images/pain-ref-1.jpg",
    "beforeImage": "/images/pain-ref-1.jpg",
    "afterImage": "/images/pain-ref-1.jpg",
    "summary": "Chuyển tài liệu chuyên môn dài ngoằng thành các bài học vi mô súc tích, mở bài hấp dẫn, đúc kết hành động rõ ràng.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#f0f9ff]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "edu-voiceover-ai",
    "slug": "edu-voiceover-ai",
    "num": "12",
    "title": "AI Giọng Đọc Thuyết Minh Truyền Cảm",
    "subtitle": "Chuyển văn bản thành giọng đọc truyền cảm chuẩn ngữ điệu giáo viên giảng dạy, nhấn nhá sư phạm không bị máy móc.",
    "shortDesc": "Chuyển văn bản thành giọng đọc truyền cảm chuẩn ngữ điệu giáo viên giảng dạy, nhấn nhá sư phạm không bị máy móc.",
    "group": "Công cụ tạo video giáo dục",
    "category": "edu-video",
    "categoryLabel": "Công cụ tạo video giáo dục",
    "price": 190000,
    "originalPrice": 290000,
    "badge": "VOICE AI",
    "discountText": "VOICE AI",
    "toolUrl": "https://hoclamonline.com/tools/edu-voiceover-ai",
    "thumbnail": "/images/pain-ref-3.jpg",
    "beforeImage": "/images/pain-ref-3.jpg",
    "afterImage": "/images/pain-ref-3.jpg",
    "summary": "Chuyển văn bản thành giọng đọc truyền cảm chuẩn ngữ điệu giáo viên giảng dạy, nhấn nhá sư phạm không bị máy móc.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#f0f9ff]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "typewriter-board-ai",
    "slug": "typewriter-board-ai",
    "num": "13",
    "title": "Trình Chiếu Typewriter & Bảng Phấn AI",
    "subtitle": "Mô phỏng bảng phấn đen hoặc code editor Dark Mode gõ từng ký tự với âm thanh cơ học, tạo cảm giác học tập tập trung.",
    "shortDesc": "Mô phỏng bảng phấn đen hoặc code editor Dark Mode gõ từng ký tự với âm thanh cơ học, tạo cảm giác học tập tập trung.",
    "group": "Công cụ tạo video giáo dục",
    "category": "edu-video",
    "categoryLabel": "Công cụ tạo video giáo dục",
    "price": 190000,
    "originalPrice": 290000,
    "badge": "TIỆN ÍCH",
    "discountText": "TIỆN ÍCH",
    "toolUrl": "https://hoclamonline.com/tools/typewriter-board-ai",
    "thumbnail": "/images/tool-typewriter-code.jpg",
    "beforeImage": "/images/tool-typewriter-code.jpg",
    "afterImage": "/images/tool-typewriter-code.jpg",
    "summary": "Mô phỏng bảng phấn đen hoặc code editor Dark Mode gõ từng ký tự với âm thanh cơ học, tạo cảm giác học tập tập trung.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#f0f9ff]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "mindmap-slide-ai",
    "slug": "mindmap-slide-ai",
    "num": "14",
    "title": "Tạo Sơ Đồ Tư Duy & Infographic Tự Động",
    "subtitle": "Biến dàn ý bài giảng thành sơ đồ tư duy phân nhánh trực quan, slide biểu đồ infographic giúp học viên dễ nhớ bài.",
    "shortDesc": "Biến dàn ý bài giảng thành sơ đồ tư duy phân nhánh trực quan, slide biểu đồ infographic giúp học viên dễ nhớ bài.",
    "group": "Công cụ tạo video giáo dục",
    "category": "edu-video",
    "categoryLabel": "Công cụ tạo video giáo dục",
    "price": 150000,
    "originalPrice": 250000,
    "badge": "TRỰC QUAN HÓA",
    "discountText": "TRỰC QUAN HÓA",
    "toolUrl": "https://hoclamonline.com/tools/mindmap-slide-ai",
    "thumbnail": "/images/pain-ref-4.jpg",
    "beforeImage": "/images/pain-ref-4.jpg",
    "afterImage": "/images/pain-ref-4.jpg",
    "summary": "Biến dàn ý bài giảng thành sơ đồ tư duy phân nhánh trực quan, slide biểu đồ infographic giúp học viên dễ nhớ bài.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#f0f9ff]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "brand-identity-ai",
    "slug": "brand-identity-ai",
    "num": "15",
    "title": "AI Định Hình Phong Cách & Tone Giọng Cá Nhân",
    "subtitle": "Xác lập định vị chuyên gia, bộ từ khóa signature, quy chuẩn ngôn từ và ma trận nội dung nhất quán trên mọi nền tảng.",
    "shortDesc": "Xác lập định vị chuyên gia, bộ từ khóa signature, quy chuẩn ngôn từ và ma trận nội dung nhất quán trên mọi nền tảng.",
    "group": "Công cụ tạo video nhân hiệu",
    "category": "brand-video",
    "categoryLabel": "Công cụ tạo video nhân hiệu",
    "price": 290000,
    "originalPrice": 390000,
    "badge": "CHUYÊN NGHIỆP",
    "discountText": "CHUYÊN NGHIỆP",
    "toolUrl": "https://hoclamonline.com/tools/brand-identity-ai",
    "thumbnail": "/images/hue-nguyen-portrait.jpg",
    "beforeImage": "/images/hue-nguyen-portrait.jpg",
    "afterImage": "/images/hue-nguyen-portrait.jpg",
    "summary": "Xác lập định vị chuyên gia, bộ từ khóa signature, quy chuẩn ngôn từ và ma trận nội dung nhất quán trên mọi nền tảng.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fdf2f8]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "avatar-spokesperson-ai",
    "slug": "avatar-spokesperson-ai",
    "num": "16",
    "title": "Tạo Avatar AI Người Thật Phát Ngôn",
    "subtitle": "Tạo bản sao ảo đồng bộ khẩu hình miệng chuẩn xác với giọng nói của bạn, sản xuất video chia sẻ mà không cần set góc máy.",
    "shortDesc": "Tạo bản sao ảo đồng bộ khẩu hình miệng chuẩn xác với giọng nói của bạn, sản xuất video chia sẻ mà không cần set góc máy.",
    "group": "Công cụ tạo video nhân hiệu",
    "category": "brand-video",
    "categoryLabel": "Công cụ tạo video nhân hiệu",
    "price": 350000,
    "originalPrice": 450000,
    "badge": "XU HƯỚNG 2026",
    "discountText": "XU HƯỚNG 2026",
    "toolUrl": "https://hoclamonline.com/tools/avatar-spokesperson-ai",
    "thumbnail": "/images/skill-char-main.jpg",
    "beforeImage": "/images/skill-char-main.jpg",
    "afterImage": "/images/skill-char-main.jpg",
    "summary": "Tạo bản sao ảo đồng bộ khẩu hình miệng chuẩn xác với giọng nói của bạn, sản xuất video chia sẻ mà không cần set góc máy.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fdf2f8]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "thumbnail-pro-ai",
    "slug": "thumbnail-pro-ai",
    "num": "17",
    "title": "Thiết Kế Thumbnail Triệu View Chuẩn Chuyên Gia",
    "subtitle": "Tự động tách chân dung, thêm viền hào quang phát sáng neon, chèn tiêu đề 3D tương phản cao thu hút lượt click vượt trội.",
    "shortDesc": "Tự động tách chân dung, thêm viền hào quang phát sáng neon, chèn tiêu đề 3D tương phản cao thu hút lượt click vượt trội.",
    "group": "Công cụ tạo video nhân hiệu",
    "category": "brand-video",
    "categoryLabel": "Công cụ tạo video nhân hiệu",
    "price": 190000,
    "originalPrice": 290000,
    "badge": "CTR CAO",
    "discountText": "CTR CAO",
    "toolUrl": "https://hoclamonline.com/tools/thumbnail-pro-ai",
    "thumbnail": "/images/tool-pro-thumbnail.jpg",
    "beforeImage": "/images/tool-pro-thumbnail.jpg",
    "afterImage": "/images/tool-pro-thumbnail.jpg",
    "summary": "Tự động tách chân dung, thêm viền hào quang phát sáng neon, chèn tiêu đề 3D tương phản cao thu hút lượt click vượt trội.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fdf2f8]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  },
  {
    "id": "cinematic-quote-ai",
    "slug": "cinematic-quote-ai",
    "num": "18",
    "title": "Tạo Video Trích Dẫn & Thước Phim Nhân Hiệu",
    "subtitle": "Đóng gói các câu nói truyền cảm hứng, bài học kinh doanh thành video thước phim điện ảnh slow-motion với nhạc nền sâu lắng.",
    "shortDesc": "Đóng gói các câu nói truyền cảm hứng, bài học kinh doanh thành video thước phim điện ảnh slow-motion với nhạc nền sâu lắng.",
    "group": "Công cụ tạo video nhân hiệu",
    "category": "brand-video",
    "categoryLabel": "Công cụ tạo video nhân hiệu",
    "price": 190000,
    "originalPrice": 290000,
    "badge": "TRIỆU VIEW",
    "discountText": "TRIỆU VIEW",
    "toolUrl": "https://hoclamonline.com/tools/cinematic-quote-ai",
    "thumbnail": "/images/tool-cinematic-quote.jpg",
    "beforeImage": "/images/tool-cinematic-quote.jpg",
    "afterImage": "/images/tool-cinematic-quote.jpg",
    "summary": "Đóng gói các câu nói truyền cảm hứng, bài học kinh doanh thành video thước phim điện ảnh slow-motion với nhạc nền sâu lắng.",
    "profession": "content",
    "professionLabel": "Làm video ngắn",
    "bgClass": "bg-[#fdf2f8]",
    "features": [
      "Xử lý trực tiếp trên trình duyệt hoặc công nghệ AI",
      "Tự động hóa tối ưu cho người làm nội dung",
      "Hỗ trợ xuất file chất lượng cao sẵn sàng sử dụng"
    ]
  }
];
