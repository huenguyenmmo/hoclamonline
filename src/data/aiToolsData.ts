export interface AIToolItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: "video" | "copywriting" | "marketing" | "automation";
  icon: string;
  badge?: string;
  isPopular?: boolean;
  price?: string;
  href?: string;
}

export const AI_TOOLS_LIST: AIToolItem[] = [
  {
    id: "sound-effects-studio",
    title: "Sound Effects Studio (CapCut Chọn Lọc)",
    slug: "sound-effects-studio",
    description: "Tuyển chọn 80 hiệu ứng âm thanh có lượt dùng cao nhất (Đang thịnh hành, ASMR, Âm lướt chuyển cảnh), không trùng lặp, nghe thử & tải MP3/WAV ngay.",
    category: "video",
    icon: "Volume2",
    badge: "MỚI • STUDIO",
    isPopular: true,
    price: "Miễn phí thương mại",
    href: "/sound-effects",
  },
  {
    id: "auto-video-editor",
    title: "AI Video Shorts / Reels Generator",
    slug: "auto-video-editor",
    description: "Tự động phân tích kịch bản, ghép giọng đọc AI, render phụ đề karaoke và xuất video ngắn chuẩn 9:16 hàng loạt.",
    category: "video",
    icon: "Video",
    badge: "Hot nhất 2026",
    isPopular: true,
    price: "Bản quyền trọn đời",
  },
  {
    id: "ai-copywriter-pro",
    title: "AI Copywriter & Kịch Bản Bán Hàng",
    slug: "ai-copywriter-pro",
    description: "Sinh kịch bản video viral giữ chân người xem 3s đầu, bài viết chuẩn SEO, bài quảng cáo Facebook / TikTok Ads chốt đơn.",
    category: "copywriting",
    icon: "Sparkles",
    badge: "Hiệu quả cao",
    isPopular: true,
    price: "Tích hợp sẵn",
  },
  {
    id: "auto-seeding-bot",
    title: "Hệ thống Tự động Hóa Traffic & Seeding",
    slug: "auto-seeding-bot",
    description: "Tự động tương tác, thả tim, comment định hướng và kéo khách hàng tiềm năng về trang đích hoặc bio link.",
    category: "marketing",
    icon: "Zap",
    badge: "Công nghệ mới",
    isPopular: false,
    price: "Phần mềm",
  },
  {
    id: "ai-voice-studio",
    title: "AI Voice Generator Đa Giọng Đọc",
    slug: "ai-voice-studio",
    description: "Chuyển đổi bài viết thành giọng đọc AI truyền cảm, tự nhiên như MC đài truyền hình, không bị bóp tương tác.",
    category: "video",
    icon: "Volume2",
    badge: "Độc quyền",
    isPopular: true,
    price: "API kèm theo",
  },
  {
    id: "canva-thumbnail-auto",
    title: "Bộ Template & Action Tạo Thumbnail Siêu Tốc",
    slug: "canva-thumbnail-auto",
    description: "Bộ template đồ họa tối ưu CTR (Click-Through Rate) cho YouTube, TikTok Shop và banner chạy chiến dịch.",
    category: "marketing",
    icon: "Presentation",
    badge: "Tặng kèm khóa học",
    isPopular: false,
    price: "Miễn phí học viên",
  },
  {
    id: "payment-gateway-auto",
    title: "Module Thanh Toán QR Tự Động SePay / PayOS",
    slug: "payment-gateway-auto",
    description: "Tích hợp cổng thanh toán quét mã QR ngân hàng tự động, callback webhook xác nhận tiền về và kích hoạt khóa học sau 3s.",
    category: "automation",
    icon: "DollarSign",
    badge: "Chuẩn E-commerce",
    isPopular: true,
    price: "Mã nguồn mở",
  },
];
