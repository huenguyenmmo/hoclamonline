"use client";

import { MasterAdminCMS } from './admin/MasterAdminCMS';
import { MyCoursesDashboard } from './MyCoursesDashboard';
import { PaymentModal } from './modals/PaymentModal';
import { ComboDealsPage } from './ComboDealsPage';
import { ComboDeal, DEFAULT_COMBOS } from '@/types/combo';
import { DEFAULT_WEB_TEMPLATES, WebTemplateItem } from '@/types/web-template';
import { useAuth } from '@/context/AuthContext';
import { BANK_INFO, getVietQRUrl } from '@/lib/paymentConfig';
import { ExpertTrainerHueNguyenPage } from './ExpertTrainerHueNguyenPage';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { AiBackgroundRemoverModal } from './AiBackgroundRemoverModal';
import { generateAiShortVideoScript, type ScriptContext } from '../lib/ai-script-engine';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/types/site-settings';
import {
  Sparkles,
  Settings,
  Trash2,
  ReceiptText,
  GraduationCap,
  Plus,
  Download,
  ArrowRight,
  CheckCircle2,
  Clock,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Bot,
  Workflow,
  Cpu,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  XCircle,
  Flame,
  Building2,
  QrCode,
  Copy,
  Check,
  Award,
  Zap,
  Mic,
  DollarSign,
  FileEdit,
  Edit,
  TrendingUp,
  User,
  Users,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  MessageCircle,
  Video,
  Share2,
  Volume2,
  Palette,
  Crop,
  RotateCw,
  Type,
  ImageIcon,
  Layers,
  Search,
  Sliders,
  Eye,
  Camera,
  Play,
  Scissors,
  VolumeX,
  Pipette,
  Link2,
  ShoppingCart,
  Smartphone,
  LayoutGrid,
  List,
  RefreshCw,
  Headphones,
  ArrowLeft,
  Bookmark,
  Lock,
  Unlock,
  PlayCircle,
  FileText,
  Star,
  BookOpen,
  LogOut,
  EyeOff,
  CreditCard,
  Gift,
  Monitor,
  Tablet,
  Code2,
} from 'lucide-react';

// --- DỮ LIỆU CÔNG CỤ DÙNG MIỄN PHÍ TRÊN TRANG CHỦ (THEO ẢNH THAM CHIẾU SỐ 4) ---
export interface FreeToolCard {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  previewImage: string;
  customVisual?: string;
}

export const HOMEPAGE_FREE_TOOLS: FreeToolCard[] = [
  {
    id: 'remove-bg',
    title: 'Xóa nền ảnh',
    subtitle: 'Tách chủ thể, tải PNG nền trong suốt',
    category: 'image',
    previewImage: '/images/tool-cutout-product.jpg',
    customVisual: 'cutout-girl'
  },
  {
    id: 'color-wheel',
    title: 'Bánh xe màu',
    subtitle: 'Tạo bảng màu hài hoà như Adobe Color',
    category: 'color',
    previewImage: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80',
    customVisual: 'color-wheel-badges'
  },
  {
    id: 'photobooth',
    title: 'Photobooth online',
    subtitle: 'Chụp dải ảnh 4 kiểu, bộ lọc, sticker bằng webcam',
    category: 'image',
    previewImage: '/images/pain-2-vn.jpg',
    customVisual: 'photobooth-strip'
  },
  {
    id: 'personal-color',
    title: 'Màu cá nhân',
    subtitle: 'Kiểm tra Personal Color của bạn',
    category: 'color',
    previewImage: '/images/tool-personal-color.jpg',
    customVisual: 'personal-color-portrait'
  }
];

// --- DỮ LIỆU TẤT CẢ CÔNG CỤ (CHIA 4 NHÓM THEO YÊU CẦU: MIỄN PHÍ, VIDEO BÁN HÀNG, VIDEO GIÁO DỤC, VIDEO NHÂN HIỆU) ---
export interface CatalogTool {
  videoUrl?: string; // Link video demo hoặc giới thiệu
  videoRatio?: 'vertical' | 'horizontal'; // Khổ dọc (9:16) hoặc khổ ngang (16:9)
  id: string;
  db_id?: string;
  slug?: string;
  num?: string;
  title: string;
  subtitle: string;
  posterHeadline?: string;
  shortLabel?: string;
  category: string;
  categoryLabel?: string;
  profession?: string;
  professionLabel?: string;
  badge?: string;
  bgClass?: string;
  visualType?: string;
  previewImage?: string;
  price?: number;
  originalPrice?: number;
  thumbnail?: string;
  summary?: string;
  features?: string[];
}

export interface ToolGroup {
  id: string;
  groupTag: string;
  title: string;
  subtitle: string;
}

export const TOOL_GROUPS: ToolGroup[] = [
  {
    id: 'free',
    groupTag: 'Nhóm 01',
    title: 'Công Cụ Miễn Phí',
    subtitle: 'Trải nghiệm trực tiếp các tiện ích AI xử lý ảnh, tạo mã QR, phối màu và hiệu ứng âm thanh không giới hạn trên trình duyệt.',
  },
  {
    id: 'sales-video',
    groupTag: 'Nhóm 02',
    title: 'Công Cụ Tạo Video Bán Hàng',
    subtitle: 'Tự động hóa viết kịch bản hook 3 giây, dựng video CapCut chốt đơn và chèn phụ đề karaoke phát sáng giữ chân người xem.',
  },
  {
    id: 'edu-video',
    groupTag: 'Nhóm 03',
    title: 'Công Cụ Tạo Video Giáo Dục',
    subtitle: 'Chuyển hóa tài liệu học thuật thành kịch bản micro-learning 3 phút, giọng đọc thuyết minh truyền cảm và sơ đồ tư duy trực quan.',
  },
  {
    id: 'brand-video',
    groupTag: 'Nhóm 04',
    title: 'Công Cụ Tạo Video Nhân Hiệu',
    subtitle: 'Định vị phong cách cá nhân, tạo avatar AI phát ngôn chuyên nghiệp và thiết kế thumbnail triệu view thu hút khách hàng tiềm năng.',
  },
];

export const TOOL_CATEGORY_FILTERS = [
  { id: 'all', label: 'Tất cả công cụ' },
  { id: 'free', label: 'Công cụ miễn phí' },
  { id: 'sales-video', label: 'Video bán hàng' },
  { id: 'edu-video', label: 'Video giáo dục' },
  { id: 'brand-video', label: 'Video nhân hiệu' },
] as const;

export const ALL_TOOLS_CATALOG: CatalogTool[] = [
  // --- NHÓM 01: CÔNG CỤ MIỄN PHÍ ---
  {
    id: 'remove-bg',
    num: '01',
    title: 'Xoá Nền Ảnh Tự Động (AI Cutout)',
    subtitle: 'Tách chủ thể, xuất PNG nền trong suốt 4K',
    posterHeadline: 'XÓA NỀN ẢNH CHUẨN PNG',
    shortLabel: 'AI Cutout Pro',
    category: 'free',
    categoryLabel: 'Công cụ miễn phí',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    price: 0,
    badge: 'HOT 0Đ',
    thumbnail: '/images/tool-cutout-product.jpg',
    summary: 'Tách người và sản phẩm chuẩn từng sợi tóc trong 2 giây, xuất file PNG trong suốt độ nét cao sẵn sàng ghép banner quảng cáo.',
    features: [
      'Tách nền tự động bằng mô hình AI cục bộ 100% bảo mật',
      'Hỗ trợ xuất PNG nền trong suốt chuẩn 4K sắc nét',
      'Tùy chỉnh chọn nền trắng, đen hoặc đổi màu nhận diện',
      'Tải ảnh về máy tức thì không gắn watermark',
    ],
    bgClass: 'bg-[#f4f1fb]',
    visualType: 'perfume-cutout',
  },
  {
    id: 'color-palette',
    num: '02',
    title: 'Trích Xuất Bảng Màu & Bánh Xe Màu',
    subtitle: 'Lấy mã HEX từ ảnh bất kỳ & phối màu cá nhân',
    posterHeadline: 'BẢNG MÀU THƯƠNG HIỆU',
    shortLabel: 'Color Studio',
    category: 'free',
    categoryLabel: 'Công cụ miễn phí',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    price: 0,
    badge: 'MIỄN PHÍ',
    thumbnail: '/images/tool-personal-color.jpg',
    summary: 'Trích xuất mã màu HEX tự động từ ảnh mẫu tham chiếu và bánh xe màu cá nhân 4 mùa giúp đồng bộ nhận diện thương hiệu.',
    features: [
      'Trích xuất 5 mã màu chủ đạo từ bất kỳ bức ảnh nào',
      'Gợi ý bánh xe màu cá nhân chuẩn 4 mùa thời trang',
      'Sao chép mã HEX 1-click dùng cho Photoshop/Canva',
      'Kiểm tra độ tương phản tương thích tiêu chuẩn WCAG',
    ],
    bgClass: 'bg-[#f0faf4]',
    visualType: 'palette-deck',
  },
  {
    id: 'sfx-ai',
    num: '03',
    title: 'Sound Effects Studio (ASMR & Hiệu Ứng)',
    subtitle: 'Âm thanh hot CapCut • ASMR • Âm lướt',
    posterHeadline: 'KHO HIỆU ỨNG ÂM THANH',
    shortLabel: 'SFX Master',
    category: 'free',
    categoryLabel: 'Công cụ miễn phí',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 0,
    badge: 'MIỄN PHÍ',
    thumbnail: '/images/slide-ai-video-creator.jpg',
    summary: 'Thư viện 40+ âm thanh hot trend CapCut, tiếng gõ phím cơ typewriter, tiếng bấm nút chuyển cảnh và âm thanh ASMR chốt đơn.',
    features: [
      '40+ âm thanh hiệu ứng chuyển cảnh hot trend CapCut',
      'Tiếng gõ bàn phím cơ typewriter chuẩn nhịp kinetic',
      'Âm thanh ASMR giỏ hàng ting-ting thúc đẩy chốt đơn',
      'Nghe thử trực tiếp và tải file WAV/MP3 bản quyền sạch',
    ],
    bgClass: 'bg-[#fdf2f2]',
    visualType: 'sfx-pads',
  },
  {
    id: 'qr-code',
    num: '04',
    title: 'Tạo Mã QR Thương Hiệu & VietQR',
    subtitle: 'QR có logo, màu theo thương hiệu',
    posterHeadline: 'VIETQR CHUYỂN KHOẢN TỰ ĐỘNG',
    shortLabel: 'Smart VietQR',
    category: 'free',
    categoryLabel: 'Công cụ miễn phí',
    profession: 'content',
    professionLabel: 'Làm content',
    price: 0,
    badge: 'MIỄN PHÍ',
    thumbnail: '/images/vietqr-bidv-nguyen-thi-minh-hue.jpg',
    summary: 'Tạo mã QR thanh toán ngân hàng gắn logo shop, số tiền và nội dung chuyển khoản tự động, giúp chốt đơn thần tốc không sai sót.',
    features: [
      'Tích hợp logo thương hiệu ngay giữa tâm mã QR',
      'Tạo mã thanh toán VietQR ngân hàng kèm số tiền cố định',
      'Đổi màu mã QR theo màu nhận diện thương hiệu',
      'Xuất ảnh độ phân giải cao in standee quầy thu ngân',
    ],
    bgClass: 'bg-[#fff1f2]',
    visualType: 'qr-logo',
  },
  {
    id: 'font-pairing',
    num: '05',
    title: 'Gợi Ý Ghép Font Tiêu Đề & Nội Dung',
    subtitle: 'Cặp font tiếng Việt không lỗi dấu',
    posterHeadline: 'GHÉP FONT CHỮ CHUẨN',
    shortLabel: 'Typography',
    category: 'free',
    categoryLabel: 'Công cụ miễn phí',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    price: 0,
    badge: 'MIỄN PHÍ',
    thumbnail: '/images/sample-product-before.png',
    summary: 'Bộ sưu tập các cặp font chữ Việt hóa chuẩn tỷ lệ vàng giữa tiêu đề giật gân và nội dung dễ đọc cho video & poster.',
    features: [
      'Tuyển chọn 20+ cặp font tiếng Việt chuẩn Google Fonts',
      'Xem trước trực tiếp tiêu đề và đoạn văn mẫu',
      'Tải trọn bộ font miễn phí dùng cho máy tính và điện thoại',
    ],
    bgClass: 'bg-[#f4f1fd]',
    visualType: 'font-summer',
  },
  {
    id: 'upscale-img',
    num: '06',
    title: 'Tăng Độ Phân Giải Ảnh AI',
    subtitle: 'Phóng to ảnh 2x - 4x mà vẫn nét căng',
    posterHeadline: 'NÂNG NÉT ẢNH 4X BẰNG AI',
    shortLabel: 'Upscale AI',
    category: 'free',
    categoryLabel: 'Công cụ miễn phí',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    price: 0,
    badge: 'MIỄN PHÍ',
    thumbnail: '/images/sample-product-after.png',
    summary: 'Khôi phục chi tiết ảnh vỡ, phục chế ảnh sản phẩm mờ thành ảnh sắc nét chuẩn in ấn banner và đăng tải sàn thương mại.',
    features: [
      'Phóng to ảnh 2x và 4x giữ nguyên độ chi tiết',
      'Khử nhiễu hạt và làm mịn viền chủ thể tự nhiên',
      'Hỗ trợ định dạng JPG, PNG, WEBP độ phân giải lên đến 4K',
    ],
    bgClass: 'bg-[#f0f7ff]',
    visualType: 'upscale-compare',
  },

  // --- NHÓM 02: CÔNG CỤ TẠO VIDEO BÁN HÀNG ---
  {
    id: 'sales-hook-ai',
    num: '07',
    title: 'AI Viết Kịch Bản Hook 3s Bán Hàng',
    subtitle: 'Tạo 10 câu mở đầu giật gân giữ chân người xem',
    posterHeadline: 'HOOK 3S GIỮ CHÂN 80% VIEW',
    shortLabel: 'Sales Hook AI',
    category: 'sales-video',
    categoryLabel: 'Video bán hàng',
    profession: 'content',
    professionLabel: 'Làm content',
    price: 190000,
    originalPrice: 350000,
    badge: 'BÁN CHẠY',
    thumbnail: '/images/agent-2-copywriter.jpg',
    summary: 'Tự động tạo 10 cấu trúc mở đầu giật gân, khơi gợi nhu cầu, kích thích tò mò và phá vỡ trạng thái lướt qua của khách hàng TikTok & Reels.',
    features: [
      '10 công thức Hook tâm lý học kích hoạt Dopamine người xem',
      'Phân tích góc tiếp cận theo ngành hàng: Mỹ phẩm, Thời trang, Gia dụng',
      'Gợi ý kèm hành động diễn xuất và bối cảnh hình ảnh 3s đầu',
      'Tương thích thuật toán đề xuất TikTok, Reels và Shorts 2026',
    ],
    bgClass: 'bg-[#fff5f0]',
  },
  {
    id: 'auto-sales-video',
    num: '08',
    title: 'Dựng Video Bán Hàng CapCut 1-Click',
    subtitle: 'Ráp timeline, chèn B-roll và âm thanh ASMR',
    posterHeadline: 'DỰNG VIDEO BÁN HÀNG 1-CLICK',
    shortLabel: 'Auto Sales Video',
    category: 'sales-video',
    categoryLabel: 'Video bán hàng',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 290000,
    originalPrice: 590000,
    badge: 'PRO',
    thumbnail: '/images/tool-capcut-sales-video.jpg',
    summary: 'Tự động ráp timeline, chèn B-roll góc quay cận sản phẩm, zoom giật nhịp đập và ghép âm thanh ASMR giỏ hàng thúc đẩy quyết định mua.',
    features: [
      'Tự động chèn thẻ góc quay cận cảnh B-roll bo góc tinh tế',
      'Hiệu ứng zoom-in, zoom-out giật nhịp đập mỗi 2.5 giây',
      'Đồng bộ nhạc nền lướt nhẹ và âm thanh chốt đơn ASMR',
      'Xuất dự án CapCut PC/Mobile chỉnh sửa tiếp mượt mà',
    ],
    bgClass: 'bg-[#fff1f2]',
  },
  {
    id: 'karaoke-sub-ai',
    num: '09',
    title: 'Tạo Phụ Đề Karaoke Chữ Phát Sáng',
    subtitle: 'Phụ đề kinetic glowing đổi màu từng chữ',
    posterHeadline: 'SUB KARAOKE CHỮ PHÁT SÁNG',
    shortLabel: 'Karaoke Glowing',
    category: 'sales-video',
    categoryLabel: 'Video bán hàng',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 150000,
    originalPrice: 290000,
    badge: 'HOT',
    thumbnail: '/images/tool-karaoke-sub.jpg',
    summary: 'Nhận diện giọng nói chuẩn tiếng Việt, tự động đồng bộ phụ đề từng chữ đổi màu phát sáng kinetic glowing vàng rực thu hút mọi ánh nhìn.',
    features: [
      'Nhận diện giọng nói tiếng Việt chuẩn 3 miền không lỗi dấu',
      'Hiệu ứng chữ phát sáng Kinetic Glowing nhảy từng âm tiết',
      'Tự động ngắt nhịp 3-5 từ/dòng tối ưu màn hình điện thoại',
      'Định dạng tệp SRT hoặc Render trực tiếp đè lên video',
    ],
    bgClass: 'bg-[#fdf4ff]',
  },
  {
    id: 'affiliate-review-ai',
    num: '10',
    title: 'AI Video Review Sản Phẩm Không Lộ Mặt',
    subtitle: 'Biến link Shopee/TikTok Shop thành video review',
    posterHeadline: 'REVIEW SẢN PHẨM KHÔNG LỘ MẶT',
    shortLabel: 'Affiliate Studio',
    category: 'sales-video',
    categoryLabel: 'Video bán hàng',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 250000,
    originalPrice: 490000,
    badge: 'TRENDING',
    thumbnail: '/images/tool-affiliate-review.jpg',
    summary: 'Biến link sản phẩm Shopee, TikTok Shop thành video review triệu view sinh động bằng footage B-roll và kịch bản phân tích khách quan.',
    features: [
      'Trích xuất ưu nhược điểm sản phẩm từ hàng trăm đánh giá',
      'Dàn dựng kịch bản so sánh Before/After đầy thuyết phục',
      'Tự động ghép ảnh bóc hộp unboxing chân thực sắc nét',
      'Gắn thẻ call-to-action điều hướng bấm vào giỏ hàng góc trái',
    ],
    bgClass: 'bg-[#f0fdf4]',
  },

  // --- NHÓM 03: CÔNG CỤ TẠO VIDEO GIÁO DỤC ---
  {
    id: 'edu-script-ai',
    num: '11',
    title: 'AI Soạn Bài Giảng & Kịch Bản Đào Tạo 3 Phút',
    subtitle: 'Chuyển tài liệu dài thành kịch bản micro-learning',
    posterHeadline: 'SOẠN KỊCH BẢN BÀI GIẢNG 3 PHÚT',
    shortLabel: 'Edu Script AI',
    category: 'edu-video',
    categoryLabel: 'Video giáo dục',
    profession: 'content',
    professionLabel: 'Đào tạo',
    price: 190000,
    originalPrice: 350000,
    badge: 'GIÁO DỤC',
    thumbnail: '/images/agent-1-researcher.jpg',
    summary: 'Chuyển tài liệu chuyên môn dài ngoằng thành các bài học vi mô súc tích, mở bài hấp dẫn, truyền tải thông điệp cô đọng dễ hiểu.',
    features: [
      'Cấu trúc bài giảng 3 phút chuẩn mô hình giáo dục hiện đại',
      'Tóm tắt tài liệu PDF/Word thành các bullet-points trọng tâm',
      'Soạn câu hỏi tương tác kiểm tra độ hiểu bài cuối video',
      'Văn phong sư phạm truyền cảm, thân thiện và gãy gọn',
    ],
    bgClass: 'bg-[#eff6ff]',
  },
  {
    id: 'edu-voiceover-ai',
    num: '12',
    title: 'AI Giọng Đọc Thuyết Minh Truyền Cảm',
    subtitle: 'Giọng thuyết minh ấm áp, ngữ điệu tự nhiên',
    posterHeadline: 'GIỌNG THUYẾT MINH GIÁO DỤC',
    shortLabel: 'Voice Master Pro',
    category: 'edu-video',
    categoryLabel: 'Video giáo dục',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 190000,
    originalPrice: 350000,
    badge: 'PRO',
    thumbnail: '/images/agent-3-producer.jpg',
    summary: 'Chuyển văn bản thành giọng đọc truyền cảm chuẩn ngữ điệu giáo viên giảng dạy, nhấn nhá tự nhiên, ấm áp và truyền cảm hứng sâu sắc.',
    features: [
      'Giọng nữ miền Bắc & miền Nam dịu dàng, ngữ điệu sư phạm',
      'Tùy chỉnh tốc độ 0.8x - 1.2x phù hợp với từng lứa tuổi học sinh',
      'Tự động thêm quãng nghỉ thở tự nhiên không bị gượng gạo',
      'Xuất âm thanh chất lượng phòng thu 320kbps trong trẻo',
    ],
    bgClass: 'bg-[#f5f3ff]',
  },
  {
    id: 'typewriter-board-ai',
    num: '13',
    title: 'Trình Chiếu Typewriter & Bảng Phấn AI',
    subtitle: 'Gõ ký tự kèm âm thanh cơ học typewriter',
    posterHeadline: 'GÕ CHỮ BẢNG ĐIỆN TỬ TYPEWRITER',
    shortLabel: 'Dark Typewriter',
    category: 'edu-video',
    categoryLabel: 'Video giáo dục',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 190000,
    originalPrice: 350000,
    badge: 'ĐỘC QUYỀN',
    thumbnail: '/images/tool-typewriter-board.jpg',
    summary: 'Mô phỏng bảng phấn đen hoặc code editor Dark Mode gõ từng ký tự với âm thanh cơ học chân thực, giải thích từng bước logic học thuật.',
    features: [
      'Giao diện bảng đen phấn trắng hoặc Code Editor Dark Mode',
      'Hiệu ứng con trỏ nhấp nháy gõ chữ theo từng mili-giây',
      'Âm thanh lách cách cơ học switch blue sống động',
      'Đóng gói thành video MP4 hoặc overlay nền trong suốt',
    ],
    bgClass: 'bg-[#0A0317]',
  },
  {
    id: 'mindmap-slide-ai',
    num: '14',
    title: 'Tạo Sơ Đồ Tư Duy & Infographic Tự Động',
    subtitle: 'Trực quan hóa dàn ý thành biểu đồ phân nhánh',
    posterHeadline: 'SƠ ĐỒ TƯ DUY 1-CLICK',
    shortLabel: 'Mindmap Visual',
    category: 'edu-video',
    categoryLabel: 'Video giáo dục',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    price: 150000,
    originalPrice: 290000,
    badge: 'TIỆN ÍCH',
    thumbnail: '/images/slide-ai-agent-workflow.png',
    summary: 'Biến dàn ý bài giảng thành sơ đồ tư duy phân nhánh trực quan, slide biểu đồ infographic hiện đại giúp học viên ghi nhớ bài học 300%.',
    features: [
      'Tự động phân cấp ý chính - ý phụ thành cây sơ đồ logic',
      'Màu sắc pastel hiện đại, icon minh họa sinh động cho từng nhánh',
      'Xuất ảnh SVG/PNG vector độ nét cao không vỡ nét khi chiếu',
      'Tích hợp sẵn cấu trúc làm slide thuyết trình PowerPoint',
    ],
    bgClass: 'bg-[#fefce8]',
  },

  // --- NHÓM 04: CÔNG CỤ TẠO VIDEO NHÂN HIỆU ---
  {
    id: 'brand-identity-ai',
    num: '15',
    title: 'AI Định Hình Phong Cách & Tone Giọng Cá Nhân',
    subtitle: 'Định vị chuyên gia & bộ từ khóa signature',
    posterHeadline: 'ĐỊNH HÌNH PHONG CÁCH NHÂN HIỆU',
    shortLabel: 'Brand Identity AI',
    category: 'brand-video',
    categoryLabel: 'Video nhân hiệu',
    profession: 'content',
    professionLabel: 'Nhân hiệu',
    price: 290000,
    originalPrice: 590000,
    badge: 'KHUYÊN DÙNG',
    thumbnail: '/images/tool-brand-identity.jpg',
    summary: 'Xác lập định vị chuyên gia, bộ từ khóa signature, quy chuẩn ngôn từ và ma trận nội dung 30 ngày giúp bạn trở thành Top-of-mind trong ngành.',
    features: [
      'Phân tích thế mạnh độc bản xây dựng Personality Brand',
      'Xây dựng 5 trụ cột nội dung độc quyền tránh trùng lặp',
      'Thiết lập Tone of Voice sắc sảo, tự tin và truyền cảm hứng',
      'Lịch trình đăng tải 30 ngày bao phủ đa kênh tự động',
    ],
    bgClass: 'bg-[#fff7ed]',
  },
  {
    id: 'avatar-spokesperson-ai',
    num: '16',
    title: 'Tạo Avatar AI Người Thật Phát Ngôn',
    subtitle: 'Đồng bộ khẩu hình miệng lip-sync tự nhiên',
    posterHeadline: 'AVATAR AI NÓI THAY CHÍNH BẠN',
    shortLabel: 'AI Spokesperson',
    category: 'brand-video',
    categoryLabel: 'Video nhân hiệu',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 350000,
    originalPrice: 690000,
    badge: 'PRO',
    thumbnail: '/images/tool-avatar-spokesperson.jpg',
    summary: 'Tạo bản sao ảo đồng bộ khẩu hình miệng chuẩn xác với giọng nói của bạn, sản xuất hàng chục video nhân hiệu mỗi ngày không cần ngồi trước máy quay.',
    features: [
      'Khẩu hình miệng khớp 99% theo từng âm thanh phát ra',
      'Giữ nguyên biểu cảm mắt, nụ cười và cử chỉ tự nhiên',
      'Chỉ cần 1 bức ảnh chân dung gốc có sẵn chất lượng cao',
      'Sản xuất hàng chục video chia sẻ kiến thức mỗi tuần',
    ],
    bgClass: 'bg-[#faf5ff]',
  },
  {
    id: 'thumbnail-pro-ai',
    num: '17',
    title: 'Thiết Kế Thumbnail Triệu View Chuẩn Chuyên Gia',
    subtitle: 'Tách ảnh, viền hào quang neon & text 3D',
    posterHeadline: 'THUMBNAIL TRIỆU VIEW CHUYÊN GIA',
    shortLabel: 'Pro Thumbnail 3D',
    category: 'brand-video',
    categoryLabel: 'Video nhân hiệu',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    price: 190000,
    originalPrice: 350000,
    badge: 'HOT',
    thumbnail: '/images/tool-pro-thumbnail.jpg',
    summary: 'Tự động tách chân dung, thêm viền hào quang phát sáng neon, chèn tiêu đề 3D tương phản cao tăng tỷ lệ click (CTR) YouTube và TikTok gấp 3 lần.',
    features: [
      'Tự động tách chân dung chuyên gia thêm viền sáng vi tính',
      'Font chữ 3D typography giật tít tương phản cực mạnh',
      'Bố cục vàng 1/3 chuẩn quy tắc thị giác thu hút ánh nhìn',
      'Xuất chuẩn tỷ lệ 9:16 (Shorts/TikTok) và 16:9 (YouTube)',
    ],
    bgClass: 'bg-[#fff1f2]',
  },
  {
    id: 'cinematic-quote-ai',
    num: '18',
    title: 'Tạo Video Trích Dẫn & Thước Phim Nhân Hiệu',
    subtitle: 'Video thước phim điện ảnh chậm kèm nhạc suy ngẫm',
    posterHeadline: 'VIDEO THƯỚC PHIM TRIẾT LÝ',
    shortLabel: 'Cinematic Quote',
    category: 'brand-video',
    categoryLabel: 'Video nhân hiệu',
    profession: 'video',
    professionLabel: 'Dựng video',
    price: 190000,
    originalPrice: 350000,
    badge: 'ELEGANT',
    thumbnail: '/images/tool-cinematic-quote.jpg',
    summary: 'Đóng gói các câu nói truyền cảm hứng, bài học kinh doanh thành video thước phim điện ảnh chậm, nhạc nền acoustic sâu lắng nâng tầm uy tín cá nhân.',
    features: [
      'Kho cảnh quay điện ảnh cinematic 4K phong cách tài phiệt',
      'Hiệu ứng slow-motion mượt mà kết hợp chuyển màu phim nhựa',
      'Chữ châm ngôn xuất hiện mờ ảo với font chữ serif sang trọng',
      'Nhạc nền acoustic không lời truyền cảm hứng sâu sắc',
    ],
    bgClass: 'bg-[#f8fafc]',
  },
];

/** Single source of truth for matching tools against category filter tabs. */
function matchesToolCategory(tool: CatalogTool, categoryId: string): boolean {
  if (categoryId === 'all') return true;
  return tool.category === categoryId;
}

const CHECKERBOARD_PREVIEW_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
  backgroundSize: '12px 12px',
  backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
  backgroundColor: '#f8fafc',
};

/** Shared tilted dual-frame showcase matching the signature Before/After cutout visual language. */
function ToolBeforeAfterPair({
  before,
  after,
  beforeLabel = 'TRƯỚC',
  afterLabel = 'SAU',
}: {
  before: React.ReactNode;
  after: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  return (
    <div className="flex items-center justify-center relative select-none py-1">
      <div className="relative -rotate-6 group-hover:-rotate-2 transition-transform duration-300 bg-white p-1.5 rounded-2xl shadow-md border border-slate-200/80 w-[96px] sm:w-[104px] h-[112px] sm:h-[120px] flex flex-col">
        <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100">
          {before}
          <span className="absolute bottom-1.5 left-1.5 z-20 bg-slate-900/85 text-white text-[8px] font-bold tracking-wide px-1.5 py-0.5 rounded-sm">
            {beforeLabel}
          </span>
        </div>
      </div>

      <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg border-2 border-white z-20 -mx-2.5 shrink-0 group-hover:scale-110 transition-transform">
        <ArrowRight className="w-3.5 h-3.5" />
      </div>

      <div className="relative rotate-4 group-hover:rotate-1 transition-transform duration-300 bg-white p-1.5 rounded-2xl shadow-md border border-slate-200/80 w-[96px] sm:w-[104px] h-[112px] sm:h-[120px] flex flex-col">
        <div className="relative w-full h-full rounded-xl overflow-hidden bg-white">
          {after}
          <span className="absolute bottom-1.5 left-1.5 z-20 bg-slate-900/85 text-white text-[8px] font-bold tracking-wide px-1.5 py-0.5 rounded-sm">
            {afterLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Tailored Before/After mini illustration for each free tool card. */
function ToolBeforeAfterVisual({ tool }: { tool: CatalogTool }) {
  const visualType = tool.visualType || (
    tool.slug === 'remove-bg' || tool.id === 'remove-bg' || tool.title?.toLowerCase().includes('xoá nền') || tool.title?.toLowerCase().includes('xóa nền') ? 'perfume-cutout' :
    tool.slug === 'color-palette' || tool.id === 'color-palette' || tool.title?.toLowerCase().includes('bảng màu') ? 'palette-deck' :
    tool.slug === 'sfx-ai' || tool.id === 'sfx-ai' || tool.id?.includes('sfx') || tool.title?.toLowerCase().includes('sound effect') || tool.title?.toLowerCase().includes('hiệu ứng') ? 'sfx-pads' :
    tool.slug === 'qr-code' || tool.id === 'qr-code' || tool.id?.includes('qr') || tool.title?.toLowerCase().includes('mã qr') || tool.title?.toLowerCase().includes('vietqr') ? 'qr-logo' :
    tool.slug === 'font-pairing' || tool.id === 'font-pairing' || tool.id?.includes('font') || tool.title?.toLowerCase().includes('font') ? 'font-summer' :
    tool.slug === 'upscale-img' || tool.id === 'upscale-img' || tool.id?.includes('upscale') || tool.title?.toLowerCase().includes('phân giải') || tool.title?.toLowerCase().includes('nét') ? 'upscale-compare' :
    undefined
  );

  switch (visualType) {
    case 'perfume-cutout':
      return (
        <ToolBeforeAfterPair
          before={
            <img
              src="/images/sample-product-before.png"
              alt="Ảnh gốc trước khi xóa nền"
              className="w-full h-full object-cover"
            />
          }
          after={
            <>
              <div className="absolute inset-0 opacity-65" style={CHECKERBOARD_PREVIEW_STYLE} />
              <img
                src="/images/sample-product-after.png"
                alt="Ảnh đã tách nền trong suốt"
                className="relative z-10 w-full h-full object-contain p-1 drop-shadow-sm"
              />
            </>
          }
        />
      );

    case 'script-ai':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-[8px] font-bold text-slate-400">
                <FileEdit className="w-2.5 h-2.5 shrink-0" />
                <span>Ý tưởng thô</span>
              </div>
              <div className="rounded-md border border-dashed border-slate-300 bg-white p-1.5">
                <p className="text-[8px] text-slate-500 leading-tight">&quot;Bán mì Omachi 30s...&quot;</p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded bg-slate-200" />
                <div className="h-1.5 w-2/3 rounded bg-slate-200" />
              </div>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-amber-50 to-white p-2 pb-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[7.5px] font-extrabold text-orange-600">
                <span>🎬 30s • 3 Cảnh</span>
                <Sparkles className="w-2.5 h-2.5" />
              </div>
              <div className="space-y-1">
                <div className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 text-[7.5px] font-bold truncate">
                  0-3s 🔥 Hook
                </div>
                <div className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 text-[7.5px] font-bold truncate">
                  3-18s 💡 Nỗi đau
                </div>
                <div className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[7.5px] font-bold truncate">
                  18-30s 🎯 CTA
                </div>
              </div>
            </div>
          }
        />
      );

    case 'headline-ai':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-between">
              <span className="inline-block self-start bg-slate-200 text-slate-500 text-[7px] font-bold px-1.5 py-0.5 rounded">
                CTR 0.4%
              </span>
              <div className="bg-white rounded-md p-1.5 border border-slate-200">
                <p className="text-[8px] font-medium text-slate-400 leading-tight">
                  Giới thiệu sản phẩm mới...
                </p>
              </div>
              <div className="h-1.5 w-3/4 rounded bg-slate-200" />
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-rose-50 to-white p-2 pb-6 flex flex-col justify-between">
              <span className="inline-flex items-center gap-0.5 self-start bg-emerald-500 text-white text-[7px] font-black px-1.5 py-0.5 rounded">
                <TrendingUp className="w-2.5 h-2.5" /> CTR +320%
              </span>
              <div className="bg-white rounded-md p-1.5 border border-rose-200 shadow-2xs">
                <p className="text-[8.5px] font-extrabold text-slate-900 leading-tight">
                  🔥 90% Mắc Sai Lầm Này!
                </p>
              </div>
              <div className="text-[7px] font-bold text-rose-600 truncate">⚡ Hút click ngay</div>
            </div>
          }
        />
      );

    case 'sfx-pads':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-100 p-2 pb-6 flex flex-col items-center justify-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                <VolumeX className="w-3.5 h-3.5" />
              </div>
              <div className="w-full border-t border-dashed border-slate-300" />
              <span className="text-[7.5px] font-bold text-slate-400">0 dB Im lặng</span>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-rose-50/70 to-white p-1.5 pb-6 flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-1">
                <div className="h-5 rounded bg-rose-100 flex items-center justify-center text-[10px]">🔔</div>
                <div className="h-5 rounded bg-sky-100 flex items-center justify-center text-[10px]">💨</div>
                <div className="h-5 rounded bg-amber-100 flex items-center justify-center text-[10px]">⚡</div>
                <div className="h-5 rounded bg-emerald-100 flex items-center justify-center text-[10px]">🔊</div>
              </div>
              <div className="flex items-end justify-center gap-0.5 h-4 px-1">
                <span className="w-1 h-2 bg-rose-400 rounded-full" />
                <span className="w-1 h-4 bg-orange-400 rounded-full" />
                <span className="w-1 h-2.5 bg-amber-400 rounded-full" />
                <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                <span className="w-1 h-3 bg-sky-500 rounded-full" />
                <span className="w-1 h-3.5 bg-indigo-500 rounded-full" />
                <span className="w-1 h-2 bg-purple-400 rounded-full" />
              </div>
            </div>
          }
        />
      );

    case 'upscale-compare':
      return (
        <ToolBeforeAfterPair
          before={
            <>
              <img
                src="/images/tool-personal-color.jpg"
                alt="Ảnh gốc độ phân giải thấp"
                className="w-full h-full object-cover blur-[2.3px] contrast-75 scale-105"
              />
              <span className="absolute top-1.5 left-1.5 z-10 bg-amber-900/85 text-amber-100 text-[7px] font-black px-1.5 py-0.5 rounded">
                360p Mờ
              </span>
            </>
          }
          after={
            <>
              <img
                src="/images/tool-personal-color.jpg"
                alt="Ảnh sau khi tăng độ phân giải 4K"
                className="w-full h-full object-cover contrast-110 saturate-110"
              />
              <span className="absolute top-1.5 right-1.5 z-10 bg-sky-600 text-white text-[7px] font-black px-1.5 py-0.5 rounded shadow-xs">
                4K Nét
              </span>
            </>
          }
        />
      );

    case 'font-summer':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-center text-center">
              <span className="text-[7px] font-mono text-slate-400 mb-1">Chưa phối</span>
              <div className="font-mono text-[10px] text-slate-500 leading-tight">Mua he ruc ro</div>
              <div className="font-mono text-[8px] text-slate-400 mt-1">Aa Bb Cc 123</div>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-purple-50 to-white p-2 pb-6 flex flex-col justify-center text-center">
              <span className="mx-auto bg-purple-100 text-purple-700 text-[6.5px] font-bold px-1.5 py-0.5 rounded-full mb-1">
                Playfair + Inter
              </span>
              <div className="font-serif font-bold text-[11px] text-slate-900 leading-tight">
                Mùa hè rực rỡ
              </div>
              <div className="font-sans text-[8px] text-indigo-600 font-semibold mt-0.5">
                Aa Bb Cc 123
              </div>
            </div>
          }
        />
      );

    case 'qr-logo':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-[7.5px] font-bold text-slate-400">
                <Link2 className="w-2.5 h-2.5 shrink-0" />
                <span>Link dài</span>
              </div>
              <div className="bg-white border border-slate-200 rounded p-1.5 break-all text-[7px] text-slate-500 font-mono leading-tight">
                https://hoclamonline.com/uu-dai-2026...
              </div>
              <div className="text-[7px] text-slate-400">Khó nhập tay</div>
            </div>
          }
          after={
            <div className="w-full h-full bg-rose-50/50 p-2 pb-6 flex flex-col items-center justify-center">
              <div className="relative bg-white p-1.5 rounded-lg border border-rose-200 shadow-2xs">
                <svg viewBox="0 0 25 25" className="w-12 h-12 text-rose-600" aria-label="Mã QR thương hiệu">
                  <rect x="1" y="1" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="3.2" y="3.2" width="2.6" height="2.6" rx="0.5" fill="currentColor" />
                  <rect x="17" y="1" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="19.2" y="3.2" width="2.6" height="2.6" rx="0.5" fill="currentColor" />
                  <rect x="1" y="17" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="3.2" y="19.2" width="2.6" height="2.6" rx="0.5" fill="currentColor" />
                  <path
                    d="M10 2h2v2h-2zm4 0h1v4h-1zm-4 4h2v2h-2zm-8 4h3v2h-3zm5 0h2v2h-2zm10 0h4v2h-4zm-4 3h2v2h-2zm5 3h3v3h-3zm-8 2h2v2h-2zm3 3h2v2h-2zm4-1h2v3h-2zM2 13h4v2H2zm13 0h2v2h-2z"
                    fill="currentColor"
                  />
                </svg>
                <span className="absolute inset-0 m-auto w-4 h-4 rounded bg-[#0C4E80] text-white text-[6px] font-black flex items-center justify-center border border-white">
                  HL
                </span>
              </div>
            </div>
          }
        />
      );

    case 'palette-deck':
      return (
        <ToolBeforeAfterPair
          before={
            <>
              <img
                src="/images/tool-personal-color.jpg"
                alt="Ảnh gốc để lấy bảng màu"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-white/95 text-slate-900 shadow-md flex items-center justify-center border border-slate-200">
                  <Pipette className="w-3.5 h-3.5 text-emerald-600" />
                </div>
              </div>
            </>
          }
          after={
            <div className="w-full h-full p-1.5 pb-6 flex flex-col gap-1 bg-white">
              {[
                { hex: '#EC4899', bg: '#ec4899' },
                { hex: '#F28A24', bg: '#f28a24' },
                { hex: '#0C4E80', bg: '#0c4e80' },
                { hex: '#10B981', bg: '#10b981' },
              ].map((swatch) => (
                <div
                  key={swatch.hex}
                  style={{ backgroundColor: swatch.bg }}
                  className="flex-1 rounded-md px-1.5 flex items-center justify-between text-white text-[7px] font-bold tracking-tight shadow-2xs"
                >
                  <span>{swatch.hex}</span>
                </div>
              ))}
            </div>
          }
        />
      );

    case 'video-4k':
      return (
        <ToolBeforeAfterPair
          before={
            <>
              <img
                src="/images/blog-video-automation.jpg"
                alt="Video gốc 480p bị mờ"
                className="w-full h-full object-cover blur-[2.2px] brightness-75 scale-105"
              />
              <span className="absolute top-1.5 left-1.5 z-10 bg-slate-900/80 text-slate-200 text-[7px] font-bold px-1.5 py-0.5 rounded">
                480p
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-white/50 text-white flex items-center justify-center">
                  <Play className="w-3 h-3 fill-current" />
                </div>
              </div>
            </>
          }
          after={
            <>
              <img
                src="/images/blog-video-automation.jpg"
                alt="Video sau khi nâng cấp 4K sắc nét"
                className="w-full h-full object-cover contrast-115 saturate-125"
              />
              <span className="absolute top-1.5 left-1.5 z-10 bg-gradient-to-r from-indigo-600 to-sky-500 text-white text-[7px] font-black px-1.5 py-0.5 rounded shadow-xs">
                4K UHD
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-white/95 text-[#0C4E80] shadow-md flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
              </div>
            </>
          }
        />
      );

    default:
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-center items-center text-center gap-1">
              <FileEdit className="w-4 h-4 text-slate-400" />
              <span className="text-[8px] font-medium text-slate-500">Yêu cầu thô</span>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-indigo-50 to-white p-2 pb-6 flex flex-col justify-center items-center text-center gap-1">
              <Sparkles className="w-4 h-4 text-[#F28A24]" />
              <span className="text-[8px] font-bold text-[#0C4E80]">Kết quả AI</span>
            </div>
          }
        />
      );
  }
}

/** Shared Before/After tool card rendered on both Homepage Showcase and Tools Catalog. */
function ToolCatalogCard({
  tool,
  onSelect,
}: {
  tool: CatalogTool;
  onSelect: (tool: CatalogTool) => void;
}) {
  const isSfx = tool.id.includes('sfx') || tool.id === 'sfx-ai' || tool.title.toLowerCase().includes('sound effect');
  const handleUseNow = () => {
    if (isSfx) {
      window.location.href = '/sound-effects';
      return;
    }
    onSelect(tool);
  };

  return (
    <div
      onClick={handleUseNow}
      className={`${tool.bgClass} rounded-3xl p-5 sm:p-6 border border-[#F2D9D3]/80 shadow-xs hover:shadow-xl hover:border-[#D97777] transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:-translate-y-1 relative h-full overflow-hidden`}
    >
      {/* Corner Free Badge (Yêu cầu mục 1 & 2) */}
      <div className="absolute top-0 left-0 z-20 bg-gradient-to-r from-[#FF5722] to-[#E91E63] text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-1 rounded-br-2xl shadow-sm flex items-center gap-1">
        <span>Free</span>
      </div>

      <div className="z-10 relative pt-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[20px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2 min-h-[52px]">
            {tool.title}
          </h3>
        </div>
        <p className="text-[16px] text-[#111827] font-normal leading-relaxed mt-2 line-clamp-2">
          {tool.subtitle}
        </p>
      </div>

      <div className="my-5 pt-2 flex justify-center items-center relative">
        <ToolBeforeAfterVisual tool={tool} />
      </div>

      <div className="pt-3 border-t border-[#F2D9D3]/70 z-10 relative mt-auto flex justify-center">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleUseNow();
          }}
          className="inline-flex items-center justify-center gap-1.5 py-1.5 sm:py-2 px-5 sm:px-6 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap"
        >
          <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>Dùng ngay</span>
          <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}

/** Editorial portrait Tool card modeled after modern SkillHallCard marketplace galleries. */
/** Free Tool card with signature Before/After visual comparison, short description, and two CTA buttons: Try Free and Detail. */
function FreeToolCatalogCard({
  tool,
  onRun,
  onDetail,
  onAddToCart,
}: {
  tool: CatalogTool;
  onRun: () => void;
  onDetail: () => void;
  onAddToCart?: (tool: CatalogTool) => void;
}) {
  const isSfx = tool.id.includes('sfx') || tool.id === 'sfx-ai' || tool.title.toLowerCase().includes('sound effect');
  const handleOpenTool = () => {
    if (isSfx) {
      window.location.href = '/sound-effects';
      return;
    }
    onRun();
  };

  return (
    <div
      className={`${tool.bgClass || 'bg-[#f4f1fb]'} rounded-3xl p-5 sm:p-6 border border-[#F2D9D3]/80 shadow-xs hover:shadow-xl hover:border-[#D97777] transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1 relative h-full overflow-hidden`}
    >
      {/* Corner Free Badge */}
      <div className="absolute top-0 left-0 z-20 bg-gradient-to-r from-[#FF5722] to-[#E91E63] text-white text-[11px] font-black uppercase tracking-wider px-3.5 py-1 rounded-br-2xl shadow-sm flex items-center gap-1">
        <span>Free</span>
      </div>

      <div className="z-10 relative pt-2">
        <div className="flex items-start justify-between gap-2">
          <h3
            onClick={isSfx ? handleOpenTool : onDetail}
            className="text-[18px] sm:text-[20px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors cursor-pointer line-clamp-2 min-h-[52px]"
          >
            {tool.title}
          </h3>
        </div>
        <p className="text-[15px] sm:text-[16px] text-[#111827] font-normal leading-relaxed mt-2 line-clamp-2">
          {tool.subtitle}
        </p>
      </div>

      <div
        onClick={isSfx ? handleOpenTool : onDetail}
        className="my-5 py-2 flex justify-center items-center relative cursor-pointer"
      >
        <ToolBeforeAfterVisual tool={tool} />
      </div>

      <div className="space-y-2 pt-3 border-t border-[#F2D9D3]/70 z-10 relative">
        <button
          onClick={handleOpenTool}
          className="w-full py-2.5 px-3 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer truncate"
        >
          <Zap className="w-4 h-4 shrink-0" />
          <span>Dùng ngay</span>
        </button>

        <button
          onClick={isSfx ? handleOpenTool : onDetail}
          className="w-full py-2 px-4 rounded-full bg-white hover:bg-[#FFF0ED] border border-[#E9C7BF] text-[#111827] font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4 text-[#C45050]" />
          <span>Xem chi tiết</span>
        </button>
      </div>
    </div>
  );
}

function ToolHallCard({
  tool,
  onRun,
  onBuy,
  onDetail,
  onAddToCart,
}: {
  tool: CatalogTool;
  onRun: () => void;
  onBuy: () => void;
  onDetail: () => void;
  onAddToCart?: (tool: CatalogTool) => void;
}) {
  const isFree = (tool.price === 0 || !tool.price);
  const isSfx = tool.id.includes('sfx') || tool.id === 'sfx-ai' || tool.title.toLowerCase().includes('sound effect');
  const handleRun = () => {
    if (isSfx) {
      window.location.href = '/sound-effects';
      return;
    }
    onRun();
  };
  return (
    <div className="bg-white rounded-2xl border border-[#F2D9D3] shadow-[0_12px_34px_-16px_rgba(17,24,39,0.12)] hover:border-[#D97777] hover:shadow-[0_22px_48px_-18px_rgba(196,80,80,0.28)] transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1">
            {/* Khung ảnh / video linh động theo khổ dọc (9:16) hoặc ngang (16:9) */}
      <div
        onClick={isSfx ? handleRun : onDetail}
        className="relative h-[290px] sm:h-[310px] w-full overflow-hidden bg-[#160B24] cursor-pointer"
      >
        {/* Ưu tiên hiển thị video nếu có link video, trường hợp chỉ có ảnh thì hiện ảnh */}
        {tool.videoUrl ? (
          tool.videoUrl.includes('youtube.com') || tool.videoUrl.includes('youtu.be') ? (
            <div className="w-full h-full relative overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${(tool.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/) || [])[1] || ''}?autoplay=1&mute=1&loop=1&playlist=${(tool.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/) || [])[1] || ''}&controls=0&modestbranding=1&playsinline=1`}
                title={tool.title}
                className="w-full h-full border-0 pointer-events-none scale-105"
                allow="autoplay; encrypted-media"
              />
            </div>
          ) : (
            <video
              src={tool.videoUrl}
              poster={tool.thumbnail}
              autoPlay
              loop
              muted
              playsInline
              className={`w-full h-full ${tool.videoRatio === 'horizontal' ? 'object-contain bg-black' : 'object-cover'}`}
            />
          )
        ) : (
          <img
            src={tool.thumbnail || '/images/slide-ai-video-creator.jpg'}
            alt={tool.title}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        )}

        {/* Scrim trên & dưới: Ở công cụ miễn phí giữ scrim đọc text, các nhóm trả phí/video thì làm mỏng nhẹ */}
        {tool.category === 'free' ? (
          <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0A0317]/40 to-transparent pointer-events-none" />
        ) : (
          <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0A0317]/35 to-transparent pointer-events-none" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A0317]/88 via-[#0A0317]/40 to-transparent pointer-events-none" />

        {/* Overlay Headline tại khoảng thở phía trên: CHỈ GIỮ LẠI Ở CÔNG CỤ MIỄN PHÍ, CÒN LẠI LÀ BỎ */}
        {tool.category === 'free' && (
          <div className="absolute top-3.5 left-3.5 right-3.5 z-10 pointer-events-none">
            <div className="text-white font-black uppercase text-[17px] leading-[1.15] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.92)]">
              {tool.posterHeadline || tool.title.toUpperCase()}
            </div>
          </div>
        )}

        {/* Bottom slug label */}
        <div className="absolute bottom-2.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
          <span className="text-white font-bold text-xs tracking-wide drop-shadow-sm">
            {tool.shortLabel || tool.categoryLabel || 'AI Studio'}
          </span>
          <span className="text-[10px] font-bold text-[#FF914D] bg-[#0A0317]/75 px-2 py-0.5 rounded-full border border-white/15">
            {tool.num || 'TOOL'}
          </span>
        </div>
      </div>

      {/* Thân thẻ + Nút hành động */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3
            onClick={isSfx ? handleRun : onDetail}
            className="text-[20px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors cursor-pointer"
          >
            {tool.title}
          </h3>
          <p className="text-[16px] text-[#111827] leading-relaxed mt-2 line-clamp-3 font-normal">
            {tool.summary || tool.subtitle}
          </p>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-[#F2D9D3]/70">
          <div className="flex items-center gap-2">
            <button
              onClick={isFree ? handleRun : onBuy}
              className="flex-1 py-2.5 px-3 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer truncate"
            >
              {isFree ? (
                <>
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>Dùng thử miễn phí</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Mua · {tool.price!.toLocaleString('vi-VN')} ₫</span>
                </>
              )}
            </button>
            {onAddToCart && tool.price && tool.price > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(tool);
                }}
                className="w-10 h-10 rounded-full bg-[#FFF0ED] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shrink-0 shadow-2xs group/cart"
                title="Thêm công cụ vào giỏ hàng"
              >
                <ShoppingCart className="w-4 h-4 group-hover/cart:text-[#FF914D] transition-colors" />
              </button>
            )}
          </div>

          <button
            onClick={isSfx ? handleRun : onDetail}
            className="w-full py-2 px-4 rounded-full bg-white hover:bg-[#FFF0ED] border border-[#E9C7BF] text-[#111827] font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#C45050]" />
            <span>Xem chi tiết</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// --- DỮ LIỆU KHÓA HỌC THỰC CHIẾN ---
export interface Course {
  id: string;
  slug?: string;
  title: string;
  category: 'course' | 'starter-kit' | 'coaching';
  topic?: 'xay-kenh' | 'ban-hang' | 'ai-agent';
  categoryLabel: string;
  badge?: string;
  price: number;
  originalPrice: number;
  duration: string;
  shortDesc: string;
  thumbnail: string;
  driveLink?: string;
  highlights: string[];
  curriculum: { title: string; desc: string }[];
}

export const COURSES_DATA: Course[] = [
  {
    id: 'quy-trinh-xay-kenh-seo',
    title: 'Quy trình xây kênh chuẩn SEO',
    category: 'course',
    topic: 'xay-kenh',
    categoryLabel: 'Xây Kênh & Video AI',
    badge: 'Nổi bật nhất',
    price: 890000,
    originalPrice: 1890000,
    duration: '8 Buổi (16 Giờ học thực chiến)',
    shortDesc: 'Từng bước làm chủ quy trình xây dựng kênh video ngắn chuẩn SEO từ nghiên cứu từ khóa, lên kịch bản AI, sản xuất hàng loạt video chất lượng cao và giữ chân người xem 3 giây đầu tiên để bứt phá view tự nhiên.',
    thumbnail: '/images/course-seo-youtube.jpg',
    highlights: [
      'Bí quyết tìm từ khóa ngách và chủ đề triệu view trên TikTok & Reels',
      'Công thức kịch bản AI giữ chân khán giả ngay từ 3 giây đầu tiên',
      'Tối ưu hóa hashtag, âm thanh và metadata chuẩn thuật toán phân phối SEO',
      'Quy trình chuyển đổi người xem thành khách hàng tiềm năng mua hàng'
    ],
    curriculum: [
      { title: 'Chương 1: Nghiên cứu từ khóa & Định vị kênh chuẩn SEO', desc: 'Phương pháp phân tích tệp khán giả và chủ đề ngách có sức mua cao.' },
      { title: 'Chương 2: Sáng tạo kịch bản AI giữ chân 3 giây đầu', desc: 'Bộ công thức hook giật tít và dẫn dắt chuyển đổi đơn hàng.' },
      { title: 'Chương 3: Quy trình quay dựng video ngắn chuẩn thuật toán', desc: 'Kỹ thuật ánh sáng, góc máy và dựng hàng loạt bằng CapCut.' },
      { title: 'Chương 4: Tối ưu SEO kênh & Chuyển đổi doanh số', desc: 'Đẩy video lên đề xuất tìm kiếm và gắn link giỏ hàng tỷ lệ click cao.' }
    ]
  },
  {
    id: 'affiliate-marketing-az',
    title: 'Tiếp Thị Liên Kết (Affiliate Marketing) Từ A -Z',
    category: 'course',
    topic: 'ban-hang',
    categoryLabel: 'Marketing & Bán Hàng',
    price: 690000,
    originalPrice: 1490000,
    duration: '6 Buổi đào tạo',
    shortDesc: 'Bí mật giúp tạo nguồn thu nhập bằng cách bán sản phẩm qua phương pháp tiếp thị liên kết (Affiliate Marketing).',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    highlights: [
      'Cách chọn sản phẩm hoa hồng cao, dễ bán',
      'Lên kịch bản video gắn link giỏ hàng tỷ lệ click cao',
      'Xây dựng hệ thống traffic tự nhiên không phụ thuộc ads'
    ],
    curriculum: [
      { title: 'Phần 1: Lựa chọn nền tảng & mặt hàng tiềm năng', desc: 'Quy trình thẩm định sản phẩm và chính sách hoa hồng.' },
      { title: 'Phần 2: Sản xuất video review thu hút chuyển đổi', desc: 'Cách dựng video ngắn tăng tỷ lệ mua hàng.' }
    ]
  },
  {
    id: 'xay-dung-doi-ngu-tro-ly-ai-agent',
    title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent',
    category: 'course',
    topic: 'ai-agent',
    categoryLabel: 'AI Agent Automation',
    badge: 'Xu hướng 2026',
    price: 0,
    originalPrice: 990000,
    duration: 'Khóa học online thực hành',
    shortDesc: 'Hướng dẫn cầm tay chỉ việc thiết lập 4 trợ lý AI Agent tự động: từ quét từ khóa, viết kịch bản, dựng video CapCut đến vận hành phễu chốt đơn 24/7 với chi phí 0đ.',
    thumbnail: '/images/course-ai-agent-team.jpg',
    highlights: [
      'Cách kích hoạt 4 Agent: Researcher, Copywriter, Producer và Sales Funnel',
      'Tự động hóa quy trình sản xuất nội dung đa kênh không cần biết code',
      'Thiết lập phễu bán hàng khép kín và nhận đơn tự động qua VietQR'
    ],
    curriculum: [
      { title: 'Buổi 1: Thiết lập cỗ máy 4 AI Agent tự động hóa', desc: 'Cấu hình và liên kết các Agent thực thi công việc theo chuỗi quy trình.' },
      { title: 'Buổi 2: Vận hành cỗ máy tạo doanh số bền vững', desc: 'Quy trình kiểm soát chất lượng và mở rộng quy mô kinh doanh đa kênh.' }
    ]
  },
  {
    id: 'set-forget-digital-product',
    title: 'Set & Forget - Kinh Doanh Sản Phẩm Số',
    category: 'starter-kit',
    topic: 'ban-hang',
    categoryLabel: 'Marketing & Bán Hàng',
    price: 490000,
    originalPrice: 990000,
    duration: 'Tải về dùng ngay',
    shortDesc: 'Biến mọi kiến thức, kỹ năng, đam mê thành sản phẩm số & bán nó đến... N lần ngay cả trong lúc ngủ.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    highlights: [
      'Công thức đóng gói Ebook, Template, Khóa học tự động',
      'Hệ thống thanh toán VietQR tự động kích hoạt khóa học 24/7',
      'Kênh email marketing chăm sóc khách hàng tự động không tốn nhân sự'
    ],
    curriculum: [
      { title: 'Mô-đun 1: Tìm ý tưởng & Đóng gói sản phẩm số đắt giá', desc: 'Khảo sát nhu cầu thị trường và quy trình đóng gói trong 3 ngày.' },
      { title: 'Mô-đun 2: Tự động hóa bán hàng & Thu tiền tự động', desc: 'Thiết lập cổng thanh toán và luồng kích hoạt tự động qua email/Zalo.' }
    ]
  },
  {
    id: 'dung-video-ai-capcut-tu-dong',
    title: 'Dựng Video Ngắn AI & CapCut Tự Động Hàng Loạt',
    category: 'course',
    topic: 'xay-kenh',
    categoryLabel: 'Xây Kênh & Video AI',
    badge: 'Mới 2026',
    price: 590000,
    originalPrice: 1290000,
    duration: '5 Buổi thực hành chuyên sâu',
    shortDesc: 'Làm chủ quy trình biến ảnh tĩnh thành video nói AI tiếng Việt cảm xúc, chèn phụ đề karaoke phát sáng và hiệu ứng âm thanh chuẩn thuật toán giữ chân người xem.',
    thumbnail: '/images/course-ai-video-editing-real.jpg',
    highlights: [
      'Tạo video 1080x1920 sắc nét không cần lộ mặt hay thiết bị đắt tiền',
      'Kho mẫu hiệu ứng âm thanh CapCut (Whoosh, ASMR, Ting) chuẩn nhịp dựng',
      'Nhân bản quy trình sản xuất 30 video/tháng cho kênh bán hàng'
    ],
    curriculum: [
      { title: 'Buổi 1: Chuẩn hóa hình ảnh & Voice AI tiếng Việt', desc: 'Kỹ thuật tạo nhân vật đồng bộ và giọng đọc truyền cảm.' },
      { title: 'Buổi 2: Tự động hóa timeline CapCut & Phụ đề karaoke', desc: 'Đóng gói mẫu dự án xuất bản hàng loạt chỉ với vài thao tác.' }
    ]
  },
  {
    id: 'pheu-ban-hang-tu-dong-vietqr',
    title: 'Thiết Lập Phễu Bán Hàng Tự Động 24/7 Với Đội Trợ Lý AI Agent',
    category: 'course',
    topic: 'ai-agent',
    categoryLabel: 'AI Agent Automation',
    badge: 'Miễn phí 0đ',
    price: 0,
    originalPrice: 790000,
    duration: '4 Buổi hướng dẫn chi tiết',
    shortDesc: 'Xây dựng hệ thống phễu thu hút khách hàng, tự động chăm sóc tin nhắn và tích hợp thanh toán VietQR 24/7 nhờ đội ngũ trợ lý AI Agent, giúp chốt đơn liên tục ngay cả khi bạn đang ngủ.',
    thumbnail: '/images/blog-sales-funnel-vietqr.jpg',
    highlights: [
      'Thiết kế Lead Magnet thu hút đúng tệp khách hàng có nhu cầu mua cao',
      'Tự động phản hồi, gửi tài liệu và chốt đơn ngoài giờ hành chính',
      'Tạo mã QR thương hiệu có logo gắn vào cuối video và bài viết'
    ],
    curriculum: [
      { title: 'Buổi 1: Xây dựng mồi câu Ebook & Landing Page chuyển đổi', desc: 'Thiết kế luồng tặng tài liệu và thu thập thông tin khách tiềm năng.' },
      { title: 'Buổi 2: Kết nối thanh toán VietQR tự động kích hoạt', desc: 'Hoàn thiện quy trình thu tiền & giao hàng số khép kín 24/7.' }
    ]
  }
];

const COURSE_TOPIC_FILTERS: Array<{ id: 'all' | 'xay-kenh' | 'ban-hang' | 'ai-agent' | 'free'; label: string }> = [
  { id: 'all', label: 'Tất cả khóa học' },
  { id: 'xay-kenh', label: 'Xây Kênh & Video AI' },
  { id: 'ban-hang', label: 'Marketing & Bán Hàng' },
  { id: 'ai-agent', label: 'AI Agent Automation' },
  { id: 'free', label: 'Miễn Phí 0đ' },
];

/** Storefront course card with price anchoring and dual Grid/List layout support. */
function CourseStoreCard({
  course,
  viewMode,
  onDetail,
  onEnroll,
  onAddToCart,
}: {
  course: Course;
  viewMode: 'grid' | 'list';
  onDetail: () => void;
  onEnroll: () => void;
  onAddToCart?: (course: Course) => void;
}) {
  const discountPct =
    course.originalPrice > course.price && course.price > 0
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : 0;
  const isList = viewMode === 'list';

  return (
    <div
      className={`bg-white rounded-2xl border border-[#F2D9D3] shadow-[0_8px_24px_-12px_rgba(17,24,39,0.12)] hover:border-[#D97777] hover:shadow-[0_18px_40px_-14px_rgba(196,80,80,0.26)] hover:-translate-y-1 transition-all duration-300 overflow-hidden group flex ${
        isList ? 'flex-col sm:flex-row' : 'flex-col justify-between h-full'
      }`}
    >
      {/* Thumbnail */}
      <div
        onClick={onDetail}
        className={`relative overflow-hidden bg-[#160B24] cursor-pointer shrink-0 ${
          isList ? 'sm:w-72 md:w-80 aspect-video sm:aspect-auto' : 'aspect-video w-full'
        }`}
      >
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317]/40 via-transparent to-transparent pointer-events-none" />

        
      </div>

      {/* Nội dung + Neo giá */}
      <div className={`p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 ${isList ? 'sm:flex-row sm:items-center sm:gap-6' : ''}`}>
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#C45050]">
            <GraduationCap className="w-4 h-4 shrink-0 text-[#FF914D]" />
            <span>
              {course.topic === 'ban-hang' || (course.categoryLabel && course.categoryLabel.includes('Bán Hàng'))
                ? 'Marketing & Bán Hàng'
                : course.topic === 'ai-agent' || (course.categoryLabel && course.categoryLabel.includes('Agent'))
                ? 'AI Agent Automation'
                : course.categoryLabel || 'Xây Kênh & Video AI'}
            </span>
          </div>

          <h3
            onClick={onDetail}
            className={`text-[20px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors cursor-pointer ${
              isList ? '' : 'line-clamp-2 min-h-[54px]'
            }`}
          >
            {course.title}
          </h3>

          <p className={`text-[16px] text-[#111827] leading-relaxed font-normal ${isList ? 'line-clamp-2' : 'line-clamp-2'}`}>
            {course.shortDesc}
          </p>
        </div>

        {/* Khu vực Giá & CTA */}
        <div
          className={`${
            isList
              ? 'sm:w-60 sm:border-l sm:border-dashed sm:border-[#E9C7BF] sm:pl-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-dashed border-[#E9C7BF] shrink-0'
              : 'pt-3.5 border-t border-dashed border-[#E9C7BF]'
          } space-y-3`}
        >
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-sm text-slate-400 line-through font-medium">
              {course.originalPrice.toLocaleString('vi-VN')} ₫
            </span>
            {course.price === 0 ? (
              <span className="text-[20px] font-black text-emerald-600">MIỄN PHÍ 0 ₫</span>
            ) : (
              <span className="text-[22px] font-black text-[#DC2626] tracking-tight">
                {course.price.toLocaleString('vi-VN')} ₫
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={onEnroll}
              className="py-2.5 px-3.5 sm:px-4 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              {course.price === 0 ? 'Đăng Ký Khóa Học' : 'Đăng Ký Ngay'}
            </button>
            {onAddToCart && course.price > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(course);
                }}
                className="w-10 h-10 rounded-full bg-[#FFF0ED] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shrink-0 shadow-2xs group/cart"
                title="Thêm khóa học vào giỏ hàng"
              >
                <ShoppingCart className="w-4 h-4 group-hover/cart:text-[#FF914D] transition-colors" />
              </button>
            )}
            <button
              onClick={onDetail}
              className="py-2.5 px-3 sm:px-3.5 rounded-full bg-white hover:bg-[#FFF0ED] border border-[#E9C7BF] text-[#111827] font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Xem chi tiết
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Shared 4-pillar trust strip displayed below both Courses Catalog and Single Course Page. */
function CoursesTrustStrip() {
  return (
    <div className="pt-10 pb-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        {[
          {
            icon: <Award className="w-8 h-8 sm:w-10 sm:h-10 text-[#C45050]" strokeWidth={2.2} />,
            iconBg: 'bg-gradient-to-br from-[#FFF0ED] via-[#FFE4DE] to-[#FFD5CD] border-[#F2D9D3]',
            title: 'Thực Chiến 100%',
            desc: 'Học cầm tay chỉ việc theo quy trình thực tế, áp dụng ngay vào công việc và tạo ra kết quả rõ rệt.',
          },
          {
            icon: <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-[#EA580C]" strokeWidth={2.2} />,
            iconBg: 'bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] border-[#FDBA74]',
            title: 'Kích Hoạt Tự Động',
            desc: 'Quét mã VietQR mở khóa học & tài liệu tức thì 24/7 hoàn toàn tự động không cần chờ đợi.',
          },
          {
            icon: <RefreshCw className="w-8 h-8 sm:w-10 sm:h-10 text-[#8B5CF6]" strokeWidth={2.2} />,
            iconBg: 'bg-gradient-to-br from-[#F5F3FF] via-[#EDE9FE] to-[#DDD6FE] border-[#C4B5FD]',
            title: 'Cập Nhật Liên Tục',
            desc: 'Bổ sung các AI Tool, AI Agent & bộ SKILL mới nhất liên tục trong suốt năm 2026.',
          },
          {
            icon: <Headphones className="w-8 h-8 sm:w-10 sm:h-10 text-[#16A34A]" strokeWidth={2.2} />,
            iconBg: 'bg-gradient-to-br from-[#F0FDF4] via-[#DCFCE7] to-[#BBF7D0] border-[#86EFAC]',
            title: 'Hỗ Trợ Trọn Đời',
            desc: 'Học mọi lúc trên điện thoại & máy tính, giải đáp kỹ thuật trực tiếp 1-1 qua nhóm Zalo VIP.',
          },
        ].map((trust) => (
          <div
            key={trust.title}
            className="bg-white rounded-3xl p-6 sm:p-7 border border-[#F2D9D3] shadow-[0_10px_30px_-15px_rgba(17,24,39,0.08)] hover:shadow-xl hover:border-[#D97777] transition-all duration-300 flex flex-col items-center text-center space-y-4 group hover:-translate-y-1"
          >
            <div className={`w-18 h-18 sm:w-20 sm:h-20 rounded-3xl border flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300 ${trust.iconBg}`}>
              {trust.icon}
            </div>
            <h4 className="text-[19px] sm:text-[20px] font-black text-[#111827] leading-snug">
              {trust.title}
            </h4>
            <p className="text-[14px] sm:text-[15px] text-[#4B5563] leading-relaxed font-normal">
              {trust.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Dedicated single-course detail page modeled after khoahoc24h.org with sticky checkout sidebar and LMS tabs. */
function CourseDetailPage({
  course,
  relatedCourses,
  onBack,
  onCheckout,
  onSelectCourse,
  onGoSkills,
  onGoCommunity,
  onAddToCart,
  onEnrollFree,
}: {
  course: Course;
  relatedCourses: Course[];
  onBack: () => void;
  onCheckout: (course: Course) => void;
  onSelectCourse: (course: Course) => void;
  onGoSkills: () => void;
  onGoCommunity: () => void;
  onAddToCart?: (course: Course) => void;
  onEnrollFree?: (course: Course) => void;
}) {
  const [detailTab, setDetailTab] = useState<'overview' | 'curriculum'>('overview');
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);
  const [previewLessonIdx, setPreviewLessonIdx] = useState<number | null>(null);

  const [isCourseEnrolled, setIsCourseEnrolled] = useState(false);

  useEffect(() => {
    const checkEnroll = () => {
      try {
        const purchased = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
        setIsCourseEnrolled(purchased.some((c: any) => c.id === course.id));
      } catch {}
    };
    checkEnroll();
    window.addEventListener('hoclamonline_orders_updated', checkEnroll);
    return () => window.removeEventListener('hoclamonline_orders_updated', checkEnroll);
  }, [course.id]);

  const discountPct =
    course.originalPrice > course.price && course.price > 0
      ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
      : 0;

  const totalLessons = course.curriculum.length + 5;
  const allExpanded = expandedSections[0] && expandedSections[1];

  const handleCopyCoupon = (code: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(code);
    }
    setCopiedCoupon(code);
    setTimeout(() => setCopiedCoupon(null), 2000);
  };

  const practiceLessons = [
    {
      title: `01 – Giới thiệu lộ trình & mục tiêu đạt được (${course.title})`,
      desc: 'Tổng quan hệ thống, cách học nhanh và bộ công cụ cần chuẩn bị trong 5 phút.',
      freePreview: true,
    },
    ...course.curriculum.map((c, idx) => ({
      title: `0${idx + 2} – ${c.title}`,
      desc: c.desc,
      freePreview: course.price === 0,
    })),
    {
      title: `0${course.curriculum.length + 2} – Thực hành tổng hợp & Tối ưu kết quả thực tế`,
      desc: 'Kiểm tra chất lượng đầu ra, tối ưu chuyển đổi và vận hành quy trình đều đặn.',
      freePreview: course.price === 0,
    },
  ];

  const materialLessons = [
    { title: 'Tài liệu 01 – Ebook PDF tóm tắt quy trình từng bước (bản 2026)', freePreview: course.price === 0 },
    { title: 'Tài liệu 02 – Bộ Prompt & Template SKILL.md cài sẵn 1-click', freePreview: course.price === 0 },
    { title: 'Tài liệu 03 – Checklist kiểm tra trước khi đăng video / chạy phễu', freePreview: course.price === 0 },
  ];

  return (
    <div className="bg-[#FFF0ED] min-h-screen">
      {/* HERO DARK BANNER (#0A0317) KẾ THỪA BỐ CỤC SINGLE COURSE PAGE KHOAHOC24H */}
      <section className="bg-gradient-to-br from-[#0A0317] via-[#17092E] to-[#230E3D] text-white pt-6 pb-12 lg:pb-16 relative overflow-hidden">
        <div className="absolute -top-24 right-1/4 w-96 h-96 rounded-full bg-[#FF914D]/15 blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Breadcrumb / Back Navigation */}
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300 mb-6">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#FF914D]" />
              <span>Quay lại khóa học</span>
            </button>
            <span className="text-slate-500">/</span>
            <span className="text-[#FF914D] font-semibold">{course.categoryLabel}</span>
            <span className="text-slate-500 hidden sm:inline">/</span>
            <span className="text-slate-300 truncate max-w-md hidden sm:inline">{course.title}</span>
          </div>

          {/* Left 8 cols occupy Hero while Right 4 cols are reserved for sticky overlapping card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-5">
              <h1 className="text-[28px] sm:text-[36px] lg:text-[40px] font-black text-white tracking-tight leading-[1.2]">
                {course.title}
              </h1>

              <p className="text-[16px] sm:text-[18px] text-slate-200 leading-relaxed font-normal">
                {course.shortDesc}
              </p>

              {/* Metadata Row: Thể loại & Đánh giá */}
              <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-white/15">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Thể loại
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-white">
                      {course.categoryLabel}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-[#FF914D]">
                      {course.badge || 'Thực Chiến 2026'}
                    </span>
                  </div>
                </div>

                <div className="h-10 w-px bg-white/15 hidden sm:block" />

                <div className="space-y-1.5">
                  <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                    Đánh giá
                  </div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                    <div className="flex items-center gap-0.5 text-[#FF914D]">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="w-4 h-4 fill-[#FF914D]" />
                      ))}
                    </div>
                    <span>4.9 (120+ học viên)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BODY 2 CỘT: LEFT MAIN CONTENT (8 COLS) + RIGHT STICKY CHECKOUT SIDEBAR (4 COLS OVERLAPPING HERO) */}
      <section className="py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* CỘT PHẢI STICKY TRÊN MOBILE ĐƯA LÊN ĐẦU HOẶC HIỆN TRÊN DESKTOP BÊN PHẢI */}
            <aside className="lg:col-span-4 lg:order-2 lg:-mt-64 lg:sticky lg:top-24 z-20">
              <div className="bg-white rounded-2xl border border-[#F2D9D3] shadow-[0_24px_60px_-20px_rgba(10,3,23,0.3)] overflow-hidden">
                {/* Thumbnail 1:1 / 16:10 */}
                <div className="relative aspect-[16/10] lg:aspect-[4/3] w-full overflow-hidden bg-[#160B24]">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  {course.price === 0 ? (
                    <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black shadow-md">
                      MIỄN PHÍ 0Đ
                    </span>
                  ) : (
                    discountPct > 0 && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-black shadow-md">
                        TIẾT KIỆM {discountPct}%
                      </span>
                    )
                  )}
                </div>

                {/* Pricing & Primary CTA */}
                <div className="p-6 space-y-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[16px] text-slate-400 line-through font-medium">
                      {course.originalPrice.toLocaleString('vi-VN')} ₫
                    </span>
                    {course.price === 0 ? (
                      <span className="text-[26px] font-black text-emerald-600 tracking-tight">
                        MIỄN PHÍ 0 ₫
                      </span>
                    ) : (
                      <span className="text-[28px] font-black text-[#DC2626] tracking-tight">
                        {course.price.toLocaleString('vi-VN')} ₫
                      </span>
                    )}
                  </div>

                  {/* Nút CTA Chính */}
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => {
                        if (isCourseEnrolled) {
                          setDetailTab('curriculum');
                          setPreviewLessonIdx(0);
                          document.getElementById('course-detail-tabs')?.scrollIntoView({ behavior: 'smooth' });
                          return;
                        }
                        if (course.price === 0) {
                          if (onEnrollFree) {
                            onEnrollFree(course);
                          }
                          setIsCourseEnrolled(true);
                          setDetailTab('curriculum');
                          setPreviewLessonIdx(0);
                          setTimeout(() => {
                            document.getElementById('course-detail-tabs')?.scrollIntoView({ behavior: 'smooth' });
                          }, 100);
                        } else {
                          onCheckout(course);
                        }
                      }}
                      className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-black text-[15px] sm:text-[16px] uppercase tracking-wide shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <QrCode className="w-5 h-5 shrink-0" />
                      <span>{isCourseEnrolled ? 'VÀO HỌC NGAY' : 'ĐĂNG KÝ KHÓA HỌC'}</span>
                    </button>

                    {onAddToCart && course.price > 0 && !isCourseEnrolled && (
                      <button
                        type="button"
                        onClick={() => onAddToCart(course)}
                        className="w-12 h-12 rounded-xl bg-[#FFF0ED] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 shadow-2xs group/cart"
                        title="Thêm khóa học vào giỏ hàng"
                      >
                        <ShoppingCart className="w-5 h-5 group-hover/cart:text-[#FF914D] transition-colors" />
                      </button>
                    )}
                  </div>

                  {/* Nút Tham Gia Cộng Đồng */}
                  <button
                    onClick={onGoCommunity}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0068FF] hover:bg-[#0055D4] text-white font-bold text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 shadow-xs"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Tham Gia Cộng Đồng Học Làm Online</span>
                  </button>

                  {/* Bảng Tính năng khóa học */}
                  <div className="pt-2 space-y-2.5 text-[15px] text-[#111827]">
                    <div className="font-extrabold text-[#111827] pb-1 border-b border-[#F2D9D3]">
                      Thông tin khóa học
                    </div>
                    {[
                      { label: 'Thời lượng', value: course.duration },
                      { label: 'Thời hạn', value: 'Truy cập trọn đời' },
                      { label: 'Bài giảng', value: `${totalLessons} bài + Tài liệu` },
                      { label: 'Trình độ', value: 'Người mới → Thực chiến' },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-3 py-1 border-b border-dashed border-[#F2D9D3]/80 last:border-b-0">
                        <span className="text-slate-600 font-medium">{row.label}:</span>
                        <span className="font-bold text-[#111827] text-right">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </aside>

            {/* CỘT TRÁI 8 CỘT: TABS "TỔNG QUAN" & "VÀO HỌC" */}
            <div id="course-detail-tabs" className="lg:col-span-8 lg:order-1 space-y-6">
              {/* Thanh chuyển 2 Tab giống mẫu khoahoc24h */}
              <div className="bg-white rounded-2xl border border-[#F2D9D3] grid grid-cols-2 overflow-hidden shadow-2xs">
                <button
                  onClick={() => setDetailTab('overview')}
                  className={`py-4 px-5 flex items-center justify-center gap-2 text-[16px] font-extrabold transition-all cursor-pointer border-b-3 ${
                    detailTab === 'overview'
                      ? 'border-[#C45050] text-[#C45050] bg-[#FFF8F6]'
                      : 'border-transparent text-[#111827] hover:bg-slate-50'
                  }`}
                >
                  <Bookmark className="w-4 h-4" />
                  <span>Tổng quan</span>
                </button>

                <button
                  onClick={() => setDetailTab('curriculum')}
                  className={`py-4 px-5 flex items-center justify-center gap-2 text-[16px] font-extrabold transition-all cursor-pointer border-b-3 ${
                    detailTab === 'curriculum'
                      ? 'border-[#C45050] text-[#C45050] bg-[#FFF8F6]'
                      : 'border-transparent text-[#111827] hover:bg-slate-50'
                  }`}
                >
                  <List className="w-4 h-4" />
                  <span>Vào học ({totalLessons} bài)</span>
                </button>
              </div>

              {/* TAB 1: TỔNG QUAN */}
              {detailTab === 'overview' && (
                <div className="space-y-6">
                  {/* Hộp Mục Lục */}
                  <div className="bg-white rounded-2xl border border-[#F2D9D3] p-6 shadow-xs space-y-3">
                    <h2 className="text-[20px] font-extrabold text-[#111827] flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full bg-gradient-to-b from-[#FF914D] to-[#C45050]" />
                      <span>Nội dung chính khóa học</span>
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[16px] font-semibold text-[#C45050]">
                      {[
                        { id: 'overview-highlights', label: '1. Bạn sẽ học được gì?' },
                        { id: 'overview-instructor', label: '2. Giảng viên hướng dẫn' },
                        { id: 'overview-modules', label: '3. Chi tiết nội dung đào tạo' },
                        { id: 'overview-compare', label: '4. Quyền lợi khi học tại HoclamOnline' },
                      ].map((toc) => (
                        <button
                          key={toc.id}
                          onClick={() => document.getElementById(toc.id)?.scrollIntoView({ behavior: 'smooth' })}
                          className="text-left hover:underline cursor-pointer py-1"
                        >
                          {toc.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bạn sẽ học được gì? */}
                  <div id="overview-highlights" className="bg-white rounded-2xl border border-[#F2D9D3] p-6 sm:p-8 shadow-xs space-y-4">
                    <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#111827]">
                      Bạn Sẽ Làm Được Gì Sau Khóa Học?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {course.highlights.map((hl) => (
                        <div key={hl} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3]/80">
                          <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-0.5" />
                          <span className="text-[16px] text-[#111827] leading-relaxed font-medium">{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Giảng viên hướng dẫn */}
                  <div id="overview-instructor" className="bg-white rounded-2xl border border-[#F2D9D3] p-6 sm:p-8 shadow-xs space-y-4">
                    <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#111827]">
                      Giảng Viên Đồng Hành
                    </h2>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 bg-[#FFF8F6] p-5 rounded-2xl border border-[#F2D9D3]">
                      <img
                        src="/images/hue-nguyen-portrait.jpg"
                        alt="Huệ Nguyễn"
                        className="w-20 h-20 rounded-2xl object-cover object-top shrink-0 border-2 border-[#D97777]"
                      />
                      <div className="space-y-1.5">
                        <div className="text-[20px] font-extrabold text-[#111827]">Huệ Nguyễn • Nhà Sáng Lập HoclamOnline.com</div>
                        <p className="text-[16px] text-[#111827] leading-relaxed">
                          Cựu kỹ sư kiểm thử phần mềm, chuyên gia xây dựng hệ thống Marketing Automation &amp; Đội ngũ AI Agent giúp hàng nghìn chủ shop và Creator Việt Nam tự động hóa quy trình X3 doanh số.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Chi tiết các chương */}
                  <div id="overview-modules" className="bg-white rounded-2xl border border-[#F2D9D3] p-6 sm:p-8 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#111827]">
                        Lộ Trình Đào Tạo Chi Tiết
                      </h2>
                      <button
                        onClick={() => setDetailTab('curriculum')}
                        className="text-sm font-bold text-[#C45050] hover:underline cursor-pointer"
                      >
                        Mở danh sách bài học →
                      </button>
                    </div>
                    <div className="space-y-3">
                      {course.curriculum.map((mod, idx) => (
                        <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-[#FFF8F6] border border-[#F2D9D3] space-y-1">
                          <div className="text-[18px] sm:text-[20px] font-extrabold text-[#111827]">
                            {mod.title}
                          </div>
                          <p className="text-[16px] text-[#111827] leading-relaxed">{mod.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bảng So Sánh Quyền Lợi */}
                  <div id="overview-compare" className="bg-white rounded-2xl border border-[#F2D9D3] p-6 sm:p-8 shadow-xs space-y-4">
                    <h2 className="text-[24px] sm:text-[28px] font-extrabold text-[#111827]">
                      Vì Sao Nên Học Tại HoclamOnline.com?
                    </h2>
                    <div className="rounded-2xl border border-[#F2D9D3] overflow-x-auto">
                      <table className="w-full text-left text-[16px] text-[#111827] border-collapse">
                        <thead>
                          <tr className="bg-[#FFF8F6] border-b border-[#F2D9D3] font-extrabold">
                            <th className="py-3.5 px-4">Tiêu chí</th>
                            <th className="py-3.5 px-4 border-l border-[#F2D9D3]">Tự mày mò rời rạc</th>
                            <th className="py-3.5 px-4 border-l border-[#F2D9D3] text-[#C45050]">Học tại HoclamOnline.com</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-dashed divide-[#E9C7BF]">
                          <tr>
                            <td className="py-3.5 px-4 font-bold">Chi phí đầu tư</td>
                            <td className="py-3.5 px-4 border-l border-[#F2D9D3] text-slate-500">
                              {course.originalPrice.toLocaleString('vi-VN')} ₫+
                            </td>
                            <td className="py-3.5 px-4 border-l border-[#F2D9D3] font-extrabold text-[#DC2626]">
                              {course.price === 0 ? 'MIỄN PHÍ 0 ₫' : `${course.price.toLocaleString('vi-VN')} ₫`}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-3.5 px-4 font-bold">Tài nguyên đi kèm</td>
                            <td className="py-3.5 px-4 border-l border-[#F2D9D3]">Chỉ xem lý thuyết chung chung</td>
                            <td className="py-3.5 px-4 border-l border-[#F2D9D3] font-semibold">Tặng sẵn Prompt, Template &amp; Công cụ AI</td>
                          </tr>
                          <tr>
                            <td className="py-3.5 px-4 font-bold">Thời hạn sở hữu</td>
                            <td className="py-3.5 px-4 border-l border-[#F2D9D3]">Giới hạn thời gian</td>
                            <td className="py-3.5 px-4 border-l border-[#F2D9D3] font-semibold">Học trọn đời &amp; Cập nhật liên tục 2026</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: VÀO HỌC (LMS CURRICULUM ACCORDION KẾ THỪA MẪU) */}
              {detailTab === 'curriculum' && (
                <div className="bg-white rounded-2xl border border-[#F2D9D3] p-6 sm:p-7 shadow-xs space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F2D9D3]">
                    <div className="text-[16px] font-bold text-[#111827]">
                      2 Chương • {totalLessons} Bài học • Truy cập trọn đời
                    </div>
                    <button
                      onClick={() =>
                        setExpandedSections({
                          0: !allExpanded,
                          1: !allExpanded,
                        })
                      }
                      className="text-xs sm:text-sm font-black uppercase tracking-wide text-[#C45050] hover:underline cursor-pointer"
                    >
                      {allExpanded ? 'THU GỌN DANH SÁCH' : 'MỞ RỘNG DANH SÁCH'}
                    </button>
                  </div>

                  {/* Chương 01 */}
                  <div className="rounded-2xl border border-[#F2D9D3] overflow-hidden">
                    <button
                      onClick={() => setExpandedSections((p) => ({ ...p, 0: !p[0] }))}
                      className="w-full px-5 py-4 bg-[#FFF8F6] flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[18px] font-extrabold text-[#111827]">
                        {expandedSections[0] ? <ChevronUp className="w-5 h-5 text-[#FF914D]" /> : <ChevronDown className="w-5 h-5 text-[#FF914D]" />}
                        <span>01 - Nội dung thực hành chi tiết</span>
                      </span>
                      <span className="text-sm font-black text-[#FF914D]">{practiceLessons.length} bài</span>
                    </button>

                    {expandedSections[0] && (
                      <div className="divide-y divide-[#F2D9D3]/70">
                        {practiceLessons.map((les, idx) => {
                          const isUnlocked = isCourseEnrolled || les.freePreview;
                          return (
                            <div key={idx}>
                              <button
                                onClick={() => {
                                  if (isUnlocked) {
                                    setPreviewLessonIdx(previewLessonIdx === idx ? null : idx);
                                  } else {
                                    onCheckout(course);
                                  }
                                }}
                                className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FFF8F6]/70 transition-colors cursor-pointer"
                              >
                                <span className="flex items-center gap-3 min-w-0">
                                  <PlayCircle className={`w-4 h-4 shrink-0 ${isUnlocked ? 'text-emerald-600' : 'text-[#FF914D]'}`} />
                                  <span className="text-[16px] font-medium text-[#111827] truncate">{les.title}</span>
                                </span>
                                {isUnlocked ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 shrink-0">
                                    <Unlock className="w-3.5 h-3.5" />
                                    <span>{isCourseEnrolled ? 'Vào học' : 'Xem trước'}</span>
                                  </span>
                                ) : (
                                  <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                              </button>

                              {previewLessonIdx === idx && isUnlocked && (
                                <div className="px-5 pb-5 pt-2 bg-[#FFF8F6] text-[15px] text-[#111827] border-t border-dashed border-[#E9C7BF] space-y-3">
                                  <div className="aspect-video w-full max-w-2xl rounded-xl overflow-hidden bg-black shadow-md border border-[#F2D9D3] relative group">
                                    <iframe
                                      src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0"
                                      title={les.title}
                                      className="w-full h-full"
                                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                      allowFullScreen
                                    />
                                  </div>
                                  <div>
                                    <strong className="text-[#C45050]">Nội dung đào tạo thực chiến:</strong> {les.desc}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Chương 02 */}
                  <div className="rounded-2xl border border-[#F2D9D3] overflow-hidden">
                    <button
                      onClick={() => setExpandedSections((p) => ({ ...p, 1: !p[1] }))}
                      className="w-full px-5 py-4 bg-[#FFF8F6] flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[18px] font-extrabold text-[#111827]">
                        {expandedSections[1] ? <ChevronUp className="w-5 h-5 text-[#FF914D]" /> : <ChevronDown className="w-5 h-5 text-[#FF914D]" />}
                        <span>02 - Tài liệu, Ebook &amp; Bộ Prompt đính kèm</span>
                      </span>
                      <span className="text-sm font-black text-[#FF914D]">{materialLessons.length} file</span>
                    </button>

                    {expandedSections[1] && (
                      <div className="divide-y divide-[#F2D9D3]/70">
                        {materialLessons.map((mat, idx) => {
                          const isUnlocked = isCourseEnrolled || mat.freePreview;
                          return (
                            <div
                              key={idx}
                              onClick={() => {
                                if (!isUnlocked) {
                                  onCheckout(course);
                                } else {
                                  window.open('https://drive.google.com', '_blank');
                                }
                              }}
                              className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FFF8F6]/70 cursor-pointer"
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <FileText className={`w-4 h-4 shrink-0 ${isUnlocked ? 'text-emerald-600' : 'text-[#FF914D]'}`} />
                                <span className="text-[16px] font-medium text-[#111827] truncate">{mat.title}</span>
                              </span>
                              {isUnlocked ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 shrink-0">
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Tải tài liệu</span>
                                </span>
                              ) : (
                                <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* KHÓA HỌC LIÊN QUAN + TRUST BAR BÊN DƯỚI */}
          <div className="mt-16 space-y-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[28px] sm:text-[36px] font-extrabold text-[#111827] flex items-center gap-3">
                  <span className="w-1.5 h-8 rounded-full bg-gradient-to-b from-[#FF914D] to-[#C45050]" />
                  <span>Khóa Học Có Thể Bạn Quan Tâm</span>
                </h2>
                <button
                  onClick={onBack}
                  className="text-sm font-bold text-[#C45050] hover:underline cursor-pointer shrink-0"
                >
                  Xem tất cả →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {relatedCourses.slice(0, 3).map((rel) => (
                  <CourseStoreCard
                    key={rel.id}
                    course={rel}
                    viewMode="grid"
                    onDetail={() => onSelectCourse(rel)}
                    onEnroll={() => {
                      if (rel.price === 0) {
                        if (onEnrollFree) {
                          onEnrollFree(rel);
                        } else {
                          onCheckout(rel);
                        }
                      } else {
                        onCheckout(rel);
                      }
                    }}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            </div>

            <CoursesTrustStrip />
          </div>
        </div>
      </section>
    </div>
  );
}

// --- DỮ LIỆU TIN TỨC & BÀI VIẾT BLOG HOCLAMONLINE (PHÂN CHUYÊN MỤC CHUẨN 3 KHỐI) ---
export interface BlogPost {
  id: string;
  title: string;
  category: 'Bản tin AI' | 'Kiến Thức Chia Sẻ' | 'Hướng Dẫn Cách Làm';
  subCategory?: string;
  readTime: string;
  date: string;
  timeAgo: string;
  relatedCount: number;
  isHot?: boolean;
  author: string;
  summary: string;
  image: string;
  cover_image?: string;
  thumbnail?: string;
  db_id?: string;
  slug?: string;
  views: number;
  tags: string[];
  contentParagraphs: string[];
  content?: string;
}

export const BLOG_POSTS: BlogPost[] = [
  // ==========================================
  // KHỐI 1: BẢN TIN AI (8 BÀI VIẾT XU HƯỚNG MỚI)
  // ==========================================
  {
    id: 'ai-1',
    title: 'Bí Quyết Giữ Chân Người Xem 3 Giây Đầu Khiến Video TikTok Đạt Triệu View Tự Nhiên',
    category: 'Bản tin AI',
    subCategory: 'Nghiên Cứu & Quét Xu Hướng',
    readTime: '6 phút đọc',
    date: '12/11/2026',
    timeAgo: '15 phút trước',
    relatedCount: 21,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Phân tích 5 công thức mở đầu gây tò mò đã được kiểm chứng trên hàng trăm kênh bán hàng thực chiến, kết hợp công cụ Viết Tiêu Đề Viral Giật Tít giúp tăng CTR hơn 320%.',
    image: '/images/skill-char-video.jpg',
    views: 8940,
    tags: ['AffiliacteMarketing', 'lamvideoai', 'editvideotudong', 'AI Agent 2026'],
    contentParagraphs: [
      '3 giây đầu tiên quyết định đến 80% khả năng video có được thuật toán tiếp tục phân phối lên xu hướng hay không. Khi người xem lướt qua hàng trăm video mỗi ngày, một lời mở đầu mơ hồ sẽ khiến họ rời đi ngay lập tức.',
      'Tại Học Làm Online, công thức "Nỗi Đau + Con Số Tương Phản + Giới Hạn Thời Gian" đã giúp các kênh học viên đạt tỷ lệ giữ chân trên 65% ở giây thứ 5. Kết hợp cùng âm thanh Whoosh cắt cảnh dứt khoát, video được thuật toán đánh giá là nội dung giữ chân cao và đẩy vào luồng đề xuất tự nhiên.',
      'Bạn có thể dùng công cụ Viết Tiêu Đề Viral Giật Tít trong Kho Công Cụ để tạo nhanh 5 mẫu hook giật gân chỉ trong 3 giây trước khi bấm máy hoặc tạo video bằng AI.',
    ],
  },
  {
    id: 'ai-2',
    title: 'Làn Sóng AI Agent 2026: Doanh Nghiệp Nhỏ Vận Hành Không Cần Đội Ngũ Nhân Sự Cồng Kềnh',
    category: 'Bản tin AI',
    subCategory: 'Xu Hướng Công Nghệ 2026',
    readTime: '7 phút đọc',
    date: '12/11/2026',
    timeAgo: '45 phút trước',
    relatedCount: 16,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Thay vì dùng chatbot thụ động, các AI Agent tự chủ năm 2026 có thể tự động phối hợp quét từ khóa, tạo video và chốt đơn 24/7 với chi phí quỹ lương 0đ.',
    image: '/images/blog-ai-agent-system.jpg',
    views: 7420,
    tags: ['AI Agent 2026', 'lamvideoai', 'editvideotudong'],
    contentParagraphs: [
      'Năm 2026 đánh dấu bước ngoặt khi trí tuệ nhân tạo chuyển mình từ mô hình hỗ trợ trả lời văn bản sang các đặc vụ tự hành (Agentic AI) có khả năng tự phối hợp làm việc theo chuỗi mắt xích hoàn chỉnh.',
      'Mô hình 4 trợ lý AI tại Học Làm Online giúp chủ shop vừa và nhỏ tiết kiệm hàng chục triệu tiền quỹ lương mỗi tháng: từ khâu nghiên cứu ngách, viết kịch bản, dựng video đến gửi mã QR thu tiền tự động.',
    ],
  },
  {
    id: 'ai-3',
    title: 'OpenAI & Google Cập Nhật Thuật Toán Mới: Đánh Giá Video Bán Hàng Tạo Bởi AI Ra Sao?',
    category: 'Bản tin AI',
    subCategory: 'Thuật Toán & Đề Xuất',
    readTime: '5 phút đọc',
    date: '12/11/2026',
    timeAgo: '2 giờ trước',
    relatedCount: 14,
    isHot: true,
    author: 'Ban Biên Tập HLO',
    summary: 'Những tiêu chuẩn vàng giúp video do AI tạo ra vẫn được các nền tảng TikTok, Shorts và Reels phân phối mạnh mẽ mà không bị bóp tương tác.',
    image: '/images/course-seo-youtube.jpg',
    views: 6150,
    tags: ['Xây Kênh SEO', 'lamvideoai', 'AffiliacteMarketing'],
    contentParagraphs: [
      'Các thuật toán nền tảng năm 2026 không cấm nội dung AI, nhưng họ ưu tiên các video cung cấp giá trị thực, có phụ đề đồng bộ, hình ảnh chân thực và âm thanh tương tác cao.',
      'Để tránh bị đánh dấu nội dung spam, người sáng tạo cần thêm yếu tố con người vào phần mở đầu và kết hợp kho mã màu nhận diện thương hiệu nhất quán.',
    ],
  },
  {
    id: 'ai-4',
    title: 'Shopee & TikTok Shop Đua Nhau Tích Hợp AI Video Vào Đề Xuất Sản Phẩm',
    category: 'Bản tin AI',
    subCategory: 'Thương Mại Trực Tuyến',
    readTime: '6 phút đọc',
    date: '11/11/2026',
    timeAgo: '3 giờ trước',
    relatedCount: 19,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Tính năng tự động tạo video review và gắn thẻ giỏ hàng đang thay đổi hoàn toàn cuộc chơi bán hàng trực tuyến của các nhà bán hàng nhỏ lẻ.',
    image: '/images/blog-video-automation.jpg',
    views: 5880,
    tags: ['AffiliacteMarketing', 'editvideotudong', 'lamvideoai'],
    contentParagraphs: [
      'Cuộc đua sàn thương mại điện tử hiện nay không còn là ai có nhiều sản phẩm hơn, mà là ai có nhiều nội dung video gắn giỏ hàng hơn để giữ chân người mua sắm.',
      'Các shop áp dụng quy trình sản xuất video AI hàng loạt đang chiếm lĩnh hơn 70% lượng hiển thị tự nhiên trong các đợt flash sale lớn.',
    ],
  },
  {
    id: 'ai-5',
    title: 'DeepSeek & Cuộc Cách Mạng Mô Hình AI Mã Nguồn Mở Cho Nhà Bán Hàng Việt Nam',
    category: 'Bản tin AI',
    subCategory: 'Công Nghệ Thực Chiến',
    readTime: '5 phút đọc',
    date: '11/11/2026',
    timeAgo: '5 giờ trước',
    relatedCount: 8,
    author: 'Ban Biên Tập HLO',
    summary: 'Sự bùng nổ của các mô hình AI mã nguồn mở chi phí siêu rẻ giúp người kinh doanh online tự động hóa toàn bộ quy trình mà không tốn phí hàng tháng.',
    image: '/images/agent-1-researcher.jpg',
    views: 4720,
    tags: ['AI Agent 2026', 'SKILL.md'],
    contentParagraphs: [
      'Chi phí ứng dụng AI đang giảm về gần bằng 0 nhờ các mô hình suy luận mã nguồn mở tiên tiến, cho phép xử lý văn bản tiếng Việt cực kỳ tự nhiên và sắc sảo.',
      'Chủ shop chỉ cần nạp tệp SKILL.md đã cấu hình sẵn là có thể biến máy tính hoặc điện thoại thành một cỗ máy sản xuất nội dung chuyên nghiệp.',
    ],
  },
  {
    id: 'ai-6',
    title: 'Top 5 Xu Hướng Tiếp Thị Tự Động Định Hình Thương Mại Số Năm 2026',
    category: 'Bản tin AI',
    subCategory: 'Báo Cáo Toàn Cầu',
    readTime: '7 phút đọc',
    date: '10/11/2026',
    timeAgo: '1 ngày trước',
    relatedCount: 12,
    author: 'Huệ Nguyễn AI',
    summary: 'Báo cáo từ các chuyên gia hàng đầu về phễu bán hàng thông minh, video ngắn tương tác và chăm sóc khách hàng tự động đa kênh 24/7.',
    image: '/images/slide-ai-agent-workflow.png',
    views: 5230,
    tags: ['AI Agent 2026', 'AffiliacteMarketing'],
    contentParagraphs: [
      'Năm xu hướng bao gồm: video dọc chuẩn SEO ngắn dưới 45 giây, phễu chuyển đổi qua tài liệu Lead Magnet, thanh toán tức thì bằng VietQR, tối ưu hóa từ khóa tìm kiếm AI và nhân vật đại diện số hóa.',
    ],
  },
  {
    id: 'ai-7',
    title: 'Doanh Số Livestream Ảo AI Đạt Kỷ Lục Mới: Tương Lai Của Bán Hàng Xuyên Đêm',
    category: 'Bản tin AI',
    subCategory: 'Livestream Tự Động',
    readTime: '6 phút đọc',
    date: '10/11/2026',
    timeAgo: '1 ngày trước',
    relatedCount: 10,
    author: 'Studio Design HLO',
    summary: 'Người mẫu AI có thể nói tiếng Việt trôi chảy, tương tác giải đáp câu hỏi của người xem và gắn link sản phẩm liên tục suốt 24 giờ.',
    image: '/images/skill-char-main.jpg',
    views: 6310,
    tags: ['lamvideoai', 'editvideotudong'],
    contentParagraphs: [
      'Việc livestream liên tục giúp các shop gom trọn vẹn tệp khách hàng cú đêm và sáng sớm mà không làm hao tổn sức lực của nhân sự bán hàng thực tế.',
    ],
  },
  {
    id: 'ai-8',
    title: 'Báo Cáo Mới: 72% Nhà Sáng Tạo Video Dùng AI Đã Tăng Trưởng Gấp Đôi Lượt Xem Tự Nhiên',
    category: 'Bản tin AI',
    subCategory: 'Số Liệu Thị Trường',
    readTime: '4 phút đọc',
    date: '09/11/2026',
    timeAgo: '2 ngày trước',
    relatedCount: 9,
    author: 'Huệ Nguyễn AI',
    summary: 'Khảo sát trên 1.200 kênh bán hàng cho thấy những kênh áp dụng kịch bản AI và hiệu ứng âm thanh chuẩn có tỷ lệ giữ chân người xem cao hơn 2.8 lần.',
    image: '/images/sales-dashboard.jpg',
    views: 4560,
    tags: ['Xây Kênh SEO', 'lamvideoai'],
    contentParagraphs: [
      'Dữ liệu thực tế chứng minh việc chuẩn hóa quy trình kịch bản và tối ưu âm thanh chuyển cảnh giúp thuật toán phân loại đúng đối tượng khách mua hàng nhanh chóng.',
    ],
  },

  // ==================================================
  // KHỐI 2: KIẾN THỨC CHIA SẺ (8 BÀI VIẾT TƯ DUY & CASE STUDY)
  // ==================================================
  {
    id: 'kt-1',
    title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent Tự Động Hóa Kinh Doanh Online Từ A-Z',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Chiến Lược Tự Động Hóa',
    readTime: '6 phút đọc',
    date: '12/11/2026',
    timeAgo: '18 phút trước',
    relatedCount: 12,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Hướng dẫn chi tiết cách thiết lập 4 trợ lý AI Agent phối hợp nhịp nhàng: từ quét từ khóa ngách, viết kịch bản, sản xuất video ngắn hàng loạt đến vận hành phễu bán hàng tự động 24/7.',
    image: '/images/blog-ai-agent-system.jpg',
    views: 8450,
    tags: ['AI Agent 2026', 'AffiliacteMarketing', 'lamvideoai'],
    contentParagraphs: [
      'Thay vì tự tay sao chép câu lệnh qua lại giữa nhiều công cụ AI rời rạc trong năm 2025, xu hướng Agentic AI năm 2026 cho phép chủ shop và doanh nghiệp vừa và nhỏ giao một mục tiêu duy nhất để cả đội ngũ trợ lý ảo phối hợp hoàn thành.',
      'Tại Học Làm Online, quy trình 4 AI Agent cốt lõi gồm: Researcher Agent quét xu hướng và từ khóa có sức mua cao; Copywriter Agent viết kịch bản chuẩn hook 3 giây; Producer Agent dựng video dọc kèm phụ đề karaoke và giọng đọc AI; cuối cùng là Sales Funnel Agent tự động tư vấn và gửi mã thanh toán VietQR 24/7.',
      'Điểm mạnh lớn nhất của hệ thống là không đòi hỏi kiến thức lập trình. Toàn bộ cấu hình đã được đóng gói thành các tệp SKILL.md và công cụ chạy trực tiếp trên trình duyệt, giúp người mới tiết kiệm tới 90% thời gian vận hành mỗi ngày.',
    ],
  },
  {
    id: 'kt-2',
    title: 'Case Study: Vận Hành Đội Ngũ AI Agent Sản Xuất 30 Video/Tháng Chi Phí 0đ',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Case Study Thực Chiến',
    readTime: '8 phút đọc',
    date: '12/11/2026',
    timeAgo: '1 giờ trước',
    relatedCount: 9,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Thực tế ứng dụng Copywriter Agent và Producer Agent để tự động hóa toàn bộ quy trình làm video ngắn CapCut, thu hút hơn 500.000 lượt xem tự nhiên mỗi tuần mà không cần thuê đội ngũ media đắt đỏ.',
    image: '/images/blog-video-automation.jpg',
    views: 9350,
    tags: ['lamvideoai', 'editvideotudong', 'AffiliacteMarketing'],
    contentParagraphs: [
      'Chi phí thuê một nhân sự quay dựng chuyên nghiệp thường dao động từ 15 đến 30 triệu đồng mỗi tháng nhưng năng suất tối đa chỉ đạt 15–20 video. Với quy trình Agent tự động tại Học Làm Online, một chủ shop hoàn toàn có thể tự sản xuất 30 video ngắn chỉ trong vài giờ cuối tuần.',
      'Bí quyết nằm ở việc chuẩn hóa bố cục kịch bản 3 phần: Hook giữ chân 3 giây đầu đánh thẳng vào nỗi đau người xem, phần thân trình bày bằng chứng thực tế kèm hình ảnh trực quan, và lời kêu gọi CTA tự nhiên dẫn về giỏ hàng hoặc Ebook quà tặng.',
      'Khi kết hợp kho hiệu ứng âm thanh thịnh hành (Whoosh, ASMR, Ting chốt đơn) đúng giây chuyển cảnh, tỷ lệ xem hết video tăng gấp 2.4 lần và giúp thuật toán TikTok, Reels phân phối hoàn toàn miễn phí.',
    ],
  },
  {
    id: 'kt-3',
    title: 'Xu Hướng Kiếm Tiền Affiliate Shopee & TikTok Shop 2026: Làm Content Không Lộ Mặt',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Mô Hình Kiếm Tiền',
    readTime: '6 phút đọc',
    date: '11/11/2026',
    timeAgo: '4 giờ trước',
    relatedCount: 14,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Lộ trình cho nhân viên văn phòng và mẹ bỉm sữa xây dựng thu nhập tay trái bền vững nhờ ứng dụng công cụ AI sản xuất video review sản phẩm chất lượng cao.',
    image: '/images/course-seo-youtube.jpg',
    views: 7890,
    tags: ['AffiliacteMarketing', 'lamvideoai', 'Xây Kênh SEO'],
    contentParagraphs: [
      'Năm 2026 đánh dấu sự lên ngôi của các kênh review sản phẩm thông minh không cần quay mặt trực tiếp nhưng vẫn đạt độ tin cậy cao nhờ hình ảnh chân thực, giọng đọc tự nhiên và thông số so sánh rõ ràng.',
      'Bằng cách tận dụng trọn bộ 9 công cụ miễn phí cùng khóa Tiếp Thị Liên Kết Từ A-Z, người mới có thể nhanh chóng thử nghiệm nhiều ngách sản phẩm và nhân bản quy trình khi thấy ra đơn đều đặn.',
    ],
  },
  {
    id: 'kt-4',
    title: 'Tâm Lý Học Giữ Chân Khách Hàng: 3 Yếu Tố Khiến Khách Bấm Mua Ngay Sau Khi Xem Video',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Tâm Lý Bán Hàng',
    readTime: '5 phút đọc',
    date: '11/11/2026',
    timeAgo: '6 giờ trước',
    relatedCount: 11,
    author: 'Huệ Nguyễn AI',
    summary: 'Khám phá bí mật kích hoạt cảm xúc mua hàng tức thì: nỗi đau cấp bách, giải pháp đơn giản và sự tin cậy từ những dẫn chứng thực tế trên video ngắn.',
    image: '/images/course-featured-vn.jpg',
    views: 5410,
    tags: ['AffiliacteMarketing', 'Xây Kênh SEO'],
    contentParagraphs: [
      'Khách hàng không mua tính năng của sản phẩm, họ mua cảm giác an tâm và tương lai tốt đẹp mà giải pháp đó mang lại cho họ sau khi xem xong video.',
    ],
  },
  {
    id: 'kt-5',
    title: 'Chiến Lược Xây Kênh Bán Hàng Đa Nền Tảng Tự Động: Không Bị Phụ Thuộc Thuật Toán',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Chiến Lược Đa Kênh',
    readTime: '7 phút đọc',
    date: '10/11/2026',
    timeAgo: '1 ngày trước',
    relatedCount: 13,
    author: 'Huệ Nguyễn AI',
    summary: 'Cách phân phối 1 video gốc sang cả 4 nền tảng TikTok, Facebook Reels, YouTube Shorts và Instagram Reels giúp nhân 4 lần lượng khách tiềm năng.',
    image: '/images/course-ai-agent-team.jpg',
    views: 6180,
    tags: ['Xây Kênh SEO', 'lamvideoai'],
    contentParagraphs: [
      'Không bao giờ bỏ tất cả trứng vào một giỏ. Tự động hóa đăng tải đa kênh giúp bạn sở hữu lượng traffic đa chiều bền vững trước mọi đợt quét của thuật toán.',
    ],
  },
  {
    id: 'kt-6',
    title: 'Tư Duy Đóng Gói Kỹ Năng Thành Bộ Quy Trình SKILL Tự Vận Hành Cho Doanh Nghiệp',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Chuẩn Hóa Quy Trình',
    readTime: '6 phút đọc',
    date: '10/11/2026',
    timeAgo: '1 ngày trước',
    relatedCount: 8,
    author: 'Ban Biên Tập HLO',
    summary: 'Biến những kinh nghiệm bán hàng phức tạp thành câu lệnh SKILL.md chuẩn hóa giúp bất kỳ nhân sự nào cũng làm ra kết quả đồng đều xuất sắc.',
    image: '/images/skill-char-agent.jpg',
    views: 4890,
    tags: ['SKILL.md', 'AI Agent 2026'],
    contentParagraphs: [
      'Một quy trình SKILL.md chuẩn hóa bao gồm ngữ cảnh, quy định cấm, tiêu chuẩn đầu ra và các bước kiểm thử giúp AI xuất bản tài liệu đạt chất lượng 10/10.',
    ],
  },
  {
    id: 'kt-7',
    title: '5 Sai Lầm Phổ Biến Khiến Chủ Shop Làm Video Hàng Loạt Nhưng Không Ra Đơn Hàng',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Phân Tích Lỗi Sai',
    readTime: '5 phút đọc',
    date: '09/11/2026',
    timeAgo: '2 ngày trước',
    relatedCount: 15,
    author: 'Huệ Nguyễn AI',
    summary: 'Chỉ ra nguyên nhân vì sao video nhiều view nhưng không có người mua: chọn sai ngách, thiếu lời kêu gọi hành động hoặc không có phễu hứng data.',
    image: '/images/pain-1-vn.jpg',
    views: 7120,
    tags: ['AffiliacteMarketing', 'Xây Kênh SEO'],
    contentParagraphs: [
      'Lượt xem chỉ là con số vanity nếu không chuyển đổi thành danh sách liên hệ hay đơn hàng. Cần xây dựng lời mời nhận Ebook giá trị ở cuối mỗi video.',
    ],
  },
  {
    id: 'kt-8',
    title: 'Nghệ Thuật Viết Kịch Bản Chuyển Đổi Cao: Dẫn Dắt Từ Nỗi Đau Đến Quyết Định Mua',
    category: 'Kiến Thức Chia Sẻ',
    subCategory: 'Kịch Bản Bán Hàng',
    readTime: '6 phút đọc',
    date: '09/11/2026',
    timeAgo: '2 ngày trước',
    relatedCount: 10,
    author: 'Huệ Nguyễn AI',
    summary: 'Mô hình kịch bản PAS (Problem - Agitate - Solution) kết hợp các kỹ thuật giật tít hiện đại giúp tỷ lệ bấm link sản phẩm tăng vượt trội.',
    image: '/images/agent-2-copywriter.jpg',
    views: 5930,
    tags: ['lamvideoai', 'AffiliacteMarketing'],
    contentParagraphs: [
      'Cấu trúc kịch bản chặt chẽ đánh thức sự chú ý của khách hàng ngay giây đầu tiên, mở rộng nỗi đau và đưa ra sản phẩm như chiếc phao cứu sinh duy nhất.',
    ],
  },

  // ========================================================
  // KHỐI 3: HƯỚNG DẪN CÁCH LÀM (8 BÀI VIẾT HƯỚNG DẪN TỪNG BƯỚC)
  // ========================================================
  {
    id: 'hd-1',
    title: 'Hướng Dẫn Dùng File SKILL.md Dán Trực Tiếp Vào ChatGPT, Claude & Gemini Trong 30 Giây',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Thực Hành Cầm Tay Chỉ Việc',
    readTime: '4 phút đọc',
    date: '12/11/2026',
    timeAgo: '2 giờ trước',
    relatedCount: 15,
    isHot: true,
    author: 'Ban Biên Tập HLO',
    summary: 'Chỉ cần một tệp SKILL.md đóng gói sẵn tư duy chuyên gia, bạn có thể biến mọi chatbot AI miễn phí thành nhân sự thiết kế ảnh thương hiệu hoặc biên kịch triệu view ngay trên điện thoại.',
    image: '/images/skill-char-main.jpg',
    views: 9120,
    tags: ['SKILL.md', 'AI Agent 2026', 'editvideotudong'],
    contentParagraphs: [
      'Khác với những câu lệnh prompt ngắn ngủi dễ cho ra kết quả chung chung, file SKILL.md định nghĩa rõ vai trò, tiêu chuẩn đầu ra, các bước kiểm tra và ràng buộc định dạng giúp AI làm việc có kỷ luật như nhân viên chính thức.',
      'Bạn chỉ cần vào mục SKILL trên Hoclamonline.com, chọn nhóm kỹ năng phù hợp, sao chép hoặc tải file .md rồi dán vào khung chat cùng ảnh tham chiếu sản phẩm của bạn.',
      'Giải pháp này chạy mượt mà trên cả máy tính lẫn điện thoại mà không yêu cầu cài đặt môi trường lập trình phức tạp.',
    ],
  },
  {
    id: 'hd-2',
    title: 'Tích Hợp Sales Funnel Agent: Cỗ Máy Chăm Sóc & Chốt Đơn 24/7 Qua VietQR',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Tự Động Hóa Thanh Toán',
    readTime: '5 phút đọc',
    date: '12/11/2026',
    timeAgo: '3 giờ trước',
    relatedCount: 18,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Quy trình từng bước kích hoạt trợ lý Sales Funnel Agent tự động phản hồi khách hàng đa kênh, dẫn dắt vào phễu, tạo mã QR ngân hàng thanh toán tự động và kích hoạt đơn hàng ngay lập tức.',
    image: '/images/blog-sales-funnel-vietqr.jpg',
    views: 8290,
    tags: ['AffiliacteMarketing', 'AI Agent 2026'],
    contentParagraphs: [
      'Đa số chủ shop online bỏ lỡ tới 40% đơn hàng tiềm năng ngoài khung giờ hành chính vì không kịp trả lời tin nhắn vào ban đêm hoặc cuối tuần. Phễu bán hàng khép kín gắn VietQR giải quyết triệt để điểm nghẽn này.',
      'Khách hàng sau khi xem video ngắn sẽ bấm vào đường dẫn nhận Ebook hoặc bộ công cụ miễn phí. Hệ thống lập tức ghi nhận thông tin, gửi quà tặng và giới thiệu lộ trình nâng cấp phù hợp kèm mã QR chuyển khoản có sẵn nội dung đơn hàng.',
      'Ngay khi giao dịch hoàn tất, tài khoản học viên và quyền tải tài liệu được kích hoạt tự động trong vòng vài giây, tạo trải nghiệm mua sắm mượt mà như các sàn thương mại điện tử lớn.',
    ],
  },
  {
    id: 'hd-3',
    title: 'Tách Nền Ảnh Sản Phẩm Không Viền Lem & Phối Bộ 10 Poster Quảng Cáo Chỉ Với 1 Click',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Thiết Kế Hình Ảnh AI',
    readTime: '4 phút đọc',
    date: '11/11/2026',
    timeAgo: '5 giờ trước',
    relatedCount: 8,
    author: 'Studio Design HLO',
    summary: 'Không cần biết Photoshop phức tạp, chủ shop Shopee và TikTok Shop vẫn có thể xuất ảnh PNG trong suốt sắc nét và phối bộ 10 poster quảng cáo đồng nhất màu thương hiệu.',
    image: '/images/tool-cutout-product.jpg',
    views: 6680,
    tags: ['editvideotudong', 'lamvideoai'],
    contentParagraphs: [
      'Hình ảnh sản phẩm chuyên nghiệp quyết định tỷ lệ bấm xem hàng trên các sàn thương mại điện tử. Công cụ Tách Nền Ảnh trên HoclamOnline xử lý sạch viền lem màu nền cũ quanh chai lọ, quần áo và tóc con.',
      'Sau khi có ảnh chủ thể nền trong suốt, bạn chỉ cần kết hợp bảng mã màu trích xuất sẵn để tạo ra loạt ảnh bìa khuyến mãi đồng bộ nhận diện thương hiệu trong vài phút.',
    ],
  },
  {
    id: 'hd-4',
    title: 'Hướng Dẫn Từng Bước Dựng Video Tự Động Bằng CapCut PC Kết Hợp Giọng Đọc AI Tiếng Việt',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Sản Xuất Video Ngắn',
    readTime: '6 phút đọc',
    date: '11/11/2026',
    timeAgo: '6 giờ trước',
    relatedCount: 12,
    isHot: true,
    author: 'Huệ Nguyễn AI',
    summary: 'Các bước nhập file kịch bản, tạo giọng đọc AI truyền cảm, tự động tạo phụ đề karaoke chuyển động và gắn hiệu ứng âm thanh chỉ trong 5 phút.',
    image: '/images/slide-ai-video-creator.jpg',
    views: 8740,
    tags: ['lamvideoai', 'editvideotudong'],
    contentParagraphs: [
      'Quy trình dựng video chuẩn gồm 4 bước: nạp kịch bản vào CapCut, chọn giọng đọc tiếng Việt truyền cảm, tạo tự động phụ đề chuyển động vàng nổi bật và chèn âm thanh chuyển cảnh.',
    ],
  },
  {
    id: 'hd-5',
    title: 'Tạo Phễu Ebook Quà Tặng Thu Hút 1.800+ Khách Hàng Tiềm Năng Không Cần Chạy Ads',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Thu Hút Khách Hàng 0đ',
    readTime: '7 phút đọc',
    date: '10/11/2026',
    timeAgo: '1 ngày trước',
    relatedCount: 11,
    author: 'Huệ Nguyễn AI',
    summary: 'Cách thiết kế Lead Magnet giá trị cao, gắn lời kêu gọi tự nhiên cuối mỗi video ngắn để thu thập danh sách khách hàng chủ động quan tâm mỗi ngày.',
    image: '/images/sales-dashboard.jpg',
    views: 5940,
    tags: ['AffiliacteMarketing', 'SKILL.md'],
    contentParagraphs: [
      'Chạy quảng cáo ngày càng đắt đỏ khiến biên lợi nhuận của nhiều shop bị thu hẹp. Thay vào đó, xây dựng tài liệu quà tặng Ebook hoặc Checklist giải quyết đúng một vấn đề nhức nhối của khách hàng giúp bạn sở hữu nguồn data chất lượng với chi phí 0đ.',
      'Mỗi người nhận quà qua Zalo hoặc Email sẽ được chăm sóc tự động theo kịch bản giá trị trước khi nhận lời mời tham gia khóa học hoặc mua sản phẩm chủ lực.',
    ],
  },
  {
    id: 'hd-6',
    title: 'Phân Tích Từ Khóa Ngách Bằng Researcher Agent: Cách Tìm Chủ Đề Ra Đơn Cao',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Nghiên Cứu Từ Khóa SEO',
    readTime: '5 phút đọc',
    date: '10/11/2026',
    timeAgo: '1 ngày trước',
    relatedCount: 7,
    author: 'Ban Biên Tập HLO',
    summary: 'Tránh sai lầm làm video hàng loạt nhưng sai tệp khách mua hàng. Dùng Researcher Agent tìm bộ 30 từ khóa tìm kiếm dài đánh trúng nhu cầu mua ngay.',
    image: '/images/agent-1-researcher.jpg',
    views: 5120,
    tags: ['Xây Kênh SEO', 'AI Agent 2026'],
    contentParagraphs: [
      'Nhiều kênh có hàng chục nghìn lượt xem nhưng không ra đơn hàng vì làm nội dung giải trí chung chung. Researcher Agent giải quyết vấn đề này bằng cách ưu tiên nhóm từ khóa tìm kiếm có ý định mua hàng cao.',
      'Chỉ với 30 giây nhập ngành hàng mục tiêu, hệ thống xuất sẵn bảng kế hoạch 30 chủ đề chia đều cho 3 tuyến nội dung: giáo dục nỗi đau, bằng chứng thực tế và chào hàng trực tiếp.',
    ],
  },
  {
    id: 'hd-7',
    title: 'Cách Tối Ưu Âm Thanh Chuyển Cảnh ASMR, Whoosh & Ting Chốt Đơn Cho Video Ngắn',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Hiệu Ứng Âm Thanh',
    readTime: '4 phút đọc',
    date: '09/11/2026',
    timeAgo: '2 ngày trước',
    relatedCount: 9,
    author: 'Studio Design HLO',
    summary: 'Hướng dẫn lồng ghép các hiệu ứng âm thanh thịnh hành đúng thời điểm cắt cảnh giúp tăng gấp đôi thời lượng xem trung bình của khán giả.',
    image: '/images/agent-3-producer.jpg',
    views: 4680,
    tags: ['editvideotudong', 'lamvideoai'],
    contentParagraphs: [
      'Hiệu ứng âm thanh cơ học đóng vai trò như nhịp tim của video. Mỗi khi màn hình thay đổi góc quay hoặc xuất hiện chữ pop-up, một tiếng "Ting" hoặc "Whoosh" sẽ kéo sự chú ý của người xem trở lại.',
    ],
  },
  {
    id: 'hd-8',
    title: 'Thiết Lập Mã QR Thanh Toán Tự Động Kèm Cú Pháp Đơn Hàng Bắn Thông Báo Tức Thì',
    category: 'Hướng Dẫn Cách Làm',
    subCategory: 'Cấu Hình Thanh Toán',
    readTime: '5 phút đọc',
    date: '09/11/2026',
    timeAgo: '2 ngày trước',
    relatedCount: 14,
    author: 'Huệ Nguyễn AI',
    summary: 'Từng bước kết nối ngân hàng của bạn với mã QR động: khách chuyển khoản là hệ thống tự xác thực và gửi tài liệu hoặc khóa học ngay lập tức.',
    image: '/images/vietqr-bidv-nguyen-thi-minh-hue.jpg',
    views: 6520,
    tags: ['AffiliacteMarketing', 'AI Agent 2026'],
    contentParagraphs: [
      'Không còn cảnh phải chụp màn hình hóa đơn rồi chờ duyệt thủ công. Mã VietQR động nạp sẵn số tài khoản và cú pháp giúp việc giao dịch diễn ra hoàn toàn tự động 24/7.',
    ],
  },
];

const NEWS_TRENDING_TAGS = [
  'AI Agent 2026',
  'SKILL.md',
  'Xây Kênh SEO',
  'AffiliacteMarketing',
  'lamvideoai',
  'editvideotudong',
];

/** BaoMoi-inspired Newsroom Portal & Reader View styled seamlessly inside HoclamOnline editorial theme. */
function BaoMoiNewsPortal({
  selectedPost,
  onSelectPost,
  onNavigateTab,
  posts,
}: {
  selectedPost: BlogPost | null;
  onSelectPost: (post: BlogPost | null) => void;
  onNavigateTab: (tab: 'home' | 'tools' | 'skills' | 'courses' | 'ebook' | 'blog' | 'community') => void;
  posts?: BlogPost[];
}) {
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [newsSearch, setNewsSearch] = useState<string>('');
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [speechRate, setSpeechRate] = useState<1 | 1.25>(1);
  const [voiceGender, setVoiceGender] = useState<'female' | 'male'>('female');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Phân trang độc lập cho 3 khối lớn bên trái (mỗi trang: 1 bài chính + 6 bài phụ)
  const [aiNewsPage, setAiNewsPage] = useState<number>(1);
  const [knowledgePage, setKnowledgePage] = useState<number>(1);
  const [tutorialPage, setTutorialPage] = useState<number>(1);

  const stopAllSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setIsLoadingAudio(false);
  };

  useEffect(() => {
    return () => {
      stopAllSpeech();
    };
  }, [selectedPost?.id]);

  const toggleSavePost = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setSavedPostIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const renderFormattedInlineText = (text: string): React.ReactNode => {
    const cleanText = text.replace(/`([^`]+)`/g, '$1');
    const parts = cleanText.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={idx} className="font-bold text-[#111827]">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <em key={idx} className="italic text-slate-700">
            {part.slice(1, -1)}
          </em>
        );
      }
      return part;
    });
  };

  const renderRichArticleContent = (rawContent?: string, paragraphs?: string[], fallbackSummary?: string) => {
    let text = (rawContent && rawContent.trim().length > 30)
      ? rawContent
      : (paragraphs && paragraphs.length > 0 ? paragraphs.join('\n\n') : (fallbackSummary || ''));

    text = text
      .replace(/([^\n])\n(##+\s)/g, '$1\n\n$2')
      .replace(/(##+[^\n]+)\n([^\n#])/g, '$1\n\n$2')
      .replace(/([^\n])\n(>\s?)/g, '$1\n\n$2');

    const splitBlocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

    // Merge consecutive list blocks if they were separated by blank lines
    const rawBlocks: string[] = [];
    for (const b of splitBlocks) {
      const isBullet = /^\s*[-*•]\s+/.test(b);
      const isNumbered = /^\s*\d+[\.\)]\s+/.test(b);
      const prev = rawBlocks.length > 0 ? rawBlocks[rawBlocks.length - 1] : null;

      if (isBullet && prev && (/^\s*[-*•]\s+/.test(prev) || prev.includes('\n- ') || prev.includes('\n* '))) {
        rawBlocks[rawBlocks.length - 1] = prev + '\n' + b;
      } else if (isNumbered && prev && (/^\s*\d+[\.\)]\s+/.test(prev) || /\n\d+[\.\)]\s+/.test(prev))) {
        rawBlocks[rawBlocks.length - 1] = prev + '\n' + b;
      } else {
        rawBlocks.push(b);
      }
    }

    if (rawBlocks.length === 0) {
      return <p className="text-[16px] text-[#111827] leading-[1.8]">{fallbackSummary}</p>;
    }

    return (
      <div className="space-y-5 text-[16px] sm:text-[17px] text-[#111827] leading-[1.8] font-normal">
        {rawBlocks.map((block, idx) => {
          // H2 Heading
          if (block.startsWith('## ')) {
            const lines = block.split('\n');
            const h2Title = lines[0].replace(/^##\s+/, '').trim();
            const rest = lines.slice(1).join('\n').trim();
            return (
              <div key={idx} className="space-y-3 pt-4">
                <h2 className="text-[22px] sm:text-[26px] font-black text-[#111827] border-l-4 border-[#C45050] pl-3.5 tracking-tight leading-snug">
                  {renderFormattedInlineText(h2Title)}
                </h2>
                {rest && <p className="leading-[1.8] text-[#111827]">{renderFormattedInlineText(rest)}</p>}
              </div>
            );
          }

          // H3 Subheading
          if (block.startsWith('### ')) {
            const lines = block.split('\n');
            const h3Title = lines[0].replace(/^###\s+/, '').trim();
            const rest = lines.slice(1).join('\n').trim();
            return (
              <div key={idx} className="space-y-3 pt-2">
                <h3 className="text-[18px] sm:text-[20px] font-extrabold text-[#111827] flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#FF914D] shrink-0" />
                  <span>{renderFormattedInlineText(h3Title)}</span>
                </h3>
                {rest && <p className="leading-[1.8] text-[#111827]">{renderFormattedInlineText(rest)}</p>}
              </div>
            );
          }

          // H4 Subheading
          if (block.startsWith('#### ')) {
            const lines = block.split('\n');
            const h4Title = lines[0].replace(/^####\s+/, '').trim();
            const rest = lines.slice(1).join('\n').trim();
            return (
              <div key={idx} className="space-y-2 pt-1">
                <h4 className="text-[15px] sm:text-[16px] font-bold text-[#C45050] uppercase tracking-wide">
                  {renderFormattedInlineText(h4Title)}
                </h4>
                {rest && <p className="leading-[1.8] text-[#111827]">{renderFormattedInlineText(rest)}</p>}
              </div>
            );
          }

          // Blockquote
          if (block.startsWith('> ') || block.startsWith('>')) {
            const quoteContent = block.replace(/^>\s?/gm, '').trim();
            return (
              <blockquote
                key={idx}
                className="bg-[#FFF8F6] border-l-4 border-[#FF914D] p-4 sm:p-5 rounded-r-2xl my-6 text-slate-800 italic font-medium leading-relaxed shadow-2xs"
              >
                {renderFormattedInlineText(quoteContent)}
              </blockquote>
            );
          }

          // Horizontal Divider
          if (block === '---' || block === '***') {
            return <hr key={idx} className="my-6 border-[#F2D9D3]" />;
          }

          // Bullet List (- or * or •)
          const blockLines = block.split('\n');
          const hasBulletItems = blockLines.some((l) => /^\s*[-*•]\s+/.test(l));
          if (hasBulletItems) {
            const leadLines = blockLines.filter((l) => !/^\s*[-*•]\s+/.test(l)).join(' ');
            const items = blockLines.filter((l) => /^\s*[-*•]\s+/.test(l)).map((l) => l.trim().replace(/^[-*•]\s+/, '').trim());
            return (
              <div key={idx} className="space-y-2.5 my-3">
                {leadLines && <p className="leading-[1.8] text-[#111827]">{renderFormattedInlineText(leadLines)}</p>}
                <ul className="space-y-2 pl-2">
                  {items.map((it, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-3 text-slate-800">
                      <span className="text-[#FF914D] font-black text-base shrink-0 mt-0.5">•</span>
                      <span className="leading-relaxed">{renderFormattedInlineText(it)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          }

          // Numbered List (1. 2. 3.)
          const hasNumberedItems = blockLines.some((l) => /^\s*\d+[\.\)]\s+/.test(l));
          if (hasNumberedItems) {
            const leadLines = blockLines.filter((l) => !/^\s*\d+[\.\)]\s+/.test(l)).join(' ');
            const items = blockLines.filter((l) => /^\s*\d+[\.\)]\s+/.test(l)).map((l) => l.trim().replace(/^\d+[\.\)]\s+/, '').trim());
            return (
              <div key={idx} className="space-y-2.5 my-3">
                {leadLines && <p className="leading-[1.8] text-[#111827]">{renderFormattedInlineText(leadLines)}</p>}
                <div className="space-y-3 pl-1">
                  {items.map((it, itemIdx) => (
                    <div key={itemIdx} className="flex items-start gap-3 text-slate-800">
                      <span className="w-6 h-6 rounded-full bg-[#FF914D]/15 text-[#C45050] font-black text-xs flex items-center justify-center shrink-0 mt-0.5 border border-[#FF914D]/30">
                        {itemIdx + 1}
                      </span>
                      <span className="leading-relaxed font-normal">{renderFormattedInlineText(it)}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          // Normal Paragraph
          return (
            <p key={idx} className="leading-[1.8] text-[#111827]">
              {renderFormattedInlineText(block)}
            </p>
          );
        })}
      </div>
    );
  };

  /** Tìm giọng đọc tiếng Việt theo giới tính trên các trình duyệt Chrome, Edge, Windows */
  const getVietnameseVoice = (gender: 'female' | 'male'): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    if (gender === 'male') {
      const maleVi = voices.find(
        (v) =>
          (v.lang.toLowerCase().includes('vi') || v.lang.toLowerCase().startsWith('vi')) &&
          (v.name.toLowerCase().includes('nam') ||
            v.name.toLowerCase().includes('male') ||
            v.name.toLowerCase().includes('an') ||
            v.name.toLowerCase().includes('minh'))
      );
      if (maleVi) return maleVi;
    } else {
      const femaleVi = voices.find(
        (v) =>
          (v.lang.toLowerCase().includes('vi') || v.lang.toLowerCase().startsWith('vi')) &&
          (v.name.toLowerCase().includes('hoaimy') ||
            v.name.toLowerCase().includes('google') ||
            v.name.toLowerCase().includes('female') ||
            v.name.toLowerCase().includes('linh') ||
            v.name.toLowerCase().includes('mai') ||
            v.name.toLowerCase().includes('nu'))
      );
      if (femaleVi) return femaleVi;
    }

    // Bất kỳ voice tiếng Việt nào có trong hệ điều hành
    const anyVi = voices.find(
      (v) => v.lang.toLowerCase().includes('vi') || v.lang.toLowerCase().startsWith('vi')
    );
    return anyVi || null;
  };

  const handleToggleSpeech = async (post: BlogPost) => {
    if (isSpeaking || isLoadingAudio) {
      stopAllSpeech();
      return;
    }
    stopAllSpeech();

    // Chuẩn bị nội dung đọc tiếng Việt chính xác và đầy đủ: Tiêu đề + Tóm tắt + Các đoạn văn
    const title = post.title || '';
    const summary = post.summary || '';
    const paragraphs = post.contentParagraphs && post.contentParagraphs.length > 0
      ? post.contentParagraphs.join('. ')
      : (post.content || '');

    const textToRead = `${title}. ${summary}. ${paragraphs}`
      .replace(/[#*_`~[\]()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!textToRead) return;

    // 1. Kiểm tra xem trình duyệt có Voice tiếng Việt chuẩn không
    const nativeViVoice = getVietnameseVoice(voiceGender);

    if (nativeViVoice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.voice = nativeViVoice;
      utterance.lang = nativeViVoice.lang || 'vi-VN';
      utterance.pitch = voiceGender === 'female' ? 1.05 : 0.9;
      utterance.rate = speechRate;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
      return;
    }

    // 2. Nếu trình duyệt không có Voice tiếng Việt (ví dụ Windows chỉ cài voice tiếng Anh),
    // Tuyệt đối không để voice tiếng Anh đọc phiên âm méo tiếng,
    // mà phát âm thanh tiếng Việt chuẩn 100% qua endpoint /api/tts!
    try {
      setIsLoadingAudio(true);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToRead,
          gender: voiceGender,
        }),
      });

      if (!res.ok) {
        throw new Error('TTS API error: ' + res.status);
      }

      const blob = await res.blob();
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      audio.playbackRate = speechRate;

      audio.onended = () => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };

      audio.onerror = () => {
        setIsSpeaking(false);
        setIsLoadingAudio(false);
        URL.revokeObjectURL(audioUrl);
        audioRef.current = null;
      };

      audioRef.current = audio;
      await audio.play();
      setIsLoadingAudio(false);
      setIsSpeaking(true);
    } catch (err) {
      console.error('Không thể phát âm thanh bài viết:', err);
      setIsLoadingAudio(false);
      setIsSpeaking(false);
    }
  };

  // Dữ liệu bài viết đồng bộ từ CMS Quản Trị hoặc fallback mặc định
  const postSource = posts && posts.length > 0 ? posts : BLOG_POSTS;
  const allAiNews = postSource.filter((p) => p.category === 'Bản tin AI');
  const allKnowledge = postSource.filter((p) => p.category === 'Kiến Thức Chia Sẻ');
  const allTutorial = postSource.filter((p) => p.category === 'Hướng Dẫn Cách Làm');

  // Lọc tìm kiếm nếu có từ khóa
  const searchNormalized = newsSearch.trim().toLowerCase();
  const isSearchActive = searchNormalized.length > 0 || selectedTag.length > 0;

  const searchResults = isSearchActive
    ? postSource.filter((p) => {
        if (selectedTag && (!Array.isArray(p.tags) || !p.tags.includes(selectedTag))) return false;
        if (searchNormalized) {
          const tagStr = Array.isArray(p.tags) ? p.tags.join(' ') : String(p.tags || '');
          const hay = `${p.title} ${p.summary} ${p.category} ${p.subCategory || ''} ${tagStr}`.toLowerCase();
          if (!hay.includes(searchNormalized)) return false;
        }
        return true;
      })
    : [];

  // Phân trang: Mỗi trang gồm 1 bài spotlight + 6 bài phụ = 7 bài / trang
  const ITEMS_PER_PAGE = 7;

  // Khối 1: Bản tin AI
  const aiNewsTotalPages = Math.max(1, Math.ceil(allAiNews.length / ITEMS_PER_PAGE));
  const aiNewsSliceStart = (aiNewsPage - 1) * ITEMS_PER_PAGE;
  const currentAiNews = allAiNews.slice(aiNewsSliceStart, aiNewsSliceStart + ITEMS_PER_PAGE);
  const aiSpotlight = currentAiNews[0] || allAiNews[0];
  const aiSubPosts = currentAiNews.slice(1, 7);

  // Khối 2: Kiến Thức Chia Sẻ
  const knowledgeTotalPages = Math.max(1, Math.ceil(allKnowledge.length / ITEMS_PER_PAGE));
  const knowledgeSliceStart = (knowledgePage - 1) * ITEMS_PER_PAGE;
  const currentKnowledge = allKnowledge.slice(knowledgeSliceStart, knowledgeSliceStart + ITEMS_PER_PAGE);
  const knowledgeSpotlight = currentKnowledge[0] || allKnowledge[0];
  const knowledgeSubPosts = currentKnowledge.slice(1, 7);

  // Khối 3: Hướng Dẫn Cách Làm
  const tutorialTotalPages = Math.max(1, Math.ceil(allTutorial.length / ITEMS_PER_PAGE));
  const tutorialSliceStart = (tutorialPage - 1) * ITEMS_PER_PAGE;
  const currentTutorial = allTutorial.slice(tutorialSliceStart, tutorialSliceStart + ITEMS_PER_PAGE);
  const tutorialSpotlight = currentTutorial[0] || allTutorial[0];
  const tutorialSubPosts = currentTutorial.slice(1, 7);

  // Cột phải (Sidebar):
  // 1. Nóng 24H (5 bài hot nhất từ postSource dynamic)
  const hotSidebarPosts = (postSource.filter((p) => p.isHot).length > 0
    ? postSource.filter((p) => p.isHot)
    : postSource
  ).slice(0, 5);
  // 2. Kiến Thức Mới (5 bài mới nhất của Kiến Thức Chia Sẻ)
  const latestKnowledgePosts = allKnowledge.slice(0, 5);
  // 3. Hướng Dẫn Mới (5 bài mới nhất của Hướng Dẫn Cách Làm)
  const latestTutorialPosts = allTutorial.slice(0, 5);

  return (
    <div className="bg-[#FFF0ED] min-h-[85vh]">
      {/* ========================================================================= */}
      {/* DẢI HASHTAG XU HƯỚNG VÀ Ô TÌM KIẾM Ở BÊN PHẢI (THEO YÊU CẦU 2 & 3)        */}
      {/* ========================================================================= */}
      <div className="bg-white border-b border-[#F2D9D3] sticky top-16 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Bên trái: Xu hướng: + Các thẻ hashtag */}
          <div className="flex flex-wrap items-center gap-2 text-sm min-w-0">
            <span className="text-xs font-black uppercase tracking-wider text-[#C45050] mr-1 flex items-center gap-1 shrink-0">
              <Flame className="w-4 h-4 fill-[#C45050]" />
              Xu hướng:
            </span>
            {NEWS_TRENDING_TAGS.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  onClick={() => {
                    onSelectPost(null);
                    setSelectedTag(active ? '' : tag);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                    active
                      ? 'bg-[#0A0317] text-white shadow-xs'
                      : 'bg-[#FFF8F6] hover:bg-[#FFF0ED] border border-[#F2D9D3] text-[#111827]'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>

          {/* Bên phải: Ô tìm kiếm tin tức chuyển xuống đây */}
          <div className="relative flex items-center bg-[#FFF8F6] border border-[#F2D9D3] rounded-full px-4 py-2 w-full md:w-80 shadow-2xs shrink-0 focus-within:border-[#C45050] focus-within:bg-white transition-all">
            <input
              type="text"
              value={newsSearch}
              onChange={(e) => {
                setNewsSearch(e.target.value);
                if (selectedPost) onSelectPost(null);
              }}
              placeholder="Nhập nội dung tìm kiếm..."
              className="w-full min-w-0 bg-transparent text-sm text-[#111827] placeholder-slate-400 focus:outline-none font-medium"
            />
            {newsSearch ? (
              <button
                onClick={() => setNewsSearch('')}
                className="text-slate-400 hover:text-[#C45050] ml-2 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <Search className="w-4 h-4 text-[#C45050] ml-2 shrink-0" />
            )}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* NỘI DUNG CHÍNH 2 CỘT BẤT ĐỐI XỨNG (8 CỘT TRÁI · 4 CỘT PHẢI)                */}
      {/* ========================================================================= */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* CỘT TRÁI 8 CỘT */}
          <div className="lg:col-span-8 space-y-8">
            {selectedPost ? (
              /* ================================================================= */
              /* READER VIEW CHI TIẾT BÀI VIẾT (CÓ GIỌNG NỮ TIẾNG VIỆT MIỀN BẮC)    */
              /* ================================================================= */
              <article className="bg-white rounded-2xl border border-[#F2D9D3] p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => onSelectPost(null)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#C45050] hover:underline cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Quay lại Blog</span>
                  </button>
                  <span className="px-3 py-1 rounded-full bg-[#FFF0ED] border border-[#F2D9D3] text-[#C45050] text-xs font-extrabold">
                    {selectedPost.category}
                  </span>
                </div>

                {selectedPost.subCategory && (
                  <div className="text-[#C45050] font-bold text-[15px] tracking-wide">
                    {selectedPost.subCategory}
                  </div>
                )}

                <h1 className="text-[26px] sm:text-[34px] font-black text-[#111827] leading-[1.25] tracking-tight">
                  {selectedPost.title}
                </h1>

                <p className="text-[17px] sm:text-[18px] font-semibold text-[#111827] leading-relaxed bg-[#FFF8F6] p-4 rounded-xl border-l-4 border-[#C45050]">
                  {selectedPost.summary}
                </p>

                {/* Attribution + Trình phát Nghe bài đọc (TTS giọng nữ tiếng Việt miền Bắc) */}
                <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 border-y border-[#F2D9D3]">
                  <div className="flex flex-wrap items-center gap-3 text-sm text-[#111827]">
                    <span className="px-2.5 py-0.5 rounded bg-[#C45050] text-white font-black text-xs">
                      {selectedPost.author}
                    </span>
                    <span className="font-medium text-slate-600">
                      {selectedPost.date} • {selectedPost.timeAgo}
                    </span>
                    <span className="text-[#C45050] font-bold">{selectedPost.relatedCount} liên quan</span>
                  </div>

                  <div className="flex items-center gap-2.5 bg-[#FFF8F6] border border-[#F2D9D3] rounded-full px-3.5 py-1.5 shadow-2xs">
                    <button
                      onClick={() => handleToggleSpeech(selectedPost)}
                      disabled={isLoadingAudio}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#C45050] hover:text-[#9A3838] cursor-pointer disabled:opacity-70"
                      title="Nghe bài đọc tiếng Việt"
                    >
                      {isLoadingAudio ? (
                        <Volume2 className="w-4 h-4 animate-spin text-[#C45050]" />
                      ) : isSpeaking ? (
                        <Volume2 className="w-4 h-4 animate-pulse text-[#C45050]" />
                      ) : (
                        <Play className="w-3.5 h-3.5 fill-current" />
                      )}
                      <span>
                        {isLoadingAudio
                          ? 'Đang tải âm thanh...'
                          : isSpeaking
                          ? 'Dừng đọc'
                          : 'Nghe bài đọc'}
                      </span>
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={() => {
                        const nextG = voiceGender === 'female' ? 'male' : 'female';
                        setVoiceGender(nextG);
                        stopAllSpeech();
                      }}
                      className="text-xs font-bold text-[#111827] hover:text-[#C45050] cursor-pointer"
                      title="Bấm để đổi Giọng Nữ / Giọng Nam"
                    >
                      Giọng {voiceGender === 'female' ? 'Nữ' : 'Nam'}
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      onClick={() => {
                        const nextRate = speechRate === 1 ? 1.25 : 1;
                        setSpeechRate(nextRate);
                        if (audioRef.current) {
                          audioRef.current.playbackRate = nextRate;
                        }
                      }}
                      className="text-xs font-bold text-[#111827] hover:text-[#C45050] cursor-pointer"
                      title="Đổi tốc độ đọc"
                    >
                      {speechRate}x
                    </button>
                  </div>
                </div>

                {/* Ảnh minh họa bài viết */}
                <figure className="space-y-2">
                  <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]">
                    <img
                      src={selectedPost.image || selectedPost.cover_image || '/images/blog-video-automation.jpg'}
                      alt={selectedPost.title}
                      onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="text-sm italic text-slate-600 text-center">
                    Minh họa quy trình triển khai thực chiến tại Hoclamonline.com
                  </figcaption>
                </figure>

                {/* Nội dung chi tiết chuẩn SEO sâu sắc: H1, H2, H3, Blockquote, Danh sách & Bảng mẹo */}
                {renderRichArticleContent(selectedPost.content, selectedPost.contentParagraphs, selectedPost.summary)}

                {/* Gợi ý áp dụng thực hành ngay */}
                <div className="bg-[#FFF8F6] rounded-2xl border border-[#F2D9D3] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-black uppercase text-[#C45050]">Áp dụng ngay kiến thức bài viết</div>
                    <div className="text-[18px] font-extrabold text-[#111827]">
                      Dùng thử Kho Công Cụ AI &amp; Bộ SKILL.md miễn phí
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onNavigateTab('tools')}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-sm cursor-pointer shadow-xs hover:opacity-95"
                    >
                      Mở Công Cụ AI
                    </button>
                    <button
                      onClick={() => onNavigateTab('skills')}
                      className="px-4 py-2 rounded-full bg-[#0A0317] text-white font-bold text-sm cursor-pointer hover:bg-slate-800"
                    >
                      Kho SKILL
                    </button>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F2D9D3]">
                  <span className="text-xs font-bold text-slate-500 mr-1">Từ khóa:</span>
                  {(Array.isArray(selectedPost.tags) ? selectedPost.tags : []).map((tag) => (
                    <button
                      key={tag}
                      onClick={() => {
                        onSelectPost(null);
                        setSelectedTag(tag);
                      }}
                      className="px-3 py-1 rounded-full bg-[#FFF8F6] border border-[#F2D9D3] text-xs font-bold text-[#C45050] hover:bg-[#FFF0ED] cursor-pointer"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </article>
            ) : isSearchActive ? (
              /* KẾT QUẢ TÌM KIẾM THEO TỪ KHÓA / TAG */
              <div className="bg-white rounded-2xl border border-[#F2D9D3] p-6 shadow-xs space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-[#F2D9D3]">
                  <div>
                    <h2 className="text-[20px] font-black text-[#111827]">
                      Kết quả tìm kiếm {selectedTag ? `tag #${selectedTag}` : `cho "${newsSearch}"`}
                    </h2>
                    <p className="text-sm text-slate-500">Tìm thấy {searchResults.length} bài viết phù hợp</p>
                  </div>
                  <button
                    onClick={() => {
                      setNewsSearch('');
                      setSelectedTag('');
                    }}
                    className="text-xs font-bold text-[#C45050] hover:underline cursor-pointer"
                  >
                    Xem tất cả chuyên mục
                  </button>
                </div>

                {searchResults.length === 0 ? (
                  <div className="py-12 text-center space-y-3">
                    <p className="text-[17px] font-bold text-[#111827]">Không tìm thấy bài viết phù hợp với từ khóa.</p>
                    <button
                      onClick={() => {
                        setNewsSearch('');
                        setSelectedTag('');
                      }}
                      className="px-5 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-sm cursor-pointer"
                    >
                      Quay lại danh mục Blog
                    </button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E9C7BF]">
                    {searchResults.map((post) => (
                      <article
                        key={post.id}
                        onClick={() => onSelectPost(post)}
                        className="py-5 flex flex-col sm:flex-row gap-4 sm:gap-5 cursor-pointer group"
                      >
                        <div className="sm:w-52 shrink-0 rounded-xl overflow-hidden aspect-[16/10] bg-slate-100">
                          <img
                            src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                            alt={post.title}
                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="flex-1 flex flex-col justify-between space-y-2 min-w-0">
                          <div>
                            {post.subCategory && (
                              <div className="text-[#C45050] font-bold text-[14px] mb-1">
                                {post.subCategory}
                              </div>
                            )}
                            <h3 className="text-[20px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                              {post.title}
                            </h3>
                            <p className="text-[16px] text-[#111827] leading-[1.65] mt-1.5 line-clamp-2 font-normal">
                              {post.summary}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs font-semibold text-slate-500 pt-1 border-t border-[#F2D9D3]/60">
                            <span className="text-[#C45050] font-extrabold">{post.category}</span>
                            <span>• {post.timeAgo}</span>
                            <span>• {post.relatedCount} liên quan</span>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* ================================================================= */
              /* BẢN TIN CHÍNH: 3 KHỐI LỚN ĐỒNG BỘ CHUẨN THEO YÊU CẦU 4 & 5        */
              /* ================================================================= */
              <div className="space-y-8">
                {/* ------------------------------------------------------------- */}
                {/* KHỐI 1: BẢN TIN AI (1 BÀI CHÍNH + 6 BÀI PHÍA DƯỚI + PHÂN TRANG) */}
                {/* ------------------------------------------------------------- */}
                <section className="bg-white rounded-2xl border border-[#F2D9D3] p-5 sm:p-6 shadow-xs space-y-6">
                  {/* Tiêu đề khối Bản tin AI */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-[#111827]">
                    <h2 className="text-[22px] sm:text-[24px] font-black text-[#111827] uppercase tracking-tight flex items-center gap-2.5">
                      <span className="w-2.5 h-6 rounded-xs bg-[#C45050]" />
                      <span>Bản tin AI</span>
                    </h2>
                    <span className="text-xs font-bold text-[#C45050] bg-[#FFF0ED] px-3 py-1 rounded-full border border-[#F2D9D3]">
                      Trang {aiNewsPage}/{aiNewsTotalPages} • {allAiNews.length} bài
                    </span>
                  </div>

                  {/* Bài chính spotlight (kiểu chữ theo ảnh tham chiếu 2: Researcher Agent style) */}
                  {aiSpotlight && (
                    <article
                      onClick={() => onSelectPost(aiSpotlight)}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer group pb-6 border-b border-[#F2D9D3]"
                    >
                      <div className="md:col-span-5 space-y-2.5 order-2 md:order-1">
                        <div className="text-[#C45050] font-bold text-[14px] sm:text-[15px]">
                          {aiSpotlight.subCategory || 'Nghiên Cứu & Quét Xu Hướng'}
                        </div>
                        <h3 className="text-[20px] sm:text-[22px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors">
                          {aiSpotlight.title}
                        </h3>
                        <p className="text-[16px] text-[#111827] leading-[1.65] font-normal line-clamp-3">
                          {aiSpotlight.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-500 pt-1">
                          <span className="text-[#C45050] font-extrabold">{aiSpotlight.category}</span>
                          <span>• {aiSpotlight.timeAgo}</span>
                          <span>• {aiSpotlight.relatedCount} liên quan</span>
                        </div>
                      </div>

                      <div className="md:col-span-7 order-1 md:order-2">
                        <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/60 shadow-2xs">
                          <img
                            src={aiSpotlight.image || aiSpotlight.cover_image || '/images/blog-video-automation.jpg'}
                            alt={aiSpotlight.title}
                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                          />
                        </div>
                      </div>
                    </article>
                  )}

                  {/* 6 bài phía dưới bài chính (lưới 3 cột x 2 hàng, typography theo ảnh 2) */}
                  {aiSubPosts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
                      {aiSubPosts.map((post) => (
                        <article
                          key={post.id}
                          onClick={() => onSelectPost(post)}
                          className="cursor-pointer group flex flex-col justify-between space-y-3 pb-4 border-b border-[#F2D9D3]/70 hover:border-[#C45050] transition-colors"
                        >
                          <div className="space-y-2.5">
                            <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/50">
                              <img
                                src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                                alt={post.title}
                                onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            {post.subCategory && (
                              <div className="text-[#C45050] font-bold text-[13px] line-clamp-1">
                                {post.subCategory}
                              </div>
                            )}
                            <h4 className="text-[17px] sm:text-[18px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                              {post.title}
                            </h4>
                            <p className="text-[15px] sm:text-[16px] text-[#111827] leading-relaxed line-clamp-2 font-normal">
                              {post.summary}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold pt-1">
                            <span className="text-[#C45050] font-bold">{post.timeAgo}</span>
                            <span>• {post.relatedCount} liên quan</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* Nút bấm phân trang / Next trang Bản tin AI */}
                  <div className="flex items-center justify-center gap-2 pt-4 border-t border-[#F2D9D3]">
                    <button
                      onClick={() => setAiNewsPage((p) => Math.max(1, p - 1))}
                      disabled={aiNewsPage === 1}
                      className="px-3.5 py-1.5 rounded-lg border border-[#F2D9D3] text-xs font-bold text-[#111827] hover:bg-[#FFF0ED] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      ← Trang trước
                    </button>
                    {Array.from({ length: aiNewsTotalPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        onClick={() => setAiNewsPage(pg)}
                        className={`w-8 h-8 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                          aiNewsPage === pg
                            ? 'bg-[#C45050] text-white shadow-xs'
                            : 'bg-[#FFF8F6] hover:bg-[#FFF0ED] border border-[#F2D9D3] text-[#111827]'
                        }`}
                      >
                        {pg}
                      </button>
                    ))}
                    <button
                      onClick={() => setAiNewsPage((p) => Math.min(aiNewsTotalPages, p + 1))}
                      disabled={aiNewsPage === aiNewsTotalPages}
                      className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                    >
                      Next trang →
                    </button>
                  </div>
                </section>

                {/* ------------------------------------------------------------- */}
                {/* KHỐI 2: KIẾN THỨC CHIA SẺ (1 BÀI CHÍNH + 6 BÀI PHỤ + PHÂN TRANG) */}
                {/* ------------------------------------------------------------- */}
                <section className="bg-white rounded-2xl border border-[#F2D9D3] p-5 sm:p-6 shadow-xs space-y-6">
                  {/* Tiêu đề khối Kiến Thức Chia Sẻ */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-[#111827]">
                    <h2 className="text-[22px] sm:text-[24px] font-black text-[#111827] uppercase tracking-tight flex items-center gap-2.5">
                      <span className="w-2.5 h-6 rounded-xs bg-[#C45050]" />
                      <span>Kiến Thức Chia Sẻ</span>
                    </h2>
                    <span className="text-xs font-bold text-[#C45050] bg-[#FFF0ED] px-3 py-1 rounded-full border border-[#F2D9D3]">
                      Trang {knowledgePage}/{knowledgeTotalPages} • {allKnowledge.length} bài
                    </span>
                  </div>

                  {/* Bài chính spotlight Kiến Thức Chia Sẻ */}
                  {knowledgeSpotlight && (
                    <article
                      onClick={() => onSelectPost(knowledgeSpotlight)}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer group pb-6 border-b border-[#F2D9D3]"
                    >
                      <div className="md:col-span-5 space-y-2.5 order-2 md:order-1">
                        <div className="text-[#C45050] font-bold text-[14px] sm:text-[15px]">
                          {knowledgeSpotlight.subCategory || 'Chiến Lược Tự Động Hóa'}
                        </div>
                        <h3 className="text-[20px] sm:text-[22px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors">
                          {knowledgeSpotlight.title}
                        </h3>
                        <p className="text-[16px] text-[#111827] leading-[1.65] font-normal line-clamp-3">
                          {knowledgeSpotlight.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-500 pt-1">
                          <span className="text-[#C45050] font-extrabold">{knowledgeSpotlight.category}</span>
                          <span>• {knowledgeSpotlight.timeAgo}</span>
                          <span>• {knowledgeSpotlight.relatedCount} liên quan</span>
                        </div>
                      </div>

                      <div className="md:col-span-7 order-1 md:order-2">
                        <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/60 shadow-2xs">
                          <img
                            src={knowledgeSpotlight.image || knowledgeSpotlight.cover_image || '/images/blog-video-automation.jpg'}
                            alt={knowledgeSpotlight.title}
                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                          />
                        </div>
                      </div>
                    </article>
                  )}

                  {/* 6 bài phía dưới bài chính */}
                  {knowledgeSubPosts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
                      {knowledgeSubPosts.map((post) => (
                        <article
                          key={post.id}
                          onClick={() => onSelectPost(post)}
                          className="cursor-pointer group flex flex-col justify-between space-y-3 pb-4 border-b border-[#F2D9D3]/70 hover:border-[#C45050] transition-colors"
                        >
                          <div className="space-y-2.5">
                            <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/50">
                              <img
                                src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                                alt={post.title}
                                onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            {post.subCategory && (
                              <div className="text-[#C45050] font-bold text-[13px] line-clamp-1">
                                {post.subCategory}
                              </div>
                            )}
                            <h4 className="text-[17px] sm:text-[18px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                              {post.title}
                            </h4>
                            <p className="text-[15px] sm:text-[16px] text-[#111827] leading-relaxed line-clamp-2 font-normal">
                              {post.summary}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold pt-1">
                            <span className="text-[#C45050] font-bold">{post.timeAgo}</span>
                            <span>• {post.relatedCount} liên quan</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* Nút bấm phân trang / Next trang Kiến Thức Chia Sẻ */}
                  <div className="flex items-center justify-center gap-2 pt-4 border-t border-[#F2D9D3]">
                    <button
                      onClick={() => setKnowledgePage((p) => Math.max(1, p - 1))}
                      disabled={knowledgePage === 1}
                      className="px-3.5 py-1.5 rounded-lg border border-[#F2D9D3] text-xs font-bold text-[#111827] hover:bg-[#FFF0ED] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      ← Trang trước
                    </button>
                    {Array.from({ length: knowledgeTotalPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        onClick={() => setKnowledgePage(pg)}
                        className={`w-8 h-8 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                          knowledgePage === pg
                            ? 'bg-[#C45050] text-white shadow-xs'
                            : 'bg-[#FFF8F6] hover:bg-[#FFF0ED] border border-[#F2D9D3] text-[#111827]'
                        }`}
                      >
                        {pg}
                      </button>
                    ))}
                    <button
                      onClick={() => setKnowledgePage((p) => Math.min(knowledgeTotalPages, p + 1))}
                      disabled={knowledgePage === knowledgeTotalPages}
                      className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                    >
                      Next trang →
                    </button>
                  </div>
                </section>

                {/* ------------------------------------------------------------- */}
                {/* KHỐI 3: HƯỚNG DẪN CÁCH LÀM (1 BÀI CHÍNH + 6 BÀI PHỤ + PHÂN TRANG) */}
                {/* ------------------------------------------------------------- */}
                <section className="bg-white rounded-2xl border border-[#F2D9D3] p-5 sm:p-6 shadow-xs space-y-6">
                  {/* Tiêu đề khối Hướng Dẫn Cách Làm */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-[#111827]">
                    <h2 className="text-[22px] sm:text-[24px] font-black text-[#111827] uppercase tracking-tight flex items-center gap-2.5">
                      <span className="w-2.5 h-6 rounded-xs bg-[#FF914D]" />
                      <span>Hướng Dẫn Cách Làm</span>
                    </h2>
                    <span className="text-xs font-bold text-[#C45050] bg-[#FFF0ED] px-3 py-1 rounded-full border border-[#F2D9D3]">
                      Trang {tutorialPage}/{tutorialTotalPages} • {allTutorial.length} bài
                    </span>
                  </div>

                  {/* Bài chính spotlight Hướng Dẫn Cách Làm */}
                  {tutorialSpotlight && (
                    <article
                      onClick={() => onSelectPost(tutorialSpotlight)}
                      className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer group pb-6 border-b border-[#F2D9D3]"
                    >
                      <div className="md:col-span-5 space-y-2.5 order-2 md:order-1">
                        <div className="text-[#C45050] font-bold text-[14px] sm:text-[15px]">
                          {tutorialSpotlight.subCategory || 'Thực Hành Cầm Tay Chỉ Việc'}
                        </div>
                        <h3 className="text-[20px] sm:text-[22px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors">
                          {tutorialSpotlight.title}
                        </h3>
                        <p className="text-[16px] text-[#111827] leading-[1.65] font-normal line-clamp-3">
                          {tutorialSpotlight.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-500 pt-1">
                          <span className="text-[#C45050] font-extrabold">{tutorialSpotlight.category}</span>
                          <span>• {tutorialSpotlight.timeAgo}</span>
                          <span>• {tutorialSpotlight.relatedCount} liên quan</span>
                        </div>
                      </div>

                      <div className="md:col-span-7 order-1 md:order-2">
                        <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/60 shadow-2xs">
                          <img
                            src={tutorialSpotlight.image || tutorialSpotlight.cover_image || '/images/blog-video-automation.jpg'}
                            alt={tutorialSpotlight.title}
                            onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                          />
                        </div>
                      </div>
                    </article>
                  )}

                  {/* 6 bài phía dưới bài chính */}
                  {tutorialSubPosts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
                      {tutorialSubPosts.map((post) => (
                        <article
                          key={post.id}
                          onClick={() => onSelectPost(post)}
                          className="cursor-pointer group flex flex-col justify-between space-y-3 pb-4 border-b border-[#F2D9D3]/70 hover:border-[#C45050] transition-colors"
                        >
                          <div className="space-y-2.5">
                            <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/50">
                              <img
                                src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                                alt={post.title}
                                onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                            {post.subCategory && (
                              <div className="text-[#C45050] font-bold text-[13px] line-clamp-1">
                                {post.subCategory}
                              </div>
                            )}
                            <h4 className="text-[17px] sm:text-[18px] font-black text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                              {post.title}
                            </h4>
                            <p className="text-[15px] sm:text-[16px] text-[#111827] leading-relaxed line-clamp-2 font-normal">
                              {post.summary}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold pt-1">
                            <span className="text-[#C45050] font-bold">{post.timeAgo}</span>
                            <span>• {post.relatedCount} liên quan</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {/* Nút bấm phân trang / Next trang Hướng Dẫn Cách Làm */}
                  <div className="flex items-center justify-center gap-2 pt-4 border-t border-[#F2D9D3]">
                    <button
                      onClick={() => setTutorialPage((p) => Math.max(1, p - 1))}
                      disabled={tutorialPage === 1}
                      className="px-3.5 py-1.5 rounded-lg border border-[#F2D9D3] text-xs font-bold text-[#111827] hover:bg-[#FFF0ED] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      ← Trang trước
                    </button>
                    {Array.from({ length: tutorialTotalPages }, (_, i) => i + 1).map((pg) => (
                      <button
                        key={pg}
                        onClick={() => setTutorialPage(pg)}
                        className={`w-8 h-8 rounded-lg text-xs font-black transition-colors cursor-pointer ${
                          tutorialPage === pg
                            ? 'bg-[#C45050] text-white shadow-xs'
                            : 'bg-[#FFF8F6] hover:bg-[#FFF0ED] border border-[#F2D9D3] text-[#111827]'
                        }`}
                      >
                        {pg}
                      </button>
                    ))}
                    <button
                      onClick={() => setTutorialPage((p) => Math.min(tutorialTotalPages, p + 1))}
                      disabled={tutorialPage === tutorialTotalPages}
                      className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer shadow-xs"
                    >
                      Next trang →
                    </button>
                  </div>
                </section>
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* CỘT PHẢI 4 CỘT: NÓNG 24H · KIẾN THỨC MỚI · HƯỚNG DẪN MỚI · TIỆN ÍCH     */}
          {/* ========================================================================= */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            {/* Widget 1: Nóng 24H (5 bài) */}
            <div className="bg-white rounded-2xl border border-[#F2D9D3] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#F2D9D3]">
                <h3 className="text-[19px] font-black text-[#111827] flex items-center gap-2">
                  <span className="w-1.5 h-5 rounded-full bg-[#C45050]" />
                  <span>Nóng 24H</span>
                </h3>
                <span className="text-xs font-bold text-[#C45050]">Cập nhật liên tục</span>
              </div>

              <div className="divide-y divide-[#E9C7BF]">
                {hotSidebarPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => onSelectPost(post)}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 cursor-pointer group"
                  >
                    <div className="w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-100 border border-[#F2D9D3]/40">
                      <img
                        src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                        alt={post.title}
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h4 className="text-[14px] sm:text-[15px] font-bold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                        {post.title}
                      </h4>
                      <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                        <span className="text-[#C45050]">{post.category}</span>
                        <span>• {post.timeAgo}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 2: Kiến Thức Mới (Top 5 mới nhất của Kiến Thức Chia Sẻ) */}
            <div className="bg-white rounded-2xl border border-[#F2D9D3] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#F2D9D3]">
                <h3 className="text-[19px] font-black text-[#111827] flex items-center gap-2">
                  <span className="w-1.5 h-5 rounded-full bg-[#C45050]" />
                  <span>Kiến Thức Mới</span>
                </h3>
                <span className="text-xs font-bold text-slate-500">5 bài mới nhất</span>
              </div>

              <div className="divide-y divide-[#E9C7BF]">
                {latestKnowledgePosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => onSelectPost(post)}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 cursor-pointer group"
                  >
                    <div className="w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-100 border border-[#F2D9D3]/40">
                      <img
                        src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                        alt={post.title}
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h4 className="text-[14px] sm:text-[15px] font-bold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                        {post.title}
                      </h4>
                      <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                        <span className="text-[#C45050]">{post.subCategory || 'Chiến lược'}</span>
                        <span>• {post.timeAgo}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 3: Hướng Dẫn Mới (Top 5 mới nhất của Hướng Dẫn Cách Làm) */}
            <div className="bg-white rounded-2xl border border-[#F2D9D3] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#F2D9D3]">
                <h3 className="text-[19px] font-black text-[#111827] flex items-center gap-2">
                  <span className="w-1.5 h-5 rounded-full bg-[#FF914D]" />
                  <span>Hướng Dẫn Mới</span>
                </h3>
                <span className="text-xs font-bold text-slate-500">5 bài mới nhất</span>
              </div>

              <div className="divide-y divide-[#E9C7BF]">
                {latestTutorialPosts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => onSelectPost(post)}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-start gap-3 cursor-pointer group"
                  >
                    <div className="w-24 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-100 border border-[#F2D9D3]/40">
                      <img
                        src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                        alt={post.title}
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h4 className="text-[14px] sm:text-[15px] font-bold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                        {post.title}
                      </h4>
                      <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                        <span className="text-[#FF914D]">{post.subCategory || 'Thực hành'}</span>
                        <span>• {post.timeAgo}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Widget 4: Tiện Ích Thực Chiến (Theo Yêu Cầu 7: Bỏ Khóa học 0đ, Kho Skill, Nhóm Zalo (đồng hành)) */}
            <div className="bg-white rounded-2xl border border-[#F2D9D3] p-5 shadow-xs space-y-3.5">
              <h3 className="text-[19px] font-black text-[#111827] flex items-center gap-2 pb-2 border-b border-[#F2D9D3]">
                <span className="w-1.5 h-5 rounded-full bg-[#FF914D]" />
                <span>Tiện Ích Thực Chiến</span>
              </h3>
              <div className="grid grid-cols-1 gap-2.5 text-sm font-bold">
                {[
                  {
                    label: 'Kho Công Cụ AI',
                    tab: 'tools' as const,
                    desc: 'Bộ công cụ AI & quy trình tự động chạy ngay trên web',
                    icon: <Zap className="w-4 h-4 text-[#C45050]" />,
                  },
                  {
                    label: 'Thiết Kế Web & Landing Page',
                    tab: 'skills' as const,
                    desc: 'Mẫu giao diện Landing Page & Website chuẩn chuyển đổi',
                    icon: <Globe className="w-4 h-4 text-[#C45050]" />,
                  },
                  {
                    label: 'Nhóm Zalo (đồng hành)',
                    tab: 'community' as const,
                    desc: 'Cộng đồng 12.500+ học viên hỗ trợ 24/7',
                    icon: <MessageCircle className="w-4 h-4 text-[#C45050]" />,
                  },
                ].map((util) => (
                  <button
                    key={util.label}
                    onClick={() => onNavigateTab(util.tab)}
                    className="p-3 rounded-xl bg-[#FFF8F6] hover:bg-[#FFF0ED] border border-[#F2D9D3] text-[#111827] flex items-center gap-3 text-left transition-colors cursor-pointer group"
                  >
                    <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shrink-0 border border-[#F2D9D3] group-hover:border-[#C45050]">
                      {util.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#111827] group-hover:text-[#C45050] transition-colors leading-tight">
                        {util.label}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                        {util.desc}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

/** Component Trang Ebook chuyên sâu khi bấm vào menu EBOOK */
function EbookPage({
  onNavigateTab,
  onPurchaseEbook,
  onAddToCart,
}: {
  onNavigateTab: (tab: 'home' | 'tools' | 'skills' | 'courses' | 'ebook' | 'blog' | 'community') => void;
  onPurchaseEbook?: (ebook: {
    id: string;
    title: string;
    price: number;
    type: 'resource';
    thumbnail_url?: string;
    category?: string;
    driveLink?: string;
  }) => void;
  onAddToCart?: (item: {
    id: string;
    title: string;
    price: number;
    thumbnail?: string;
    categoryLabel?: string;
    type?: 'resource';
  }) => void;
}) {
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [formData, setFormData] = useState({ name: '', contact: '' });
  const [activeReadingBook, setActiveReadingBook] = useState<any | null>(null);
  const [activeDetailBook, setActiveDetailBook] = useState<any | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.contact) return;
    setDownloadSuccess(true);
  };

  const EBOOK_LIST = [
    {
      vol: 'EBOOK 01',
      title: 'Bí Quyết Giữ Chân 3s Đầu & Video Ngắn Triệu View',
      desc: 'Khám phá 5 công thức hook mở đầu tâm lý học, kết hợp kho hiệu ứng âm thanh chuyển cảnh giúp thuật toán TikTok phân phối tự nhiên.',
      image: '/images/skill-char-video.jpg',
      pages: '54 Trang',
      price: 199000,
      tableOfContents: [
        'Chương 1: Giải mã thuật toán giữ chân người xem 3s đầu của TikTok, Reels & Shorts',
        'Chương 2: 5 Công thức Hook tâm lý học kích hoạt tò mò tột độ ngay giây đầu tiên',
        'Chương 3: Kỹ thuật lồng ghép hiệu ứng âm thanh chuyển cảnh (Whoosh, Pop, Ting ting)',
        'Chương 4: Case study thực chiến 3 kênh tăng từ 0 lên 100.000 followers trong 28 ngày',
      ],
      excerpt: `Tại sao 90% video ngắn thất bại ngay trong 3 giây đầu tiên?

Thuật toán của các nền tảng video ngắn (TikTok, Facebook Reels, YouTube Shorts) không đánh giá video của bạn dựa trên độ phân giải máy quay hay micro đắt tiền. Yếu tố quyết định 70% lượt phân phối đầu tiên chính là TỶ LỆ DỪNG NGÓN TAY (Thumb-stopping rate).

Nếu người xem lướt qua trong 3 giây đầu, video của bạn bị xếp vào nhóm "nội dung rác" và dừng phân phối vĩnh viễn. Ngược lại, chỉ cần người xem dừng lại quá 3 giây, video được đẩy sang tập đối tượng tiếp theo lớn gấp 10 lần.

Trong cuốn Ebook này, bạn sẽ nắm trọn 5 công thức Hook tâm lý học bất bại đã được kiểm chứng trên hàng trăm triệu view:
1. Hook "Phá vỡ định kiến quen thuộc" (Ví dụ: "Đừng bao giờ bôi kem chống nắng theo cách này...")
2. Hook "Kết quả trước - Quá trình sau"
3. Hook "Bí mật ngầm trong ngành"
4. Hook "Chỉ ra sai lầm mất tiền"
5. Hook "Câu hỏi kích thích lòng tò mò"...`,
    },
    {
      vol: 'EBOOK 02',
      title: 'Vận Hành Đội Ngũ 4 AI Agent Chi Phí Quỹ Lương 0đ',
      desc: 'Hướng dẫn thiết lập 4 đặc vụ AI phối hợp theo chuỗi: từ quét từ khóa ngách, viết kịch bản, làm video đến gửi mã QR thu tiền.',
      image: '/images/blog-ai-agent-system.jpg',
      pages: '62 Trang',
      price: 199000,
      tableOfContents: [
        'Chương 1: Kiến trúc hệ thống 4 AI Agent tự động hóa vận hành doanh nghiệp 1 người',
        'Chương 2: Cấu hình Trợ lý 01 - Nghiên cứu từ khóa thịnh hành & phân tích đối thủ',
        'Chương 3: Cấu hình Trợ lý 02 - Biên soạn kịch bản video ngắn chốt đơn tự động',
        'Chương 4: Cấu hình Trợ lý 03 & 04 - Dựng video CapCut & kích hoạt thanh toán VietQR',
      ],
      excerpt: `Mô hình một người vận hành doanh nghiệp triệu view không còn là điều viễn tưởng.

Bằng việc phân quyền cho 4 AI Agent hoạt động theo pipeline liên tục, bạn tiết kiệm ít nhất 30 triệu đồng quỹ lương nhân sự mỗi tháng:
- Agent 1 (Researcher): Tự động quét từ khóa ngách và phát hiện xu hướng đang lên.
- Agent 2 (Copywriter): Viết kịch bản ngắn chuẩn cấu trúc AIDA chỉ trong 60 giây.
- Agent 3 (Video Producer): Tự động tạo ảnh tham chiếu và ghép hiệu ứng âm thanh chuyển cảnh.
- Agent 4 (Sales Funnel): Tự động xuất mã VietQR nhận tiền và cấp quyền học viên 24/7.

Tất cả các câu lệnh Prompts chuẩn hóa đều được cài đặt sẵn 1-click trong cuốn cẩm nang này...`,
    },
    {
      vol: 'EBOOK 03',
      title: 'Xây Phễu Bán Hàng & Chốt Đơn 24/7 Qua VietQR',
      desc: 'Quy trình dẫn dắt khách hàng từ video ngắn vào phễu quà tặng, tự động xuất mã thanh toán ngân hàng kèm thông báo về điện thoại.',
      image: '/images/blog-sales-funnel-vietqr.jpg',
      pages: '52 Trang',
      price: 199000,
      tableOfContents: [
        'Chương 1: Bản đồ hành trình khách hàng từ video ngắn vào phễu quà tặng',
        'Chương 2: Tích hợp cổng thanh toán VietQR tự động không qua trung gian',
        'Chương 3: Cài đặt Bot Telegram nhận thông báo tức thì khi tiền về tài khoản',
        'Chương 4: Kỹ thuật kích hoạt tài khoản học viên trọn đời tự động trong 1 giây',
      ],
      excerpt: `Khách hàng trên mạng xã hội không có kiên nhẫn để đợi bạn gửi số tài khoản bằng tay.

Khi họ có cảm xúc mua hàng mãnh liệt nhất, một rào cản nhỏ như "nhắn tin shop check giá" sẽ làm mất tới 80% tỷ lệ chuyển đổi. Một phễu bán hàng tự động 24/7 với mã VietQR động kèm thông báo tức thì về Telegram sẽ giúp bạn nhận tiền ngay cả trong lúc ngủ.

Quy trình 3 bước khép kín:
1. Thu hút bằng Lead Magnet Ebook / Công cụ miễn phí.
2. Đề xuất sản phẩm trả phí giá trị cao với chiết khấu giới hạn thời gian.
3. Quét mã QR thanh toán và tự động kích hoạt vào trang học viên ngay lập tức...`,
    },
  ];

  return (
    <div className="bg-[#FFF0ED] min-h-[85vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Banner Ebook */}
        <div className="bg-gradient-to-r from-[#17092E] via-[#261142] to-[#17092E] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-[#C45050]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-[#FF914D] text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                Cẩm Nang Độc Quyền 2026
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
                Kho Ebook &amp; Tài Liệu AI Bán Hàng Thực Chiến
              </h1>
              <p className="text-slate-300 text-base sm:text-lg leading-relaxed font-normal">
                Bộ sách cẩm nang "cầm tay chỉ việc" giúp bạn làm chủ quy trình 4 AI Agent, tự động hóa từ khâu nghiên cứu ngách, dựng video ngắn đến thiết lập phễu VietQR tự động 24/7.
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-2 text-sm text-slate-300 font-semibold">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF914D]" />
                  <span>168 Trang thực chiến</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF914D]" />
                  <span>12.500+ lượt tải</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#FF914D]" />
                  <span>Cập nhật tháng 11/2026</span>
                </div>
              </div>
            </div>

            {/* Form nhận Ebook trực tiếp */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl p-6 sm:p-8 text-[#111827] shadow-2xl border border-[#F2D9D3]">
                {downloadSuccess ? (
                  <div className="text-center py-4 space-y-3.5">
                    <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-inner">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-[#111827]">Đăng Ký Nhận Ebook Thành Công!</h3>
                      <p className="text-sm text-slate-600 leading-relaxed mt-1">
                        Link tải trọn bộ Ebook PDF và kho Template SKILL.md đã được gửi tới <strong>{formData.contact}</strong>.
                      </p>
                    </div>

                    {/* Lưu ý kiểm tra email & Zalo */}
                    <div className="bg-amber-50/90 border border-amber-300/80 rounded-2xl p-3.5 text-left text-xs text-amber-950 leading-relaxed">
                      <p className="font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Lưu ý quan trọng:</span>
                      </p>
                      <p>
                        Hãy kiểm tra lại email (cả mục <strong>Hộp thư đến</strong>, <strong>Quảng cáo</strong> và <strong>Spam / Thư rác</strong>). Nếu chưa nhận được, vui lòng quét mã QR hoặc vào nhóm Zalo để nhận tài liệu trực tiếp.
                      </p>
                    </div>

                    {/* QR Code & Link Nhóm Zalo */}
                    <div className="bg-[#FFF8F6] rounded-2xl p-3.5 border border-[#F2D9D3] flex flex-col items-center">
                      <div className="w-32 h-32 bg-white p-2 rounded-xl border border-slate-200 shadow-xs mb-2.5">
                        <img
                          src="/images/qr-zalo-group.png"
                          alt="Mã QR Nhóm Zalo"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=https%3A%2F%2Fzalo.me%2Fg%2Fwersug423';
                          }}
                        />
                      </div>
                      <a
                        href="https://zalo.me/g/wersug423"
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl bg-[#0068FF] hover:bg-[#0055d4] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Vào Nhóm Zalo Nhận Tài Liệu</span>
                        <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                      </a>
                    </div>

                    <button
                      onClick={() => setDownloadSuccess(false)}
                      className="text-xs font-semibold text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    >
                      ← Tải thêm tài liệu tới email khác
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="text-center pb-2">
                      <span className="text-xs font-black uppercase text-[#C45050] tracking-wider">Miễn Phí 100%</span>
                      <h3 className="text-xl font-black text-[#111827] mt-0.5">Nhận Ngay Bộ Ebook Qua Zalo / Email</h3>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#111827] mb-1">Họ và tên của bạn</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Ví dụ: Nguyễn Văn A"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFF8F6] text-sm text-[#111827] focus:outline-none focus:border-[#C45050] focus:bg-white transition-all font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#111827] mb-1">Số Zalo hoặc Email nhận tài liệu</label>
                      <input
                        type="text"
                        required
                        value={formData.contact}
                        onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                        placeholder="Số điện thoại Zalo hoặc email..."
                        className="w-full px-4 py-2.5 rounded-xl border border-[#F2D9D3] bg-[#FFF8F6] text-sm text-[#111827] focus:outline-none focus:border-[#C45050] focus:bg-white transition-all font-medium"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-black text-sm uppercase tracking-wide shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Tải Ngay Ebook Miễn Phí</span>
                    </button>
                    <p className="text-[11px] text-slate-500 text-center">
                      Cam kết bảo mật thông tin 100%. Không spam, hỗ trợ tải tài liệu tức thì.
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Lưới 3 Cuốn Ebook Chuyên Đề Thực Chiến */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-black uppercase text-[#C45050] tracking-wider">Trọn Bộ 3 Cuốn Cẩm Nang</span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111827]">Nội Dung Nổi Bật Trong Bộ Ebook</h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Mỗi cuốn sách giải quyết một bài toán then chốt trong quá trình kinh doanh và phát triển thương hiệu online bằng AI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {EBOOK_LIST.map((book) => (
              <div
                key={book.vol}
                className="bg-white rounded-2xl border border-[#F2D9D3] p-6 shadow-xs hover:border-[#C45050] transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-[#F2D9D3]/60">
                    <img src={book.image} alt={book.title} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold text-[#C45050]">
                    <span>{book.vol}</span>
                    <span className="text-slate-500">{book.pages}</span>
                  </div>
                  <h3 className="text-[18px] font-black text-[#111827] leading-snug">{book.title}</h3>
                  <p className="text-[14px] text-slate-600 leading-relaxed font-normal">{book.desc}</p>
                </div>

                {/* 4 NÚT HÀNH ĐỘNG: Mở khóa, Giỏ hàng, Đọc thử, Xem chi tiết */}
                <div className="pt-3 space-y-2 border-t border-[#F2D9D3]/70">
                  {/* Hàng 1: Nút Mở khóa + Nút Giỏ hàng */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (onPurchaseEbook) {
                          onPurchaseEbook({
                            id: `ebook-${book.vol.toLowerCase().replace(/\s+/g, '-')}`,
                            title: `${book.vol}: ${book.title}`,
                            price: book.price || 199000,
                            type: 'resource',
                            thumbnail_url: book.image,
                            category: 'Kho Ebook & Tài Liệu',
                            driveLink: 'https://drive.google.com',
                          });
                        }
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white hover:opacity-95 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Mở khóa · {book.price.toLocaleString('vi-VN')} ₫</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (onAddToCart) {
                          onAddToCart({
                            id: `ebook-${book.vol.toLowerCase().replace(/\s+/g, '-')}`,
                            title: `${book.vol}: ${book.title}`,
                            price: book.price || 199000,
                            thumbnail: book.image,
                            categoryLabel: 'EBOOK THỰC CHIẾN',
                            type: 'resource',
                          });
                        }
                      }}
                      className="w-10 h-10 rounded-xl bg-[#FFF0ED] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 shadow-2xs group/cart"
                      title="Thêm Ebook vào giỏ hàng"
                    >
                      <ShoppingCart className="w-4 h-4 group-hover/cart:text-[#FF914D] transition-colors" />
                    </button>
                  </div>

                  {/* Hàng 2: Đọc thử + Xem chi tiết */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveReadingBook(book)}
                      className="py-2 px-2.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] text-[#C45050] hover:bg-[#FFF0ED] font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Đọc thử</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveDetailBook(book)}
                      className="py-2 px-2.5 rounded-xl bg-white border border-[#E9C7BF] text-[#111827] hover:bg-[#FFF0ED] font-bold text-xs flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#C45050]" />
                      <span>Xem chi tiết</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Modal Đọc Thử Ebook */}
          {activeReadingBook && (
            <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl border border-[#F2D9D3] space-y-5 animate-in fade-in zoom-in-95 duration-200">
                <button
                  onClick={() => setActiveReadingBook(null)}
                  className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-2 text-xs font-black uppercase text-[#C45050] tracking-wider">
                  <BookOpen className="w-4 h-4" />
                  <span>Bản Đọc Thử Miễn Phí ({activeReadingBook.vol})</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-black text-[#111827] leading-snug">
                  {activeReadingBook.title}
                </h3>

                <div className="bg-[#FFF8F6] rounded-2xl p-5 border border-[#F2D9D3] text-[15px] sm:text-[16px] text-[#111827] leading-relaxed whitespace-pre-line font-medium max-h-[360px] overflow-y-auto">
                  {activeReadingBook.excerpt}
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[#F2D9D3]">
                  <span className="text-xs text-slate-500 font-medium">
                    Bạn đang đọc trích đoạn mẫu. Hãy mở khóa để tải trọn bộ {activeReadingBook.pages} PDF.
                  </span>
                  <button
                    onClick={() => {
                      const b = activeReadingBook;
                      setActiveReadingBook(null);
                      if (onPurchaseEbook) {
                        onPurchaseEbook({
                          id: `ebook-${b.vol.toLowerCase().replace(/\s+/g, '-')}`,
                          title: `${b.vol}: ${b.title}`,
                          price: b.price || 199000,
                          type: 'resource',
                          thumbnail_url: b.image,
                          category: 'Kho Ebook & Tài Liệu',
                          driveLink: 'https://drive.google.com',
                        });
                      }
                    }}
                    className="w-full sm:w-auto py-2.5 px-6 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    Mở Khóa Toàn Bộ (199.000 ₫)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Modal Xem Chi Tiết Ebook */}
          {activeDetailBook && (
            <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl border border-[#F2D9D3] space-y-6 animate-in fade-in zoom-in-95 duration-200">
                <button
                  onClick={() => setActiveDetailBook(null)}
                  className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="flex items-start gap-4">
                  <div className="w-20 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-[#F2D9D3]">
                    <img src={activeDetailBook.image} alt={activeDetailBook.title} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase text-[#C45050] tracking-wider">{activeDetailBook.vol}</span>
                    <h3 className="text-xl font-black text-[#111827] leading-snug mt-1">{activeDetailBook.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">Định dạng: PDF chất lượng cao • Độ dài: {activeDetailBook.pages} • Cập nhật 2026</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-sm font-extrabold text-[#111827] uppercase tracking-wider">Mục lục chi tiết cẩm nang:</h4>
                  <div className="space-y-2">
                    {activeDetailBook.tableOfContents?.map((toc: string, i: number) => (
                      <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3]/70 text-sm font-semibold text-[#111827]">
                        <CheckCircle2 className="w-4 h-4 text-[#FF914D] shrink-0 mt-0.5" />
                        <span>{toc}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3 border-t border-[#F2D9D3]">
                  <button
                    onClick={() => {
                      const b = activeDetailBook;
                      setActiveDetailBook(null);
                      if (onPurchaseEbook) {
                        onPurchaseEbook({
                          id: `ebook-${b.vol.toLowerCase().replace(/\s+/g, '-')}`,
                          title: `${b.vol}: ${b.title}`,
                          price: b.price || 199000,
                          type: 'resource',
                          thumbnail_url: b.image,
                          category: 'Kho Ebook & Tài Liệu',
                          driveLink: 'https://drive.google.com',
                        });
                      }
                    }}
                    className="flex-1 w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-black text-xs uppercase tracking-wider shadow-md hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Mở Khóa Ngay ({activeDetailBook.price.toLocaleString('vi-VN')} ₫)</span>
                  </button>

                  <button
                    onClick={() => {
                      const b = activeDetailBook;
                      if (onAddToCart) {
                        onAddToCart({
                          id: `ebook-${b.vol.toLowerCase().replace(/\s+/g, '-')}`,
                          title: `${b.vol}: ${b.title}`,
                          price: b.price || 199000,
                          thumbnail: b.image,
                          categoryLabel: 'EBOOK THỰC CHIẾN',
                          type: 'resource',
                        });
                      }
                      setActiveDetailBook(null);
                    }}
                    className="py-3 px-5 rounded-full bg-[#FFF8F6] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Thêm Vào Giỏ</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Khung chuyển hướng sang Khóa học hoặc Kho Skill */}
        <div className="bg-white rounded-2xl border border-[#F2D9D3] p-8 text-center space-y-4 shadow-xs">
          <h3 className="text-xl sm:text-2xl font-black text-[#111827]">
            Bạn Muốn Được Cầm Tay Chỉ Việc Trực Tiếp?
          </h3>
          <p className="text-slate-600 text-sm max-w-2xl mx-auto leading-relaxed">
            Tham gia ngay các khóa học thực chiến hoặc tải trọn bộ câu lệnh SKILL.md đã được đóng gói sẵn để thực hành ra sản phẩm ngay hôm nay.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigateTab('courses')}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-sm shadow-md hover:opacity-95 transition-all cursor-pointer"
            >
              Xem Kho Khóa Học
            </button>
            <button
              onClick={() => onNavigateTab('tools')}
              className="px-6 py-3 rounded-full bg-[#0A0317] text-white font-bold text-sm hover:bg-slate-800 transition-all cursor-pointer"
            >
              Khám Phá Kho Công Cụ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// DỮ LIỆU SLIDE CHO MÔ HÌNH HERO TƯƠNG TÁC LAI (HYBRID HERO) - CẢM HỨNG VINBUS

// --- DỮ LIỆU CÂU HỎI THƯỜNG GẶP (HỌC TỪ GITIHO CLAUDE AGENTIC) ---
const FAQ_DATA = [
  {
    q: 'Tôi không biết lập trình / không biết code có tự xây được AI Agent không?',
    a: 'Hoàn toàn làm được! Khóa học được thiết kế theo phương pháp "Cầm tay chỉ việc 100%" dành riêng cho người kinh doanh và văn phòng. Toàn bộ hệ thống AI Agent được thiết lập qua giao diện kéo thả trực quan tiếng Việt và bộ kịch bản Template nạp sẵn 1-click. Bạn chỉ cần biết dùng máy tính cơ bản là đã có thể vận hành trơn tru.'
  },
  {
    q: 'Tôi có cần cài đặt Chat GPT hay Claude AI không?',
    a: 'Không bắt buộc, bạn hoàn toàn có thể tạo ra các Agent trợ lý mà không cần nâng cấp tài khoản Chat GPT hoặc Claude AI. Khóa học hướng dẫn bạn tận dụng các nền tảng và tài nguyên miễn phí sẵn có để vận hành đội ngũ Agent hiệu quả nhất.'
  },
  {
    q: 'Máy tính cấu hình yếu hoặc laptop văn phòng có làm việc được không?',
    a: 'Hoàn toàn được! Toàn bộ quá trình xử lý kịch bản, tạo ảnh và render video được vận hành trên nền tảng đám mây (Cloud AI). Máy tính của bạn không cần card đồ họa rời đắt tiền, chỉ cần kết nối Internet ổn định là có thể quản lý cả đội ngũ Agent.'
  },
  {
    q: 'Sau khi học bao lâu thì tôi có thể áp dụng ra kết quả thực tế?',
    a: 'Ngay trong tuần đầu tiên! Bạn sẽ tự tay kích hoạt được 2 Agent đầu tiên: Agent quét từ khóa xu hướng và Agent viết kịch bản video viral. Nhiều học viên đã sản xuất được 10-20 video ngắn đầu tiên và nhận đơn hàng tự nhiên ngay trong quá trình thực hành.'
  }
];

const HERO_SLIDES = [
  {
    id: 0,
    tag: '⚡ AI AUTOMATION',
    tagBadge: 'HOT TRENDING',
    title: 'Quy Trình Xây Kênh Chuẩn SEO & AI Agent Triệu View',
    desc: 'Làm chủ công nghệ AI biến kịch bản thành video ngắn viral trên TikTok, Shorts & Reels. Tối ưu thuật toán tìm kiếm và tăng trưởng tệp khách hàng tự nhiên.',
    shortDesc: 'Biến kịch bản thành video viral đa nền tảng, tối ưu SEO hút khách tự nhiên.',
    image: '/images/slide-ai-agent-workflow.png',
    metricBadge: { icon: '📈', text: '+300% Doanh Số', sub: 'Tăng trưởng tự động' },
    highlightPill: { icon: '🔥', text: '12.500+ Học viên thực chiến' },
    ctaTarget: '/khoa-hoc',
    ctaText: 'Xem Khóa Học Xây Kênh',
  },
  {
    id: 1,
    tag: '🤖 100% AI TECH',
    tagBadge: 'FREE 100%',
    title: 'AI Biến Ảnh & Kịch Bản Thành Video Tự Động',
    desc: 'Tự động hóa hoàn toàn từ ảnh tĩnh sang video nói mượt mà, gõ lệnh typewriter, ghép nhạc chuẩn xác, không cần lộ mặt hay thiết bị quay đắt đỏ.',
    shortDesc: 'Chuyển ảnh tĩnh thành video nói mượt mà, ghép nhạc tự động, không cần lộ mặt.',
    image: '/images/slide-ai-video-creator.jpg',
    metricBadge: { icon: '⚡', text: 'Xuất Video 60s', sub: 'Tiết kiệm 90% thời gian' },
    highlightPill: { icon: '✨', text: 'Trọn bộ công cụ AI miễn phí' },
    ctaTarget: '/cong-cu',
    ctaText: 'Trải Nghiệm Công Cụ AI',
  },
  {
    id: 2,
    tag: '💰 KIẾM TIỀN ONLINE',
    tagBadge: 'PASSIVE INCOME',
    title: 'Đội Ngũ AI Agent Bán Hàng Tự Động 24/7',
    desc: 'Xây dựng phễu bán hàng khép kín từ nội dung AI đến trang thanh toán VietQR tự động, biến đam mê công nghệ thành nguồn thu nhập thụ động bền vững.',
    shortDesc: 'Vận hành phễu bán hàng đến thanh toán VietQR 24/7, tạo thu nhập tự động.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85',
    metricBadge: { icon: '💰', text: 'Cỗ Máy Tự Động 24/7', sub: '' },
    highlightPill: { icon: '🎯', text: 'Tối ưu quy trình X3 kết quả' },
    ctaTarget: '/ebooks',
    ctaText: 'Nhận Ebook Bán Hàng',
  },
];

function resolveHeroSlideDestination(slide: any): { tab: WebTab; href: string } {
  const text = `${slide?.ctaText || ''} ${slide?.ctaTarget || ''}`.toLowerCase();
  if (text.includes('ebook') || text.includes('lead-magnet')) {
    return { tab: 'ebook', href: '/ebooks' };
  }
  if (text.includes('công cụ') || text.includes('cong-cu') || text.includes('tool')) {
    return { tab: 'tools', href: '/cong-cu' };
  }
  return { tab: 'courses', href: '/khoa-hoc' };
}

export type WebTab =
  | 'home'
  | 'about'
  | 'courses'
  | 'tools'
  | 'skills'
  | 'deals'
  | 'ebook'
  | 'blog'
  | 'community'
  | 'cart'
  | 'admin'
  | 'my-courses';

export const TAB_TO_PATH: Record<WebTab, string> = {
  home: '/',
  about: '/gioi-thieu',
  courses: '/khoa-hoc',
  tools: '/cong-cu',
  skills: '/thiet-ke-web',
  deals: '/combo',
  ebook: '/ebooks',
  blog: '/blog',
  community: '/dong-hanh',
  cart: '/gio-hang',
  admin: '/admin',
  'my-courses': '/tai-khoan',
};

export const PATH_TO_TAB: Record<string, WebTab> = {
  '/': 'home',
  '/gioi-thieu': 'about',
  '/chuyen-gia-hue-nguyen': 'about',
  '/khoa-hoc': 'courses',
  '/cong-cu': 'tools',
  '/cong-cu-ai': 'tools',
  '/thiet-ke-web': 'skills',
  '/skills': 'skills',
  '/skill': 'skills',
  '/combo': 'deals',
  '/uu-dai': 'deals',
  '/ebooks': 'ebook',
  '/ebook': 'ebook',
  '/blog': 'blog',
  '/dong-hanh': 'community',
  '/community': 'community',
  '/gio-hang': 'cart',
  '/tai-khoan': 'my-courses',
};

export const NAV_ITEMS: Array<{
  id: WebTab;
  label: string;
  href: string;
}> = [
  { id: 'home', label: 'Trang Chủ', href: '/' },
  { id: 'about', label: 'Giới Thiệu', href: '/gioi-thieu' },
  { id: 'courses', label: 'Khóa Học', href: '/khoa-hoc' },
  { id: 'tools', label: 'Công Cụ', href: '/cong-cu' },
  { id: 'skills', label: 'Thiết Kế Web', href: '/thiet-ke-web' },
  { id: 'ebook', label: 'Ebook', href: '/ebooks' },
  { id: 'blog', label: 'Blog', href: '/blog' },
  { id: 'community', label: 'Đồng Hành', href: '/dong-hanh' },
];

export interface AiSkillItem {
  videoUrl?: string; // Link video skill
  videoRatio?: 'vertical' | 'horizontal';
  id: string;
  num: string;
  title: string;
  posterHeadline: string;
  shortLabel: string;
  category: 'Thiết kế & Ảnh' | 'Video & Kịch bản' | 'Bán hàng 24/7';
  badge: string;
  engineBadge: string;
  price: number;
  originalPrice?: number;
  usageMetric: string;
  thumbnail: string;
  toolId: string;
  summary: string;
  outputs: string[];
  markdownContent: string;
}

const SKILL_HALLS: Array<{
  id: 'Thiết kế & Ảnh' | 'Video & Kịch bản' | 'Bán hàng 24/7';
  hallTag: string;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'Thiết kế & Ảnh',
    hallTag: 'Nhóm 01',
    title: 'Công Cụ Hình Ảnh & Thương Hiệu Cá Nhân',
    subtitle: 'Thiết kế poster, tách nền sản phẩm 4K và đồng bộ bộ nhận diện thương hiệu ngay trên trình duyệt hoặc dán vào AI.',
  },
  {
    id: 'Video & Kịch bản',
    hallTag: 'Nhóm 02',
    title: 'Công Cụ Kịch Bản & Video Ngắn Viral',
    subtitle: 'Viết kịch bản hook 3 giây giữ chân người xem, giật tít tiêu đề SEO và dựng video AI tự động không cần lộ mặt.',
  },
  {
    id: 'Bán hàng 24/7',
    hallTag: 'Nhóm 03',
    title: 'Công Cụ Tự Động Hóa & Phễu Bán Hàng 24/7',
    subtitle: 'Kết nối đội ngũ 4 AI Agent từ khâu tìm từ khóa ngách đến tặng Ebook và chốt đơn VietQR tự động không cần code.',
  },
];

export type WebDesignTemplateItem = WebTemplateItem;

export const AI_SKILLS_DATA: AiSkillItem[] = [
  {
    "id": "skill-brand-studio",
    "num": "01",
    "title": "Xưởng Ảnh Thương Hiệu Cá Nhân",
    "posterHeadline": "XƯỞNG ẢNH THƯƠNG HIỆU CÁ NHÂN",
    "shortLabel": "Thương hiệu & Poster",
    "category": "Thiết kế & Ảnh",
    "badge": "ĐẠI DIỆN 2026",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/skill-char-main.jpg",
    "toolId": "remove-bg",
    "summary": "Quy trình chuẩn hóa tạo ảnh chân dung chuyên gia KOL, chèn chữ tiêu đề nghệ thuật và badge thương hiệu sắc nét để đăng bài Facebook/TikTok đa nền tảng.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: xuong-anh-thuong-hieu-ca-nhan\ndescription: Tự động hóa quy trình sản xuất bộ ảnh thương hiệu cá nhân, chân dung chuyên gia KOL, xử lý ánh sáng studio rèm cửa ấm, bố cục chừa khoảng thở 20% đặt text overlay và badge thương hiệu Hoclamonline đồng bộ.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: remove-bg\nshort_label: Thương hiệu & Poster\nposter_headline: XƯỞNG ẢNH THƯƠNG HIỆU CÁ NHÂN\nnum: \"01\"\nprice: 0\noriginal_price: 299000\nengine_badge: Dán vào AI\n---\n\n# SKILL: XƯỞNG ẢNH THƯƠNG HIỆU CÁ NHÂN CHUYÊN NGHIỆP\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nSkill này giúp bạn tạo ra bộ ảnh nhận diện thương hiệu cá nhân đạt chuẩn Studio cao cấp cho diễn giả, chuyên gia đào tạo, chủ doanh nghiệp hoặc nhà sáng tạo nội dung. Đảm bảo 100% ảnh xuất ra giữ nguyên nét mặt đặc trưng, ánh sáng rèm cửa tự nhiên, bố cục chừa khoảng thở phía trên để chèn tiêu đề bài viết và gắn badge uy tín.\n\n---\n\n## 2. QUY TRÌNH THỰC THI 5 BƯỚC (WORKFLOW)\n\n### Bước 1: Chuẩn bị nguyên liệu đầu vào\n- Chọn 1 ảnh chụp rõ mặt thẳng góc, ánh sáng đủ, không bị che khuất hoặc mờ nhòe.\n- Xác định phong cách trang phục: Áo thun cam năng động thương hiệu / Vest blazer chững chạc / Áo sơ mi tối giản.\n\n### Bước 2: Tạo Prompt tạo ảnh AI (Midjourney v6 / Flux.1 / Stable Diffusion)\nSử dụng cấu trúc câu lệnh sau để sinh ảnh:\n```text\n[Chân dung]: Professional Vietnamese KOL portrait of [GIỚI TÍNH, ĐỘ TUỔI, MÔ TẢ ĐẶC ĐIỂM], wearing [TRANG PHỤC & MÀU SẮC], warm studio lighting through sheer curtain, soft shadows.\n[Bố cục]: Upper 20% of frame left empty with clean breathable background for text overlay, rule of thirds, medium close-up shot.\n[Chất lượng]: Shot on Sony A7IV 85mm f/1.8 lens, photorealistic 8k, ultra-detailed skin texture, filmic color grading, aspect ratio 3:4 or 4:5 --ar 3:4 --v 6.0 --style raw\n```\n\n### Bước 3: Tách nền & Tinh chỉnh sắc độ\n- Tách nền bằng công cụ AI để cô lập chủ thể hoặc làm mờ hậu cảnh (Depth of field) tạo độ sâu điện ảnh.\n- Nâng độ phân giải (Upscale 2x/4x) giữ nguyên vi sợi tóc con và nét mắt sắc nét.\n\n### Bước 4: Thiết kế Typography & Badge Thương hiệu\n- **Tiêu đề chính**: Đặt ở 20% khoảng trống phía trên ảnh. Dùng font không chân đậm nét (Montserrat Black / Anton) hoặc Serif cổ điển (Playfair Display).\n- **Badge thương hiệu**: Gắn nhãn nhỏ bo góc tròn ở góc trên bên trái: `[ HOCLAMONLINE.COM • CHUYỂN GIAO THỰC CHIẾN ]`.\n- **Màu chữ**: Trắng tuyết (#FFFFFF) có viền đổ bóng nhẹ (Drop shadow: 0 4px 12px rgba(0,0,0,0.5)) hoặc màu vàng ánh kim (#F59E0B).\n\n### Bước 5: Xuất bản đa nền tảng\n- Tỷ lệ 3:4 (1200x1600px) hoặc 4:5 (1200x1500px) cho bài viết Facebook & Instagram.\n- Tỷ lệ 9:16 (1080x1920px) cho Story, Reels và bìa TikTok.\n\n---\n\n## 3. BỘ PROMPT MẪU ÁP DỤNG NGAY\n\n### Mẫu 1: Phong cách Nữ chuyên gia Đào tạo / Doanh nhân trẻ\n```text\nPrompt: A photorealistic studio portrait of an inspiring Vietnamese female coach, 28 years old, cheerful warm smile, wearing an orange smart-casual crewneck t-shirt with subtle modern typography, seated by a sunlit wooden desk with laptop and minimalist green plant in background. Soft golden hour light pouring through sheer window curtains, cinematic shallow depth of field. Generous breathable negative space at the top 25% of the frame for headline text. Hasselblad X2D 100C, 85mm lens, f/2.0, ISO 100, master photography, hyper-realistic skin details --ar 3:4 --v 6.0\n```\n\n### Mẫu 2: Phong cách Nam chuyên gia Công nghệ / AI Automation\n```text\nPrompt: Premium portrait of a confident Vietnamese male tech founder, 32 years old, sharp focused gaze, wearing a dark navy blazer over a clean black t-shirt, standing in a contemporary creative studio with soft ambient lighting and subtle architectural lines. Clean uncluttered upper space for text placement. 8k resolution, crisp facial features, natural cinematic color tone, soft rim light on shoulders --ar 3:4 --v 6.0\n```\n\n---\n\n## 4. TIÊU CHUẨN KIỂM DUYỆT CHẤT LƯỢNG (CHECKLIST)\n- [x] Khuôn mặt tự nhiên, không bị méo chi tiết mắt, môi hoặc ngón tay.\n- [x] Ánh sáng hài hòa, da sáng ấm không bị bệt màu hoặc cháy sáng.\n- [x] Có khoảng trống sạch ít nhất 20% ở phần trên để đặt tiêu đề không đè lên đầu chủ thể.\n- [x] Chữ tiêu đề tương phản cao, đọc rõ ràng ngay cả trên màn hình điện thoại 5 inch.\n"
  },
  {
    "id": "skill-design-cutout",
    "num": "02",
    "title": "Tách Nền Sản Phẩm Trong Suốt 4K",
    "posterHeadline": "TÁCH NỀN TRONG SUỐT",
    "shortLabel": "Tách nền PNG 4K",
    "category": "Thiết kế & Ảnh",
    "badge": "STUDIO AI • PNG",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/tool-cutout-product.jpg",
    "toolId": "remove-bg",
    "summary": "Tách chủ thể sản phẩm và chân dung sắc nét, khử hoàn toàn viền lem màu nền cũ, giữ nguyên chi tiết vật thể và xuất file PNG nền trong suốt 4K.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: studio-background-remover\ndescription: Tự động hóa quy trình tách nền ảnh sản phẩm và chân dung sắc nét cao 4K, khử sạch viền lem màu halo, giữ nguyên vi sợi tóc và vật liệu trong suốt, xuất file PNG không watermark.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: remove-bg\nshort_label: Tách nền PNG 4K\nposter_headline: TÁCH NỀN TRONG SUỐT\nnum: \"02\"\nprice: 0\noriginal_price: 299000\nengine_badge: Dán vào AI\n---\n\n# SKILL: TÁCH NỀN SẢN PHẨM & CHÂN DUNG TRONG SUỐT 4K\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nSkill này cung cấp quy trình và thuật toán xử lý ảnh tách nền chuyên nghiệp đạt chuẩn thương mại điện tử (Shopee Mall, TikTok Shop, Amazon). Khử sạch hoàn toàn viền lem màu nền cũ (color spill/halo effect), giữ trọn vẹn chi tiết mép lông vũ, tóc tơ và chai lọ trong suốt.\n\n---\n\n## 2. QUY TRÌNH THỰC THI 4 BƯỚC\n\n### Bước 1: Tiền xử lý tương phản ảnh gốc\n- Tăng độ tương phản nhẹ giữa chủ thể và hậu cảnh (Exposure / Clarity +10%).\n- Đảm bảo ánh sáng vùng viền rõ ràng trước khi đưa vào mô hình phân đoạn AI (Segmentation Model).\n\n### Bước 2: Áp dụng thuật toán Alpha Matting\n- Sử dụng mô hình AI (Rembg BiRefNet / RMBG-1.4 / Segment Anything):\n```python\n# Cấu hình tham số tách nền độ phân giải cao\nmodel = \"birefnet-general\"\nalpha_matting = True\nalpha_matting_foreground_threshold = 240\nalpha_matting_background_threshold = 10\nalpha_matting_erode_size = 10\n```\n\n### Bước 3: Khử viền lem màu (Decontamination & Defringe)\n- Khử sạch viền lem màu xanh lá / đỏ của phông nền cũ bám trên mép tóc hoặc vỏ sản phẩm.\n- Tự động bù mép bằng màu trung tính của chủ thể.\n\n### Bước 4: Đóng gói và xuất file thành phẩm\n- Xuất định dạng **PNG 32-bit (RGBA)** chứa kênh Alpha trong suốt.\n- Giữ nguyên kích thước pixel gốc và độ phân giải 300 DPI, sẵn sàng kéo thả vào Canva, Photoshop, Premiere.\n\n---\n\n## 3. CHECKLIST KIỂM ĐỊNH KẾT QUẢ\n- [x] Không bị khuyết viền sản phẩm, không ăn lẹm vào chi tiết chính.\n- [x] Vùng tóc con giữ được sợi mảnh mềm mại, không bị bết thành khối nhựa.\n- [x] Kênh Alpha sạch hoàn toàn 100% không còn hạt nhiễu (noise artifacts).\n- [x] Dung lượng file tối ưu, nạp nhanh vào trình chỉnh sửa.\n"
  },
  {
    "id": "skill-poster-sync",
    "num": "03",
    "title": "Bộ 10 Poster Sản Phẩm Đồng Bộ",
    "posterHeadline": "POSTER SẢN PHẨM ĐỒNG BỘ",
    "shortLabel": "Poster quảng cáo",
    "category": "Thiết kế & Ảnh",
    "badge": "PRO • BÁN HÀNG",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 299000,
    "usageMetric": "5.0 ★ • 1.2k lượt tải",
    "thumbnail": "/images/tool-personal-color.jpg",
    "toolId": "color-palette",
    "summary": "Từ 1 ảnh sản phẩm thô, xuất ra bộ 10 layout poster quảng cáo Shopee, Facebook Ads, TikTok Shop đồng bộ nhận diện thương hiệu, màu sắc và typography.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: ten-product-posters-pack\ndescription: Tự động hóa sản xuất bộ 10 layout poster quảng cáo sản phẩm đồng bộ cho sàn TMĐT Shopee, Lazada, TikTok Shop và Facebook Ads từ một ảnh sản phẩm đơn lẻ.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: color-palette\nshort_label: Poster quảng cáo\nposter_headline: POSTER SẢN PHẨM ĐỒNG BỘ\nnum: \"03\"\nprice: 135000\noriginal_price: 299000\nengine_badge: SKILL.md Pro\n---\n\n# SKILL: SẢN XUẤT BỘ 10 POSTER SẢN PHẨM ĐỒNG BỘ THƯƠNG HIỆU\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nBiến một bức ảnh sản phẩm đơn lẻ thành hệ sinh thái 10 tấm poster quảng cáo hoàn chỉnh. Giúp gian hàng tăng tỷ lệ click (CTR +180%) và chuyển đổi đơn hàng ngay trên Shopee Mall, TikTok Shop và Facebook Ads.\n\n---\n\n## 2. MA TRẬN 10 LAYOUT POSTER BẮT BUỘC\n\n1. **Layout 01 - Hero Main Poster**: Ảnh sản phẩm trung tâm sắc nét + Tên sản phẩm lớn + Huy hiệu chính hãng 100%.\n2. **Layout 02 - Problem & Solution**: Đặt vấn đề nỗi đau khách hàng gặp phải ➔ Giải pháp sản phẩm giải quyết.\n3. **Layout 03 - Ingredient / Specs Breakdown**: Phóng to các thành phần hoạt chất / thông số kỹ thuật cốt lõi kèm đường chỉ dẫn.\n4. **Layout 04 - Before & After Comparison**: Bảng so sánh trực quan Trước và Sau khi sử dụng sản phẩm.\n5. **Layout 05 - 3 Lý Do Nên Mua Ngay**: 3 icon nổi bật tóm tắt lợi ích lớn nhất (Tiết kiệm, Tiện lợi, Hiệu quả).\n6. **Layout 06 - Chứng Nhận & Bảo Hành**: Giấy chứng nhận chất lượng, bảo hành 1 đổi 1 trong 30 ngày.\n7. **Layout 07 - Hướng Dẫn Sử Dụng 3 Bước**: 3 bước thao tác dễ dàng giúp khách hàng an tâm đặt mua.\n8. **Layout 08 - Feedback Khách Hàng / Đánh Giá 5 Sao**: Trích dẫn cảm nhận thực tế kèm ảnh chụp trải nghiệm.\n9. **Layout 09 - Quà Tặng Kèm Siêu Hời**: Trình bày combo quà tặng độc quyền khi đặt hàng hôm nay.\n10. **Layout 10 - Flash Sale Chốt Đơn**: Đồng hồ đếm ngược, voucher giảm giá sốc, nút MUA NGAY đỏ rực.\n\n---\n\n## 3. PROMPT TẠO BỐ CỤC ĐỒNG BỘ (MIDJOURNEY / CANVA AI)\n```text\nPrompt Template:\nCommercial product advertisement poster for [TÊN SẢN PHẨM], professional e-commerce product photography, 3D floating display stand, podium with soft studio lighting. Background color gradient matching brand palette: [MÃ MÀU CHÍNH]. Clean modern graphic layout, plenty of negative space for text badges and promo stickers. 8k resolution, photorealistic, sharp focus --ar 1:1 --v 6.0\n```\n\n---\n\n## 4. TIÊU CHUẨN XUẤT BẢN\n- Tỷ lệ vuông chuẩn: 1080x1080px (1:1) cho gian hàng Shopee / Lazada / Facebook Carousel.\n- Tỷ lệ dọc chuẩn: 1080x1920px (9:16) cho video TikTok Shop & Story.\n- Bảng mã màu đồng bộ xuyên suốt 10 tấm, font chữ tiếng Việt không bị lỗi gãy nét.\n"
  },
  {
    "id": "skill-font-color",
    "num": "04",
    "title": "Ghép Font & Bảng Màu Thương Hiệu",
    "posterHeadline": "GHÉP FONT & MÀU THƯƠNG HIỆU",
    "shortLabel": "Design System",
    "category": "Thiết kế & Ảnh",
    "badge": "DESIGN KIT",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 299000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/pain-ref-4.jpg",
    "toolId": "font-pairing",
    "summary": "Gợi ý các cặp font tiếng Việt gõ đủ dấu hoàn hảo cùng bộ mã màu HEX đạt chuẩn độ tương phản UI/UX cho bìa Ebook, video và trang đích.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: vietnamese-font-color-pairing\ndescription: Chuẩn hóa hệ thống Typography tiếng Việt gõ không lỗi dấu và xây dựng bảng mã màu HEX nhận diện thương hiệu đạt tiêu chuẩn độ tương phản WCAG AA cho website, video và poster.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: font-pairing\nshort_label: Design System\nposter_headline: GHÉP FONT & MÀU THƯƠNG HIỆU\nnum: \"04\"\nprice: 0\noriginal_price: 299000\nengine_badge: Dán vào AI\n---\n\n# SKILL: GHÉP FONT TIẾNG VIỆT & XÂY DỰNG BẢNG MÀU THƯƠNG HIỆU\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nCung cấp công thức phối hợp cặp Font chữ Tiếng Việt (Headline & Body) và xây dựng bảng màu nhận diện thương hiệu 60-30-10. Đảm bảo chữ hiển thị sắc nét trên cả màn hình điện thoại di động và máy tính, không bao giờ bị lỗi nhảy dấu gạch ngang (font fallback bug).\n\n---\n\n## 2. NGUYÊN TẮC PHỐI CẶP FONT TIẾNG VIỆT VÀNG (GOOGLE FONTS)\n\n### Combo 1: Công Nghệ, Khóa Học & Hiện Đại\n- **Tiêu đề (Headline)**: `Montserrat` (Black 900 / ExtraBold 800) - Khỏe khoắn, dứt khoát.\n- **Nội dung (Body)**: `Be Vietnam Pro` (Regular 400 / Medium 500) - Font tối ưu riêng cho tiếng Việt, độ cao x-height lớn, đọc lâu không mỏi mắt.\n\n### Combo 2: Sang Trọng, Bất Động Sản & Luxury\n- **Tiêu đề (Headline)**: `Playfair Display` (Bold 700 Italic) hoặc `Cinzel` (Bold 700).\n- **Phụ đề nghệ thuật**: `Dancing Script` (Bold 700) tạo nét mềm mại chuẩn phong cách video viral.\n- **Nội dung (Body)**: `Montserrat` hoặc `Be Vietnam Pro`.\n\n### Combo 3: Ẩm Thực, Du Lịch & Thân Thiện\n- **Tiêu đề (Headline)**: `Baloo 2` (ExtraBold 800) kết hợp `Caveat` (Handwritten).\n- **Nội dung (Body)**: `Quicksand` (SemiBold 600) bo tròn dễ thương, gần gũi.\n\n---\n\n## 3. CÔNG THỨC PHỐI MÀU THƯƠNG HIỆU 60 - 30 - 10\n\n- **60% Màu Nền Chủ Đạo**: Tone sáng ấm nhẹ mắt (`#FFF8F6` hoặc `#FAFAFA`) hoặc Tone tối Cyber đẳng cấp (`#0A0317` / `#0F172A`).\n- **30% Màu Cấu Trúc & Thẻ Card**: Màu trắng tuyết (`#FFFFFF`) hoặc xám viền (`#F2D9D3`) tạo độ tương phản rõ ràng.\n- **10% Màu Điểm Nhấn Kêu Gọi Hành Động (CTA Accent)**:\n  - Cam năng lượng chuyển đổi: `#FF914D` ➔ `#C45050`\n  - Vàng kim sang trọng: `#F59E0B` ➔ `#FBBF24`\n  - Xanh neon công nghệ: `#06B6D4` ➔ `#3B82F6`\n\n---\n\n## 4. MÃ CSS NHÚNG SẴN DÀNH CHO WEB DESIGNER\n```css\n@import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;700;900&family=Montserrat:wght@700;800;900&family=Playfair+Display:ital,wght@0,700;1,700&family=Dancing+Script:wght@700&display=swap');\n\n:root {\n  --font-heading: 'Montserrat', sans-serif;\n  --font-serif: 'Playfair Display', serif;\n  --font-script: 'Dancing Script', cursive;\n  --font-body: 'Be Vietnam Pro', sans-serif;\n  \n  --bg-canvas: #FFF8F6;\n  --text-main: #111827;\n  --accent-cta: #FF914D;\n  --accent-secondary: #C45050;\n}\n```\n"
  },
  {
    "id": "skill-viral-script",
    "num": "05",
    "title": "Kịch Bản Video Ngắn Hook 3s",
    "posterHeadline": "KỊCH BẢN VIRAL HOOK 3S",
    "shortLabel": "Kịch bản chuyển đổi",
    "category": "Video & Kịch bản",
    "badge": "VIRAL • CONVERSION",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/tool-video-script.jpg",
    "toolId": "script-generator-pro",
    "summary": "Đóng gói sẵn công thức viết kịch bản video ngắn theo thời lượng (15s/30s/45s/60s), cấu trúc 4 phần: Hook 3s mở đầu, Đặt vấn đề, Giải pháp đột phá, Kêu gọi hành động tự nhiên.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: viral-short-video-script\ndescription: Tự động hóa sản xuất kịch bản video ngắn triệu view TikTok, Reels, Shorts với cấu trúc Hook 3s giữ chân người xem, dẫn dắt cảm xúc và kích hoạt tỷ lệ chốt đơn tự nhiên.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: script-generator-pro\nshort_label: Kịch bản chuyển đổi\nposter_headline: KỊCH BẢN VIRAL HOOK 3S\nnum: \"05\"\nprice: 0\noriginal_price: 350000\nengine_badge: Dán vào AI\n---\n\n# SKILL: BIÊN KỊCH VIDEO NGẮN CHUẨN HOOK 3S CHUYỂN ĐỔI CAO\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nSkill này biến bất kỳ ý tưởng thô hoặc sản phẩm nào thành kịch bản video ngắn hoàn chỉnh theo công thức 4 bước vàng: **Hook 3s mở đầu ➔ Nêu vấn đề nỗi đau ➔ Đưa ra giải pháp ➔ Kêu gọi hành động (CTA)**. Khớp chính xác thời lượng 30s - 60s, có gợi ý hành động hình ảnh và âm thanh cụ thể.\n\n---\n\n## 2. CÔNG THỨC 4 BƯỚC VIẾT KỊCH BẢN TRIỆU VIEW\n\n### Phần 1: Hook Mở Đầu (0 - 3 giây)\n- Câu mở đầu giật tít đánh trúng nỗi sợ / tò mò lớn nhất của khán giả.\n- Hành động gây chú ý: Chặn camera, gõ bàn phím, chỉ tay vào màn hình, hoặc đưa ra con số giật mình.\n- Tuyệt đối không chào hỏi dài dòng rườm rà.\n\n### Phần 2: Đào Sâu Nỗi Đau (3 - 15 giây)\n- Mô tả chính xác thực trạng mà 90% người xem đang bế tắc (mất thời gian, tốn tiền, làm hoài không ra kết quả).\n- Đưa ra bằng chứng hoặc tình huống đời thực gây đồng cảm sâu sắc.\n\n### Phần 3: Trình Bày Giải Pháp Đột Phá (15 - 45 giây)\n- Giới thiệu công cụ / phương pháp / sản phẩm giải quyết triệt để vấn đề chỉ trong vài thao tác.\n- Minh họa Before & After trực quan khiến người xem phải trầm trồ: \"Hóa ra đơn giản như vậy!\".\n\n### Phần 4: Kêu Gọi Hành Động Tự Nhiên (45 - 60 giây)\n- Kêu gọi bình luận để nhận tài liệu miễn phí / bấm vào link tiểu sử / gửi tin nhắn riêng.\n- Tạo tính khẩn cấp: \"Chỉ dành cho 20 bạn đầu tiên hôm nay\".\n\n---\n\n## 3. BẢNG MẪU KỊCH BẢN 3 CỘT HOÀN CHỈNH\n\n| Thời Gian | Hình Ảnh & Cảnh Quay (Visual & B-Roll) | Lời Thoại Giọng Đọc (Voiceover) | Chữ Trên Màn Hình (On-Screen Text) |\n| :--- | :--- | :--- | :--- |\n| **00:00 - 00:03** | Mặt cận cảnh nghiêm túc, tay cầm điện thoại lắc đầu | \"Đừng bao giờ đăng video TikTok nếu bạn chưa biết bí mật này!\" | **DỪNG LẠI NGAY! ⚠️** (Chữ đỏ viền đen nhấp nháy) |\n| **00:03 - 00:15** | Quay màn hình tài khoản 0 view, ngón tay lướt vô vọng | \"Có phải bạn bỏ ra cả ngày quay dựng nhưng đăng lên chỉ lẹt đẹt vài chục lượt xem rồi flop hoàn toàn?\" | *Làm cả ngày = 50 view? 😭* |\n| **00:15 - 00:35** | Thao tác 1 click trên công cụ AI, kịch bản tự sinh ra | \"Sự thật là bạn chỉ cần dùng đúng công thức AI Agent này: Nhập chủ đề, AI tự viết kịch bản hook 3s và ghép video trong 30 giây.\" | **AI TỰ ĐỘNG HÓA 100% ✨** (Card bo góc nổi bật) |\n| **00:35 - 00:50** | Kết quả video mới đạt 120.000 view và đơn hàng nhảy liên tục | \"Thử nghiệm trên 100 học viên thì 85 bạn đã có video viral đầu tiên ngay trong tuần đầu áp dụng.\" | *120k View • Đơn nổ liên tục 🚀* |\n| **00:50 - 00:60** | Chỉ tay xuống góc màn hình, nụ cười thân thiện | \"Bình luận 'SKILL' bên dưới, mình gửi tặng miễn phí trọn bộ kịch bản này ngay cho bạn nhé!\" | **COMMENT \"SKILL\" LẤY FILE 👇** |\n"
  },
  {
    "id": "skill-auto-video",
    "num": "06",
    "title": "Dựng Video AI Không Cần Lộ Mặt",
    "posterHeadline": "DỰNG VIDEO AI TỰ ĐỘNG",
    "shortLabel": "Producer Agent 60s",
    "category": "Video & Kịch bản",
    "badge": "PRO • 60S VIDEO",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 350000,
    "usageMetric": "5.0 ★ • 1.2k lượt tải",
    "thumbnail": "/images/tool-video-crop.jpg",
    "toolId": "upscale-video",
    "summary": "Biến ảnh tĩnh và kịch bản văn bản thành video nói mượt mà 1080x1920, chèn giọng đọc AI tiếng Việt cảm xúc, phụ đề karaoke phát sáng và B-roll điện ảnh tự động.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: faceless-ai-video-producer\ndescription: Tự động hóa sản xuất video ngắn dạng Faceless (không lộ mặt) hoặc Talking Head từ hình ảnh nhân vật và văn bản kịch bản, lồng giọng đọc AI tiếng Việt, phụ đề phát sáng và hiệu ứng B-roll.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: upscale-video\nshort_label: Producer Agent 60s\nposter_headline: DỰNG VIDEO AI TỰ ĐỘNG\nnum: \"06\"\nprice: 135000\noriginal_price: 350000\nengine_badge: SKILL.md Pro\n---\n\n# SKILL: DỰNG VIDEO AI KHÔNG CẦN LỘ MẶT CHUẨN ĐIỆN ẢNH\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nXây dựng dây chuyền sản xuất video ngắn hàng loạt mà người sáng tạo không cần quay phim, không cần lộ mặt trước ống kính và không cần thu âm giọng thật. Tốc độ xuất bản 1 video hoàn chỉnh chuẩn 1080x1920 chỉ trong 60 giây.\n\n---\n\n## 2. QUY TRÌNH KẾT NỐI 4 TẦNG CÔNG NGHỆ\n\n### Tầng 1: Tạo Giọng Đọc AI Cảm Xúc (Voiceover Engine)\n- Sử dụng mô hình Text-to-Speech (EdgeTTS / ElevenLabs tiếng Việt):\n  - Giọng Nam: Trầm ấm, dứt khoát, uy tín cho video tài chính, công nghệ.\n  - Giọng Nữ: Truyền cảm, tự nhiên, nhịp nhàng cho video kể chuyện, review.\n- Tốc độ nói: 1.05x - 1.1x để giữ nhịp dồn dập, cắt sạch khoảng lặng quá 0.2 giây.\n\n### Tầng 2: Nhân Vật AI Nói Chuyện (Avatar Lip-Sync)\n- Nạp ảnh chân dung nhân vật thương hiệu (hoặc nhân vật ảo AI).\n- Đồng bộ chuyển động khẩu hình miệng, chớp mắt và gật đầu tự nhiên theo nhịp giọng nói.\n\n### Tầng 3: B-Roll & Visual Cards\n- Cứ mỗi 3 - 5 giây chèn 1 card thông tin bo góc (Rounded Card 16px) hoặc hiệu ứng phóng to / thu nhỏ (Slow Zoom-in / Zoom-out).\n- Hiệu ứng chuyển cảnh trượt mượt mà (Slide-in) kết hợp âm thanh Whoosh.\n\n### Tầng 4: Phụ Đề Động Karaoke Phát Sáng (Kinetic Subtitles)\n- Phụ đề hiển thị theo từng cụm 2 - 4 chữ:\n  - Font chữ: `Montserrat Black` hoặc `Anton`.\n  - Màu chữ thường: Trắng (#FFFFFF).\n  - Màu chữ phát sáng khi đọc tới: Vàng chanh (#FACC15) hoặc Xanh lục neon (#4ADE80) kèm hiệu ứng phát sáng (Text glow).\n"
  },
  {
    "id": "skill-viral-headline",
    "num": "07",
    "title": "Bộ 5 Tiêu Đề Giật Tít Chuẩn SEO",
    "posterHeadline": "TIÊU ĐỀ VIRAL GIẬT TÍT",
    "shortLabel": "Tăng CTR +320%",
    "category": "Video & Kịch bản",
    "badge": "CTR +320%",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/tool-headline-viral.jpg",
    "toolId": "viral-headline-ai",
    "summary": "Sinh ngay 5 biến thể tiêu đề kích thích tò mò chuẩn tâm lý khách hàng Việt và tối ưu từ khóa tìm kiếm TikTok, Reels & YouTube Shorts.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: viral-headline-seo-formulas\ndescription: Tự động tạo 5 biến thể tiêu đề video giật tít đánh trúng tâm lý tò mò của người xem và tối ưu hóa từ khóa ngách lên top tìm kiếm TikTok, YouTube Shorts và Google Search.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: viral-headline-ai\nshort_label: Tăng CTR +320%\nposter_headline: TIÊU ĐỀ VIRAL GIẬT TÍT\nnum: \"07\"\nprice: 0\noriginal_price: 350000\nengine_badge: Dán vào AI\n---\n\n# SKILL: BỘ 5 CÔNG THỨC TIÊU ĐỀ GIẬT TÍT & CHUẨN SEO\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nGiúp video và bài viết đạt tỷ lệ nhấp chuột (Click-Through-Rate) cao gấp 3 lần bình thường. Tích hợp từ khóa ngách tự nhiên vào đầu tiêu đề để ăn đề xuất tìm kiếm tự nhiên bền vững nhiều tháng.\n\n---\n\n## 2. 5 CÔNG THỨC TIÊU ĐỀ KINH ĐIỂN CỦA NỀN TẢNG VIDEO NGẮN\n\n### Công thức 1: Cảnh báo sai lầm phổ biến (Tâm lý né tránh mất mát)\n- Cấu trúc: `[CẢNH BÁO / ĐỪNG] + [HÀNH ĐỘNG] + [NẾU CHƯA BIẾT ĐIỀU NÀY]`\n- Ví dụ: *\"Đừng dại mua xe SUV nếu bạn chưa biết 3 cạm bẫy bảo dưỡng này!\"*\n\n### Công thức 2: Kết quả đột phá trong thời gian siêu ngắn (Lợi ích tức thì)\n- Cấu trúc: `CÁCH [ĐẠT KẾT QUẢ MƠ ƯỚC] CHỈ TRONG [THỜI GIAN NGẮN] KHÔNG CẦN [RÀO CẢN LỚN]`\n- Ví dụ: *\"Cách tạo 30 video TikTok trong 1 giờ không cần quay mặt hay thu âm!\"*\n\n### Công thức 3: So sánh đối lập gay gắt (Tạo tranh luận)\n- Cấu trúc: `CÁCH CŨ: [MẤT CÔNG, TỐN KÉM] VS CÁCH MỚI: [1 CLICK, 0 ĐỒNG]`\n- Ví dụ: *\"Thuê đội ngũ Marketing 30 triệu/tháng VS Tự chạy 4 AI Agent chi phí 0đ!\"*\n\n### Công thức 4: Bật mí bí mật trong ngành (Kích hoạt sự tò mò cao độ)\n- Cấu trúc: `BÍ MẬT MÀ [ĐỐI TƯỢNG CÙNG NGÀNH] KHÔNG BAO GIỜ MUỐN BẠN BIẾT!`\n- Ví dụ: *\"Bí mật viết kịch bản triệu view mà các TikToker triệu follow đang giấu bạn!\"*\n\n### Công thức 5: Danh sách chọn lọc ngắn gọn (Dễ tiêu thụ)\n- Cấu trúc: `TOP [SỐ LƯỢNG] [CÔNG CỤ / MẸO] GIÚP BẠN [ĐẠT MỤC TIÊU] NHANH GẤP ĐÔI`\n- Ví dụ: *\"Top 3 công cụ AI miễn phí giúp chủ shop tự động hóa bán hàng 24/7!\"*\n"
  },
  {
    "id": "skill-sfx-capcut",
    "num": "08",
    "title": "Âm Thanh Hot CapCut & ASMR",
    "posterHeadline": "SOUND EFFECTS STUDIO",
    "shortLabel": "Kho âm thanh viral",
    "category": "Video & Kịch bản",
    "badge": "SFX • PACING",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 350000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/tool-sfx-maker.jpg",
    "toolId": "sfx-ai",
    "summary": "Chọn và phối chuẩn xác hiệu ứng âm lướt Whoosh, Pop-up, Ting chốt đơn và tiếng gõ cơ học đúng giây chuyển cảnh để giữ nhịp dồn dập.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: capcut-sfx-pacing\ndescription: Chuẩn hóa kỹ thuật phối ghép hiệu ứng âm thanh Sound Effects (SFX) và nhịp điệu ASMR chuyển cảnh trong CapCut và Premiere, giúp tăng gấp đôi thời lượng xem trung bình (Average Watch Time).\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: sfx-ai\nshort_label: Kho âm thanh viral\nposter_headline: SOUND EFFECTS STUDIO\nnum: \"08\"\nprice: 0\noriginal_price: 350000\nengine_badge: Dán vào AI\n---\n\n# SKILL: PHỐI ÂM THANH HOT CAPCUT & ASMR GIỮ CHÂN KHÁN GIẢ\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nÂm thanh cơ học đóng vai trò như nhịp tim của video ngắn. Skill này hướng dẫn bạn cài đặt các hiệu ứng âm thanh thịnh hành đúng thời điểm cắt cảnh, biến video nhàm chán thành một trải nghiệm dồn dập, lôi cuốn.\n\n---\n\n## 2. MA TRẬN 5 HIỆU ỨNG ÂM THANH CỐT LÕI\n\n1. **Whoosh / Swish (Tiếng gió lướt nhanh)**: Đặt chính xác tại điểm chuyển cảnh (Transition) hoặc khi máy quay lia góc.\n2. **Pop / Bubble (Tiếng bong bóng vỡ)**: Đặt khi xuất hiện hộp chữ ghi chú (Card popup), sticker hoặc icon minh họa.\n3. **Ting / Bell (Tiếng chuông vàng chốt đơn)**: Đặt khi nhấn mạnh con số giảm giá, lợi ích độc quyền hoặc bằng chứng doanh thu.\n4. **Mechanical Keyboard ASMR (Tiếng gõ phím cơ giòn tan)**: Đặt khi quay màn hình gõ lệnh code, tìm kiếm từ khóa hoặc soạn tin nhắn.\n5. **Camera Shutter (Tiếng màn trập máy ảnh)**: Đặt khi chụp lại khoảnh khắc chứng nhận, feedback khách hàng hoặc ảnh Before/After.\n\n---\n\n## 3. NGUYÊN TẮC CÂN BẰNG ÂM LƯỢNG (AUDIO MIXING LEVELS)\n- **Giọng đọc thuyết minh (Voiceover)**: Thiết lập mức `-3dB` đến `-6dB` (Rõ ràng, trong trẻo, không bị rè).\n- **Hiệu ứng âm thanh (SFX)**: Thiết lập mức `-10dB` đến `-14dB` (Đủ giật sự chú ý nhưng không lấn át tiếng nói).\n- **Nhạc nền (BGM)**: Thiết lập mức `-22dB` đến `-26dB` (Chỉ làm nền mờ êm dịu, tự động hạ nhỏ (Ducking) khi có người nói).\n"
  },
  {
    "id": "skill-sales-funnel",
    "num": "09",
    "title": "Phễu Bán Hàng VietQR Tự Động 24/7",
    "posterHeadline": "PHỄU VIETQR BÁN HÀNG 24/7",
    "shortLabel": "Chốt đơn tự động",
    "category": "Bán hàng 24/7",
    "badge": "PRO • CHỐT ĐƠN",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 490000,
    "usageMetric": "5.0 ★ • 1.2k lượt tải",
    "thumbnail": "/images/tool-qr-generator.jpg",
    "toolId": "qr-code",
    "summary": "Đóng gói kịch bản dẫn dắt khách hàng từ video ngắn sang quà tặng Ebook mồi câu, chăm sóc tự động và tạo mã QR chuyển khoản tức thì.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: automated-sales-funnel-247\ndescription: Thiết lập hệ thống phễu thu thập khách hàng tiềm năng và chuyển đổi thanh toán tự động 24/7 bằng mã QR ngân hàng VietQR kèm cú pháp đơn hàng chuẩn xác.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: qr-code\nshort_label: Chốt đơn tự động\nposter_headline: PHỄU VIETQR BÁN HÀNG 24/7\nnum: \"09\"\nprice: 135000\noriginal_price: 490000\nengine_badge: SKILL.md Pro\n---\n\n# SKILL: THIẾT LẬP PHỄU BÁN HÀNG VIETQR TỰ ĐỘNG 24/7\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nTự động hóa hoàn toàn luồng chuyển đổi từ lúc người lạ xem video ngắn cho đến khi chuyển khoản thành công vào tài khoản ngân hàng của bạn, không cần nhân viên trực chat thâu đêm.\n\n---\n\n## 2. QUY TRÌNH 4 TẦNG CHUYỂN ĐỔI TỰ ĐỘNG\n\n### Tầng 1: Thu hút bằng quà tặng mồi câu (Lead Magnet)\n- Kêu gọi khán giả bình luận một từ khóa (ví dụ: `TAILIEU`).\n- Bot tự động gửi link trang thu lead nhận Ebook hoặc bộ tài liệu miễn phí.\n\n### Tầng 2: Thu thập thông tin khách hàng tiềm năng\n- Form thu thập tối giản: Họ tên, Số Zalo/Điện thoại, Email.\n- Tự động lưu vào hệ thống cơ sở dữ liệu và phân loại nguồn khách hàng.\n\n### Tầng 3: Trình bày ưu đãi đặc biệt (One-Time Offer)\n- Ngay sau khi nhận quà, chuyển hướng khách đến trang ưu đãi gói giải pháp toàn diện với mức giá giảm 50% trong 15 phút.\n\n### Tầng 4: Cổng thanh toán VietQR chuyển khoản tức thì\n- Tự động sinh mã QR ngân hàng chứa sẵn:\n  - Tên ngân hàng & Số tài khoản nhận tiền.\n  - Số tiền chính xác của gói sản phẩm.\n  - Nội dung chuyển khoản định dạng: `[HO_TEN] [SO_DIEN_THOAI]`.\n- Khách quét mã là app ngân hàng tự điền đủ thông tin, xác nhận trong 3 giây.\n"
  },
  {
    "id": "skill-multi-agent",
    "num": "10",
    "title": "Đội Ngũ 4 AI Agent Chạy Việc Tự Động",
    "posterHeadline": "ĐỘI NGŨ 4 AI AGENT",
    "shortLabel": "Tự động đa nhiệm",
    "category": "Bán hàng 24/7",
    "badge": "PRO • HỆ THỐNG",
    "engineBadge": "SKILL.md Pro",
    "price": 135000,
    "originalPrice": 490000,
    "usageMetric": "5.0 ★ • 1.2k lượt tải",
    "thumbnail": "/images/tool-color-palette.jpg",
    "toolId": "script-generator-pro",
    "summary": "Phối hợp nhịp nhàng 4 Agent: Quét xu hướng ➔ Biên kịch ➔ Sản xuất video ➔ Chốt đơn 24/7, vận hành hệ thống 1 người tự động hóa 100%.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: multi-agent-marketing-team\ndescription: Thiết lập và điều phối đội ngũ 4 AI Agent chuyên trách tự động vận hành hệ thống marketing đa kênh: Quét xu hướng, Viết kịch bản, Sản xuất media và Chăm sóc chuyển đổi đơn hàng.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: script-generator-pro\nshort_label: Tự động đa nhiệm\nposter_headline: ĐỘI NGŨ 4 AI AGENT\nnum: \"10\"\nprice: 135000\noriginal_price: 490000\nengine_badge: SKILL.md Pro\n---\n\n# SKILL: ĐIỀU PHỐI ĐỘI NGŨ 4 AI AGENT TỰ ĐỘNG HÓA 100%\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nCho phép một người duy nhất điều hành cả một cỗ máy sáng tạo nội dung và kinh doanh online đa nền tảng thông qua 4 trợ lý AI Agent chuyên trách làm việc liên tục 24/7.\n\n---\n\n## 2. PHÂN CÔNG NHIỆM VỤ CỦA 4 AI AGENT\n\n### 1. Researcher Agent (Nghiên cứu & Quét xu hướng)\n- **Nhiệm vụ**: Hàng ngày quét từ khóa ngách trên TikTok, YouTube và Google Trends. Phân tích video triệu view của đối thủ cùng ngành để trích xuất cấu trúc hook ăn khách.\n- **Đầu ra**: Báo cáo top 5 chủ đề nóng kèm từ khóa cần SEO.\n\n### 2. Copywriter Agent (Biên kịch video triệu view)\n- **Nhiệm vụ**: Tiếp nhận chủ đề từ Researcher Agent, tự động viết kịch bản 3 cột theo chuẩn công thức: Hook mở đầu, Đặt vấn đề, Giải pháp, Kêu gọi hành động.\n- **Đầu ra**: Kịch bản chi tiết thời lượng 45 - 60 giây.\n\n### 3. Producer Agent (Dựng video ngắn tự động)\n- **Nhiệm vụ**: Nhận kịch bản và ảnh nhân vật, sinh giọng đọc AI tiếng Việt, cắt ghép timeline, chèn B-roll và phụ đề phát sáng.\n- **Đầu ra**: File video MP4 chuẩn kích thước dọc 1080x1920.\n\n### 4. Sales Funnel Agent (Chăm sóc & Chốt đơn 24/7)\n- **Nhiệm vụ**: Tự động phản hồi bình luận, gửi tin nhắn Messenger / Zalo điều hướng khách vào phễu và xuất mã QR thanh toán tức thì.\n- **Đầu ra**: Đơn hàng thanh toán thành công và tự động cấp tài khoản học viên.\n"
  },
  {
    "id": "skill-keyword-researcher",
    "num": "11",
    "title": "Researcher Quét Từ Khóa & Trend Ngách",
    "posterHeadline": "QUÉT TỪ KHÓA NGÁCH SEO",
    "shortLabel": "Phân tích đối thủ",
    "category": "Bán hàng 24/7",
    "badge": "SEO • TREND",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 490000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/tool-code-editor.jpg",
    "toolId": "viral-headline-ai",
    "summary": "Giải mã cấu trúc giữ chân của video triệu view cùng ngành và lập danh sách 30 chủ đề chuyển đổi cao cho 1 tháng đăng đều đặn.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: niche-keyword-trend-researcher\ndescription: Phương pháp nghiên cứu từ khóa ngách và phân tích cấu trúc video triệu view của đối thủ để lập kế hoạch 30 ngày nội dung chuyển đổi cao cho kênh TikTok và YouTube.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: viral-headline-ai\nshort_label: Phân tích đối thủ\nposter_headline: QUÉT TỪ KHÓA NGÁCH SEO\nnum: \"11\"\nprice: 0\noriginal_price: 490000\nengine_badge: Dán vào AI\n---\n\n# SKILL: QUÉT TỪ KHÓA NGÁCH & GIẢI MÃ VIDEO TRIỆU VIEW\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nTìm kiếm các từ khóa có lượng tìm kiếm cao nhưng ít đối thủ cạnh tranh (Search Volume cao, Keyword Difficulty thấp) trên TikTok Search Bar và Google Trends. Lập lịch đăng bài 30 ngày chuyển đổi khách hàng tiềm năng.\n\n---\n\n## 2. QUY TRÌNH 3 BƯỚC QUÉT NGÁCH\n\n### Bước 1: Quét từ khóa gợi ý tự động (Autocomplete Scraping)\n- Gõ từ khóa gốc của ngành (Ví dụ: \"Làm video\", \"Bán hàng online\", \"Thiết kế\").\n- Ghi lại các cụm từ khóa mở rộng có đuôi câu hỏi: Ai, Làm sao, Ở đâu, Giá bao nhiêu, Có nên.\n\n### Bước 2: Phân tích 10 video xem nhiều nhất trong 30 ngày\n- Trích xuất câu Hook 3 giây đầu của từng video.\n- Đếm số lần từ khóa chính xuất hiện trong tiêu đề, mô tả và hashtag.\n\n### Bước 3: Lập ma trận nội dung 30 ngày\n- **10 Ngày Đầu (Nhận diện)**: Đánh trúng nỗi đau, sai lầm phổ biến, giáo dục thị trường.\n- **10 Ngày Giữa (Tin cậy)**: Case study thực tế, hướng dẫn từng bước cầm tay chỉ việc.\n- **10 Ngày Cuối (Chuyển đổi)**: So sánh giải pháp, ưu đãi giới hạn, kêu gọi hành động mua hàng.\n"
  },
  {
    "id": "skill-qr-brand",
    "num": "12",
    "title": "Tạo Mã QR Thương Hiệu Chốt Đơn Nhanh",
    "posterHeadline": "MÃ QR THƯƠNG HIỆU",
    "shortLabel": "QR thu tiền có logo",
    "category": "Bán hàng 24/7",
    "badge": "VIETQR PRO",
    "engineBadge": "Dán vào AI",
    "price": 0,
    "originalPrice": 490000,
    "usageMetric": "4.9 ★ • 2.8k lượt dùng",
    "thumbnail": "/images/tool-qr-code.jpg",
    "toolId": "qr-code",
    "summary": "Tạo mã QR tùy biến màu sắc, chèn logo thương hiệu ở tâm mã QR và gắn link landing page / tài khoản ngân hàng thanh toán tức thì.",
    "outputs": [
      "Quy trình thực thi chuẩn hóa",
      "Tự động hóa theo tiêu chuẩn 2026",
      "Sẵn sàng ứng dụng ngay"
    ],
    "markdownContent": "---\nname: branded-qr-converter\ndescription: Tạo mã QR thương hiệu chuyên nghiệp có nhúng logo doanh nghiệp, tùy biến màu sắc nhận diện và cấu hình chuyển khoản ngân hàng tự động VietQR không bị lỗi quét.\nversion: 1.0.0\nauthor: Hoclamonline.com\ntool_id: qr-code\nshort_label: QR thu tiền có logo\nposter_headline: MÃ QR THƯƠNG HIỆU\nnum: \"12\"\nprice: 0\noriginal_price: 490000\nengine_badge: Dán vào AI\n---\n\n# SKILL: TẠO MÃ QR THƯƠNG HIỆU CÓ LOGO CHỐT ĐƠN TỨC THÌ\n\n## 1. MỤC TIÊU & NHIỆM VỤ CHÍNH\nTạo ra các mã QR độ phân giải cao có nhúng logo thương hiệu ở trung tâm, màu sắc bắt mắt đồng bộ nhận diện thương hiệu. Đảm bảo 100% camera điện thoại và app ngân hàng quét được tức thì trong 0.5 giây.\n\n---\n\n## 2. NGUYÊN TẮC KỸ THUẬT QUAN TRỌNG KHI TẠO QR CÓ LOGO\n\n1. **Mức sửa lỗi (Error Correction Level)**: Bắt buộc chọn mức **High (H - 30%)**. Mức này cho phép che khuất tới 30% diện tích mã QR bằng logo mà camera vẫn giải mã thành công 100%.\n2. **Kích thước logo ở tâm**: Tối đa không quá 20% - 25% tổng diện tích mã QR. Luôn có viền bo trắng xung quanh logo để tránh dính nét mã vạch.\n3. **Khoảng thở viền ngoài (Quiet Zone)**: Giữ viền trắng xung quanh tối thiểu 4 modules để cảm biến camera phân biệt được mã vạch với hình nền xung quanh.\n4. **Độ tương phản**: Mã vạch phải có màu tối trên nền sáng (Độ tương phản tối thiểu 4.5:1).\n\n---\n\n## 3. CẤU TRÚC LINK VIETQR TỰ ĐỘNG CHUYỂN KHOẢN\n```text\nhttps://img.vietqr.io/image/[MÃ_NGÂN_HÀNG]-[SỐ_TÀI_KHOẢN]-[TEMPLATE].png?amount=[SỐ_TIỀN]&addInfo=[NỘI_DUNG_CHUYỂN_KHOẢN]\n```\nVí dụ tích hợp:\n```text\nhttps://img.vietqr.io/image/MB-0978076936-compact2.png?amount=135000&addInfo=HOCLAMONLINE%20SKILL01\n```\n"
  }
];

const SKILL_BUNDLES = [
  {
    id: 'bundle-free',
    tag: 'TRẢI NGHIỆM NGAY',
    title: 'Gói SKILL Khởi Đầu',
    priceText: '0 ₫',
    subPrice: 'Miễn phí trọn đời',
    highlighted: false,
    desc: 'Sử dụng toàn bộ 7 SKILL miễn phí, sao chép file SKILL.md và chạy trực tiếp công cụ AI ngay trên trình duyệt.',
    features: [
      '7 SKILL cốt lõi từ Sảnh I, II & III',
      'Copy & Tải file SKILL.md không giới hạn',
      'Dùng trên ChatGPT, Claude, Gemini & Web',
      'Truy cập trực tiếp 9 công cụ miễn phí',
    ],
    ctaText: 'Bắt Đầu Miễn Phí',
    courseId: null,
  },
  {
    id: 'bundle-12-skills',
    tag: 'PHỔ BIẾN NHẤT • TIẾT KIỆM 65%',
    title: 'Combo Trọn Bộ 12 SKILL Thực Chiến',
    priceText: '490.000 ₫',
    subPrice: 'Giá gốc 1.350.000 ₫ • Mở khóa toàn bộ 3 Sảnh',
    highlighted: true,
    desc: 'Sở hữu toàn bộ 12 bộ SKILL hình ảnh, kịch bản video ngắn và phễu bán hàng 24/7 kèm Ebook hướng dẫn từng bước.',
    features: [
      'Trọn bộ 12 SKILL ở Sảnh I, II & III',
      'Kèm 30 mẫu Prompt & Poster đồng bộ',
      'Ebook Quy Trình Xây Kênh Chuẩn SEO',
      'Cập nhật SKILL mới miễn phí trong năm 2026',
    ],
    ctaText: 'Mua Combo 12 SKILL',
    courseId: 'combo-12-skill-thuc-chien',
  },
  {
    id: 'bundle-all-in-one',
    tag: 'ĐẶC QUYỀN MENTORING 1-1',
    title: 'Hệ Thống HoclamOnline All-in-One',
    priceText: '1.990.000 ₫',
    subPrice: 'Trọn bộ 12 SKILL + Khóa học + 4 AI Agent',
    highlighted: false,
    desc: 'Giải pháp toàn diện cho chủ shop & doanh nghiệp muốn tự động hóa toàn bộ quy trình xây kênh và bán hàng 24/7.',
    features: [
      'Tất cả 12 SKILL Pro & toàn bộ file nguồn',
      'Khóa học Quy trình xây kênh chuẩn SEO (8 buổi)',
      'Bộ cài đặt 4 AI Agent tự động chi phí 0đ',
      'Hỗ trợ kỹ thuật trực tiếp trong nhóm Zalo VIP',
    ],
    ctaText: 'Đăng Ký All-in-One',
    courseId: 'hoclamonline-all-in-one-system',
  },
];

/** Editorial portrait Skill card modeled after modern Skill Hall marketplace galleries. */
function SkillHallCard({
  skill,
  onRun,
  onBuy,
  onDetail,
  onAddToCart,
}: {
  skill: AiSkillItem;
  onRun: () => void;
  onBuy: () => void;
  onDetail: () => void;
  onAddToCart?: (skill: AiSkillItem) => void;
}) {
  return (
    <div className="bg-white rounded-2xl border border-[#F2D9D3] shadow-[0_12px_34px_-16px_rgba(17,24,39,0.12)] hover:border-[#D97777] hover:shadow-[0_22px_48px_-18px_rgba(196,80,80,0.28)] transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1">
      {/* Ảnh dọc chân dung + Overlay theo cấu trúc trang mẫu */}
      <div
        onClick={onDetail}
        className="relative h-[290px] sm:h-[310px] w-full overflow-hidden bg-[#160B24] cursor-pointer"
      >
        {skill.videoUrl ? (
          skill.videoUrl.includes('youtube.com') || skill.videoUrl.includes('youtu.be') ? (
            <div className="w-full h-full relative overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${(skill.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/) || [])[1] || ''}?autoplay=1&mute=1&loop=1&playlist=${(skill.videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/) || [])[1] || ''}&controls=0&modestbranding=1&playsinline=1`}
                title={skill.title}
                className="w-full h-full border-0 pointer-events-none scale-105"
                allow="autoplay; encrypted-media"
              />
            </div>
          ) : (
            <video
              src={skill.videoUrl}
              poster={skill.thumbnail}
              autoPlay
              loop
              muted
              playsInline
              className={`w-full h-full ${skill.videoRatio === 'horizontal' ? 'object-contain bg-black' : 'object-cover'}`}
            />
          )
        ) : (
          <img
            src={skill.thumbnail}
            alt={skill.title}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        )}
        {/* Scrim nhẹ ở đỉnh & đáy để giữ gương mặt và chữ Hoclamonline.com trên áo luôn sáng rõ */}
        <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#0A0317]/35 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0A0317]/88 via-[#0A0317]/40 to-transparent pointer-events-none" />

        {/* Price badge ở góc phải trên */}
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-end gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-[11px] font-black tracking-wide shadow-sm">
            {skill.price === 0 ? 'MIỄN PHÍ' : `${skill.price.toLocaleString('vi-VN')} ₫`}
          </span>
        </div>

        {/* Đã bỏ tiêu đề đè trên ảnh theo yêu cầu */}

        {/* Bottom-left slug label */}
        <div className="absolute bottom-2.5 left-3.5 right-3.5 z-10 flex items-center justify-between gap-2">
          <span className="text-white font-bold text-xs tracking-wide drop-shadow-sm">
            {skill.shortLabel}
          </span>
          <span className="text-[10px] font-bold text-[#FF914D] bg-[#0A0317]/75 px-2 py-0.5 rounded-full border border-white/15">
            {skill.num}
          </span>
        </div>
      </div>

      {/* Thân thẻ + Nút hành động */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3
            onClick={onDetail}
            className="text-[20px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors cursor-pointer"
          >
            {skill.title}
          </h3>
          <p className="text-[16px] text-[#111827] leading-relaxed mt-2 line-clamp-3 font-normal">
            {skill.summary}
          </p>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-[#F2D9D3]/70">
          <div className="flex items-center gap-2">
            <button
              onClick={skill.price === 0 ? onRun : onBuy}
              className="flex-1 py-2.5 px-3 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer truncate"
            >
              {skill.price === 0 ? (
                <>
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>Chạy Công Cụ Ngay</span>
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>Mua · {skill.price.toLocaleString('vi-VN')} ₫</span>
                </>
              )}
            </button>
            {onAddToCart && skill.price > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(skill);
                }}
                className="w-10 h-10 rounded-full bg-[#FFF0ED] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center transition-all cursor-pointer hover:scale-110 active:scale-95 shrink-0 shadow-2xs group/cart"
                title="Thêm Công Cụ vào giỏ hàng"
              >
                <ShoppingCart className="w-4 h-4 group-hover/cart:text-[#FF914D] transition-colors" />
              </button>
            )}
          </div>

          <button
            onClick={onDetail}
            className="w-full py-2 px-4 rounded-full bg-white hover:bg-[#FFF0ED] border border-[#E9C7BF] text-[#111827] font-bold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4 text-[#C45050]" />
            <span>Xem chi tiết</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/** Unified section heading block modeled after modern editorial SaaS rhythm. */
function SectionHeader({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = 'center',
  action,
  highlightOnNewLine,
}: {
  eyebrow: string;
  title: React.ReactNode;
  highlight?: React.ReactNode;
  subtitle?: string;
  align?: 'center' | 'left';
  action?: React.ReactNode;
  highlightOnNewLine?: boolean;
}) {
  return (
    <div
      className={`${
        align === 'center'
          ? 'text-center max-w-4xl mx-auto'
          : 'flex flex-col md:flex-row md:items-end justify-between gap-6'
      } mb-10 sm:mb-12`}
    >
      <div className={align === 'center' ? 'space-y-3' : 'flex-1 max-w-none space-y-3'}>
        <div
          className={`inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-black uppercase tracking-[1.4px] text-[#C45050] ${
            align === 'center' ? 'justify-center' : ''
          }`}
        >
          <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-[26px] sm:text-[34px] lg:text-[38px] xl:text-[40px] font-extrabold text-[#111827] tracking-tight leading-[1.2]">
          {title}
          {highlight && (
            <>
              {highlightOnNewLine ? <br className="block" /> : ' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent inline-block">
                {highlight}
              </span>
            </>
          )}
        </h2>
        {subtitle && (
          <p
            className={`text-[18px] sm:text-[20px] text-[#111827] leading-relaxed font-normal ${
              align === 'center' ? 'max-w-2xl mx-auto' : ''
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

interface AiChatMessage {
  sender: 'ai' | 'user';
  text: string;
  progress?: { current: number; total: number };
  showFeedback?: boolean;
  actionCourse?: boolean;
}

const INITIAL_AI_MESSAGES: AiChatMessage[] = [
  {
    sender: 'user',
    text: 'Tôi muốn được tư vấn khóa học',
  },
  {
    sender: 'ai',
    text: 'Mình sẽ hỏi 4 câu ngắn để tìm khóa phù hợp. Bạn có thể sửa câu trả lời trước khi xem kết quả.\n\nBạn muốn học chủ đề hoặc kỹ năng nào?',
    progress: { current: 0, total: 4 },
    showFeedback: true,
  },
];


export interface CartItem {
  id: string;
  title: string;
  categoryLabel: string;
  price: number;
  originalPrice: number;
  discountPercent?: number;
  thumbnail: string;
  driveLink?: string;
}

export const DEFAULT_CART_ITEMS: CartItem[] = [];

const INITIAL_CHIPS = ['Làm video AI', 'Xây kênh SEO', 'Bán hàng 24/7', 'Kỹ năng Prompts'];

/** Helper sanitize HTML entities để ngăn chặn XSS */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function sanitizeAndBoldMarkdown(text: string): string {
  const safe = escapeHtml(text);
  return safe.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[#111827]">$1</strong>');
}

/** Helper hiển thị nội dung chính sách & điều khoản định dạng Markdown chuẩn đẹp & an toàn XSS */
function renderPolicyMarkdown(content?: string) {
  if (!content) {
    return <p className="text-slate-500 italic">Nội dung đang được cập nhật...</p>;
  }
  const lines = content.split('\n');
  return (
    <div className="space-y-3.5 text-slate-700 leading-relaxed text-sm">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1.5" />;
        if (trimmed.startsWith('# ')) {
          return (
            <h1 key={idx} className="text-xl sm:text-2xl font-black text-[#111827] pt-2 border-b border-slate-200 pb-2">
              {trimmed.replace(/^#\s+/, '')}
            </h1>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="text-lg sm:text-xl font-bold text-[#C45050] pt-2">
              {trimmed.replace(/^##\s+/, '')}
            </h2>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="text-base font-bold text-[#111827] pt-1">
              {trimmed.replace(/^###\s+/, '')}
            </h3>
          );
        }
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const text = trimmed.replace(/^[-*]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF914D] mt-2 shrink-0" />
              <span
                className="flex-1"
                dangerouslySetInnerHTML={{
                  __html: sanitizeAndBoldMarkdown(text),
                }}
              />
            </div>
          );
        }
        if (/^\d+\.\s/.test(trimmed)) {
          const num = trimmed.match(/^(\d+)\.\s/)?.[1];
          const text = trimmed.replace(/^\d+\.\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-2">
              <span className="font-bold text-[#C45050] shrink-0">{num}.</span>
              <span
                className="flex-1"
                dangerouslySetInnerHTML={{
                  __html: sanitizeAndBoldMarkdown(text),
                }}
              />
            </div>
          );
        }
        return (
          <p
            key={idx}
            dangerouslySetInnerHTML={{
              __html: sanitizeAndBoldMarkdown(trimmed),
            }}
          />
        );
      })}
    </div>
  );
}


export interface TextPreset {
  id: string;
  title: string;
  category: 'luxury' | 'tiktok' | 'tech' | 'food' | 'story' | 'education';
  categoryBadge: string;
  leadText: string;
  leadFont: string;
  leadClass: string;
  mainText: string;
  mainFont: string;
  mainClass: string;
  mainBadgeNum?: string;
  subText: string;
  subFont: string;
  subClass: string;
  fontNames: string;
  capcutTip: string;
  cssRule: string;
}

export type KobeTextPreset = TextPreset;

export const TEXT_PRESETS: TextPreset[] = [
  {
    id: 'preset-luxury-gold',
    title: 'Cơ Hội Vàng • Luxury Gold',
    category: 'luxury',
    categoryBadge: 'Tài Chính & Đầu Tư',
    leadText: 'Hãy nắm bắt',
    leadFont: "'Dancing Script', cursive",
    leadClass: 'text-base sm:text-lg italic text-slate-200',
    mainText: 'CƠ HỘI',
    mainFont: "'Playfair Display', serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-amber-300 drop-shadow-[0_2px_14px_rgba(251,191,36,0.65)] tracking-wide',
    subText: 'Ngay bây giờ',
    subFont: "'Montserrat', sans-serif",
    subClass: 'text-xs font-bold uppercase tracking-[0.25em] text-slate-300',
    fontNames: 'Dancing Script + Playfair Display + Montserrat',
    capcutTip: 'Tone chữ vàng Gold bóng điện ảnh, tạo uy tín cho video động lực, tài chính, bất động sản',
    cssRule: "font-family: 'Dancing Script', cursive; font-family: 'Playfair Display', serif;",
  },
  {
    id: 'preset-neon-finance',
    title: '100 Triệu Đồng • Neon Finance',
    category: 'tech',
    categoryBadge: 'Giá Tiền & Doanh Thu',
    leadText: 'trị giá',
    leadFont: "'Quicksand', sans-serif",
    leadClass: 'text-xs font-semibold text-slate-300 tracking-wider',
    mainText: '100 Triệu',
    mainFont: "'Syne', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-extrabold text-lime-400 drop-shadow-[0_0_18px_rgba(163,230,53,0.9)] tracking-tight',
    subText: 'đồng',
    subFont: "'Dancing Script', cursive",
    subClass: 'text-xl italic text-white/90',
    fontNames: 'Quicksand + Syne 800 + Dancing Script',
    capcutTip: 'Neon Xanh Lime phát sáng rực rỡ, số 1 cho video công bố giá tiền, doanh thu, lợi nhuận',
    cssRule: "font-family: 'Syne', sans-serif; font-family: 'Dancing Script', cursive;",
  },
  {
    id: 'preset-pill-tag',
    title: 'Vị Trí Đắc Địa • Tag Box Pill',
    category: 'luxury',
    categoryBadge: 'Bất Động Sản & Vị Trí',
    leadText: '',
    leadFont: '',
    leadClass: '',
    mainText: 'Vị Trí',
    mainFont: "'Montserrat', sans-serif",
    mainClass: 'inline-block bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 font-black px-4 py-1 rounded-xl text-base shadow-lg shadow-amber-400/30',
    subText: 'trung tâm đắc địa',
    subFont: "'Montserrat', sans-serif",
    subClass: 'text-lg font-bold text-white tracking-wide',
    fontNames: 'Montserrat Black + Be Vietnam Pro',
    capcutTip: 'Tag thẻ nổi bật đóng khung điểm nhấn chính, cực hợp review địa điểm, nhà đất, tiện ích',
    cssRule: "font-family: 'Montserrat', sans-serif;",
  },
  {
    id: 'preset-capcut-box',
    title: '5 Hiệu Ứng CapCut • Outline Box',
    category: 'tech',
    categoryBadge: 'Hướng Dẫn & Mẹo Video',
    leadText: '',
    leadFont: '',
    leadClass: '',
    mainBadgeNum: '5',
    mainText: 'Hiệu ứng có sẵn',
    mainFont: "'Playfair Display', serif",
    mainClass: 'text-2xl sm:text-3xl font-black text-white inline-flex items-center gap-1.5',
    subText: '✂ CapCut Pro',
    subFont: "'Montserrat', sans-serif",
    subClass: 'border-2 border-amber-400/90 bg-amber-400/10 text-amber-300 px-3.5 py-1 rounded-xl text-xs font-black tracking-widest inline-flex items-center gap-1.5 shadow-[0_0_12px_rgba(251,191,36,0.3)]',
    fontNames: 'Playfair Display + Montserrat',
    capcutTip: 'Khung viền viền vàng CapCut chuyên nghiệp cho các tip & trick hướng dẫn phần mềm',
    cssRule: "font-family: 'Playfair Display', serif; font-family: 'Montserrat', sans-serif;",
  },
  {
    id: 'preset-eco-green',
    title: 'Không Gian Xanh • Oval Stroke',
    category: 'food',
    categoryBadge: 'Môi Trường & Đời Sống',
    leadText: '',
    leadFont: '',
    leadClass: '',
    mainText: 'Không Gian',
    mainFont: "'Anton', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-lime-400 tracking-wider',
    subText: '( xanh )',
    subFont: "'Quicksand', sans-serif",
    subClass: 'border-2 border-lime-400 text-lime-300 px-5 py-0.5 rounded-full text-sm font-bold inline-block shadow-[0_0_14px_rgba(163,230,53,0.5)] tracking-wide',
    fontNames: 'Anton + Quicksand Bold (Oval Stroke)',
    capcutTip: 'Viền Oval bo cong thanh thoát tạo cảm giác môi trường xanh, không gian sống trong lành',
    cssRule: "font-family: 'Anton', sans-serif; font-family: 'Quicksand', sans-serif;",
  },
  {
    id: 'preset-cyber-suv',
    title: 'Dòng Xe SUV • Cyber Neon',
    category: 'tech',
    categoryBadge: 'Review Xe & Ô Tô',
    leadText: 'Đừng mua',
    leadFont: "'Dancing Script', cursive",
    leadClass: 'text-base italic text-slate-200',
    mainText: 'DÒNG XE SUV',
    mainFont: "'Bebas Neue', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-cyan-400 drop-shadow-[0_0_20px_rgba(34,211,238,0.9)] tracking-widest',
    subText: 'nếu bạn chưa biết gì',
    subFont: "'Dancing Script', cursive",
    subClass: 'text-base italic text-slate-300',
    fontNames: 'Dancing Script + Bebas Neue (Electric Cyan Neon)',
    capcutTip: 'Neon Cyan băng tuyết giật tít cảnh báo hook 3s siêu hiệu quả cho review xe, công nghệ',
    cssRule: "font-family: 'Bebas Neue', sans-serif; font-family: 'Dancing Script', cursive;",
  },
  {
    id: 'preset-mint-modern',
    title: 'Dễ Dàng Chỉnh Sửa • Mint Modern',
    category: 'tech',
    categoryBadge: 'Công Cụ & Tiện Ích',
    leadText: 'dễ dàng',
    leadFont: "'Quicksand', sans-serif",
    leadClass: 'text-xs font-bold text-white/90 tracking-widest uppercase',
    mainText: 'Chỉnh Sửa',
    mainFont: "'Montserrat', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-emerald-300 drop-shadow-[0_0_16px_rgba(110,231,183,0.7)]',
    subText: 'nhanh chóng & mượt mà',
    subFont: "'Be Vietnam Pro', sans-serif",
    subClass: 'text-xs text-slate-300 font-medium',
    fontNames: 'Quicksand + Montserrat Black Mint Glow',
    capcutTip: 'Màu Bạc Hà êm dịu, tạo cảm giác thân thiện, dễ làm theo, dễ thao tác',
    cssRule: "font-family: 'Montserrat', sans-serif; font-family: 'Quicksand', sans-serif;",
  },
  {
    id: 'preset-pink-3d',
    title: '1 Căn Hộ Đáng Sống • 3D Magenta',
    category: 'luxury',
    categoryBadge: 'Homestay & Căn Hộ',
    leadText: '',
    leadFont: '',
    leadClass: '',
    mainText: '1 Căn Hộ',
    mainFont: "'Syne', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-fuchsia-400 drop-shadow-[0_4px_16px_rgba(217,70,239,0.85)]',
    subText: 'Đáng sống',
    subFont: "'Dancing Script', cursive",
    subClass: 'text-2xl italic text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.5)]',
    fontNames: 'Syne 800 + Dancing Script (3D Magenta)',
    capcutTip: 'Màu hồng Magenta thời thượng tạo nét trẻ trung, nghệ thuật cho căn hộ, studio, thời trang',
    cssRule: "font-family: 'Syne', sans-serif; font-family: 'Dancing Script', cursive;",
  },
  {
    id: 'preset-ice-safe',
    title: 'Trải Nghiệm An Toàn • Ice Glow',
    category: 'tech',
    categoryBadge: 'Dịch Vụ & An Toàn',
    leadText: 'Trải nghiệm',
    leadFont: "'Be Vietnam Pro', sans-serif",
    leadClass: 'text-xs uppercase tracking-[0.25em] text-slate-300 font-semibold',
    mainText: 'An Toàn',
    mainFont: "'Montserrat', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-sky-400 drop-shadow-[0_0_18px_rgba(56,189,248,0.85)] tracking-wide',
    subText: 'vững tâm trên mọi nẻo đường',
    subFont: "'Quicksand', sans-serif",
    subClass: 'text-xs text-slate-300',
    fontNames: 'Be Vietnam Pro + Montserrat Black Ice',
    capcutTip: 'Màu xanh băng tuyết thể hiện sự tin cậy, vững chãi, uy tín cho dịch vụ y tế, tài chính, ô tô',
    cssRule: "font-family: 'Montserrat', sans-serif; font-family: 'Be Vietnam Pro', sans-serif;",
  },
  {
    id: 'preset-red-hook',
    title: 'Tại Sao? Edit Video • Alert Box',
    category: 'tiktok',
    categoryBadge: 'Hook 3s & Video Viral',
    leadText: 'Tại sao?',
    leadFont: "'Playfair Display', serif",
    leadClass: 'text-sm italic text-slate-200',
    mainText: 'Edit video',
    mainFont: "'Montserrat', sans-serif",
    mainClass: 'inline-block bg-rose-600 text-white font-black px-4 py-1 rounded-lg text-base shadow-lg shadow-rose-600/40',
    subText: 'lại cần thiết',
    subFont: "'Dancing Script', cursive",
    subClass: 'text-xl italic text-rose-200',
    fontNames: 'Playfair Display + Montserrat + Dancing Script',
    capcutTip: 'Hộp cảnh báo đỏ kích thích sự tò mò, tăng tỉ lệ giữ chân khán giả trên TikTok và Reels',
    cssRule: "font-family: 'Montserrat', sans-serif; font-family: 'Dancing Script', cursive;",
  },
  {
    id: 'luxury-penthouse',
    title: 'Penthouse Triệu Đô • Roman Luxury Gold',
    category: 'luxury',
    categoryBadge: 'Bất Động Sản Triệu Đô',
    leadText: 'KIẾN TRÚC ĐỈNH CAO',
    leadFont: "'Montserrat', sans-serif",
    leadClass: 'text-[10px] font-bold tracking-[0.3em] text-amber-200/80 uppercase',
    mainText: 'PENTHOUSE',
    mainFont: "'Cinzel', serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-amber-300 tracking-widest drop-shadow-[0_2px_14px_rgba(251,191,36,0.55)]',
    subText: 'Tuyệt tác ven sông đẳng cấp',
    subFont: "'Playfair Display', serif",
    subClass: 'text-xs italic text-slate-300 font-serif',
    fontNames: 'Cinzel + Playfair Display + Montserrat',
    capcutTip: 'Font chữ La Mã Cinzel đẳng cấp quý tộc dùng cho biệt thự, du thuyền, đồng hồ cao cấp',
    cssRule: "font-family: 'Cinzel', serif; font-family: 'Playfair Display', serif;",
  },
  {
    id: 'luxury-beauty-spa',
    title: 'Làn Da Mướt Mịn • Pure Beauty Spa',
    category: 'luxury',
    categoryBadge: 'Thời Trang & Spa',
    leadText: 'Pure & Minimalist',
    leadFont: "'Ephesis', cursive",
    leadClass: 'text-2xl text-rose-300 leading-none',
    mainText: 'LÀN DA MƯỚT MỊN',
    mainFont: "'Prata', serif",
    mainClass: 'text-2xl sm:text-3xl font-serif text-white tracking-wider drop-shadow',
    subText: 'Bí quyết phục hồi chuyên sâu',
    subFont: "'Be Vietnam Pro', sans-serif",
    subClass: 'text-xs text-slate-300 tracking-wider',
    fontNames: 'Ephesis + Prata + Be Vietnam Pro',
    capcutTip: 'Nét chữ thanh thoát, mềm mại tôn vinh vẻ đẹp tự nhiên của mỹ phẩm & thời trang cao cấp',
    cssRule: "font-family: 'Prata', serif; font-family: 'Ephesis', cursive;",
  },
  {
    id: 'tech-ai-agent',
    title: 'AI Agent 2026 • Cyber Gradient',
    category: 'tech',
    categoryBadge: 'Công Nghệ & AI Agent',
    leadText: '[ HỆ THỐNG 1 NGƯỜI ]',
    leadFont: "'Montserrat', sans-serif",
    leadClass: 'text-[10px] font-mono font-bold text-cyan-300 border border-cyan-500/50 bg-cyan-950/60 px-2 py-0.5 rounded tracking-widest inline-block',
    mainText: 'AI AGENT 2026',
    mainFont: "'Syne', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent drop-shadow-[0_0_18px_rgba(99,102,241,0.65)]',
    subText: 'Vận hành tự động hóa toàn diện',
    subFont: "'Be Vietnam Pro', sans-serif",
    subClass: 'text-xs text-slate-300',
    fontNames: 'Syne 800 + Be Vietnam Pro',
    capcutTip: 'Chữ gradient chuyển sắc công nghệ mang lại phong thái đi đầu xu hướng AI tương lai',
    cssRule: "font-family: 'Syne', sans-serif; font-family: 'Be Vietnam Pro', sans-serif;",
  },
  {
    id: 'tiktok-flash-sale',
    title: 'Xả Kho 99K • TikTok Mega Deal',
    category: 'tiktok',
    categoryBadge: 'TikTok Shop & Flash Sale',
    leadText: 'DUY NHẤT HÔM NAY',
    leadFont: "'Montserrat', sans-serif",
    leadClass: 'bg-rose-600 text-white font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider inline-block shadow-md shadow-rose-600/50',
    mainText: 'XẢ KHO 99K',
    mainFont: "'Anton', sans-serif",
    mainClass: 'text-4xl sm:text-5xl font-black text-yellow-300 tracking-wide drop-shadow-[0_4px_0_#991b1b]',
    subText: 'Miễn phí vận chuyển toàn quốc',
    subFont: "'Montserrat', sans-serif",
    subClass: 'text-xs font-bold text-white uppercase tracking-wider',
    fontNames: 'Anton + Montserrat Black (3D Shadow)',
    capcutTip: 'Đổ bóng chữ đậm 3D màu vàng đỏ thu hút mắt ngay trong 0.5 giây đầu trên TikTok feed',
    cssRule: "font-family: 'Anton', sans-serif; font-family: 'Montserrat', sans-serif;",
  },
  {
    id: 'food-street-eat',
    title: 'Quán Ốc Đêm • Foodie Vui Nhộn',
    category: 'food',
    categoryBadge: 'Ẩm Thực & Quán Xá',
    leadText: 'Ăn gì ở Sài Gòn?',
    leadFont: "'Caveat', cursive",
    leadClass: 'text-lg font-bold text-amber-300 -rotate-2 inline-block',
    mainText: 'QUÁN ỐC ĐÊM',
    mainFont: "'Baloo 2', cursive",
    mainClass: 'text-3xl sm:text-4xl font-black text-orange-400 drop-shadow-[0_2px_10px_rgba(249,115,22,0.5)] tracking-tight',
    subText: 'Ngon nhức nách • Giá sinh viên',
    subFont: "'Quicksand', sans-serif",
    subClass: 'text-xs font-bold text-white tracking-wide',
    fontNames: 'Caveat + Baloo 2 + Quicksand',
    capcutTip: 'Bo tròn mũm mĩm tạo cảm giác ngon miệng, gần gũi, thân thiện cho video review đồ ăn',
    cssRule: "font-family: 'Baloo 2', cursive; font-family: 'Caveat', cursive;",
  },
  {
    id: 'story-podcast-cozy',
    title: 'Những Ngày Chênh Vênh • Podcast Chữa Lành',
    category: 'story',
    categoryBadge: 'Podcast & Chữa Lành',
    leadText: 'Tập 24 • Nhật ký tuổi 30',
    leadFont: "'Quicksand', sans-serif",
    leadClass: 'text-xs text-amber-200/70 tracking-widest',
    mainText: 'Những Ngày Chênh Vênh',
    mainFont: "'Merriweather', serif",
    mainClass: 'text-2xl sm:text-3xl font-serif italic text-amber-100 drop-shadow',
    subText: 'Góc nhỏ bình yên để lắng nghe chính mình',
    subFont: "'Dancing Script', cursive",
    subClass: 'text-xl italic text-amber-200/90',
    fontNames: 'Merriweather Serif + Dancing Script',
    capcutTip: 'Bộ font ấm áp mang lại sự đồng cảm sâu sắc cho video podcast, radio, tâm sự đêm',
    cssRule: "font-family: 'Merriweather', serif; font-family: 'Dancing Script', cursive;",
  },
  {
    id: 'sport-gym-beast',
    title: 'Bứt Phá Giới Hạn • Beast Mode',
    category: 'education',
    categoryBadge: 'Thể Thao & Kỷ Luật',
    leadText: 'KỶ LUẬT THÉP',
    leadFont: "'Oswald', sans-serif",
    leadClass: 'text-xs font-bold text-red-500 uppercase tracking-widest',
    mainText: 'BỨT PHÁ',
    mainFont: "'Bebas Neue', sans-serif",
    mainClass: 'text-4xl sm:text-5xl font-black text-white tracking-widest drop-shadow-[0_0_14px_rgba(239,68,68,0.6)]',
    subText: 'Chiến thắng con người cũ của bạn',
    subFont: "'Montserrat', sans-serif",
    subClass: 'text-xs font-bold uppercase text-slate-300 tracking-wider',
    fontNames: 'Oswald + Bebas Neue + Montserrat',
    capcutTip: 'Font chữ cao nén cực mạnh, mang đậm tinh thần gym, workout và động lực hành động',
    cssRule: "font-family: 'Bebas Neue', sans-serif; font-family: 'Oswald', sans-serif;",
  },
  {
    id: 'academy-masterclass',
    title: 'Xây Kênh Triệu View • Masterclass Pro',
    category: 'education',
    categoryBadge: 'Khóa Học & Đào Tạo',
    leadText: 'CHUYỂN GIAO THỰC CHIẾN',
    leadFont: "'Montserrat', sans-serif",
    leadClass: 'text-[10px] font-black uppercase tracking-[0.2em] text-amber-400 bg-amber-400/10 border border-amber-400/30 px-2.5 py-0.5 rounded-full inline-block',
    mainText: 'XÂY KÊNH TRIỆU VIEW',
    mainFont: "'Montserrat', sans-serif",
    mainClass: 'text-2xl sm:text-3xl font-black text-white tracking-tight drop-shadow-[0_2px_12px_rgba(255,255,255,0.3)]',
    subText: 'Bí quyết xây kênh & chuyển đổi đơn hàng',
    subFont: "'Be Vietnam Pro', sans-serif",
    subClass: 'text-xs text-slate-300 font-medium',
    fontNames: 'Montserrat Black + Be Vietnam Pro',
    capcutTip: 'Chuyên nghiệp, rõ ràng, đạt chuẩn uy tín giáo dục và đào tạo chuyên gia',
    cssRule: "font-family: 'Montserrat', sans-serif; font-family: 'Be Vietnam Pro', sans-serif;",
  },
  {
    id: 'travel-vintage',
    title: 'Đi Để Trở Về • Travel Wanderlust',
    category: 'food',
    categoryBadge: 'Du Lịch & Khám Phá',
    leadText: 'Hành trình khám phá',
    leadFont: "'Pacifico', cursive",
    leadClass: 'text-lg text-teal-300',
    mainText: 'ĐÀ LẠT HOÀNG HÔN',
    mainFont: "'Oswald', sans-serif",
    mainClass: 'text-3xl sm:text-4xl font-black text-amber-200 tracking-widest drop-shadow',
    subText: 'Một chút mộng mơ giữa rừng thông',
    subFont: "'Caveat', cursive",
    subClass: 'text-base text-slate-300',
    fontNames: 'Pacifico + Oswald + Caveat',
    capcutTip: 'Chữ viết tay phóng khoáng hòa quyện cùng serif/sans hoài niệm cho vlog du lịch',
    cssRule: "font-family: 'Pacifico', cursive; font-family: 'Oswald', sans-serif;",
  },
  {
    id: 'fashion-runway',
    title: 'Runway Vogue • Minimalist Luxury',
    category: 'luxury',
    categoryBadge: 'Thời Trang & Tạp Chí',
    leadText: 'AUTUMN / WINTER',
    leadFont: "'Cinzel', serif",
    leadClass: 'text-[10px] font-bold text-slate-400 tracking-[0.3em] uppercase',
    mainText: 'MINIMALIST',
    mainFont: "'Prata', serif",
    mainClass: 'text-3xl sm:text-4xl font-serif text-white tracking-widest drop-shadow',
    subText: 'Nét thanh lịch vượt thời gian',
    subFont: "'Playfair Display', serif",
    subClass: 'text-xs italic text-amber-200/90',
    fontNames: 'Cinzel + Prata + Playfair Display',
    capcutTip: 'Tỉ lệ font vàng của các tạp chí thời trang danh giá như Vogue, Elle, Harper\'s Bazaar',
    cssRule: "font-family: 'Cinzel', serif; font-family: 'Prata', serif;",
  },
];

export const KOBE_TEXT_PRESETS = TEXT_PRESETS;

export interface SingleGoogleFont {
  id: string;
  name: string;
  fontFamily: string;
  category: string;
  suggestedUse: string;
}

export const SINGLE_GOOGLE_FONTS: SingleGoogleFont[] = [
  { id: 'be-vietnam-pro', name: 'Be Vietnam Pro', fontFamily: "'Be Vietnam Pro', sans-serif", category: 'Sans-serif', suggestedUse: 'Chuẩn giao diện web, ứng dụng số, nội dung bài đọc' },
  { id: 'montserrat', name: 'Montserrat', fontFamily: "'Montserrat', sans-serif", category: 'Sans-serif', suggestedUse: 'Tiêu đề giật tít, thumbnail YouTube, banner quảng cáo' },
  { id: 'playfair-display', name: 'Playfair Display', fontFamily: "'Playfair Display', serif", category: 'Serif điện ảnh', suggestedUse: 'Bìa sách Ebook, video tài chính, câu trích dẫn sang trọng' },
  { id: 'syne', name: 'Syne', fontFamily: "'Syne', sans-serif", category: 'Display hiện đại', suggestedUse: 'Công nghệ AI, nghệ thuật tương lai, tiêu đề video phá cách' },
  { id: 'anton', name: 'Anton', fontFamily: "'Anton', sans-serif", category: 'Display cực đậm', suggestedUse: 'Video giật tít sốc, xả kho flash sale, thumbnail TikTok' },
  { id: 'bebas-neue', name: 'Bebas Neue', fontFamily: "'Bebas Neue', sans-serif", category: 'Display nén cao', suggestedUse: 'Động lực thể thao, hành động kịch tính, review xe hơi' },
  { id: 'dancing-script', name: 'Dancing Script', fontFamily: "'Dancing Script', cursive", category: 'Viết tay nghệ thuật', suggestedUse: 'Dòng phụ chữ nghiêng nghệ thuật, ký tên, thơ' },
  { id: 'caveat', name: 'Caveat', fontFamily: "'Caveat', cursive", category: 'Viết tay tự nhiên', suggestedUse: 'Ghi chú vui nhộn, review ẩm thực, phụ đề đời thường' },
  { id: 'baloo-2', name: 'Baloo 2', fontFamily: "'Baloo 2', cursive, sans-serif", category: 'Bo tròn vui nhộn', suggestedUse: 'Video ẩm thực trẻ trung, review quán xá, giáo dục thiếu nhi' },
  { id: 'cinzel', name: 'Cinzel', fontFamily: "'Cinzel', serif", category: 'Serif quý tộc', suggestedUse: 'Bất động sản biệt thự, trang sức vàng, đồng hồ xa xỉ' },
  { id: 'prata', name: 'Prata', fontFamily: "'Prata', serif", category: 'Serif thanh lịch', suggestedUse: 'Mỹ phẩm, thời trang nữ, spa chăm sóc da chuyên sâu' },
  { id: 'merriweather', name: 'Merriweather', fontFamily: "'Merriweather', serif", category: 'Serif ấm áp', suggestedUse: 'Podcast tâm sự, radio đêm, bài viết chia sẻ chiều sâu' },
  { id: 'quicksand', name: 'Quicksand', fontFamily: "'Quicksand', sans-serif", category: 'Bo tròn thanh thoát', suggestedUse: 'Tag thẻ phụ đề, giao diện thân thiện, sản phẩm mẹ & bé' },
  { id: 'oswald', name: 'Oswald', fontFamily: "'Oswald', sans-serif", category: 'Sans cô đọng', suggestedUse: 'Bản tin nóng, poster sự kiện, chữ chạy chân màn hình' },
  { id: 'pacifico', name: 'Pacifico', fontFamily: "'Pacifico', cursive", category: 'Viết tay Retro', suggestedUse: 'Vlog du lịch biển, quán cafe phong cách cổ điển' },
  { id: 'great-vibes', name: 'Great Vibes', fontFamily: "'Great Vibes', cursive", category: 'Viết tay uốn lượn', suggestedUse: 'Thiệp cưới, thư cảm ơn, chứng chỉ khóa học VIP' },
  { id: 'ephesis', name: 'Ephesis', fontFamily: "'Ephesis', cursive", category: 'Chữ thảo mềm mại', suggestedUse: 'Thương hiệu nước hoa, thời trang Haute Couture' },
];

export interface AiAcademyWebProps {
  initialTab?: WebTab;
}

export function AiAcademyWeb({ initialTab }: AiAcademyWebProps = {}) {
  const { user: authUser, loginWithGoogle, logout: authLogout, refreshEntitlements } = useAuth();
  // Cấu hình website toàn diện từ trang Quản Trị (Site Settings CMS)
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [activePolicyModal, setActivePolicyModal] = useState<'privacy' | 'terms' | 'refund' | 'payment' | null>(null);

  // Navigation: home | about | courses | tools | skills | deals | ebook | blog | community | cart | admin | my-courses
  const [currentTab, setCurrentTabRaw] = useState<WebTab>(initialTab || 'home');
  const [selectedCourseForDetail, setSelectedCourseForDetailRaw] = useState<Course | null>(null);
  const [selectedBlogPost, setSelectedBlogPostRaw] = useState<BlogPost | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Tự động đồng bộ URL & lắng nghe Back/Forward trình duyệt
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Nếu có initialTab truyền từ route (ví dụ /gioi-thieu, /khoa-hoc)
    if (initialTab && initialTab !== currentTab) {
      setCurrentTabRaw(initialTab);
    } else if (!initialTab) {
      // Tự nhận diện từ pathname hiện tại
      const path = window.location.pathname;
      const matched = PATH_TO_TAB[path];
      if (matched && matched !== currentTab) {
        setCurrentTabRaw(matched);
      }
    }

    // 2. Lắng nghe sự kiện Back/Forward của trình duyệt (popstate)
    const handlePopState = () => {
      const path = window.location.pathname;
      const matched = PATH_TO_TAB[path] || 'home';
      setSelectedCourseForDetailRaw(null);
      setSelectedBlogPostRaw(null);
      setCurrentTabRaw(matched);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [initialTab]);

  const setCurrentTab = (tab: WebTab, updateUrl: boolean = true) => {
    setSelectedCourseForDetailRaw(null);
    setSelectedBlogPostRaw(null);
    setCurrentTabRaw(tab);

    if (updateUrl && typeof window !== 'undefined') {
      const targetPath = TAB_TO_PATH[tab] || '/';
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ tab }, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const setSelectedBlogPost = (post: BlogPost | null) => {
    setSelectedBlogPostRaw(post);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openBlogPostFromAnywhere = (post: BlogPost) => {
    setSelectedCourseForDetailRaw(null);
    setCurrentTabRaw('blog');
    setSelectedBlogPostRaw(post);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const setSelectedCourseForDetail = (course: Course | null) => {
    setSelectedCourseForDetailRaw(course);
    if (course && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Skill tab state
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<string>('all');
  const [activeSkillDetail, setActiveSkillDetail] = useState<AiSkillItem | null>(null);
  const [copiedSkillId, setCopiedSkillId] = useState<string | null>(null);
  const [expandedSkillHalls, setExpandedSkillHalls] = useState<Record<string, boolean>>({
    'Thiết kế & Ảnh': true,
    'Video & Kịch bản': true,
    'Bán hàng 24/7': true,
  });
  const [skillFaqOpen, setSkillFaqOpen] = useState<number | null>(0);
  const [webTemplates, setWebTemplates] = useState<WebTemplateItem[]>(DEFAULT_WEB_TEMPLATES);
  const [activeWebTemplate, setActiveWebTemplate] = useState<WebTemplateItem | null>(null);
  const [webDesignFilter, setWebDesignFilter] = useState<'all' | 'landing' | 'website'>('all');
  const [webIndustryFilter, setWebIndustryFilter] = useState<string>('all');
  const [webSearchQuery, setWebSearchQuery] = useState<string>('');
  const [webPreviewDevice, setWebPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [webPreviewMode, setWebPreviewMode] = useState<'html' | 'image'>('html');

  useEffect(() => {
    const loadWebTemplates = async () => {
      try {
        const res = await fetch('/api/web-templates', { cache: 'no-store' });
        const data = await res.json();
        if (data?.templates && Array.isArray(data.templates) && data.templates.length > 0) {
          setWebTemplates(data.templates);
        }
      } catch {
        // Fallback to DEFAULT_WEB_TEMPLATES
      }
    };
    loadWebTemplates();

    const handleUpdated = (e: any) => {
      if (Array.isArray(e?.detail)) {
        setWebTemplates(e.detail.filter((t: WebTemplateItem) => t.isPublished !== false));
      } else {
        loadWebTemplates();
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('hoclamonline_web_templates_updated', handleUpdated);
      return () => window.removeEventListener('hoclamonline_web_templates_updated', handleUpdated);
    }
  }, []);

  const openWebTemplateModal = (tpl: WebTemplateItem) => {
    setActiveWebTemplate(tpl);
    setWebPreviewDevice('desktop');
    setWebPreviewMode(tpl.htmlLink ? 'html' : 'image');
  };

  const handleCopySkill = (skill: AiSkillItem) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(skill.markdownContent);
      setCopiedSkillId(skill.id);
      setTimeout(() => setCopiedSkillId(null), 2000);
    }
  };

  const handleDownloadSkillFile = (skill: AiSkillItem) => {
    const blob = new Blob([skill.markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${skill.id}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRunSkill = (skill: AiSkillItem) => {
    const matchedTool = [...customTools, ...toolsList].find((t) => t.id === skill.toolId);
    if (matchedTool) {
      setActiveInteractiveTool(matchedTool);
    } else {
      setCurrentTab('tools');
    }
  };

  // Payment Modal State (Chuẩn 100% theo Ảnh 2 & Ảnh 3)
  const [paymentModalProduct, setPaymentModalProduct] = useState<{
    id: string;
    title: string;
    price: number;
    type: "course" | "resource" | "ai_tool";
    slug?: string;
    thumbnail_url?: string;
    driveLink?: string;
    category?: string;
  } | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const handleOpenProductPayment = (prod: {
    id: string;
    title: string;
    price: number;
    type: "course" | "resource" | "ai_tool";
    slug?: string;
    thumbnail_url?: string;
    driveLink?: string;
    category?: string;
  }) => {
    setPaymentModalProduct(prod);
    setIsPaymentModalOpen(true);
  };

  const handlePurchaseSkill = (skill: AiSkillItem) => {
    handleOpenProductPayment({
      id: skill.id,
      title: `SKILL: ${skill.title}`,
      price: skill.price > 0 ? skill.price : 135000,
      type: 'resource',
      thumbnail_url: skill.thumbnail,
      category: 'Bộ SKILL Thực Chiến',
      driveLink: 'https://drive.google.com',
    });
  };

  const handlePurchaseBundle = (bundleId: string) => {
    if (bundleId === 'bundle-free') {
      document.getElementById('skill-halls-list')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const isAllInOne = bundleId === 'bundle-all-in-one';
    handleOpenProductPayment({
      id: bundleId,
      title: isAllInOne ? 'Hệ Thống HoclamOnline All-in-One' : 'Combo Trọn Bộ 12 SKILL Thực Chiến',
      price: isAllInOne ? 1990000 : 490000,
      type: 'course',
      category: 'Gói Combo SKILL',
      thumbnail_url: '/images/skill-char-main.jpg',
      driveLink: 'https://drive.google.com',
    });
  };

  // Dynamic datasets synchronized from CMS / Supabase
  const [coursesList, setCoursesList] = useState<Course[]>(COURSES_DATA);
  const [combosList, setCombosList] = useState<ComboDeal[]>(DEFAULT_COMBOS);
  const [skillsList, setSkillsList] = useState<AiSkillItem[]>(AI_SKILLS_DATA);
  const [toolsList, setToolsList] = useState<CatalogTool[]>(ALL_TOOLS_CATALOG);
  const [blogPostsList, setBlogPostsList] = useState<BlogPost[]>(BLOG_POSTS);

  // Search & Courses storefront state
  const [searchKeyword, setSearchKeyword] = useState('');
  const [courseCategoryFilter, setCourseCategoryFilter] = useState<'all' | 'xay-kenh' | 'ban-hang' | 'ai-agent' | 'free'>('all');
  const [courseSort, setCourseSort] = useState<'default' | 'price-asc' | 'price-desc' | 'title-asc'>('default');
  const [courseViewMode, setCourseViewMode] = useState<'grid' | 'list'>('grid');

  const filteredCourses = coursesList.filter((course) => {
    if (courseCategoryFilter === 'free' && course.price !== 0) return false;
    if (
      courseCategoryFilter !== 'all' &&
      courseCategoryFilter !== 'free' &&
      course.topic !== courseCategoryFilter
    ) {
      return false;
    }
    const q = searchKeyword.trim().toLowerCase();
    if (q) {
      const hay = `${course.title} ${course.shortDesc} ${course.categoryLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => {
    if (courseSort === 'price-asc') return a.price - b.price;
    if (courseSort === 'price-desc') return b.price - a.price;
    if (courseSort === 'title-asc') return a.title.localeCompare(b.title, 'vi');
    return 0;
  });
  // State cho Mô hình Hero Tương Tác Lai (Hybrid Hero)
  const heroSlidesList = siteSettings?.heroSlides && siteSettings.heroSlides.length > 0 ? siteSettings.heroSlides : HERO_SLIDES;
  const [heroSlide, setHeroSlide] = useState(0);
  const activeHeroSlide = heroSlidesList[heroSlide] || heroSlidesList[0] || HERO_SLIDES[0];
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlidesList.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHeroHovered, heroSlidesList.length]);


  // Login Modal state
  // 1. Popup khuyến mãi ra mắt website (Ảnh 1)
  const [showPromoPopup, setShowPromoPopup] = useState(false);
  const [promoDoNotShowToday, setPromoDoNotShowToday] = useState(false);
  const [promoCopied, setPromoCopied] = useState(false);

  // 2. Chatbox / Trung tâm hỗ trợ (Ảnh 2 & Ảnh 3)
  const [supportWidgetOpen, setSupportWidgetOpen] = useState(false);
  const [supportScreen, setSupportScreen] = useState<'menu' | 'contact' | 'ai'>('menu');
  // Chat AI Interactive State (Ảnh 1)
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>(INITIAL_AI_MESSAGES);
  const [aiCurrentChips, setAiCurrentChips] = useState<string[]>(INITIAL_CHIPS);
  const [aiUserInput, setAiUserInput] = useState('');
  const [aiConsultStep, setAiConsultStep] = useState(0);

  const handleResetAiChat = () => {
    setAiMessages(INITIAL_AI_MESSAGES);
    setAiCurrentChips(INITIAL_CHIPS);
    setAiUserInput('');
    setAiConsultStep(0);
  };

  const handleSendAiMessage = (textToSend: string) => {
    const text = textToSend.trim();
    if (!text) return;
    setAiUserInput('');

    const newMsgList: AiChatMessage[] = [
      ...aiMessages,
      { sender: 'user', text },
    ];
    setAiMessages(newMsgList);

    setTimeout(() => {
      if (aiConsultStep === 0) {
        setAiConsultStep(1);
        setAiMessages([
          ...newMsgList,
          {
            sender: 'ai',
            text: 'Trình độ hiện tại của bạn ở chủ đề này như thế nào?',
            progress: { current: 1, total: 4 },
            showFeedback: true,
          },
        ]);
        setAiCurrentChips(['Chưa từng học / Mới bắt đầu', 'Đã biết cơ bản', 'Muốn nâng cao thực chiến']);
      } else if (aiConsultStep === 1) {
        setAiConsultStep(2);
        setAiMessages([
          ...newMsgList,
          {
            sender: 'ai',
            text: 'Mục tiêu học chính của bạn là gì?',
            progress: { current: 2, total: 4 },
            showFeedback: true,
          },
        ]);
        setAiCurrentChips(['Áp dụng vào công việc', 'Tự động hóa bán hàng', 'Xây dựng nhân hiệu số', 'Tìm việc & chuyển nghề']);
      } else if (aiConsultStep === 2) {
        setAiConsultStep(3);
        setAiMessages([
          ...newMsgList,
          {
            sender: 'ai',
            text: 'Thời gian bạn có thể dành để học và thực hành mỗi ngày là bao lâu?',
            progress: { current: 3, total: 4 },
            showFeedback: true,
          },
        ]);
        setAiCurrentChips(['30 phút - 1 tiếng', '1 - 2 tiếng', 'Toàn thời gian']);
      } else if (aiConsultStep === 3) {
        setAiConsultStep(4);
        setAiMessages([
          ...newMsgList,
          {
            sender: 'ai',
            text: '🎉 Dựa trên mục tiêu và thời gian của bạn, lộ trình tối ưu nhất là:\n\n1. Khóa Học Quy Trình Xây Kênh Chuẩn SEO (8 Buổi Thực Chiến).\n2. Gói Combo 12 SKILL Dựng Video Bán Hàng & Phễu VietQR 24/7.\n\nĐặc biệt: Áp dụng mã KHAITRUONG được giảm ngay 50% hôm nay!',
            progress: { current: 4, total: 4 },
            showFeedback: true,
            actionCourse: true,
          },
        ]);
        setAiCurrentChips(['Xem khóa học ngay', 'Đăng ký nhận tư vấn Zalo', 'Hỏi câu hỏi khác']);
      } else {
        let replyText = 'Cảm ơn câu hỏi của bạn! Các khóa học và công cụ tại Hoclamonline.com được thiết kế 100% thực chiến, làm được trên cả điện thoại và máy tính.';
        const lower = text.toLowerCase();
        if (lower.includes('giá') || lower.includes('chi phí') || lower.includes('bao nhiêu')) {
          replyText = 'Khóa học dao động từ 135.000 ₫ đến 890.000 ₫, gói Combo 12 SKILL là 490.000 ₫. Đang áp dụng mã giảm 50% KHAITRUONG chỉ còn một nửa!';
        } else if (lower.includes('khaitruong') || lower.includes('mã') || lower.includes('ưu đãi')) {
          replyText = 'Mã KHAITRUONG giảm ngay 50% áp dụng cho toàn bộ khóa học, Combo SKILL và tài khoản công cụ AI. Nhập tại bước thanh toán để nhận ưu đãi.';
        } else if (lower.includes('zalo') || lower.includes('huệ') || lower.includes('liên hệ')) {
          replyText = 'Bạn có thể liên hệ trực tiếp với Giảng viên Huệ Nguyễn qua Zalo: 0975 949 538 hoặc Messenger để được tư vấn 1-1.';
        } else if (lower.includes('skill') || lower.includes('.md')) {
          replyText = 'Mỗi SKILL là một tệp lệnh SKILL.md chuẩn hóa — tải về dán vào ChatGPT, Claude, Gemini hoặc chạy trực tiếp công cụ trên web trong 60 giây.';
        }

        setAiMessages([
          ...newMsgList,
          {
            sender: 'ai',
            text: replyText,
            showFeedback: true,
          },
        ]);
        setAiCurrentChips(['Khóa học làm video AI', 'Mã giảm giá 50%', 'Nhắn Zalo tư vấn 1-1']);
      }
    }, 400);
  };

  // 4. Đăng nhập / Đăng ký (Ảnh 4)
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authShowPassword, setAuthShowPassword] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; avatar?: string; role?: string; phone?: string; roleTitle?: string } | null>(null);

  // Đồng bộ phiên Supabase Auth (kể cả sau Google OAuth callback) vào currentUser
  useEffect(() => {
    if (!authUser) return;
    setCurrentUser((prev) => {
      const authRole = String((authUser as any).role || prev?.role || 'member');
      const synced = {
        name: authUser.full_name || prev?.name || 'Học viên',
        email: authUser.email,
        avatar: (authUser as any).avatar_url || prev?.avatar || '/images/hue-nguyen-portrait.jpg',
        role: authRole,
        phone: authUser.phone_number || prev?.phone,
        roleTitle:
          prev?.roleTitle ||
          (authRole === 'admin' || authRole === 'super_admin'
            ? 'Quản trị viên'
            : 'Thành viên (member)'),
      };
      try {
        localStorage.setItem('hoclamonline_user', JSON.stringify(synced));
      } catch {}
      return synced;
    });
  }, [authUser]);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [cartCompletedItems, setCartCompletedItems] = useState<CartItem[]>([]);
  // Phân quyền quản trị: Hỗ trợ tài khoản admin huenguyenvideoai@gmail.com, huenguyenmarketing9@gmail.com hoặc role admin
  const isAdminUser = Boolean(
    currentUser?.email &&
      (['huenguyenvideoai@gmail.com', 'huenguyenmarketing9@gmail.com', 'admin@hoclamonline.com'].includes(
        currentUser.email.trim().toLowerCase()
      ) || (currentUser as any)?.role === 'admin' || (currentUser as any)?.role === 'super_admin')
  );
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Tự động đóng popup dropdown menu học viên khi bấm ra ngoài hoặc nhấn phím ESC
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [userMenuOpen]);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);

  // Global toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Helper bảo vệ tính năng: Bắt buộc đăng nhập trước khi dùng tool miễn phí hoặc mua hàng
  const requireAuth = (action: () => void, promptMsg?: string): boolean => {
    if (!currentUser) {
      const msg = promptMsg || 'Vui lòng đăng nhập hoặc đăng ký tài khoản để tiếp tục.';
      setToastMessage(msg);
      setAuthPromptMessage(msg);
      setAuthTab('login');
      setLoginModalOpen(true);
      return false;
    }
    action();
    return true;
  };

  // Đồng bộ cấu hình siteSettings từ localStorage, API máy chủ và sự kiện real-time
  useEffect(() => {
    try {
      const saved = localStorage.getItem('hoclamonline_admin_data_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.courses && Array.isArray(parsed.courses) && parsed.courses.length > 0) {
          setCoursesList(parsed.courses);
        }
        if (parsed.skills && Array.isArray(parsed.skills) && parsed.skills.length > 0) {
          setSkillsList(parsed.skills);
        }
        if (parsed.blogPosts && Array.isArray(parsed.blogPosts) && parsed.blogPosts.length > 0) {
          setBlogPostsList(parsed.blogPosts);
        }
        if (parsed.settingsData) {
          setSiteSettings((prev) => ({
            ...DEFAULT_SITE_SETTINGS,
            ...parsed.settingsData,
            general: { ...DEFAULT_SITE_SETTINGS.general, ...(parsed.settingsData.general || {}) },
            policies: { ...DEFAULT_SITE_SETTINGS.policies, ...(parsed.settingsData.policies || {}) },
            pricingBundles: parsed.settingsData.pricingBundles || DEFAULT_SITE_SETTINGS.pricingBundles,
            heroSlides: parsed.settingsData.heroSlides || DEFAULT_SITE_SETTINGS.heroSlides,
            faqs: parsed.settingsData.faqs || DEFAULT_SITE_SETTINGS.faqs,
            founder: { ...DEFAULT_SITE_SETTINGS.founder, ...(parsed.settingsData.founder || {}) },
            painPoints: parsed.settingsData.painPoints || DEFAULT_SITE_SETTINGS.painPoints,
            audiences: parsed.settingsData.audiences || DEFAULT_SITE_SETTINGS.audiences,
            promoPopup: { ...DEFAULT_SITE_SETTINGS.promoPopup, ...(parsed.settingsData.promoPopup || {}) },
            community: { ...DEFAULT_SITE_SETTINGS.community, ...(parsed.settingsData.community || {}) },
            bank: { ...DEFAULT_SITE_SETTINGS.bank, ...(parsed.settingsData.bank || {}) },
            taxonomies: { ...DEFAULT_SITE_SETTINGS.taxonomies, ...(parsed.settingsData.taxonomies || {}) },
          }));
        }
      }
    } catch (e) {
      console.warn('Error loading frontend site settings:', e);
    }

    // Tải cấu hình từ API
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setSiteSettings((prev) => ({
            ...prev,
            ...data.settings,
            general: { ...prev.general, ...(data.settings.general || {}) },
            policies: { ...prev.policies, ...(data.settings.policies || {}) },
            founder: { ...prev.founder, ...(data.settings.founder || {}) },
            promoPopup: { ...prev.promoPopup, ...(data.settings.promoPopup || {}) },
            community: { ...prev.community, ...(data.settings.community || {}) },
            bank: { ...prev.bank, ...(data.settings.bank || {}) },
            heroSlides: data.settings.heroSlides || prev.heroSlides,
            pricingBundles: data.settings.pricingBundles || prev.pricingBundles,
            faqs: data.settings.faqs || prev.faqs,
            painPoints: data.settings.painPoints || prev.painPoints,
            audiences: data.settings.audiences || prev.audiences,
          }));
        }
      })
      .catch(() => {});

    // Tải danh sách khóa học thực tế đồng bộ từ Supabase DB
    fetch('/api/courses')
      .then((res) => res.json())
      .then((data) => {
        if (data?.courses && Array.isArray(data.courses) && data.courses.length > 0) {
          setCoursesList(data.courses);
        }
      })
      .catch((err) => console.warn('Could not fetch courses from /api/courses:', err));

    // Tải danh sách COMBO ƯU ĐÃI từ API
    fetch('/api/combos')
      .then((res) => res.json())
      .then((data) => {
        if (data?.combos && Array.isArray(data.combos) && data.combos.length > 0) {
          setCombosList(data.combos);
        }
      })
      .catch((err) => console.warn('Could not fetch combos:', err));

    // Tải danh sách SKILL thực tế đồng bộ từ Supabase DB
    fetch('/api/skills')
      .then((res) => res.json())
      .then((data) => {
        if (data?.skills && Array.isArray(data.skills) && data.skills.length > 0) {
          setSkillsList(data.skills);
        }
      })
      .catch((err) => console.warn('Could not fetch skills from /api/skills:', err));

    // Tải danh sách Công Cụ AI thực tế đồng bộ từ Supabase DB
    fetch('/api/ai-tools')
      .then((res) => res.json())
      .then((data) => {
        if (data?.tools && Array.isArray(data.tools) && data.tools.length > 0) {
          setToolsList(data.tools);
        }
      })
      .catch((err) => console.warn('Could not fetch tools from /api/ai-tools:', err));

    // Tải danh sách Bài Viết Blog thực tế đồng bộ từ Supabase DB
    fetch('/api/blog-posts')
      .then((res) => res.json())
      .then((data) => {
        if (data?.posts && Array.isArray(data.posts) && data.posts.length > 0) {
          setBlogPostsList(data.posts);
        }
      })
      .catch((err) => console.warn('Could not fetch blog posts from /api/blog-posts:', err));

    // Lắng nghe sự kiện cập nhật cấu hình theo thời gian thực từ Quản Trị
    const handleSettingsUpdated = (e: any) => {
      if (e?.detail) {
        setSiteSettings((prev) => ({
          ...prev,
          ...e.detail,
        }));
      }
    };
    const handleAdminDataUpdated = (e: any) => {
      if (e?.detail) {
        if (e.detail.courses && Array.isArray(e.detail.courses)) setCoursesList(e.detail.courses);
        if (e.detail.skills && Array.isArray(e.detail.skills)) setSkillsList(e.detail.skills);
        if (e.detail.tools && Array.isArray(e.detail.tools)) setToolsList(e.detail.tools);
        if (e.detail.blogPosts && Array.isArray(e.detail.blogPosts)) setBlogPostsList(e.detail.blogPosts);
        if (e.detail.settingsData) setSiteSettings((prev) => ({ ...prev, ...e.detail.settingsData }));
      }
    };
    window.addEventListener('hoclamonline_settings_updated', handleSettingsUpdated);
    window.addEventListener('hoclamonline_admin_data_updated', handleAdminDataUpdated);
    return () => {
      window.removeEventListener('hoclamonline_settings_updated', handleSettingsUpdated);
      window.removeEventListener('hoclamonline_admin_data_updated', handleAdminDataUpdated);
    };
  }, []);

  // Khởi tạo kiểm tra đăng nhập & popup khai trương: Chỉ xuất hiện 1 lần duy nhất khi mới vào trang
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('hoclamonline_user');
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser));
      }

      // Hỗ trợ kiểm thử/reset: nếu URL có tham số ?reset_promo=1 thì tự động reset lại bộ nhớ lưu trữ
      if (typeof window !== 'undefined' && window.location.search.includes('reset_promo=1')) {
        sessionStorage.removeItem('hoclamonline_promo_shown_session');
        localStorage.removeItem('hoclamonline_promo_dismissed_until');
        localStorage.removeItem('hoclamonline_promo_has_seen');
      }

      // Kiểm tra trạng thái:
      // 1. Đã hiển thị trong phiên duyệt web hiện tại (sessionStorage)
      // 2. Hoặc người dùng đã xem/đóng trước đó (localStorage)
      const shownInSession = sessionStorage.getItem('hoclamonline_promo_shown_session');
      const dismissedUntil = localStorage.getItem('hoclamonline_promo_dismissed_until');
      const isDismissed = dismissedUntil && Date.now() < parseInt(dismissedUntil, 10);
      const permanentlySeen = localStorage.getItem('hoclamonline_promo_has_seen') === 'true';

      const promoEnabled = siteSettings?.promoPopup?.enabled ?? true;
      if (promoEnabled && !shownInSession && !isDismissed && !permanentlySeen) {
        // Đánh dấu ngay trong session để không bao giờ hiện lặp lại khi refresh F5 hoặc chuyển trang
        sessionStorage.setItem('hoclamonline_promo_shown_session', 'true');
        const timer = setTimeout(() => setShowPromoPopup(true), 1200);
        return () => clearTimeout(timer);
      }
    } catch (e) {}
  }, [siteSettings?.promoPopup?.enabled]);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleClosePromoPopup = (doNotShowToday?: boolean) => {
    setShowPromoPopup(false);
    try {
      // Đánh dấu đã thấy vào cả session và local storage
      sessionStorage.setItem('hoclamonline_promo_shown_session', 'true');
      localStorage.setItem('hoclamonline_promo_has_seen', 'true');

      const tomorrow = new Date();
      tomorrow.setHours(23, 59, 59, 999);
      localStorage.setItem('hoclamonline_promo_dismissed_until', tomorrow.getTime().toString());
    } catch (e) {}
  };

  const handleCopyPromoCode = () => {
    const code = siteSettings.promoPopup?.couponCode || 'KHAITRUONG';
    try {
      navigator.clipboard?.writeText(code);
    } catch (e) {}
    setPromoCopied(true);
    setToastMessage(`Đã sao chép mã ưu đãi: ${code}`);
    setTimeout(() => setPromoCopied(false), 2500);
  };

  const handleClaimPromo = () => {
    const code = siteSettings.promoPopup?.couponCode || 'KHAITRUONG';
    handleCopyPromoCode();
    handleClosePromoPopup(true);
    setCurrentTab('courses');
    setToastMessage(`Đã kích hoạt mã ${code} - Giảm ngay 50% cho bạn!`);
  };

  const handleGoogleAuth = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setAuthError(err?.message || 'Không thể đăng nhập bằng Google. Vui lòng thử lại hoặc đăng nhập bằng Email.');
      setAuthLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!authEmail.trim()) {
      setAuthError('Vui lòng nhập Email hợp lệ!');
      return;
    }
    if (!authPassword.trim() || authPassword.length < 6) {
      setAuthError('Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }
    if (authTab === 'register' && authPassword !== authConfirmPassword) {
      setAuthError('Mật khẩu nhập lại không khớp!');
      return;
    }

    setAuthLoading(true);

    try {
      if (authTab === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          const errMsg = data.error || 'Thông tin đăng nhập chưa đúng, vui lòng kiểm tra lại!';
          setAuthError(errMsg);
          setToastMessage(`⚠️ ${errMsg}`);
          setAuthLoading(false);
          return;
        }

        const loggedUser = data.user;
        try {
          localStorage.setItem('hoclamonline_user', JSON.stringify(loggedUser));
        } catch {}
        setCurrentUser(loggedUser);
        setLoginModalOpen(false);
        setAuthPromptMessage(null);
        setToastMessage(`Đăng nhập thành công! Chào mừng ${loggedUser.name} (${loggedUser.roleTitle || 'Thành viên'}).`);
      } else {
        // Đăng ký tài khoản mới vào CSDL Supabase
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
            fullName: authEmail.split('@')[0],
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          const errMsg = data.error || 'Không thể tạo tài khoản. Vui lòng kiểm tra lại!';
          setAuthError(errMsg);
          setToastMessage(`⚠️ ${errMsg}`);
          setAuthLoading(false);
          return;
        }

        const newUser = data.user;
        try {
          localStorage.setItem('hoclamonline_user', JSON.stringify(newUser));
        } catch {}
        setCurrentUser(newUser);
        setLoginModalOpen(false);
        setAuthPromptMessage(null);
        setToastMessage(`🎉 Tạo tài khoản thành công! Quyền tài khoản của bạn là Thành viên (member).`);
      }
    } catch (err: any) {
      const errMsg = 'Thông tin đăng nhập chưa đúng, vui lòng kiểm tra lại!';
      setAuthError(errMsg);
      setToastMessage(`⚠️ ${errMsg}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem('hoclamonline_user');
    } catch (e) {}
    void authLogout().catch(() => {});
    setCurrentUser(null);
    setUserMenuOpen(false);
    setToastMessage('Đã đăng xuất tài khoản thành công.');
  };

  const [loginPhone, setLoginPhone] = useState('');

  // State cho trắc nghiệm Màu cá nhân & Tính cách
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [quizResult, setQuizResult] = useState<string | null>(null);

  // Âm thanh Web Audio thực tế cho công cụ SFX
  const playSyntheticSfx = (idx: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (idx === 1) { // Ting chốt đơn
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.1); // E6
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (idx === 0) { // Whoosh
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (idx === 2) { // Pop-up
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else { // Tiếng chuông / cash
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      }
    } catch (e) {
      console.log('Audio playback error', e);
    }
  };

  // Interactive Tools state (Hỗ trợ Tab Công Cụ colorME, Tạo Tool Mới & Modal tương tác)
  const [customTools, setCustomTools] = useState<CatalogTool[]>([
    {
      id: 'script-generator-pro',
      title: 'Tạo Kịch Bản Video Ngắn',
      subtitle: 'Hook 3s giữ chân + Thân bài bán hàng chuyển đổi cao',
      category: 'ai',
      categoryLabel: 'AI & Kịch bản',
      profession: 'content',
      professionLabel: 'Làm content',
      bgClass: 'bg-[#fff5ec]',
      visualType: 'script-ai',
      badge: 'HOT AI'
    },
    {
      id: 'viral-headline-ai',
      title: 'Viết Tiêu Đề Viral Giật Tít',
      subtitle: 'Bộ 5 tiêu đề kích thích click chuẩn tâm lý khách hàng',
      category: 'ai',
      categoryLabel: 'Marketing & SEO',
      profession: 'content',
      professionLabel: 'Làm content',
      bgClass: 'bg-[#f0f7ff]',
      visualType: 'headline-ai',
      badge: 'VIRAL'
    }
  ]);
  const [isCreateToolModalOpen, setIsCreateToolModalOpen] = useState(false);
  const [newToolName, setNewToolName] = useState('');
  const [newToolDesc, setNewToolDesc] = useState('');
  const [newToolCategory, setNewToolCategory] = useState('ai');
  const [newToolPrompt, setNewToolPrompt] = useState('');

  // Runner state trong modal
  const [toolInputTopic, setToolInputTopic] = useState('');
  const [toolInputGoal, setToolInputGoal] = useState('hook3s');
  const [isToolGenerating, setIsToolGenerating] = useState(false);
  const [toolGeneratedResult, setToolGeneratedResult] = useState<string | null>(null);
  const [isResultCopied, setIsResultCopied] = useState(false);
  const [activeScriptContext, setActiveScriptContext] = useState<ScriptContext | null>(null);

  const handleRunTool = () => {
    if (!toolInputTopic.trim()) {
      alert('Vui lòng nhập chủ đề, sản phẩm hoặc từ khóa của bạn!');
      return;
    }
    setIsToolGenerating(true);
    setToolGeneratedResult(null);
    setTimeout(() => {
      setIsToolGenerating(false);
      const topic = toolInputTopic.trim();
      if (activeInteractiveTool?.id.includes('script') || ((activeInteractiveTool as any)?.visualType === 'script-ai') || activeInteractiveTool?.title.toLowerCase().includes('kịch bản')) {
        const { script, context } = generateAiShortVideoScript(topic, activeScriptContext);
        setActiveScriptContext(context);
        setToolGeneratedResult(script);
      } else if (activeInteractiveTool?.id.includes('headline') || ((activeInteractiveTool as any)?.visualType === 'headline-ai') || activeInteractiveTool?.title.toLowerCase().includes('tiêu đề')) {
        setToolGeneratedResult(`🔥 [TOP 5 TIÊU ĐỀ VIRAL GIẬT TÍT 3S DÀNH CHO: "${topic}"]

1. ⚡ "90% Người Làm ${topic} Đều Mắc Phải Sai Lầm Này Mà Không Hề Hay Biết!"
2. ⚡ "Bí Quyết Tự Động Hóa ${topic} Giúp X3 Hiệu Suất Chỉ Với Chi Phí 0Đ!"
3. ⚡ "Cách Đột Phá Doanh Số Với ${topic} Chuẩn SEO 2026 Dành Cho Người Mới Bắt Đầu!"
4. ⚡ "Nếu Bạn Đang Bế Tắc Với ${topic}, Hãy Xem Ngay Video Này Trước Khi Quá Muộn!"
5. ⚡ "Quy Trình 3 Bước Tự Động Làm Chủ ${topic} Từ Con Số 0 Thành Công!"`);
      } else {
        setToolGeneratedResult(`✨ [KẾT QUẢ AI TẠO TỰ ĐỘNG CHO CÔNG CỤ: "${activeInteractiveTool?.title}"]
🎯 Đầu vào xử lý: ${topic}
⚡ Trạng thái: Đã tối ưu hóa thuật toán 2026 thành công 100%

Hệ thống AI Agent đã phân tích dữ liệu và khởi tạo kết quả chuẩn:
• Từ khóa ngách trọng tâm: ${topic}
• Đề xuất triển khai: Kết hợp video ngắn 9:16 + phễu chuyển đổi tự động
• Tỷ lệ tương tác dự kiến: Tăng 240% so với phương pháp thủ công

👉 Bạn có thể sao chép kết quả bên dưới để áp dụng ngay vào công việc!`);
      }
    }, 600);
  };

  const handleCreateNewTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim()) {
      alert('Vui lòng nhập tên công cụ!');
      return;
    }
    const created: CatalogTool = {
      id: `custom-tool-${Date.now()}`,
      title: newToolName.trim(),
      subtitle: newToolDesc.trim() || 'Công cụ tùy biến thông minh do bạn tạo lập',
      category: newToolCategory as any,
      categoryLabel: newToolCategory === 'ai' ? 'AI Thông Minh' : newToolCategory === 'image' ? 'Hình ảnh' : 'Nội dung',
      profession: 'content',
      professionLabel: 'Tự tạo',
      bgClass: 'bg-[#fff5ec]',
      visualType: 'script-ai',
      badge: 'MỚI TẠO'
    };
    setCustomTools(prev => [created, ...prev]);
    setIsCreateToolModalOpen(false);
    setActiveInteractiveTool(created);
    setNewToolName('');
    setNewToolDesc('');
    setNewToolPrompt('');
  };

  const [activeInteractiveTool, setActiveInteractiveTool] = useState<CatalogTool | FreeToolCard | null>(null);

  // Khi bấm vào Sound effect: mở thẳng trang studio /sound-effects, bỏ màn hình popup đi
  useEffect(() => {
    if (
      activeInteractiveTool &&
      (activeInteractiveTool.id.includes('sfx') ||
        activeInteractiveTool.id === 'sfx-ai' ||
        activeInteractiveTool.title.toLowerCase().includes('sound effect'))
    ) {
      setActiveInteractiveTool(null);
      window.location.href = '/sound-effects';
    }
  }, [activeInteractiveTool]);
  const [toolFilterCategory, setToolFilterCategory] = useState<string>('all');
  const [activeToolDetail, setActiveToolDetail] = useState<CatalogTool | null>(null);
  const [expandedToolGroups, setExpandedToolGroups] = useState<Record<string, boolean>>({});

  const handlePurchaseTool = (tool: CatalogTool) => {
    handleOpenProductPayment({
      id: tool.id,
      title: `Công Cụ: ${tool.title}`,
      price: (tool.price && tool.price > 0) ? tool.price : 190000,
      type: 'ai_tool',
      thumbnail_url: tool.thumbnail || '/images/slide-ai-video-creator.jpg',
      category: 'Công Cụ AI Thực Chiến',
    });
  };

  const allAvailableTools = [...customTools, ...toolsList];
  const filteredTools = allAvailableTools.filter((tool) => matchesToolCategory(tool, toolFilterCategory));
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [sampleFontText, setSampleFontText] = useState('Học Làm Online - Tự do tài chính & nhân hiệu');
  const [fontStudioTab, setFontStudioTab] = useState<'presets' | 'single'>('presets');
  const [fontStudioCategory, setFontStudioCategory] = useState<string>('all');
  const [copiedFontInfo, setCopiedFontInfo] = useState<string | null>(null);
  const [selectedPresetFav, setSelectedPresetFav] = useState<string | null>(null);
  const [useCustomTextInPresets, setUseCustomTextInPresets] = useState<boolean>(false);
  const [singleFontSize, setSingleFontSize] = useState<number>(28);
  const [singleFontSearch, setSingleFontSearch] = useState<string>('');
  const [bgRemoveState, setBgRemoveState] = useState<'original' | 'processing' | 'done'>('original');
  const [videoCropRatio, setVideoCropRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [selectedSfxIndex, setSelectedSfxIndex] = useState<number | null>(null);
  const [scriptTopic, setScriptTopic] = useState('thời trang');
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [qrText, setQrText] = useState('https://hoclamonline.com');

  // Checkout modal
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'qr' | 'success'>('form');
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [copiedSTK, setCopiedSTK] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [orderCode, setOrderCode] = useState('');

  // Cart & 4-Step Checkout states: Khởi tạo rỗng để tránh Hydration Mismatch giữa SSR và Client
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const isCartInitialized = useRef(false);

  // Đọc giỏ hàng từ localStorage sau khi Client Hydrate hoàn tất
  useEffect(() => {
    try {
      const savedCartStr = localStorage.getItem('hoclamonline_cart_items');
      const baseItems: CartItem[] = savedCartStr !== null ? JSON.parse(savedCartStr) : DEFAULT_CART_ITEMS;
      const purchasedCourses = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
      const purchasedResources = JSON.parse(localStorage.getItem('hoclamonline_purchased_resources') || '[]');
      const purchasedIds = new Set<string>([
        ...purchasedCourses.map((c: any) => c.id),
        ...purchasedResources.map((r: any) => r.id),
      ]);
      const validItems = (Array.isArray(baseItems) ? baseItems : []).filter((item) => !purchasedIds.has(item.id));
      setCartItems(validItems);
    } catch {
      setCartItems([]);
    }
    isCartInitialized.current = true;
  }, []);

  // Tự động lưu giỏ hàng vào localStorage khi có thay đổi (bỏ qua lần đầu)
  useEffect(() => {
    if (!isCartInitialized.current) return;
    try {
      localStorage.setItem('hoclamonline_cart_items', JSON.stringify(cartItems));
    } catch {}
  }, [cartItems]);

  // Tự động đồng bộ và loại bỏ khóa học đã mua khỏi giỏ hàng khi có đơn hàng mới hoàn tất
  useEffect(() => {
    const filterPurchasedFromCart = () => {
      try {
        const purchasedCourses = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
        const purchasedResources = JSON.parse(localStorage.getItem('hoclamonline_purchased_resources') || '[]');
        const purchasedIds = new Set<string>([
          ...purchasedCourses.map((c: any) => c.id),
          ...purchasedResources.map((r: any) => r.id),
        ]);

        setCartItems((prev) => {
          const filtered = prev.filter((item) => !purchasedIds.has(item.id));
          try {
            localStorage.setItem('hoclamonline_cart_items', JSON.stringify(filtered));
          } catch {}
          return filtered;
        });
      } catch {}
    };

    filterPurchasedFromCart();

    if (typeof window !== 'undefined') {
      window.addEventListener('hoclamonline_orders_updated', filterPurchasedFromCart);
      return () => {
        window.removeEventListener('hoclamonline_orders_updated', filterPurchasedFromCart);
      };
    }
  }, []);
  const [cartStep, setCartStep] = useState<1 | 2 | 3 | 4>(1);
  const [cartVoucherCode, setCartVoucherCode] = useState('KHAITRUONG');
  const [cartVoucherApplied, setCartVoucherApplied] = useState(false);
  const [cartVoucherRate, setCartVoucherRate] = useState(0.5); // 50% discount
  const [cartBuyerName, setCartBuyerName] = useState('');
  const [cartBuyerPhone, setCartBuyerPhone] = useState('');
  const [cartBuyerEmail, setCartBuyerEmail] = useState('');
  const [cartBuyerNote, setCartBuyerNote] = useState('');
  const [cartOrderCode, setCartOrderCode] = useState('');
  const [cartServerOrderCode, setCartServerOrderCode] = useState('');
  const [cartQrUrl, setCartQrUrl] = useState('');
  const [cartIsCreatingOrder, setCartIsCreatingOrder] = useState(false);
  const [cartIsVerifyingPayment, setCartIsVerifyingPayment] = useState(false);
  const [cartPaymentError, setCartPaymentError] = useState<string | null>(null);
  const [cartTimer, setCartTimer] = useState(900); // 15 mins (900s)
  const [cartCopiedSTK, setCartCopiedSTK] = useState(false);
  const [cartCopiedAmount, setCartCopiedAmount] = useState(false);
  const [cartCopiedMemo, setCartCopiedMemo] = useState(false);

  useEffect(() => {
    if (currentTab === 'cart' && cartStep === 3 && cartTimer > 0) {
      const interval = setInterval(() => {
        setCartTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [currentTab, cartStep, cartTimer]);

  // Đối soát tự động đơn hàng qua Supabase DB khi đang ở bước thanh toán QR
  useEffect(() => {
    if (currentTab !== 'cart' || cartStep !== 3 || !cartServerOrderCode) return;
    let cancelled = false;
    let inFlight = false;

    const pollCartPaymentStatus = async () => {
      if (cancelled || inFlight) return;
      inFlight = true;
      try {
        const res = await fetch(
          `/api/checkout/check-status?orderCode=${encodeURIComponent(cartServerOrderCode)}`,
          { cache: 'no-store' }
        );
        const data = await res.json();
        if (!cancelled && res.ok && (data.isPaid || data.status === 'paid')) {
          setCartPaymentError(null);
          setToastMessage('Chuyển khoản Thành Công');
          handleCompleteOrder(cartOrderCode || `HLO ${cartServerOrderCode}`);
        }
      } catch {
        // Bỏ qua lỗi mạng tạm thời khi polling ngầm
      } finally {
        inFlight = false;
      }
    };

    pollCartPaymentStatus();
    const pollInterval = setInterval(pollCartPaymentStatus, 4000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        pollCartPaymentStatus();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      cancelled = true;
      clearInterval(pollInterval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [currentTab, cartStep, cartServerOrderCode, cartOrderCode]);

  // Thêm sản phẩm vào giỏ hàng (chỉ tăng số lượng giỏ hàng, KHÔNG chuyển trang thanh toán)
  const handleAddToCart = (item: {
    id: string;
    title: string;
    categoryLabel?: string;
    price?: number;
    originalPrice?: number;
    discountPercent?: number;
    thumbnail?: string;
    driveLink?: string;
    type?: string;
  }) => {
    // 1. Kiểm tra đã sở hữu chưa
    try {
      const purchasedCourses = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
      const purchasedResources = JSON.parse(localStorage.getItem('hoclamonline_purchased_resources') || '[]');
      const isAlreadyPurchased = [...purchasedCourses, ...purchasedResources].some((p: any) => p.id === item.id);
      if (isAlreadyPurchased) {
        setToastMessage(`Bạn đã sở hữu "${item.title}". Vào mục "Khóa học của tôi" để xem.`);
        return;
      }
    } catch {}

    // 2. Kiểm tra nếu đã có trong giỏ hàng
    const existing = cartItems.find((ci) => ci.id === item.id);
    if (existing) {
      setToastMessage(`"${item.title}" đã có sẵn trong giỏ hàng.`);
      return;
    }

    // 3. Thêm vào giỏ hàng
    const itemPrice = (item.price !== undefined && item.price >= 0) ? item.price : 99999;
    const origPrice = item.originalPrice && item.originalPrice > itemPrice 
      ? item.originalPrice 
      : (itemPrice > 0 ? itemPrice * 5 : 10000000);
    const discPercent = item.discountPercent || (origPrice > itemPrice ? Math.round(((origPrice - itemPrice) / origPrice) * 100) : 99);
    const newItem: CartItem = {
      id: item.id,
      title: item.title,
      categoryLabel: item.categoryLabel || 'KHÓA HỌC TRỌN ĐỜI',
      price: itemPrice,
      originalPrice: origPrice,
      discountPercent: discPercent,
      thumbnail: item.thumbnail || '/images/course-ai-video-k02.jpg',
      driveLink: item.driveLink || 'https://drive.google.com/drive/folders/1wKHa62tOqIuJ8g_example_hoclamonline_drive',
    };

    const nextItems = [newItem, ...cartItems];
    setCartItems(nextItems);
    try {
      localStorage.setItem('hoclamonline_cart_items', JSON.stringify(nextItems));
    } catch {}

    setToastMessage(`🛒 Đã thêm "${item.title}" vào giỏ hàng!`);
  };

  // Đăng ký khóa học 0đ: không qua bước thanh toán, tự động kích hoạt và thêm vào Khóa học của tôi
  const handleEnrollFreeCourse = (course: Course) => {
    try {
      const existing = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
      if (!existing.some((c: any) => c.id === course.id)) {
        const enrolledCourse = {
          id: course.id,
          title: course.title,
          slug: course.slug,
          thumbnail: course.thumbnail,
          date: new Date().toLocaleDateString('vi-VN'),
          status: 'Đã kích hoạt',
          type: 'course',
          driveLink: 'https://drive.google.com/drive/folders/1wKHa62tOqIuJ8g_example_hoclamonline_drive',
        };
        const updated = [enrolledCourse, ...existing];
        localStorage.setItem('hoclamonline_purchased_courses', JSON.stringify(updated));
      }

      // Xóa khỏi giỏ hàng nếu đang có
      setCartItems((prev) => {
        const next = prev.filter((i) => i.id !== course.id);
        try {
          localStorage.setItem('hoclamonline_cart_items', JSON.stringify(next));
        } catch {}
        return next;
      });

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_orders_updated'));
      }

      setToastMessage(`🎉 Đã đăng ký thành công khóa học miễn phí "${course.title}"! Khóa học đã được thêm vào "Khóa học của tôi" và kích hoạt toàn bộ bài học.`);
    } catch (e) {
      console.error('Lỗi khi kích hoạt khóa học miễn phí:', e);
    }
  };

  const handleAddToCartAndCheckout = (item: {
    id: string;
    title: string;
    categoryLabel?: string;
    price: number;
    originalPrice?: number;
    discountPercent?: number;
    thumbnail?: string;
    driveLink?: string;
  }) => {
    if (!currentUser) {
      const msg = `Vui lòng đăng nhập hoặc đăng ký tài khoản để thêm khóa học/công cụ "${item.title}" vào giỏ hàng.`;
      setToastMessage(msg);
      setAuthPromptMessage(msg);
      setAuthTab('login');
      setLoginModalOpen(true);
      return;
    }

    // Nếu khóa học/sản phẩm đã thanh toán trước đó thì chuyển thẳng đến Khóa học của tôi
    try {
      const purchasedCourses = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
      const purchasedResources = JSON.parse(localStorage.getItem('hoclamonline_purchased_resources') || '[]');
      const isAlreadyPurchased = [...purchasedCourses, ...purchasedResources].some((p: any) => p.id === item.id);
      if (isAlreadyPurchased) {
        setToastMessage(`Bạn đã sở hữu "${item.title}". Đang mở mục Khóa học của tôi.`);
        setCurrentTab('my-courses');
        return;
      }
    } catch {}
    const existing = cartItems.find((ci) => ci.id === item.id);
    if (!existing) {
      const origPrice = item.originalPrice && item.originalPrice > item.price 
        ? item.originalPrice 
        : (item.price > 0 ? item.price * 5 : 10000000);
      const discPercent = item.discountPercent || (origPrice > item.price ? Math.round(((origPrice - item.price) / origPrice) * 100) : 99);
      const newItem: CartItem = {
        id: item.id,
        title: item.title,
        categoryLabel: item.categoryLabel || 'KHÓA HỌC TRỌN ĐỜI',
        price: item.price > 0 ? item.price : 99999,
        originalPrice: origPrice,
        discountPercent: discPercent,
        thumbnail: item.thumbnail || '/images/course-ai-video-k02.jpg',
        driveLink: item.driveLink || 'https://drive.google.com/drive/folders/1wKHa62tOqIuJ8g_example_hoclamonline_drive',
      };
      setCartItems((prev) => [newItem, ...prev]);
    }
    setCartStep(1);
    setCurrentTab('cart');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRemoveCartItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCart = () => {
    if (confirm('Bạn có chắc chắn muốn xóa toàn bộ sản phẩm trong giỏ hàng?')) {
      setCartItems([]);
    }
  };

  const handleApplyVoucher = () => {
    const code = cartVoucherCode.trim().toUpperCase();
    if (!code) {
      alert('Vui lòng nhập mã ưu đãi!');
      return;
    }

    // Kiểm tra mã ưu đãi tạo từ trang Quản Trị CMS
    try {
      const savedAdmin = localStorage.getItem('hoclamonline_admin_data_v1');
      if (savedAdmin) {
        const parsedAdmin = JSON.parse(savedAdmin);
        if (parsedAdmin.couponsList && Array.isArray(parsedAdmin.couponsList)) {
          const matched = parsedAdmin.couponsList.find((c: any) => c.code && c.code.trim().toUpperCase() === code && c.isActive !== false);
          if (matched) {
            setCartVoucherApplied(true);
            const isPercent = matched.discountType === 'percentage' || matched.discountType === 'percent' || matched.type === 'percent';
            const rate = isPercent
              ? Number(matched.discountValue || matched.discount || 0) / 100
              : Math.min(1, Number(matched.discountValue || matched.discount || 0) / (cartTotalRegular || 1));
            setCartVoucherRate(rate);
            alert(`Áp dụng mã ${code} thành công! Bạn được giảm ${matched.discountValue || matched.discount}${isPercent ? '%' : ' đ'} cho đơn hàng.`);
            return;
          }
        }
      }
    } catch (e) {
      console.warn('Error reading admin coupons:', e);
    }

    // Các mã ưu đãi mặc định của hệ thống
    if (code === 'KHAITRUONG') {
      setCartVoucherApplied(true);
      setCartVoucherRate(0.5);
      alert('Áp dụng mã KHAITRUONG thành công! Bạn được giảm thêm 50% tổng đơn hàng.');
    } else if (code === 'QUOCKHANH29') {
      setCartVoucherApplied(true);
      setCartVoucherRate(0.29);
      alert('Áp dụng mã QUOCKHANH29 thành công! Bạn được giảm thêm 29%.');
    } else {
      alert('Mã ưu đãi không hợp lệ hoặc đã hết hạn.');
    }
  };

  // Tự động điền dữ liệu tài khoản từ CSDL vào Form Bước 2 nếu người dùng đã đăng nhập
  useEffect(() => {
    if (currentTab === 'cart' && cartStep === 2 && currentUser) {
      if (!cartBuyerName && currentUser.name) setCartBuyerName(currentUser.name);
      if (!cartBuyerEmail && currentUser.email) setCartBuyerEmail(currentUser.email);
      if (!cartBuyerPhone && (currentUser as any).phone) setCartBuyerPhone((currentUser as any).phone);
    }
  }, [currentTab, cartStep, currentUser]);

  const handleProceedToStep2 = () => {
    if (cartItems.length === 0) {
      alert('Giỏ hàng của bạn đang trống! Vui lòng chọn ít nhất 1 khóa học hoặc công cụ.');
      return;
    }
    if (!currentUser) {
      const msg = 'Vui lòng đăng nhập hoặc đăng ký tài khoản trước khi điền thông tin và thanh toán đơn hàng.';
      setToastMessage(msg);
      setAuthPromptMessage(msg);
      setAuthTab('login');
      setLoginModalOpen(true);
      return;
    }

    // Tự động điền trước thông tin từ tài khoản hiện tại nếu các ô đang trống
    if (!cartBuyerName && currentUser.name) setCartBuyerName(currentUser.name);
    if (!cartBuyerEmail && currentUser.email) setCartBuyerEmail(currentUser.email);
    if (!cartBuyerPhone && (currentUser as any).phone) setCartBuyerPhone((currentUser as any).phone);

    setCartStep(2);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cartBuyerName.trim()) {
      alert('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (!cartBuyerPhone.trim()) {
      alert('Vui lòng nhập số điện thoại / Zalo để nhận quyền học.');
      return;
    }
    if (!cartBuyerEmail.trim() || !cartBuyerEmail.includes('@')) {
      alert('Vui lòng nhập email hợp lệ để nhận link Google Drive.');
      return;
    }

    setCartIsCreatingOrder(true);
    setCartPaymentError(null);

    // Cập nhật thông tin liên hệ mới nhất vào profile cục bộ (chưa ghi đơn đã kích hoạt)
    try {
      const updatedUser = {
        ...(currentUser || {}),
        name: cartBuyerName.trim(),
        email: cartBuyerEmail.trim(),
        phone: cartBuyerPhone.trim(),
        avatar: currentUser?.avatar || '/images/hue-nguyen-portrait.jpg',
        role: currentUser?.role || 'member',
        roleTitle: (currentUser as any)?.roleTitle || 'Thành viên (member)',
      };
      localStorage.setItem('hoclamonline_user', JSON.stringify(updatedUser));
      setCurrentUser(updatedUser as any);
    } catch {}

    // Tạo đơn hàng thật trên Supabase DB & nhận mã orderCode + VietQR chính thức từ server
    try {
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerEmail: cartBuyerEmail.trim(),
          buyerName: cartBuyerName.trim(),
          buyerPhone: cartBuyerPhone.trim(),
          note: cartBuyerNote.trim() || undefined,
          paymentGateway: 'bank_transfer',
          couponCode: cartVoucherApplied ? cartVoucherCode : undefined,
          items: cartItems.map((ci) => {
            const itemType = (ci as any).type;
            return {
              product_id: ci.id,
              product_title: ci.title,
              product_type:
                itemType === 'combo' || ci.id.startsWith('combo') || ci.categoryLabel?.toLowerCase().includes('combo')
                  ? 'combo'
                  : ci.id.includes('course') || itemType === 'course' || ci.categoryLabel?.toLowerCase().includes('khóa học')
                  ? 'course'
                  : 'resource',
              price: ci.price,
            };
          }),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success || !data?.orderCode) {
        alert(data?.error || 'Không thể khởi tạo đơn hàng trên hệ thống. Vui lòng thử lại hoặc liên hệ Zalo 0975949538.');
        return;
      }

      const serverCode = String(data.orderCode);
      const displayCode = `HLO ${serverCode}`;
      const amountToPay = Number(data.totalAmount ?? cartFinalTotal);
      setCartServerOrderCode(serverCode);
      setCartOrderCode(displayCode);
      setCartQrUrl(data.qrUrl || getVietQRUrl(amountToPay, displayCode));

      // Chỉ tự động kích hoạt ngay nếu đơn hàng 0đ đã được server xác nhận isFree
      if (data.isFree === true || amountToPay === 0) {
        handleCompleteOrder(displayCode);
        return;
      }

      setCartStep(3);
      setCartTimer(900);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (orderErr) {
      console.warn('Lỗi ghi nhận đơn hàng lên DB:', orderErr);
      alert('Không thể kết nối máy chủ để tạo đơn hàng. Vui lòng thử lại hoặc liên hệ Zalo 0975949538.');
    } finally {
      setCartIsCreatingOrder(false);
    }
  };

  const handleVerifyCartPayment = async () => {
    const codeToVerify = cartServerOrderCode || cartOrderCode;
    if (!codeToVerify) {
      setCartPaymentError('Giao dịch chưa thành công .Vui lòng liên hệ 0975949538 (zalo) để được hỗ trợ.');
      return;
    }

    setCartIsVerifyingPayment(true);
    setCartPaymentError(null);
    try {
      const res = await fetch(
        `/api/checkout/check-status?orderCode=${encodeURIComponent(codeToVerify)}&manualCheck=true`,
        { cache: 'no-store' }
      );
      const data = await res.json();

      if (res.ok && (data.isPaid || data.status === 'paid')) {
        setToastMessage('Chuyển khoản Thành Công');
        handleCompleteOrder(cartOrderCode || `HLO ${data.orderCode}`);
      } else {
        setCartPaymentError('Giao dịch chưa thành công .Vui lòng liên hệ 0975949538 (zalo) để được hỗ trợ.');
      }
    } catch {
      setCartPaymentError('Giao dịch chưa thành công .Vui lòng liên hệ 0975949538 (zalo) để được hỗ trợ.');
    } finally {
      setCartIsVerifyingPayment(false);
    }
  };

  const handleCompleteOrder = (confirmedOrderCode?: string) => {
    const finalOrderCode = confirmedOrderCode || cartOrderCode;
    setCartPaymentError(null);
    if (cartItems.length > 0) {
      setCartCompletedItems([...cartItems]);
    }
    setCartStep(4);
    try {
      const isResourceItem = (item: any) => {
        const title = (item.title || '').toLowerCase();
        const cat = (item.category || item.categoryLabel || '').toLowerCase();
        return (
          item.type === 'resource' ||
          item.type === 'ai_tool' ||
          item.type === 'ebook' ||
          item.type === 'skill' ||
          title.includes('skill') ||
          title.includes('công cụ') ||
          title.includes('tool') ||
          title.includes('ebook') ||
          title.includes('phễu') ||
          title.includes('prompt') ||
          cat.includes('skill') ||
          cat.includes('công cụ') ||
          cat.includes('tài nguyên') ||
          cat.includes('ebook')
        );
      };

      const existingCourses = JSON.parse(localStorage.getItem('hoclamonline_purchased_courses') || '[]');
      const existingResources = JSON.parse(localStorage.getItem('hoclamonline_purchased_resources') || '[]');

      const newCourses: any[] = [];
      const newResources: any[] = [];

      cartItems.forEach((item) => {
        const isRes = isResourceItem(item);
        const formatted = {
          id: item.id,
          title: item.title,
          thumbnail: item.thumbnail,
          category: item.categoryLabel || (isRes ? 'Tài nguyên thực chiến' : 'Khóa học thực chiến'),
          duration: 'Trọn đời (Video 4K & Tài liệu)',
          activatedDate: new Date().toLocaleDateString('vi-VN'),
          driveLink: item.driveLink || 'https://drive.google.com',
        };
        if (isRes) {
          newResources.push(formatted);
        } else {
          newCourses.push(formatted);
        }
      });

      const mergedCourses = [...existingCourses.filter((e: any) => !newCourses.some((n) => n.id === e.id)), ...newCourses];
      const mergedResources = [...existingResources.filter((e: any) => !newResources.some((n) => n.id === e.id)), ...newResources];

      localStorage.setItem('hoclamonline_purchased_courses', JSON.stringify(mergedCourses));
      localStorage.setItem('hoclamonline_purchased_resources', JSON.stringify(mergedResources));

      // Xóa sản phẩm đã thanh toán khỏi giỏ hàng
      setCartItems([]);
      try {
        localStorage.setItem('hoclamonline_cart_items', JSON.stringify([]));
      } catch {}

      // Tự động cập nhật tài khoản học viên từ thông tin vừa đặt hàng
      const userProfile = {
        name: cartBuyerName.trim() || 'Nguyen Hue',
        email: cartBuyerEmail.trim() || 'huenguyenvideoai@gmail.com',
        phone: cartBuyerPhone.trim() || '0975949538',
        avatar: '/images/hue-nguyen-portrait.jpg',
      };
      localStorage.setItem('hoclamonline_user', JSON.stringify(userProfile));
      setCurrentUser(userProfile);

      // Đồng bộ đơn hàng mới vào danh sách Đơn Hàng trong Quản Trị CMS
      try {
        const savedAdmin = localStorage.getItem('hoclamonline_admin_data_v1');
        const parsedAdmin = savedAdmin ? JSON.parse(savedAdmin) : {};
        const existingOrders = parsedAdmin.orders || [];
        const newOrder = {
          code: finalOrderCode,
          name: cartBuyerName.trim(),
          email: cartBuyerEmail.trim(),
          phone: cartBuyerPhone.trim(),
          product: cartItems.map((i) => i.title).join(', '),
          amount: cartFinalTotal,
          status: 'Đã kích hoạt',
          activationStatus: 'Đã cấp',
          date: new Date().toLocaleDateString('vi-VN'),
        };
        const updatedOrders = [newOrder, ...existingOrders];
        parsedAdmin.orders = updatedOrders;
        localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsedAdmin));
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('hoclamonline_orders_updated', { detail: updatedOrders }));
        }
      } catch (adminSyncErr) {
        console.warn('Could not sync order to admin orders:', adminSyncErr);
      }
    } catch (e) {}
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    try {
      refreshEntitlements();
    } catch {}
  };

  const copyCartText = (text: string, type: 'stk' | 'amount' | 'memo') => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      if (type === 'stk') {
        setCartCopiedSTK(true);
        setTimeout(() => setCartCopiedSTK(false), 2000);
      } else if (type === 'amount') {
        setCartCopiedAmount(true);
        setTimeout(() => setCartCopiedAmount(false), 2000);
      } else {
        setCartCopiedMemo(true);
        setTimeout(() => setCartCopiedMemo(false), 2000);
      }
    }
  };

  // Cart pricing calculation
  const cartTotalOriginal = cartItems.reduce((sum, item) => sum + item.originalPrice, 0);
  const cartTotalRegular = cartItems.reduce((sum, item) => sum + item.price, 0);
  const cartCourseDiscount = Math.max(0, cartTotalOriginal - cartTotalRegular);
  const cartVoucherDiscountAmount = cartVoucherApplied ? Math.round(cartTotalRegular * cartVoucherRate) : 0;
  const cartFinalTotal = Math.max(0, cartTotalRegular - cartVoucherDiscountAmount);
  const cartTotalSavings = cartTotalOriginal - cartFinalTotal;
  const cartSavingsPercent = cartTotalOriginal > 0 ? Math.round((cartTotalSavings / cartTotalOriginal) * 100) : 0;


  // Lead magnet state
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmailError, setLeadEmailError] = useState('');
  const [leadDownloaded, setLeadDownloaded] = useState(false);

  const handleLeadMagnetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = leadEmail.trim();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!trimmedEmail) {
      setLeadEmailError('Vui lòng nhập địa chỉ email của bạn');
      return;
    }
    if (!emailRegex.test(trimmedEmail)) {
      setLeadEmailError('Địa chỉ email không hợp lệ (ví dụ: yourname@gmail.com)');
      return;
    }
    setLeadEmailError('');
    setLeadDownloaded(true);
  };

  const handleOpenCheckout = (course: Course) => {
    handleOpenProductPayment({
      id: course.id,
      title: course.title,
      price: course.price,
      type: 'course',
      slug: course.slug,
      thumbnail_url: course.thumbnail,
      category: course.categoryLabel || 'Khóa học thực chiến',
    });
  };

  const handleGenerateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerPhone) {
      alert('Vui lòng điền họ tên và số điện thoại để kích hoạt khóa học!');
      return;
    }
    setCheckoutStep('qr');
  };

  const handleGenerateScript = () => {
    const templates: Record<string, string> = {
      'thời trang': `[0-3s HOOK GIẬT TÍT]: Đừng bao giờ mặc chiếc váy này nếu bạn không muốn bị mọi người hỏi xin link mua cả ngày!\n[4-15s THÂN BÀI]: Form dáng che khuyết điểm bụng cực đỉnh, chất vải lụa tơ tằm mềm mát chuẩn hè...\n[16-25s KÊU GỌI CTA]: Hôm nay shop sale chỉ còn 199k cho 20 bạn bấm vào giỏ hàng góc trái bên dưới!`,
      'mỹ phẩm': `[0-3s HOOK GIẬT TÍT]: 90% chị em đang bôi kem chống nắng sai cách khiến mặt đen sạm mà không hề hay biết!\n[4-15s THÂN BÀI]: Lớp finish mỏng nhẹ, nâng tông tự nhiên và không gây bết rít suốt 8 tiếng...\n[16-25s KÊU GỌI CTA]: Ấn ngay vào link dưới bio để nhận mẫu thử miễn phí hôm nay!`,
      'gia dụng': `[0-3s HOOK GIẬT TÍT]: Món đồ gia dụng thông minh mà mọi bà nội trợ ước gì mình biết đến sớm hơn 5 năm!\n[4-15s THÂN BÀI]: Tự động làm sạch, tiết kiệm 80% thời gian dọn dẹp mỗi tối...\n[16-25s KÊU GỌI CTA]: Đang có mã freeship toàn quốc, bấm đặt ngay hôm nay kẻo hết!`,
      'nhân hiệu': `[0-3s HOOK GIẬT TÍT]: Tôi đã kiếm được 30 triệu/tháng đầu tiên bằng AI như thế nào dù xuất phát điểm từ con số 0?\n[4-15s THÂN BÀI]: Không cần lộ mặt, không cần máy quay đắt tiền, chỉ cần 3 công cụ AI miễn phí này...\n[16-25s KÊU GỌI CTA]: Xem hết video và bình luận "AI" để nhận trọn bộ tài liệu nhé!`
    };
    setGeneratedScript(templates[scriptTopic] || templates['thời trang']);
  };

  const copyToClipboard = (text: string, type: 'stk' | 'content') => {
    navigator.clipboard.writeText(text);
    if (type === 'stk') {
      setCopiedSTK(true);
      setTimeout(() => setCopiedSTK(false), 2000);
    } else {
      setCopiedContent(true);
      setTimeout(() => setCopiedContent(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF0ED] font-sans text-[#111827] overflow-x-hidden w-full relative">
      
      {/* 2. STICKY HEADER - LOGO & MENU VIẾT HOA TO RÕ, THÊM SKILL, ĐĂNG NHẬP CĂN PHẢI THẲNG MÉP */}
      <header className="sticky top-0 z-40 bg-[#0A0317]/95 backdrop-blur-md text-white border-b border-white/10 shadow-[0_10px_30px_-10px_rgba(10,3,23,0.65)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] lg:h-[76px] flex items-center justify-between gap-2 xl:gap-6">
          
          {/* Logo & Brand to rõ hơn */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center cursor-pointer group py-1 shrink-0"
          >
            <img
              src={siteSettings.general?.logoUrl || '/logo-v3.png'}
              alt={siteSettings.general?.siteTitle || 'HoclamOnline.com - Tự học - Tự làm - Tự chủ'}
              className="h-8 sm:h-9 lg:h-9 xl:h-10 w-auto object-contain transition-transform group-hover:scale-102"
            />
          </div>

          {/* Desktop Nav Links (viết hoa hết, to rõ + SKILL, vừa vặn hoàn hảo từ lg 1024px trở lên) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            {NAV_ITEMS.map((nav) => {
              const isActive = currentTab === nav.id;
              return (
                <Link
                  key={nav.id}
                  href={nav.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setCurrentTab(nav.id);
                  }}
                  className={`relative px-1.5 xl:px-2.5 py-1.5 rounded-full text-[11px] xl:text-[13px] 2xl:text-[14px] font-bold uppercase tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-[#FF914D] bg-white/10'
                      : 'text-slate-100 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {nav.label}
                  {isActive && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                  )}
                </Link>
              );
            })}
          </nav>

          


          {/* Cụm chức năng Giỏ hàng & User bên phải - đặt sát cạnh nhau */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Nút Giỏ Hàng */}
            <button
              onClick={() => {
                setCurrentTab('cart');
                setCartStep(1);
              }}
              className="relative w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer border border-white/10 flex items-center justify-center shrink-0"
              title="Xem giỏ hàng & thanh toán"
            >
              <ShoppingCart className="w-5 h-5 text-amber-300" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-[#E11D48] text-white text-[10px] font-black flex items-center justify-center shadow-lg border border-[#0A0317] animate-pulse">
                  {cartItems.length}
                </span>
              )}
            </button>

            {/* Nút Đăng Nhập / Thông tin Học Viên trên desktop (>= lg): Chỉ hiện avatar tròn, không hiện tên user */}
            <div className="hidden lg:flex items-center shrink-0 relative">
              {currentUser ? (
                <div ref={userMenuRef} className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="relative w-10 h-10 rounded-full ring-2 ring-white/20 hover:ring-[#FF914D] transition-all cursor-pointer overflow-hidden p-0.5 bg-gradient-to-br from-[#FF914D] to-[#C45050] flex items-center justify-center shrink-0 group shadow-md"
                    title={`Tài khoản: ${currentUser.name}`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center text-white text-xs font-black">
                      {currentUser.avatar ? (
                        <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        currentUser.name.charAt(0).toUpperCase()
                      )}
                    </div>
                  </button>

                  {userMenuOpen && (
                    <>
                      {/* Backdrop vô hình phủ toàn màn hình để tự động đóng khi bấm ra ngoài */}
                      <div
                        className="fixed inset-0 z-40 bg-transparent"
                        onClick={() => setUserMenuOpen(false)}
                        aria-hidden="true"
                      />
                      <div className="absolute right-0 top-full mt-2 w-56 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                        <div className="px-4 py-2.5 border-b border-slate-100">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="text-[11px] font-bold text-slate-400">Tài khoản</span>
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              isAdminUser 
                                ? 'bg-amber-100 text-amber-800 border border-amber-300' 
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}>
                              {isAdminUser ? 'QUẢN TRỊ VIÊN' : 'THÀNH VIÊN'}
                            </span>
                          </div>
                          <div className="text-sm font-bold truncate text-[#111827]">{currentUser.name || currentUser.email}</div>
                          <div className="text-xs text-slate-400 truncate">{currentUser.email}</div>
                        </div>
                        <button
                          onClick={() => {
                            setCurrentTab('my-courses');
                            setUserMenuOpen(false);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full text-left px-4 py-2.5 text-sm font-bold text-[#1261FF] hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4 text-[#1261FF]" />
                          <span>Khóa học của tôi</span>
                        </button>

                        {/* CHỈ HIỂN THỊ KHI ĐĂNG NHẬP ĐÚNG GMAIL huenguyenvideoai@gmail.com */}
                        {isAdminUser && (
                          <button
                            onClick={() => {
                              setCurrentTab('admin');
                              setUserMenuOpen(false);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="w-full text-left px-4 py-2.5 text-sm font-bold text-amber-600 hover:bg-amber-50 flex items-center gap-2 cursor-pointer border-t border-slate-100 mt-1 whitespace-nowrap"
                          >
                            <Settings className="w-4 h-4 text-amber-500 shrink-0" />
                            <span>Quản Trị Hệ Thống</span>
                          </button>
                        )}
                        <div className="my-1 border-t border-slate-100" />
                        <button
                          onClick={handleLogout}
                          className="w-full text-left px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Đăng xuất</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAuthTab('login');
                    setLoginModalOpen(true);
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-90 text-white px-4 xl:px-6 py-2.5 rounded-full font-bold uppercase text-[13px] xl:text-[15px] shadow-[0_0_24px_rgba(255,145,77,0.35)] transition-all hover:scale-[1.02] cursor-pointer whitespace-nowrap"
                >
                  <User className="w-4 h-4" />
                  <span>Đăng Nhập</span>
                </button>
              )}
            </div>

            {/* Mobile & Tablet menu button (< 1024px) */}
            <div className="flex lg:hidden items-center gap-2 shrink-0">
              {currentUser ? (
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="w-9 h-9 rounded-full ring-2 ring-white/20 hover:ring-[#FF914D] flex items-center justify-center shadow-xs cursor-pointer overflow-hidden p-0.5 bg-gradient-to-r from-[#FF914D] to-[#C45050]"
                  title={currentUser.name}
                >
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 flex items-center justify-center text-[10px] font-black text-white">
                    {currentUser.avatar ? (
                      <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                    ) : (
                      currentUser.name.charAt(0).toUpperCase()
                    )}
                  </div>
                </button>
              ) : (
                <button
                  onClick={() => {
                    setAuthTab('login');
                    setLoginModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 text-xs font-bold uppercase bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white rounded-full flex items-center gap-1 shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Đăng Nhập</span>
                </button>
              )}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-white/90 hover:bg-white/10 rounded-full cursor-pointer"
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile & Tablet Dropdown */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0A0317] px-4 pt-3 pb-5 space-y-2 shadow-2xl">
            {/* User Account Section if logged in */}
            {currentUser && (
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 mb-2 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] flex items-center justify-center text-white text-xs font-bold overflow-hidden">
                      {currentUser.avatar ? (
                        <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                      ) : (
                        currentUser.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white truncate max-w-[180px]">{currentUser.name}</div>
                      <div className="text-[10px] text-slate-400 truncate max-w-[180px]">{currentUser.email}</div>
                    </div>
                  </div>
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                    isAdminUser 
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' 
                      : 'bg-blue-400/20 text-blue-300 border border-blue-400/30'
                  }`}>
                    {isAdminUser ? 'ADMIN' : 'HỌC VIÊN'}
                  </span>
                </div>

                <div className="pt-2 border-t border-white/10 grid grid-cols-1 gap-1">
                  <button
                    onClick={() => {
                      setCurrentTab('my-courses');
                      setMobileMenuOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-sky-400 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Khóa học của tôi</span>
                  </button>

                  {isAdminUser && (
                    <button
                      onClick={() => {
                        setCurrentTab('admin');
                        setMobileMenuOpen(false);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-amber-400 hover:bg-white/10 flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Settings className="w-4 h-4 shrink-0" />
                      <span>Quản Trị Hệ Thống</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              </div>
            )}

            {NAV_ITEMS.map((nav) => (
              <Link
                key={nav.id}
                href={nav.href}
                onClick={(e) => {
                  e.preventDefault();
                  setCurrentTab(nav.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold uppercase transition-colors block ${
                  currentTab === nav.id ? 'text-[#FF914D] bg-white/10' : 'text-white/90 hover:bg-white/10'
                }`}
              >
                {nav.label}
              </Link>
            ))}

            {!currentUser && (
              <div className="pt-2">
                <button
                  onClick={() => {
                    setAuthTab('login');
                    setLoginModalOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-black text-xs uppercase flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <User className="w-4 h-4" />
                  <span>Đăng Nhập / Đăng Ký Tài Khoản</span>
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {!selectedCourseForDetail ? (
        <>
      {/* ========================================================================= */}
      {/* 3. TRANG CHỦ                                                              */}
      {/* ========================================================================= */}
      {currentTab === 'home' && (
        <>
          {/* SECTION 1: DARK AMBIENT HERO (#0A0317) + GLASS HYBRID CAROUSEL STAGE + SINGLE CURVED WAVE */}
          <section className="relative overflow-hidden bg-[#0A0317] text-white pt-7 pb-28 sm:pb-32 lg:pt-10 lg:pb-36">
            {/* Ambient warm coral-orange & subtle violet bokeh auras */}
            <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[340px] bg-gradient-to-r from-[#FF914D]/25 via-[#C45050]/20 to-violet-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-20 -right-24 w-96 h-96 bg-[#FF914D]/15 rounded-full blur-3xl pointer-events-none" />
            <div
              className="absolute inset-0 opacity-[0.04] pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                backgroundSize: '42px 42px',
              }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* HERO COPY STACK (CĂN GIỮA NỔI BẬT PHONG CÁCH CLAUDE.GITIHO) */}
              <div className="max-w-4xl mx-auto text-center space-y-5 mb-10 sm:mb-12">
                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-white tracking-tight leading-[1.16]">
                  Xây Kênh Đa Nền Tảng &amp;{' '}
                  <span className="whitespace-nowrap bg-gradient-to-r from-[#FF914D] via-[#FF7A59] to-[#D97777] bg-clip-text text-transparent underline decoration-[#D97777]/80 decoration-4 underline-offset-8">
                    Tiếp Thị Liên Kết
                  </span>{' '}
                  Tự Động Với Đội Ngũ AI Agent
                </h1>

                <p className="text-[17px] sm:text-[20px] text-slate-200 leading-relaxed font-normal max-w-2xl mx-auto">
                  Thiết lập hệ thống 1 người vận hành tự động từ nghiên cứu từ khóa ngách, sản xuất video ngắn triệu view đến bùng nổ doanh số tiếp thị liên kết 24/7.
                </p>

                {/* 2 Pill CTAs */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
                  <button
                    onClick={() => {
                      const el = document.getElementById('lead-magnet-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white px-7 py-3.5 rounded-full font-bold text-sm sm:text-base shadow-[0_12px_32px_-6px_rgba(255,145,77,0.45)] transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    <span>Nhận Ebook Quy Trình</span>
                  </button>

                  <Link
                    href="/gioi-thieu#form-dang-ky"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('about', false);
                      if (typeof window !== 'undefined') {
                        window.history.pushState({ tab: 'about' }, '', '/gioi-thieu#form-dang-ky');
                      }
                      setTimeout(() => {
                        document.getElementById('form-dang-ky')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 120);
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white px-7 py-3.5 rounded-full font-bold text-sm sm:text-base shadow-[0_12px_32px_-6px_rgba(255,145,77,0.45)] transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    <span>Đăng Ký Workshop Ứng Dụng AI</span>
                    <ArrowRight className="w-5 h-5 text-white" />
                  </Link>
                </div>

                {/* Cam kết thực tế */}
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-sm sm:text-[16px] text-slate-200 font-medium">
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Tự học - Tự làm - Tự chủ</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Cầm tay chỉ việc 100%</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Ra kết quả ngay tuần đầu</span>
                </div>
              </div>

              {/* HYBRID GLASSMORPHIC SHOWCASE STAGE (CHỌN SLIDE HOẶC AUTO CHẠY) */}
              <div
                className="rounded-3xl bg-white/[0.04] border border-white/15 p-3 sm:p-4 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(255,145,77,0.22)] mb-4"
                onMouseEnter={() => setIsHeroHovered(true)}
                onMouseLeave={() => setIsHeroHovered(false)}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                  
                  {/* Cột trái 7 cột: Visual Stage 3 Slide */}
                  <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#140928] min-h-[290px] sm:min-h-[340px] lg:aspect-16/10 border border-white/10">
                    {heroSlidesList.map((slide, idx) => {
                      const isActive = heroSlide === idx;
                      return (
                        <div
                          key={slide.id || idx}
                          className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                            isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
                          }`}
                        >
                          <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317] via-[#0A0317]/55 to-black/25" />

                          {/* Top-left tag */}
                          <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider bg-[#0A0317]/85 backdrop-blur-md text-[#FF914D] border border-[#FF914D]/40 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FF914D] animate-pulse" />
                              {slide.tag}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white uppercase">
                              {slide.tagBadge}
                            </span>
                          </div>

                          {/* Top-right glass metric pill */}
                          <div className="hidden sm:flex absolute top-3.5 right-3.5 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl items-center gap-2.5 text-[#0A0317]">
                            <span className="text-lg">{slide.metricBadge?.icon || '📈'}</span>
                            <div>
                              <div className="text-xs font-black leading-tight">{slide.metricBadge?.text || ''}</div>
                              {slide.metricBadge?.sub && (
                                <div className="text-[10px] text-[#5E4E56] font-medium">{slide.metricBadge.sub}</div>
                              )}
                            </div>
                          </div>

                          {/* Bottom slide summary (chữ tiêu đề to hơn, bỏ mô tả thừa trên ảnh) */}
                          <div className="absolute bottom-14 left-4 right-4 z-20 space-y-2.5">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-bold text-[#FF914D] border border-white/15">
                              <span>{slide.highlightPill?.icon || '🔥'}</span>
                              <span>{slide.highlightPill?.text || ''}</span>
                            </div>
                            <h3 className="text-xl sm:text-2xl lg:text-[26px] font-black text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
                              {slide.title}
                            </h3>
                          </div>
                        </div>
                      );
                    })}

                    {/* Slide controls */}
                    <div className="absolute bottom-3 left-4 right-4 z-30 flex items-center justify-between pt-2 border-t border-white/15">
                      <div className="flex items-center gap-2">
                        {heroSlidesList.map((slide, idx) => {
                          const isActive = heroSlide === idx;
                          return (
                            <button
                              key={slide.id || idx}
                              onClick={() => setHeroSlide(idx)}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                isActive
                                  ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                                  : 'bg-white/15 hover:bg-white/25 text-white/85'
                              }`}
                            >
                              0{idx + 1}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setHeroSlide((prev) => (prev - 1 + heroSlidesList.length) % heroSlidesList.length)}
                          className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
                          title="Slide trước"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setHeroSlide((prev) => (prev + 1) % heroSlidesList.length)}
                          className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
                          title="Slide kế tiếp"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Cột phải 5 cột: Danh sách tính năng / Slide Tabs cô đọng & chữ to rõ */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                    {heroSlidesList.map((slide, idx) => {
                      const isActive = heroSlide === idx;
                      return (
                        <div
                          key={slide.id || idx}
                          onClick={() => setHeroSlide(idx)}
                          className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                            isActive
                              ? 'bg-white/[0.11] border-[#FF914D]/65 shadow-[0_10px_30px_-10px_rgba(255,145,77,0.35)]'
                              : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                          }`}
                        >
                          <span
                            className={`w-8 h-8 rounded-full text-xs font-black flex items-center justify-center shrink-0 mt-0.5 ${
                              isActive
                                ? 'bg-gradient-to-br from-[#FF914D] to-[#C45050] text-white'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-[#FF914D]">
                                {slide.tag}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-300">
                                {slide.metricBadge?.text || ''}
                              </span>
                            </div>
                            <p className="text-sm sm:text-[16px] text-slate-100 mt-1.5 leading-snug font-medium">
                              {slide.shortDesc || slide.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {(() => {
                      const slideDest = resolveHeroSlideDestination(activeHeroSlide);
                      return (
                        <Link
                          href={slideDest.href}
                          onClick={(e) => {
                            e.preventDefault();
                            setCurrentTab(slideDest.tab);
                          }}
                          className="w-full py-3.5 rounded-full bg-white text-[#0A0317] hover:bg-[#FFF0ED] font-extrabold text-sm sm:text-[15px] flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer mt-0.5"
                        >
                          <span>{activeHeroSlide.ctaText || 'Xem Thêm'}</span>
                          <ArrowRight className="w-4 h-4 text-[#C45050]" />
                        </Link>
                      );
                    })()}
                  </div>

                </div>
              </div>

            </div>

            {/* Đường kẻ chân tạo thành 1 đường uốn lượn mềm mại & cong rõ hơn chuyển sang #FFF0ED */}
            <div className="absolute -bottom-px left-0 right-0 w-full overflow-hidden leading-none pointer-events-none z-20">
              <svg
                viewBox="0 0 1440 130"
                preserveAspectRatio="none"
                className="relative block w-full h-[64px] sm:h-[88px] lg:h-[112px]"
                aria-hidden="true"
              >
                <path
                  d="M0,28 C240,122 480,122 720,64 S1200,6 1440,64 L1440,130 L0,130 Z"
                  fill="#FFF0ED"
                />
              </svg>
            </div>
          </section>

          {/* THANH TÌM KIẾM NHANH TRÊN NỀN SÁNG #FFF0ED */}
          <section className="bg-[#FFF0ED] pt-4 sm:pt-5 pb-6 border-b border-[#F2D9D3]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-white rounded-3xl border border-[#F2D9D3] shadow-[0_14px_40px_-15px_rgba(124,58,237,0.12)] p-4 sm:p-8 text-center max-w-3xl mx-auto">
                {/* 1. Tiêu đề luôn trên 1 dòng duy nhất */}
                <h2 className="text-xl xs:text-2xl sm:text-[32px] md:text-[40px] font-extrabold text-[#111827] mb-3.5 sm:mb-5 tracking-tight leading-tight whitespace-nowrap">
                  Hôm nay bạn muốn học gì?
                </h2>

                {/* 2. Ô nhập tìm kiếm hiển thị trọn vẹn đầy đủ chữ */}
                <div className="relative flex items-center bg-[#FFF8F6] rounded-full border border-[#E9C7BF] p-1 sm:p-1.5 w-full max-w-xl mx-auto focus-within:border-[#C45050] focus-within:ring-2 focus-within:ring-[#FF914D]/25 transition-all">
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#C45050] ml-2 sm:ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="Nhập từ khoá bạn muốn tìm..."
                    className="flex-1 min-w-0 w-full px-1.5 sm:px-3 py-1.5 sm:py-2 text-[11px] xs:text-xs sm:text-sm md:text-base text-[#111827] placeholder-[#6B7280] focus:outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (searchKeyword.trim()) {
                        setCurrentTab('courses');
                      }
                    }}
                    className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-90 text-white font-bold px-3 sm:px-6 py-1.5 sm:py-2.5 rounded-full text-xs sm:text-sm md:text-[15px] transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Tìm kiếm
                  </button>
                </div>

                {/* 3. Từ khóa tìm nhiều nhất (2 tag cuối cùng luôn trên 1 dòng) */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 mt-4 sm:mt-5 text-xs sm:text-sm font-medium">
                  <span className="font-bold text-[#111827] text-xs sm:text-sm uppercase tracking-wide mr-1 shrink-0">
                    Tìm nhiều nhất:
                  </span>
                  {['Quy trình Xây kênh', 'Tạo video từ ảnh', 'Edit video tự động'].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setCurrentTab('courses')}
                      className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#FFF0ED] hover:bg-[#D97777]/15 border border-[#F2D9D3] text-[#C45050] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {kw}
                    </button>
                  ))}
                  {/* Cặp 2 tag: Tạo landing page & Affiliate marketing luôn đi cùng nhau trên 1 dòng */}
                  <div className="inline-flex items-center gap-1.5 sm:gap-2.5 shrink-0">
                    {['Tạo landing page', 'Affiliate marketing'].map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => setCurrentTab('courses')}
                        className="px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-[#FFF0ED] hover:bg-[#D97777]/15 border border-[#F2D9D3] text-[#C45050] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 2 (GITIHO STYLE): NỖI ĐAU THỰC TẾ CỦA CHỦ SHOP & DOANH NGHIỆP    */}
          {/* ========================================================================= */}
          <section className="pt-12 pb-16 bg-[#FFF0ED] relative overflow-hidden border-b border-[#F2D9D3]">
            <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D97777]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Thực Trạng Doanh Nghiệp & Chủ Shop"
                title="Bạn Có Đang Gặp"
                highlight="Những Vấn Đề Này?"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(siteSettings?.painPoints && siteSettings.painPoints.length > 0
                  ? siteSettings.painPoints
                  : DEFAULT_SITE_SETTINGS.painPoints
                ).map((pain, pIdx) => (
                  <div
                    key={pain.num || pIdx}
                    className="rounded-2xl bg-white border border-[#F2D9D3] shadow-[0_12px_32px_-14px_rgba(124,58,237,0.12)] hover:border-[#D97777] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    <div className="relative h-44 sm:h-48 overflow-hidden">
                      <img
                        src={pain.img}
                        alt={pain.alt || pain.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317]/75 via-[#0A0317]/10 to-transparent" />
                      <span className="absolute bottom-3 left-3 bg-[#0A0317]/85 backdrop-blur-md text-white border border-white/15 text-[11px] font-bold px-3 py-1 rounded-full">
                        {pain.tag}
                      </span>
                    </div>
                    <div className="p-5 sm:p-6 flex-1 flex flex-col">
                      <h3 className="font-extrabold text-[#111827] text-[19px] leading-snug mb-2.5 lg:min-h-[54px] group-hover:text-[#C45050] transition-colors">
                        {pain.title}
                      </h3>
                      <p className="text-[15px] xl:text-[16px] text-[#111827] leading-relaxed font-normal flex-1">
                        {pain.desc}
                      </p>
                      <div className="mt-4 pt-3 border-t border-[#F2D9D3]/70 flex items-center gap-1.5 text-[13px] xl:text-sm font-bold text-[#C45050]">
                        <AlertTriangle className="w-4 h-4 text-[#FF914D] shrink-0" />
                        <span>{pain.impact}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 3 (GITIHO VS SPLIT): AI CŨ 2025 VS AGENTIC AI                     */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Bước Nhảy Vọt Công Nghệ"
                title="Mô Hình Cũ vs"
                highlight="Hệ Thống 1 Người Vận Hành AI"
                highlightOnNewLine={true}
                subtitle="Khám phá lý do vì sao hệ thống 1 người vận hành bằng AI Agent thay đổi hoàn toàn cuộc chơi xây kênh và tiếp thị liên kết."
              />

              <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 max-w-5xl mx-auto items-stretch">
                {/* Center VS Pill Badge (Desktop) */}
                <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#0A0317] text-white font-black text-xs items-center justify-center border-4 border-[#FFF8F6] shadow-xl">
                  VS
                </div>

                {/* CỘT 1: AI CŨ 2025 (Hỏi - Đáp) */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white/95 border border-slate-200/90 shadow-xs space-y-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-3">
                      <div>
                        <span className="text-[11px] font-black tracking-wider text-slate-500 uppercase">Thế Hệ Cũ</span>
                        <h3 className="text-[20px] font-extrabold text-[#111827] mt-0.5 leading-snug">
                          AI 2025
                          <span className="block text-[15px] sm:text-[16px] text-slate-500 font-bold mt-0.5">
                            (Hỏi - Đáp)
                          </span>
                        </h3>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-[#111827] whitespace-nowrap shrink-0 self-start sm:self-center">
                        Tốn 90% Sức Người
                      </span>
                    </div>

                    <ul className="space-y-4 text-[16px] text-[#111827] pt-6 leading-relaxed">
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-1" />
                        <span><strong>Chỉ trả lời văn bản:</strong> Người dùng phải tự nghĩ câu lệnh prompt, tự sửa câu chữ, tự copy qua ứng dụng khác.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-1" />
                        <span><strong>Rời rạc từng công đoạn:</strong> Dùng ChatGPT viết chữ, Midjourney làm ảnh, CapCut tự cắt ghép, mọi khâu đều thủ công.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-1" />
                        <span><strong>Không có tính kết nối:</strong> Không thể tự động đọc dữ liệu đơn hàng, không tự gửi video đến khách, không tự chốt đơn.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-1" />
                        <span><strong>Dừng lại khi bạn ngủ:</strong> Khi bạn tắt máy tính đi ngủ, toàn bộ cỗ máy dừng hoạt động, không sinh ra doanh số.</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* CỘT 2: AGENTIC AI 2026 (Giao việc - Tự động thực thi) */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white border-2 border-[#D97777] shadow-[0_24px_60px_-22px_rgba(196,80,80,0.35)] space-y-6 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-[10px] font-black uppercase px-4 py-1.5 rounded-bl-2xl tracking-wider shadow-sm">
                    Khuyên Dùng
                  </div>

                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#F2D9D3] gap-3">
                      <div>
                        <span className="text-[11px] font-black tracking-wider text-[#C45050] uppercase">Thế Hệ Mới</span>
                        <h3 className="text-[20px] font-extrabold text-[#111827] mt-0.5 leading-snug">
                          AGENTIC AI
                          <span className="block text-[15px] sm:text-[16px] text-[#C45050] font-bold mt-0.5">
                            (Giao - Thực Thi)
                          </span>
                        </h3>
                      </div>
                      <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#FFF0ED] text-[#C45050] border border-[#D97777]/40 whitespace-nowrap shrink-0 self-start sm:self-center">
                        Tự Động 100%
                      </span>
                    </div>

                    <ul className="space-y-4 text-[16px] text-[#111827] font-medium pt-6 leading-relaxed">
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-1" />
                        <span><strong>Giao 1 mục tiêu duy nhất:</strong> Chỉ cần giao &quot;Xây kênh chuẩn SEO ngành thời trang&quot;, đội ngũ Agent tự động phân việc và làm.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-1" />
                        <span><strong>Tự phối hợp đa nhiệm vụ:</strong> Agent nghiên cứu quét từ khóa ➔ Agent viết kịch bản ➔ Agent render video ➔ Agent lên lịch đăng.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-1" />
                        <span><strong>Tự động xuất ra thành phẩm:</strong> Cho ra file MP4 hoàn chỉnh 1080x1920 có phụ đề karaoke, giọng đọc AI và thumbnail chuẩn SEO.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-1" />
                        <span><strong>Vận hành 24/7 với chi phí 0đ:</strong> Cỗ máy chạy liên tục, tự động phản hồi khách hàng và chốt đơn ngay cả khi bạn đang ngủ!</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 4 (GITIHO WAVE-CORNER CARDS + BENCHMARK TABLE): AI AGENT TEAM     */}
          {/* ========================================================================= */}
          <section id="ai-agent-team-section" className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Tối ưu chi phí và nhân sự vận hành hệ thống"
                title="Hệ Thống 1 Người Vận Hành &"
                highlight="Đội Ngũ AI Agent Đa Nền Tảng"
                subtitle="Sở hữu các trợ lý AI Agent chuyên biệt hoạt động nhịp nhàng, giúp bạn xây kênh đa nền tảng và bùng nổ tiếp thị liên kết mà không cần đội ngũ nhân sự cồng kềnh."
              />

              {/* Lưới 4 Agent với badge góc sóng cam/hồng đánh số 01-04 theo phong cách Gitiho */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
                {[
                  {
                    num: '01',
                    img: '/images/agent-1-researcher.jpg',
                    alt: 'Researcher Agent - Nghiên Cứu Xu Hướng',
                    name: 'Researcher Agent',
                    role: 'Nghiên Cứu & Quét Xu Hướng',
                    desc: 'Tự động phân tích xu hướng TikTok, tìm từ khóa ngách và giải mã video triệu view của đối thủ trong 30 giây.',
                    badge: 'Tự động 100%',
                  },
                  {
                    num: '02',
                    img: '/images/agent-2-copywriter.jpg',
                    alt: 'Copywriter Agent - Biên Kịch Triệu View',
                    name: 'Copywriter Agent',
                    role: 'Biên Kịch Video Triệu View',
                    desc: 'Lên kịch bản bán hàng theo chuẩn công thức chuẩn: Hook mở đầu, đưa ra vấn đề, giải pháp, bằng chứng, kêu gọi hành động',
                    badge: 'Chuẩn SEO',
                  },
                  {
                    num: '03',
                    img: '/images/agent-3-producer.jpg',
                    alt: 'Producer Agent - Dựng Video Ngắn',
                    name: 'Producer Agent',
                    role: 'Dựng Video Ngắn Tự Động',
                    desc: 'Ghép ảnh, lồng giọng đọc AI tiếng Việt cảm xúc, chèn phụ đề karaoke phát sáng và xuất file MP4 sắc nét.',
                    badge: 'Không cần lộ mặt',
                  },
                  {
                    num: '04',
                    img: '/images/agent-4-sales.jpg',
                    alt: 'Sales Funnel Agent - Chăm Sóc & Chốt Đơn',
                    name: 'Sales Funnel Agent',
                    role: 'Chăm Sóc & Chốt Đơn 24/7',
                    desc: 'Tự động phản hồi tin nhắn 24/7, dẫn dắt khách vào phễu và tạo mã QR ngân hàng thanh toán tức thì.',
                    badge: 'Tự động thu tiền 24/7',
                  },
                ].map((agent) => (
                  <div
                    key={agent.num}
                    className="rounded-2xl bg-white border border-[#F2D9D3] shadow-[0_12px_36px_-14px_rgba(124,58,237,0.12)] hover:border-[#D97777] hover:shadow-[0_22px_50px_-18px_rgba(196,80,80,0.28)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={agent.img}
                        alt={agent.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317]/60 via-transparent to-transparent" />
                      {/* Curved Gitiho-style Corner Number Badge */}
                      <div className="absolute top-0 right-0 bg-gradient-to-bl from-[#FF914D] to-[#C45050] text-white font-black text-sm px-4 py-1.5 rounded-bl-[26px] shadow-md z-10 tracking-wider">
                        {agent.num}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="text-[20px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors">
                          {agent.name}
                        </h3>
                        <p className="text-sm text-[#C45050] font-bold mt-0.5">{agent.role}</p>
                        <p className="text-[16px] text-[#111827] leading-relaxed font-normal mt-2.5">
                          {agent.desc}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F2D9D3]/80 flex items-center justify-end gap-2 text-sm text-[#111827]">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0ED] text-[#C45050] font-bold text-xs">{agent.badge}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* BẢNG SO SÁNH HIỆU QUẢ (STYLE BẢNG GITIHO BO VIỀN CORAL & VẠCH ĐỨT) */}
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <h3 className="text-[28px] sm:text-[40px] font-extrabold text-[#111827] tracking-tight leading-[1.2]">
                    Bảng So Sánh: Nhân Sự Truyền Thống{' '}
                    <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                      vs Đội Ngũ AI Agent
                    </span>
                  </h3>
                  <p className="text-[18px] sm:text-[20px] text-[#111827] mt-3 leading-relaxed">
                    Con số thực tế chứng minh lý do bạn nên sở hữu hệ thống AI Agent ngay hôm nay
                  </p>
                </div>

                <div className="rounded-[28px] border-2 border-[#D97777]/65 bg-white shadow-[0_18px_50px_-20px_rgba(196,80,80,0.2)] overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-[15px] sm:text-[16px] text-[#111827] border-collapse">
                    <thead>
                      <tr className="bg-[#FFF8F6] border-b border-[#D97777]/45 font-extrabold">
                        <th className="py-4 px-5 sm:px-6 text-[#111827]">Tiêu Chí So Sánh</th>
                        <th className="py-4 px-5 sm:px-6 text-[#111827] border-l border-[#D97777]/35">Thuê Nhân Sự Truyền Thống</th>
                        <th className="py-4 px-5 sm:px-6 border-l border-[#D97777]/35">
                          <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent font-black">
                            Đội Ngũ AI Agent (Học Làm Online)
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dashed divide-[#E9C7BF] text-[16px] text-[#111827]">
                      {[
                        {
                          criteria: 'Chi phí quỹ lương',
                          oldWay: '15 – 30 triệu / tháng',
                          newWay: '0đ vĩnh viễn',
                          oldHighlight: true,
                        },
                        {
                          criteria: 'Thời gian làm việc',
                          oldWay: '8 tiếng/ngày (nghỉ thứ 7, CN)',
                          newWay: '24/7/365 không mệt mỏi',
                        },
                        {
                          criteria: 'Tốc độ sản xuất video',
                          oldWay: '1 – 2 ngày cho 1 video',
                          newWay: '60 giây / 1 video hoàn chỉnh',
                        },
                        {
                          criteria: 'Khả năng mở rộng (Scale)',
                          oldWay: 'Cần tuyển thêm & đào tạo lại từ đầu',
                          newWay: 'Nhân bản x3, x5 với 1 click',
                        },
                        {
                          criteria: 'Yêu cầu kỹ thuật',
                          oldWay: 'Cần quản lý, chấm công, giám sát',
                          newWay: 'Không cần code, chỉ bấm chạy',
                        },
                      ].map((row) => (
                        <tr key={row.criteria} className="hover:bg-[#FFF8F6]/60 transition-colors">
                          <td className="py-4 px-5 sm:px-6 font-bold text-[#111827]">{row.criteria}</td>
                          <td className={`py-4 px-5 sm:px-6 border-l border-[#D97777]/35 ${row.oldHighlight ? 'text-rose-600 font-semibold' : 'text-[#111827]'}`}>
                            {row.oldWay}
                          </td>
                          <td className="py-4 px-5 sm:px-6 border-l border-[#D97777]/35 text-[#111827] font-bold">
                            <span className="inline-flex items-center gap-2">
                              <Check className="w-4 h-4 text-[#C45050] shrink-0" />
                              <span>{row.newWay}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* ========================================================================= */}
          {/* SECTION 5: NỀN TẢNG NÀY DÀNH CHO AI? (PHONG CÁCH THAM CHIẾU 2X2 - NGƯỜI VIỆT) */}
          {/* ========================================================================= */}
          <section className="pt-16 pb-20 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* Tiêu đề & phụ đề đúng chuẩn thương hiệu */}
              <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
                <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-black uppercase tracking-[1.4px] text-[#C45050] mb-3">
                  <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                  <span>ĐỐI TƯỢNG PHÙ HỢP</span>
                  <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#C45050] to-[#FF914D]" />
                </div>
                <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-black text-[#111827] tracking-tight uppercase leading-tight">
                  NỀN TẢNG NÀY <span className="text-[#C45050]">DÀNH CHO AI?</span>
                </h2>
                <p className="text-[15px] sm:text-[17px] text-slate-700 font-medium mt-3 leading-relaxed max-w-2xl mx-auto">
                  Lộ trình thực chiến được thiết kế tinh gọn giúp bạn làm chủ AI, tự động hóa quy trình và bứt phá doanh số ngay từ tuần đầu tiên.
                </p>
              </div>

              {/* Lưới 2x2 Cards với Avatar hình tròn người thật lồng mép trái đúng chuẩn ảnh tham chiếu */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-y-24 sm:gap-y-18 gap-x-16 sm:gap-x-24 lg:gap-x-28 pl-0 sm:pl-22 lg:pl-26 pr-0 sm:pr-4">
                {(siteSettings?.audiences && siteSettings.audiences.length > 0
                  ? siteSettings.audiences
                  : DEFAULT_SITE_SETTINGS.audiences
                ).map((item, aIdx) => (
                  <div
                    key={item.id || aIdx}
                    className="relative bg-white rounded-[28px] border-2 border-[#1E60D5] hover:border-[#12429C] shadow-[0_12px_36px_-14px_rgba(30,96,213,0.18)] hover:shadow-2xl transition-all duration-300 p-6 sm:p-7 pt-24 sm:pt-7 sm:pl-28 md:pl-32 lg:pl-36 flex flex-col justify-center group hover:-translate-y-1 min-h-[270px]"
                  >
                    {/* Ảnh tròn lồng mép trái kích thước to rõ, chân dung người thật 100% */}
                    <div className="absolute -top-16 left-1/2 -translate-x-1/2 sm:top-1/2 sm:-left-20 md:-left-22 lg:-left-24 sm:translate-x-0 sm:-translate-y-1/2 w-32 h-32 sm:w-40 sm:h-40 md:w-44 md:h-44 lg:w-48 lg:h-48 rounded-full overflow-hidden border-2 border-[#1E60D5] shadow-xl bg-white shrink-0 z-10 ring-4 ring-white">
                      <img
                        src={item.image}
                        alt={item.alt || item.role}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/images/hue-nguyen-portrait.jpg';
                        }}
                      />
                    </div>

                    {/* Nội dung text bên phải */}
                    <div>
                      <div className="text-center sm:text-left mb-3">
                        <h3 className="text-[19px] sm:text-[21px] font-black text-[#C45050] leading-snug">
                          {item.role}
                        </h3>
                        {item.subtitle && (
                          <p className="text-xs sm:text-[12.5px] text-slate-500 italic font-medium mt-0.5">
                            {item.subtitle}
                          </p>
                        )}
                      </div>

                      {/* 2 khối Nỗi đau & Lý do cần công cụ ngắn gọn, súc tích */}
                      <div className="space-y-2.5 text-left">
                        {/* Khối nỗi đau */}
                        <div className="bg-[#FFF5F5] border border-rose-200/80 rounded-xl p-3 sm:p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-[#E11D48] mb-1">
                            <AlertCircle className="w-3.5 h-3.5 text-[#E11D48] shrink-0" />
                            <span>Nỗi đau gặp phải:</span>
                          </div>
                          <p className="text-[13px] sm:text-[13.5px] text-slate-700 leading-relaxed font-normal">
                            {item.painPoint}
                          </p>
                        </div>

                        {/* Khối giải pháp */}
                        <div className="bg-[#F0FDF4] border border-emerald-200/80 rounded-xl p-3 sm:p-3.5">
                          <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-[#16A34A] mb-1">
                            <Zap className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                            <span>Lý do cần công cụ AI:</span>
                          </div>
                          <p className="text-[13px] sm:text-[13.5px] text-slate-700 leading-relaxed font-normal">
                            {item.whyNeed}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 6 (GITIHO STYLE): KHO CÔNG CỤ AI MIỄN PHÍ                         */}
          {/* ========================================================================= */}
          <section id="tools-section" className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Tài Nguyên Thực Chiến Miễn Phí"
                title="Kho Công Cụ AI"
                highlight="Xây Kênh & Bán Hàng 0Đ"
                subtitle={`Bộ ${allAvailableTools.length} công cụ chọn lọc hỗ trợ người mới và chủ shop xây kênh đa nền tảng, tạo phễu tiếp thị liên kết tự động.`}
              />

              <div className="flex flex-wrap items-center justify-center gap-3 -mt-6 mb-10">
                <button
                  onClick={() => {
                    setCurrentTab('tools');
                    setIsCreateToolModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-3 rounded-full text-xs sm:text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all hover:scale-105 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Tạo Công Cụ AI Của Riêng Bạn
                </button>
                <button
                  onClick={() => setCurrentTab('tools')}
                  className="inline-flex items-center gap-2 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-6 py-3 rounded-full text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Khám Phá Tất Cả Công Cụ <ArrowRight className="w-4 h-4 text-[#FF914D]" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 mb-10 items-stretch">
                {allAvailableTools.slice(0, 4).map((tool) => (
                  <ToolCatalogCard
                    key={tool.id}
                    tool={tool}
                    onSelect={setActiveInteractiveTool}
                  />
                ))}
              </div>

              <div className="text-center">
                <button
                  onClick={() => {
                    setCurrentTab('tools');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-sm font-bold transition-all shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] cursor-pointer"
                >
                  Tất cả công cụ
                </button>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 7 (GITIHO BENTO COURSES): KHÓA HỌC AI THỰC CHIẾN                  */}
          {/* ========================================================================= */}
          <section id="courses-section" className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Đào Tạo Thực Chiến Cùng Huệ Xây Kênh"
                title="Khóa Học Xây Kênh Đa Nền Tảng &"
                highlight="Tiếp Thị Liên Kết Bằng AI"
              />

              {/* Featured Flagship Course Bento */}
              <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-8 shadow-[0_20px_50px_-22px_rgba(196,80,80,0.22)] hover:border-[#D97777] transition-all duration-300 mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-2xl overflow-hidden shadow-md aspect-4/3 relative">
                      <img
                        src={(coursesList[0] || COURSES_DATA[0]).thumbnail}
                        alt={(coursesList[0] || COURSES_DATA[0]).title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                    <h3 className="text-2xl sm:text-3xl lg:text-[40px] font-black text-[#111827] tracking-tight leading-[1.2] group-hover:text-[#C45050] transition-colors">
                      {(coursesList[0] || COURSES_DATA[0]).title}
                    </h3>

                    <p className="text-[#111827] text-[16px] leading-relaxed font-normal">
                      {(coursesList[0] || COURSES_DATA[0]).shortDesc}
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={() => setSelectedCourseForDetail(coursesList[0] || COURSES_DATA[0])}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer"
                      >
                        <span>Xem khóa học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid 3 khoá học tiếp theo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {(coursesList.length > 1 ? coursesList.slice(1, 4) : COURSES_DATA.slice(1, 4)).map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-3xl border border-[#F2D9D3] p-6 shadow-[0_10px_30px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="rounded-2xl overflow-hidden aspect-video w-full mb-4 shadow-xs">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <h3 className="text-[20px] font-extrabold text-[#111827] mb-2.5 leading-snug group-hover:text-[#C45050] transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-[16px] text-[#111827] leading-relaxed font-normal mb-5">
                        {course.shortDesc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F2D9D3]/70">
                      <button
                        onClick={() => setSelectedCourseForDetail(course)}
                        className="text-[15px] font-bold text-[#C45050] hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Xem khóa học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 8 (GITIHO SPLIT CONVERSION CARD): LEAD MAGNET EBOOK               */}
          {/* ========================================================================= */}
          <section id="lead-magnet-section" className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="bg-white border-2 border-[#D97777]/50 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-[0_24px_65px_-20px_rgba(196,80,80,0.26)] relative overflow-hidden">
                <div className="mb-6 relative z-10">
                  <span className="inline-block bg-[#FFF0ED] text-[#C45050] font-bold text-xs px-3.5 py-1.5 rounded-full border border-[#D97777]/40">
                    🎁 QUÀ TẶNG THỰC CHIẾN
                  </span>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
                  
                  {/* CỘT TRÁI 7 CỘT: Quà tặng + Tiêu đề Gradient + Checklist Gitiho */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="flex items-start sm:items-center gap-4 sm:gap-6">
                      <div className="relative shrink-0 w-20 h-20 sm:w-24 sm:h-24 p-2 rounded-2xl bg-[#FFF0ED] border border-[#F2D9D3] shadow-sm flex items-center justify-center group">
                        <img
                          src="/gift-box-clean.png"
                          alt="Hộp Quà May Mắn Ebook Xây Kênh Chuẩn SEO"
                          className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(196,80,80,0.25)] group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute -bottom-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap">
                          MIỄN PHÍ 100%
                        </span>
                      </div>

                      <div className="flex-1">
                        <h2 className="text-[30px] sm:text-[40px] font-black tracking-tight text-[#111827] leading-[1.2]">
                          Ebook Xây Kênh
                          <br />
                          <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                            Chuẩn SEO
                          </span>
                        </h2>
                      </div>
                    </div>

                    <p className="text-[18px] sm:text-[20px] text-[#111827] leading-relaxed font-normal">
                      Toàn bộ quy trình từng bước làm chủ kênh video ngắn từ con số 0:
                    </p>

                    <div className="bg-[#FFF8F6] border border-[#F2D9D3] rounded-2xl p-5 space-y-3">
                      {[
                        'Cách tạo kênh chuẩn SEO',
                        'Chiến lược tìm kiếm từ khóa ngách',
                        'Công thức câu hook 3s mở đầu ấn tượng',
                        'Kịch bản nội dung chuyển đổi cao',
                        'Kỹ thuật tối ưu hóa thuật toán lên xu hướng',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-[#111827] text-[16px] font-semibold">
                          <div className="w-5 h-5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-1 text-sm sm:text-[16px] text-[#111827] font-semibold">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C45050]" /> File PDF + Notion
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C45050]" /> Cập nhật 2026
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C45050]" /> Hơn 1.840 lượt tải
                      </div>
                    </div>
                  </div>

                  {/* CỘT PHẢI 5 CỘT: Form viền coral chuẩn conversion card */}
                  <div className="lg:col-span-5 bg-[#FFF8F6] text-[#111827] p-6 sm:p-8 rounded-3xl border border-[#D97777]/50 shadow-sm">
                    {leadDownloaded ? (
                      <div className="text-center py-4 space-y-3.5">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                          <Check className="w-8 h-8 stroke-[3]" />
                        </div>
                        <div>
                          <h4 className="text-xl font-extrabold text-[#111827]">Gửi Ebook Thành Công!</h4>
                          <p className="text-sm text-slate-700 leading-relaxed font-normal mt-1.5">
                            Bộ tài liệu Ebook Quy Trình Xây Kênh Chuẩn SEO đã được hệ thống gửi tới{' '}
                            <span className="font-bold text-[#C45050]">{leadEmail || 'email của bạn'}</span>.
                          </p>
                        </div>

                        {/* THÔNG BÁO KIỂM TRA EMAIL & VÀO NHÓM ZALO */}
                        <div className="bg-amber-50/90 border border-amber-300/80 rounded-2xl p-4 text-left text-xs sm:text-sm text-amber-950 leading-relaxed">
                          <p className="font-bold text-amber-800 flex items-center gap-1.5 mb-1">
                            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                            <span>Lưu ý quan trọng:</span>
                          </p>
                          <p>
                            Hãy kiểm tra lại email (cả mục <strong>Hộp thư đến</strong>, <strong>Quảng cáo</strong> và <strong>Spam / Thư rác</strong>). Nếu chưa nhận được, vui lòng vào nhóm Zalo để nhận tài liệu trực tiếp.
                          </p>
                        </div>

                        {/* MÃ QR NHÓM ZALO & NÚT THAM GIA */}
                        <div className="bg-white rounded-2xl p-4 border border-[#F2D9D3] shadow-xs flex flex-col items-center">
                          <div className="w-36 h-36 bg-white p-2 rounded-xl border border-slate-200 shadow-xs mb-3 flex items-center justify-center">
                            <img
                              src="/images/qr-zalo-group.png"
                              alt="Mã QR Nhóm Zalo Nhận Tài Liệu"
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  'https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https%3A%2F%2Fzalo.me%2Fg%2Fwersug423';
                              }}
                            />
                          </div>
                          <span className="text-xs font-bold text-slate-700 mb-2.5">
                            Quét mã QR trên điện thoại hoặc bấm nút bên dưới:
                          </span>
                          <a
                            href="https://zalo.me/g/wersug423"
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-3 px-4 rounded-xl bg-[#0068FF] hover:bg-[#0055d4] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition-all cursor-pointer"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Vào Nhóm Zalo Nhận Tài Liệu</span>
                            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                          </a>
                        </div>

                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setLeadDownloaded(false);
                              setLeadEmail('');
                              setLeadEmailError('');
                            }}
                            className="text-xs font-semibold text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                          >
                            ← Gửi tài liệu tới email khác
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={handleLeadMagnetSubmit}
                        className="space-y-4"
                      >
                        <h4 className="font-extrabold text-[#111827] text-[20px] leading-snug">
                          Điền thông tin để nhận Ebook:
                        </h4>
                        <div>
                          <label className="block text-sm font-bold text-[#111827] mb-1">
                            Họ và tên của bạn
                          </label>
                          <input
                            type="text"
                            required
                            value={leadName}
                            onChange={(e) => setLeadName(e.target.value)}
                            placeholder="Ví dụ: Huệ Nguyễn"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D97777]/60 text-[16px] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-[#111827] mb-1">
                            Số điện thoại (Nhận qua Zalo)
                          </label>
                          <input
                            type="tel"
                            required
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value)}
                            placeholder="0988xxxxxx"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D97777]/60 text-[16px] text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-bold text-[#111827] mb-1">
                            Email nhận file PDF <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="email"
                            required
                            value={leadEmail}
                            onChange={(e) => {
                              setLeadEmail(e.target.value);
                              if (leadEmailError) setLeadEmailError('');
                            }}
                            placeholder="email@cuaban.com"
                            className={`w-full px-4 py-2.5 rounded-xl bg-white border text-[16px] text-[#111827] focus:outline-none focus:ring-2 ${
                              leadEmailError
                                ? 'border-rose-500 focus:ring-rose-400'
                                : 'border-[#D97777]/60 focus:ring-[#FF914D]'
                            }`}
                          />
                          {leadEmailError && (
                            <p className="text-xs font-bold text-rose-600 mt-1 flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>{leadEmailError}</span>
                            </p>
                          )}
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold py-3.5 rounded-full text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
                        >
                          <Download className="w-4 h-4" />
                          <span>Tải Ngay Ebook Miễn Phí</span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 8B: BANNER ĐĂNG KÝ WORKSHOP ỨNG DỤNG AI THỰC CHIẾN               */}
          {/* ========================================================================= */}
          <section className="py-10 sm:py-12 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="rounded-3xl bg-[#0A0317] text-white p-7 sm:p-10 lg:p-12 border border-[#FF914D]/25 shadow-[0_24px_60px_-20px_rgba(10,3,23,0.45)] relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-gradient-to-br from-[#FF914D]/20 to-[#C45050]/15 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
                  <div className="flex-1 space-y-3">
                    <span className="inline-block px-3.5 py-1 rounded-full bg-white/[0.08] border border-white/15 text-[#FF914D] text-xs font-black uppercase tracking-wider">
                      WORKSHOP THỰC CHIẾN
                    </span>
                    <h2 className="text-[24px] sm:text-[32px] lg:text-[36px] font-black tracking-tight leading-[1.25] text-white">
                      Đăng Ký Tham Gia Workshop Chia Sẻ{' '}
                      <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                        Ứng Dụng AI Thực Chiến
                      </span>
                    </h2>
                    <p className="text-[16px] sm:text-[18px] text-slate-200 leading-relaxed font-normal max-w-3xl">
                      Sở hữu cỗ máy vận hành tự động hóa từ lên ý tưởng, tạo video, edit video, đăng kênh tới chăm sóc khách hàng hoàn toàn tự động.
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      href="/gioi-thieu#form-dang-ky"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentTab('about', false);
                        if (typeof window !== 'undefined') {
                          window.history.pushState({ tab: 'about' }, '', '/gioi-thieu#form-dang-ky');
                        }
                        setTimeout(() => {
                          document.getElementById('form-dang-ky')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }, 120);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white px-8 py-4 rounded-full font-bold text-sm sm:text-base shadow-[0_12px_32px_-6px_rgba(255,145,77,0.45)] transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                    >
                      <span>Tham gia workshop</span>
                      <ArrowRight className="w-5 h-5 text-white" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 9 (GITIHO EDITORIAL GRID): TIN TỨC & BÀI VIẾT                     */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Góc Chia Sẻ Thực Chiến"
                title="Tin Tức, Case Study &"
                highlight="Kiến Thức AI"
                subtitle="Cập nhật các mẹo dùng AI, case study tạo doanh số thực tế và tư duy xây dựng nhân hiệu số."
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {(blogPostsList && blogPostsList.length > 0 ? blogPostsList : BLOG_POSTS).slice(0, 3).map((post) => (
                  <article
                    key={post.id}
                    onClick={() => openBlogPostFromAnywhere(post)}
                    className="group cursor-pointer rounded-3xl overflow-hidden border border-[#F2D9D3] hover:border-[#D97777] shadow-[0_10px_30px_-14px_rgba(124,58,237,0.1)] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col bg-white"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={post.image || post.cover_image || '/images/blog-video-automation.jpg'}
                        alt={post.title}
                        onError={(e) => { (e.target as HTMLImageElement).src = '/images/blog-video-automation.jpg'; }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#C45050] border border-[#F2D9D3] text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="font-extrabold text-[#111827] text-[20px] leading-snug group-hover:text-[#C45050] transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-[16px] text-[#111827] mt-2.5 line-clamp-3 leading-relaxed font-normal">
                          {post.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F2D9D3]/70 flex items-center justify-between text-sm font-bold text-[#C45050]">
                        <span>Đọc tiếp →</span>
                        <span className="text-[#111827] font-normal">{post.views} lượt xem</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="text-center mt-10">
                <button
                  onClick={() => setCurrentTab('blog')}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-8 py-3.5 rounded-full text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer"
                >
                  <span>Xem tất cả bài viết</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 10 (GITIHO LECTURER CARD #SECTION22): VỀ HUỆ NGUYỄN               */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="rounded-3xl bg-white border border-[#F2D9D3] shadow-[0_20px_50px_-22px_rgba(196,80,80,0.28)] overflow-hidden p-6 sm:p-10 lg:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  
                  {/* CỘT TRÁI 5 CỘT: Ảnh Studio + Quote Card (chuẩn bố cục Giảng viên Gitiho) */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="relative mx-auto max-w-sm rounded-2xl overflow-hidden shadow-xl border-4 border-[#FFF8F6] bg-[#0A0317] group">
                      <img
                        src={siteSettings.founder?.avatar || '/images/hue-nguyen-portrait.jpg'}
                        alt={siteSettings.founder?.name || 'Huệ Nguyễn'}
                        className="w-full h-auto max-h-[440px] object-cover object-top transition-transform duration-700 group-hover:scale-102"
                      />
                    </div>

                    <div className="mx-auto max-w-sm rounded-r-2xl bg-[#FFF0ED] border-l-4 border-[#C45050] p-4 text-[16px] italic text-[#111827] leading-relaxed">
                      &ldquo;{siteSettings.founder?.quote || 'Tự học - Tự làm - Tự chủ — xây dựng cỗ máy Marketing Automation giúp bạn vận hành hệ thống kinh doanh bền vững.'}&rdquo;
                      <div className="mt-1.5 not-italic font-bold text-[#C45050] text-sm">— {siteSettings.founder?.name || 'Huệ Nguyễn'}</div>
                    </div>
                  </div>

                  {/* CỘT PHẢI 7 CỘT: Tiểu sử + 3 Hộp Điểm Nhấn */}
                  <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-black uppercase tracking-[1.4px] text-[#C45050] justify-center lg:justify-start">
                      <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                      <span>{siteSettings.founder?.roleTag || 'Người Đồng Hành Cùng Bạn'}</span>
                    </div>

                    <h2 className="text-[30px] sm:text-[40px] font-extrabold text-[#111827] tracking-tight leading-[1.2]">
                      Tôi là{' '}
                      <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                        Huệ Nguyễn
                      </span>
                      ,
                      <br />
                      Tôi là "bộ não" phía sau website này!
                    </h2>

                    <p className="text-[16px] text-[#111827] leading-relaxed font-normal">
                      Năm 2023 tôi rời môi trường công sở, khép lại công việc kỹ sư kiểm thử phần mềm tại một tập đoàn hàng đầu Việt Nam để theo đuổi ước mơ tự chủ, tự do. Tôi lựa chọn công việc mình yêu thích để theo đuổi và khao khát xây dựng một điều gì đó của riêng mình.
                    </p>

                    <p className="text-[16px] text-[#111827] leading-relaxed font-normal">
                      Rời một công việc vốn đã quen thuộc bao năm, để bước sang 1 hành trình mới giai đoạn đầu thực sự là khó khăn? 2024 tôi thử sức với mô hình kinh doanh cửa hàng trực tiếp, sau 1 năm kinh doanh tôi nhận ra những điểm bất cập và sự không phù hợp ,2025 tôi chuyển sang mô hình kinh doanh online
                    </p>

                    <p className="text-[16px] text-[#111827] leading-relaxed font-normal">
                      Với mong muốn xây dựng nên cỗ máy Marketing Automation (Tự động hóa tiếp thị), tôi đã không ngừng học hỏi và nghiên cứu, tôi lập nên website hoclamonline.com với mong muốn chia sẻ về hành trình này hi vọng nó sẽ hữu ích với những ai đang vận hành hệ thống kinh doanh online và muốn tối ưu quy trình, thì hãy theo dõi hành trình này của tôi!
                    </p>

                    {/* Nút bấm Tìm hiểu thêm về Huệ Nguyễn */}
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCurrentTab('about');
                          if (typeof window !== 'undefined') {
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }
                        }}
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:from-[#ff8133] hover:to-[#b33e3e] text-white font-extrabold text-[15px] shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer"
                      >
                        <span>Tìm hiểu thêm về Huệ Nguyễn</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

        </>
      )}

      {/* ========================================================================= */}
      {/* 4. TRANG CÔNG CỤ (CHIA 4 NHÓM THEO YÊU CẦU: MIỄN PHÍ, VIDEO BÁN HÀNG,     */}
      {/*    VIDEO GIÁO DỤC, VIDEO NHÂN HIỆU - BỐ CỤC CHUẨN GIỐNG TRANG SKILL)      */}
      {/* ========================================================================= */}
      {currentTab === 'tools' && (
        <div className="bg-[#FFF0ED] min-h-[85vh]">
          {/* HERO BANNER EDITORIAL KHO CÔNG CỤ AI */}
          <section className="bg-[#FFF8F6] border-b border-[#F2D9D3] pt-10 pb-14 lg:pt-14 lg:pb-16 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Cột trái 7 cột: Tiêu đề Editorial + Lọc Nhóm nằm ngang */}
                <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[1.4px] text-[#C45050]">
                    <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                    <span>KHO CÔNG CỤ AI THỰC CHIẾN • 4 NHÓM • {allAvailableTools.length} BỘ CÔNG CỤ DỰNG VIDEO</span>
                  </div>

                  <h1 className="text-[32px] sm:text-[40px] lg:text-[46px] font-black text-[#111827] tracking-tight leading-[1.16]">
                    Kho{' '}
                    <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                      Công Cụ AI Thực Chiến
                    </span>
                  </h1>

                  <p className="text-[18px] sm:text-[20px] text-[#111827] leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
                    Hệ thống công cụ AI chuyên sâu phục vụ kinh doanh online, làm video ngắn TikTok/Reels và đào tạo. Dùng trực tiếp trên trình duyệt hoặc tích hợp vào quy trình làm việc 1-click.
                  </p>

                  {/* Thanh lọc theo 4 nhóm nằm ngang */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-[15px] font-semibold">
                    {TOOL_CATEGORY_FILTERS.map((cat) => {
                      const count =
                        cat.id === 'all'
                          ? allAvailableTools.length
                          : allAvailableTools.filter((t) => t.category === cat.id).length;
                      const isActive = toolFilterCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => setToolFilterCategory(cat.id)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#0A0317] text-white shadow-md font-bold'
                              : 'bg-white border border-[#F2D9D3] text-[#111827] hover:border-[#D97777]'
                          }`}
                        >
                          <span>{cat.label}</span>
                          <span className={`text-xs ${isActive ? 'text-[#FF914D]' : 'text-[#C45050]'}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      onClick={() => setIsCreateToolModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold shadow-sm hover:opacity-95 transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tạo Công Cụ Mới</span>
                    </button>
                  </div>
                </div>

                {/* Cột phải 5 cột: Khung chân dung đại diện kho công cụ */}
                <div className="lg:col-span-5">
                  <div className="relative mx-auto max-w-sm rounded-3xl bg-white p-3 border-2 border-[#F2D9D3] shadow-[0_24px_60px_-20px_rgba(196,80,80,0.3)] group">
                    <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-[#160B24]">
                      <img
                        src="/images/slide-ai-video-creator.jpg"
                        alt="Kho Công Cụ AI Hoclamonline.com"
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                      />
                      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0A0317]/65 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0317]/85 via-[#0A0317]/40 to-transparent pointer-events-none" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/95 text-[#111827] text-xs font-black shadow-xs">
                          ✨ HOCLAMONLINE.COM
                        </span>
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black shadow-sm">
                          18 CÔNG CỤ
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 text-white">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#FF914D]">
                          1-Click Tạo Video &amp; Ảnh Đẹp
                        </div>
                        <div className="text-[16px] font-extrabold leading-snug mt-0.5">
                          Tự động hóa hoàn toàn quy trình sáng tạo không cần cài đặt
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* DANH SÁCH 4 NHÓM CÔNG CỤ (LAYOUT CHUẨN GIỐNG TRANG SKILL) */}
          <section id="tool-groups-list" className="py-14 space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {TOOL_GROUPS.filter(
              (group) => toolFilterCategory === 'all' || group.id === toolFilterCategory
            ).map((group) => {
              const groupTools = allAvailableTools.filter((t) => t.category === group.id);
              const isExpanded = expandedToolGroups[group.id] !== false;
              const visibleTools = isExpanded ? groupTools : groupTools.slice(0, 4);

              return (
                <div key={group.id} className="space-y-6">
                  {/* Tiêu đề từng Nhóm */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-[#F2D9D3]">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[1.4px] text-[#C45050]">
                        <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                        <span>{group.groupTag}</span>
                      </div>
                      <h2 className="text-[26px] sm:text-[32px] xl:text-[40px] font-extrabold text-[#111827] tracking-tight leading-[1.2]">
                        {group.title}
                      </h2>
                      <p className="text-[18px] sm:text-[20px] text-[#111827] leading-relaxed font-normal max-w-3xl">
                        {group.subtitle}
                      </p>
                    </div>

                    {groupTools.length > 4 && (
                      <button
                        onClick={() =>
                          setExpandedToolGroups((prev) => ({
                            ...prev,
                            [group.id]: !isExpanded,
                          }))
                        }
                        className="self-start md:self-auto inline-flex items-center gap-1.5 text-[15px] font-bold text-[#C45050] hover:text-[#111827] px-4 py-2 rounded-full bg-white border border-[#F2D9D3] shadow-2xs transition-colors cursor-pointer shrink-0"
                      >
                        <span>{isExpanded ? `Thu gọn (${groupTools.length} Công cụ) ↑` : `Xem cả ${groupTools.length} Công cụ →`}</span>
                      </button>
                    )}
                  </div>

                  {/* Lưới 4 thẻ chân dung theo chuẩn Nhóm */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
                    {visibleTools.map((tool) => {
                      const isSfx = tool.id.includes('sfx') || tool.id === 'sfx-ai' || tool.title.toLowerCase().includes('sound effect');
                      const handleOpenTool = () => {
                        window.location.href = '/sound-effects';
                      };
                      return group.id === 'free' ? (
                        <FreeToolCatalogCard
                          key={tool.id}
                          tool={tool}
                          onRun={() => {
                            if (isSfx) {
                              handleOpenTool();
                              return;
                            }
                            requireAuth(() => {
                              if (tool.price === 0 || !tool.price) {
                                setActiveInteractiveTool(tool);
                              } else {
                                handlePurchaseTool(tool);
                              }
                            }, `Vui lòng đăng nhập hoặc đăng ký tài khoản để sử dụng công cụ miễn phí "${tool.title}".`);
                          }}
                          onDetail={() => {
                            if (isSfx) {
                              handleOpenTool();
                              return;
                            }
                            setActiveToolDetail(tool);
                          }}
                          onAddToCart={(t) => {
                            handleAddToCart({
                              id: t.id,
                              title: t.title,
                              price: t.price || 0,
                              categoryLabel: t.categoryLabel || 'CÔNG CỤ MIỄN PHÍ',
                              thumbnail: t.thumbnail,
                              type: 'ai_tool',
                            });
                          }}
                        />
                      ) : (
                        <ToolHallCard
                          key={tool.id}
                          tool={tool}
                          onRun={() => {
                            if (isSfx) {
                              handleOpenTool();
                              return;
                            }
                            requireAuth(() => {
                              if (tool.price === 0 || !tool.price) {
                                setActiveInteractiveTool(tool);
                              } else {
                                handlePurchaseTool(tool);
                              }
                            }, `Vui lòng đăng nhập hoặc đăng ký tài khoản để sử dụng công cụ miễn phí "${tool.title}".`);
                          }}
                          onBuy={() => handlePurchaseTool(tool)}
                          onDetail={() => {
                            if (isSfx) {
                              handleOpenTool();
                              return;
                            }
                            setActiveToolDetail(tool);
                          }}
                          onAddToCart={(t) => {
                            handleAddToCart({
                              id: t.id,
                              title: t.title,
                              price: t.price || 190000,
                              categoryLabel: t.categoryLabel || 'CÔNG CỤ AI THỰC CHIẾN',
                              thumbnail: t.thumbnail,
                              type: 'ai_tool',
                            });
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>

          {/* ========================================================================= */}
          {/* PHẦN TIẾP THEO TRÊN TRANG CÔNG CỤ: KHO CÔNG CỤ CHUYÊN NGHIỆP (3 NHÓM)    */}
          {/* (Chuyển từ trang SKILL sang nối tiếp & đổi tiêu đề thành Công cụ)         */}
          {/* ========================================================================= */}
          <section id="kho-cong-cu-chuyen-nghiep" className="bg-[#FFF8F6] border-t border-[#F2D9D3] pt-12 pb-14 lg:pt-16 lg:pb-16 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Cột trái 7 cột: Tiêu đề Editorial + Lọc Nhóm nhanh */}
                <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[1.4px] text-[#C45050]">
                    <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                    <span>SÀN CÔNG CỤ THỰC CHIẾN • 3 NHÓM • {skillsList.length} BỘ QUY TRÌNH</span>
                  </div>

                  <h2 className="text-[30px] sm:text-[38px] lg:text-[44px] font-black text-[#111827] tracking-tight leading-[1.16]">
                    Kho{' '}
                    <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                      Công Cụ Chuyên Nghiệp
                    </span>
                  </h2>

                  <p className="text-[18px] sm:text-[20px] text-[#111827] leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
                    Mỗi Công cụ là một bộ quy trình cấu hình soạn sẵn — chỉ cần vào ChatGPT hoặc Claude hoặc Gemini mà bạn đang dùng tải file công cụ kèm ảnh tham chiếu là ra kết quả. Không cần cài đặt, có thể làm trên điện thoại.
                  </p>

                  {/* Thanh lọc theo Nhóm */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-[15px] font-semibold">
                    {(['all', 'Thiết kế & Ảnh', 'Video & Kịch bản', 'Bán hàng 24/7'] as const).map((cat) => {
                      const count =
                        cat === 'all'
                          ? skillsList.length
                          : skillsList.filter((s) => s.category === cat).length;
                      const isActive = skillCategoryFilter === cat;
                      return (
                        <button
                          key={cat}
                          onClick={() => setSkillCategoryFilter(cat)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#0A0317] text-white shadow-md font-bold'
                              : 'bg-white border border-[#F2D9D3] text-[#111827] hover:border-[#D97777]'
                          }`}
                        >
                          <span>{cat === 'all' ? 'Tất cả Công cụ' : cat}</span>
                          <span className={`text-xs ${isActive ? 'text-[#FF914D]' : 'text-[#C45050]'}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      onClick={() => { setCurrentTab('deals'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold shadow-sm hover:opacity-95 transition-all cursor-pointer"
                    >
                      <span>Xem Bộ Combo</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Cột phải 5 cột: Khung chân dung nhân vật đại diện Kho Công Cụ */}
                <div className="lg:col-span-5">
                  <div className="relative mx-auto max-w-sm rounded-3xl bg-white p-3 border-2 border-[#F2D9D3] shadow-[0_24px_60px_-20px_rgba(196,80,80,0.3)] group">
                    <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-[#160B24]">
                      <img
                        src="/images/skill-char-main.jpg"
                        alt="Nhân vật đại diện Kho Công Cụ Hoclamonline.com"
                        className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                      />
                      <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0A0317]/65 to-transparent pointer-events-none" />
                      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0317]/85 via-[#0A0317]/40 to-transparent pointer-events-none" />

                      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-white/95 text-[#111827] text-xs font-black shadow-xs">
                          ✨ HOCLAMONLINE.COM
                        </span>
                        <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black shadow-sm">
                          {skillsList.length} CÔNG CỤ
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 left-4 right-4 text-white">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#FF914D]">
                          Copy Dán Hoặc Chạy Ngay
                        </div>
                        <div className="text-[16px] font-extrabold leading-snug mt-0.5">
                          Ra thành phẩm đăng bán trong 60s — không cần cài phần mềm
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* DANH SÁCH 3 NHÓM CÔNG CỤ CHUYÊN NGHIỆP */}
          <section id="skill-halls-list" className="py-14 space-y-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {SKILL_HALLS.filter(
              (hall) => skillCategoryFilter === 'all' || hall.id === skillCategoryFilter
            ).map((hall) => {
              const hallSkills = skillsList.filter((s) => s.category === hall.id);
              const isExpanded = expandedSkillHalls[hall.id] !== false;
              const visibleSkills = isExpanded ? hallSkills : hallSkills.slice(0, 4);

              return (
                <div key={hall.id} className="space-y-6">
                  {/* Tiêu đề từng Nhóm */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-[#F2D9D3]">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[1.4px] text-[#C45050]">
                        <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                        <span>{hall.hallTag}</span>
                      </div>
                      <h2 className="text-[26px] sm:text-[32px] xl:text-[40px] font-extrabold text-[#111827] tracking-tight leading-[1.2]">
                        {hall.title}
                      </h2>
                      <p className="text-[18px] sm:text-[20px] text-[#111827] leading-relaxed font-normal max-w-3xl">
                        {hall.subtitle}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setExpandedSkillHalls((prev) => ({
                          ...prev,
                          [hall.id]: !isExpanded,
                        }))
                      }
                      className="self-start md:self-auto inline-flex items-center gap-1.5 text-[15px] font-bold text-[#C45050] hover:text-[#111827] px-4 py-2 rounded-full bg-white border border-[#F2D9D3] shadow-2xs transition-colors cursor-pointer shrink-0"
                    >
                      <span>{isExpanded ? `Thu gọn (${hallSkills.length} Công cụ) ↑` : `Xem cả ${hallSkills.length} Công cụ →`}</span>
                    </button>
                  </div>

                  {/* Lưới 4 thẻ chân dung theo chuẩn Nhóm */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
                    {visibleSkills.map((skill) => (
                      <SkillHallCard
                        key={skill.id}
                        skill={skill}
                        onRun={() => handleRunSkill(skill)}
                        onBuy={() => handlePurchaseSkill(skill)}
                        onDetail={() => setActiveSkillDetail(skill)}
                        onAddToCart={(sk) => {
                          handleAddToCart({
                            id: sk.id,
                            title: `Công cụ: ${sk.title}`,
                            price: sk.price > 0 ? sk.price : 135000,
                            categoryLabel: 'BỘ CÔNG CỤ THỰC CHIẾN',
                            thumbnail: sk.thumbnail,
                            type: 'resource',
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </section>

          {/* 3 CỘT GIÁ TRỊ & CAM KẾT */}
          <section className="py-16 bg-[#FFF8F6] border-y border-[#F2D9D3]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
                {[
                  {
                    icon: <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 text-[#C45050]" />,
                    iconBg: 'bg-gradient-to-br from-[#FFF0ED] via-[#FFE4DE] to-[#FFD5CD] border-[#F2D9D3]',
                    title: 'Độ Chính Xác Chuẩn Thực Chiến',
                    desc: 'Các công cụ được tinh chỉnh để giải quyết đúng một bài toán nhức nhối trong sản xuất nội dung và chốt đơn tự động.',
                  },
                  {
                    icon: <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-[#EA580C]" />,
                    iconBg: 'bg-gradient-to-br from-[#FFF7ED] via-[#FFEDD5] to-[#FED7AA] border-[#FDBA74]',
                    title: '100% Trực Tuyến & Không Cần Cài Đặt',
                    desc: 'Chạy trực tiếp trên trình duyệt mọi lúc mọi nơi kể cả trên điện thoại thông minh mà không tiêu tốn dung lượng máy.',
                  },
                  {
                    icon: <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 text-[#16A34A]" />,
                    iconBg: 'bg-gradient-to-br from-[#F0FDF4] via-[#DCFCE7] to-[#BBF7D0] border-[#86EFAC]',
                    title: 'Quyền Dùng Thương Mại 100%',
                    desc: 'Tự do áp dụng cho shop cá nhân, chạy quảng cáo, nhận job freelancer hoặc sản xuất nội dung bán hàng đa kênh.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="bg-white rounded-3xl p-8 sm:p-9 border border-[#F2D9D3] shadow-[0_10px_30px_-15px_rgba(17,24,39,0.08)] hover:shadow-xl hover:border-[#D97777] transition-all duration-300 flex flex-col items-center text-center space-y-4 group hover:-translate-y-1"
                  >
                    <div className={`w-18 h-18 sm:w-20 sm:h-20 rounded-3xl border flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform duration-300 ${item.iconBg}`}>
                      {item.icon}
                    </div>
                    <h3 className="text-[20px] sm:text-[22px] font-black text-[#111827] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[15px] sm:text-[16px] text-[#4B5563] leading-relaxed font-normal max-w-sm">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* HƯỚNG DẪN DÙNG NHANH & MINI FAQ CHO CÔNG CỤ */}
          <section className="py-14 bg-[#FFF8F6] border-t border-[#F2D9D3]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionHeader
                eyebrow="Giải Đáp Nhanh Về Công Cụ"
                title="Câu Hỏi Thường Gặp"
                highlight="Khi Dùng Công Cụ"
                subtitle="Dùng trực tiếp trên điện thoại, máy tính hoặc dán vào các AI phổ biến nhất hiện nay."
              />

              <div className="space-y-3.5">
                {[
                  {
                    q: 'File cấu hình Công cụ dùng trên ChatGPT, Claude hay Gemini như thế nào?',
                    a: 'Bạn chỉ cần bấm "Xem chi tiết" để sao chép hoặc tải file .md, sau đó dán trực tiếp vào khung chat ChatGPT / Claude / Gemini (hoặc nạp vào Claude Projects / Custom GPT) kèm theo ảnh tham chiếu của bạn là AI tự thực thi chuẩn từng bước.',
                  },
                  {
                    q: 'Tôi có thể làm ngay trên điện thoại không cần cài phần mềm không?',
                    a: 'Hoàn toàn được! Mọi công cụ tích hợp trên HoclamOnline.com và bộ quy trình đóng gói đều chạy trực tiếp trên trình duyệt web hoặc ứng dụng AI di động.',
                  },
                  {
                    q: 'Sau khi đăng ký Combo Công Cụ hoặc Công Cụ Pro, tôi nhận file bằng cách nào?',
                    a: 'Ngay sau khi quét mã VietQR xác nhận đơn hàng, hệ thống mở khóa toàn bộ link tải gói công cụ chuẩn xác và đồng bộ thẳng vào tài khoản học viên của bạn.',
                  },
                ].map((item, idx) => {
                  const isOpen = skillFaqOpen === idx;
                  return (
                    <div
                      key={item.q}
                      className="bg-white rounded-2xl border border-[#F2D9D3] overflow-hidden"
                    >
                      <button
                        onClick={() => setSkillFaqOpen(isOpen ? null : idx)}
                        className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-[18px] sm:text-[20px] text-[#111827] hover:text-[#C45050] cursor-pointer"
                      >
                        <span>{item.q}</span>
                        {isOpen ? <ChevronUp className="w-5 h-5 text-[#C45050] shrink-0" /> : <ChevronDown className="w-5 h-5 text-[#C45050] shrink-0" />}
                      </button>
                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-5 pt-2 border-t border-[#F2D9D3]/60 text-[16px] text-[#111827] leading-relaxed">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Modal Chi Tiết CÔNG CỤ */}
          {activeToolDetail && (
            <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 relative my-8 shadow-2xl border border-[#F2D9D3]">
                <button
                  onClick={() => setActiveToolDetail(null)}
                  className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Cột trái 5 cột: Ảnh đại diện + CTA */}
                  <div className="md:col-span-5 space-y-4">
                    <div className="relative rounded-2xl overflow-hidden aspect-[3/4] border border-[#F2D9D3] bg-[#160B24]">
                      <img
                        src={activeToolDetail.thumbnail || '/images/slide-ai-video-creator.jpg'}
                        alt={activeToolDetail.title}
                        className="w-full h-full object-cover object-top"
                      />
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black">
                        {(activeToolDetail.price === 0 || !activeToolDetail.price) ? 'MIỄN PHÍ' : `${activeToolDetail.price.toLocaleString('vi-VN')} ₫`}
                      </div>
                    </div>

                    <div className="bg-[#FFF8F6] rounded-2xl p-4 border border-[#F2D9D3] text-sm text-[#111827]">
                      <div className="font-bold flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#C45050]" />
                        <span>Sử dụng ngay trên trình duyệt hoặc điện thoại</span>
                      </div>
                    </div>
                  </div>

                  {/* Cột phải 7 cột: Thông tin chi tiết */}
                  <div className="md:col-span-7 space-y-4 pr-2">
                    <div className="space-y-2 pr-8">
                      <span className="inline-block bg-[#FFF0ED] text-[#C45050] border border-[#D97777]/40 text-xs font-black px-3 py-1 rounded-full">
                        {activeToolDetail.badge || 'PRO'} • {activeToolDetail.categoryLabel || 'Công Cụ AI'}
                      </span>
                      <h3 className="text-[22px] sm:text-[24px] font-black text-[#111827] leading-snug">
                        {activeToolDetail.title}
                      </h3>
                      <p className="text-[16px] text-[#111827] leading-relaxed">
                        {activeToolDetail.summary || activeToolDetail.subtitle}
                      </p>
                    </div>

                    {/* Tính năng nổi bật & đầu ra */}
                    <div className="bg-[#FFF8F6] rounded-2xl p-4 border border-[#F2D9D3] space-y-2">
                      <div className="text-xs font-black uppercase tracking-wider text-[#C45050]">
                        Tính năng &amp; Đầu ra thực tế:
                      </div>
                      <ul className="space-y-1.5 text-[15px] text-[#111827] font-medium">
                        {(activeToolDetail.features || [
                          'Tự động hóa 100% không cần biết kỹ thuật phức tạp',
                          'Xuất file thành phẩm độ phân giải cao dùng ngay',
                          'Tối ưu hóa chuyển đổi cho bán hàng và truyền thông',
                        ]).map((out, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#FF914D] shrink-0" />
                            <span>{out}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Nút hành động */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#F2D9D3]/70">
                      <button
                        onClick={() => {
                          const t = activeToolDetail;
                          if (t.id.includes('sfx') || t.id === 'sfx-ai' || t.title.toLowerCase().includes('sound effect')) {
                            setActiveToolDetail(null);
                            window.location.href = '/sound-effects';
                            return;
                          }
                          requireAuth(() => {
                            setActiveToolDetail(null);
                            if (t.price === 0 || !t.price) {
                              setActiveInteractiveTool(t);
                            } else {
                              handlePurchaseTool(t);
                            }
                          }, `Vui lòng đăng nhập hoặc đăng ký tài khoản để sử dụng công cụ "${t.title}".`);
                        }}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-2.5 rounded-full text-sm shadow-md cursor-pointer"
                      >
                        {(activeToolDetail.price === 0 || !activeToolDetail.price) ? (
                          <>
                            <Zap className="w-4 h-4" />
                            <span>Dùng thử miễn phí</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4" />
                            <span>Mua · {activeToolDetail.price.toLocaleString('vi-VN')} ₫</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => setActiveToolDetail(null)}
                        className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-[#F2D9D3] text-[#111827] font-bold px-4 py-2.5 rounded-full text-xs cursor-pointer ml-auto"
                      >
                        <span>Đóng</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Modal Chi Tiết Bộ Công Cụ Chuyên Nghiệp (chuyển từ SKILL sang) */}
          {activeSkillDetail && (
            <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 relative my-8 shadow-2xl border border-[#F2D9D3]">
                <button
                  onClick={() => setActiveSkillDetail(null)}
                  className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer z-10"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                  {/* Cột trái 5 cột: Ảnh đại diện + CTA */}
                  <div className="md:col-span-5 space-y-4">
                    <div className="relative rounded-2xl overflow-hidden aspect-[3/4] border border-[#F2D9D3] bg-[#160B24]">
                      <img
                        src={activeSkillDetail.thumbnail}
                        alt={activeSkillDetail.title}
                        className="w-full h-full object-cover object-top"
                      />
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black">
                        {activeSkillDetail.price === 0 ? 'MIỄN PHÍ' : `${activeSkillDetail.price.toLocaleString('vi-VN')} ₫`}
                      </div>
                    </div>

                    <div className="bg-[#FFF8F6] rounded-2xl p-4 border border-[#F2D9D3] text-sm text-[#111827]">
                      <div className="font-bold flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#C45050]" />
                        <span>Tương thích: ChatGPT, Claude, Gemini &amp; Web</span>
                      </div>
                    </div>
                  </div>

                  {/* Cột phải 7 cột: Thông tin chi tiết + File cấu hình */}
                  <div className="md:col-span-7 space-y-4 pr-2">
                    <div className="space-y-2 pr-8">
                      <span className="inline-block bg-[#FFF0ED] text-[#C45050] border border-[#D97777]/40 text-xs font-black px-3 py-1 rounded-full">
                        {activeSkillDetail.badge} • {activeSkillDetail.category}
                      </span>
                      <h3 className="text-[22px] sm:text-[24px] font-black text-[#111827] leading-snug">
                        {activeSkillDetail.title}
                      </h3>
                      <p className="text-[16px] text-[#111827] leading-relaxed">
                        {activeSkillDetail.summary}
                      </p>
                    </div>

                    {/* Đầu ra chuẩn hóa */}
                    <div className="bg-[#FFF8F6] rounded-2xl p-4 border border-[#F2D9D3] space-y-2">
                      <div className="text-xs font-black uppercase tracking-wider text-[#C45050]">
                        Bạn sẽ nhận được:
                      </div>
                      <ul className="space-y-1.5 text-[15px] text-[#111827] font-medium">
                        {activeSkillDetail.outputs.map((out) => (
                          <li key={out} className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-[#FF914D] shrink-0" />
                            <span>{out}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Preview File cấu hình */}
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#C45050] mb-2">
                        Nội dung tệp cấu hình công cụ ({activeSkillDetail.id}.md)
                      </div>
                      <pre className="bg-[#0A0317] text-slate-100 rounded-2xl p-4 text-xs leading-relaxed overflow-x-auto max-h-48 whitespace-pre-wrap font-mono border border-white/10">
                        {activeSkillDetail.markdownContent}
                      </pre>
                    </div>

                    {/* Nút hành động */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F2D9D3]/70">
                      <button
                        onClick={() => handleCopySkill(activeSkillDetail)}
                        className="inline-flex items-center gap-1.5 bg-[#FFF0ED] hover:bg-[#D97777]/15 border border-[#F2D9D3] text-[#C45050] font-bold px-4 py-2.5 rounded-full text-xs cursor-pointer"
                      >
                        {copiedSkillId === activeSkillDetail.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                        <span>{copiedSkillId === activeSkillDetail.id ? 'Đã sao chép ✓' : 'Sao chép cấu hình'}</span>
                      </button>

                      <button
                        onClick={() => handleDownloadSkillFile(activeSkillDetail)}
                        className="inline-flex items-center gap-1.5 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-4 py-2.5 rounded-full text-xs cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#FF914D]" />
                        <span>Tải file .md</span>
                      </button>

                      <button
                        onClick={() => {
                          const s = activeSkillDetail;
                          setActiveSkillDetail(null);
                          if (s.price === 0) handleRunSkill(s);
                          else handlePurchaseSkill(s);
                        }}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-2.5 rounded-full text-sm shadow-md cursor-pointer ml-auto"
                      >
                        {activeSkillDetail.price === 0 ? (
                          <>
                            <Zap className="w-4 h-4" />
                            <span>Chạy Công Cụ Ngay</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4" />
                            <span>Mua · {activeSkillDetail.price.toLocaleString('vi-VN')} ₫</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. TAB THIẾT KẾ WEB (KHO GIAO DIỆN WEB4S STYLE + QUẢN TRỊ ĐỘNG)        */}
      {/* ========================================================================= */}
      {currentTab === 'skills' && (() => {
        const industryOptions = Array.from(
          new Set(webTemplates.map((t) => (t.industry || '').trim()).filter(Boolean))
        );
        const searchLower = webSearchQuery.trim().toLowerCase();
        const matchesFilter = (t: WebTemplateItem) => {
          const matchIndustry =
            webIndustryFilter === 'all' || (t.industry || '').trim() === webIndustryFilter;
          const matchSearch =
            !searchLower ||
            t.title.toLowerCase().includes(searchLower) ||
            (t.description || '').toLowerCase().includes(searchLower) ||
            (t.industry || '').toLowerCase().includes(searchLower);
          return matchIndustry && matchSearch;
        };
        const landingTemplates = webTemplates.filter(
          (t) => t.category === 'landing' && matchesFilter(t)
        );
        const websiteTemplates = webTemplates.filter(
          (t) => t.category === 'website' && matchesFilter(t)
        );
        const featuredTemplate = webTemplates.find((t) => t.category === 'website') || webTemplates[0];

        const renderWeb4sCard = (tpl: WebTemplateItem) => (
          <div
            key={tpl.id}
            onClick={() => openWebTemplateModal(tpl)}
            className="bg-white rounded-xl border border-slate-200/80 shadow-[0_6px_22px_-10px_rgba(15,23,42,0.12)] hover:border-[#0D6EFD]/40 hover:shadow-[0_18px_40px_-14px_rgba(13,110,253,0.22)] transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1 cursor-pointer"
          >
            {/* Khung ảnh / HTML tỷ lệ vuông lồng viền trắng nhẹ giống hệt Web4s + cuộn mượt khi hover */}
            <div className="p-2.5 pb-0">
              <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-50 border border-slate-100">
                {tpl.image ? (
                  <img
                    src={tpl.image}
                    alt={tpl.title}
                    className="w-full h-full object-cover object-top group-hover:object-bottom transition-all duration-[2500ms] ease-in-out"
                  />
                ) : tpl.htmlLink ? (
                  <div className="w-full h-full bg-gradient-to-br from-slate-900 via-[#10234A] to-indigo-950 flex flex-col items-center justify-center p-6 text-center text-white space-y-2.5">
                    <Code2 className="w-10 h-10 text-sky-400" />
                    <span className="text-sm font-black">Giao Diện HTML Tương Tác</span>
                    <span className="text-[11px] text-sky-200/80 line-clamp-2 break-all">
                      {tpl.htmlLink}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Footer thẻ gọn sạch theo mẫu tham chiếu Web4s: Tiêu đề + 1 nút Xem mẫu (không hiển thị giá) */}
            <div className="p-4 flex flex-col flex-1 justify-between gap-3">
              <h3 className="text-[15px] sm:text-[16px] font-bold text-[#10234A] leading-snug group-hover:text-[#0D6EFD] transition-colors line-clamp-2">
                {tpl.title}
              </h3>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openWebTemplateModal(tpl);
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0D6EFD] group-hover:bg-gradient-to-r group-hover:from-[#0D6EFD] group-hover:to-[#4F46E5] text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <span>{tpl.buttonText || 'Xem mẫu'}</span>
              </button>
            </div>
          </div>
        );

        return (
          <div className="bg-[#F5F8FF] min-h-[85vh]">
            {/* HERO BANNER TRANG THIẾT KẾ WEB */}
            <section className="bg-gradient-to-br from-[#EDF3FF] via-[#F6F9FF] to-[#FFF5F2] border-b border-slate-200/80 pt-10 pb-16 lg:pt-14 lg:pb-20 relative overflow-hidden">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2.5 text-xs font-black uppercase tracking-[1.4px] text-[#1261FF]">
                      <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#1261FF] to-[#6366F1]" />
                      <span>KHO GIAO DIỆN THIẾT KẾ WEB CHUYÊN NGHIỆP</span>
                    </div>

                    <h1 className="text-[30px] sm:text-[40px] lg:text-[44px] font-black text-[#10234A] tracking-tight leading-[1.16]">
                      Kho Mẫu{' '}
                      <span className="bg-gradient-to-r from-[#1261FF] via-[#4F46E5] to-[#C45050] bg-clip-text text-transparent">
                        Thiết Kế Web &amp; Landing Page
                      </span>{' '}
                      Chuyên Nghiệp
                    </h1>

                    <p className="text-[16px] sm:text-[18px] text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
                      Chọn ngay mẫu giao diện tối ưu chuyển đổi, chuẩn SEO Google, tương thích mọi thiết bị di động &amp; tích hợp sẵn phễu thu khách hàng tự động.
                    </p>

                    <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-sm font-semibold">
                      {([
                        { id: 'all' as const, label: 'Tất cả mẫu giao diện', count: webTemplates.length },
                        {
                          id: 'landing' as const,
                          label: 'Thiết kế Landing Page',
                          count: webTemplates.filter((t) => t.category === 'landing').length,
                        },
                        {
                          id: 'website' as const,
                          label: 'Thiết kế Website',
                          count: webTemplates.filter((t) => t.category === 'website').length,
                        },
                      ]).map((tabItem) => {
                        const isActive = webDesignFilter === tabItem.id;
                        return (
                          <button
                            key={tabItem.id}
                            type="button"
                            onClick={() => setWebDesignFilter(tabItem.id)}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-full transition-all cursor-pointer ${
                              isActive
                                ? 'bg-[#10234A] text-white shadow-md font-bold'
                                : 'bg-white border border-slate-200 text-[#10234A] hover:border-[#1261FF]'
                            }`}
                          >
                            <span>{tabItem.label}</span>
                            <span className={`text-xs font-bold ${isActive ? 'text-[#FF914D]' : 'text-[#1261FF]'}`}>
                              {tabItem.count}
                            </span>
                          </button>
                        );
                      })}

                      <a
                        href="https://zalo.me/0975949538"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold shadow-sm hover:opacity-95 transition-all cursor-pointer"
                      >
                        <span>Tư Vấn Qua Zalo 0975949538</span>
                        <ArrowRight className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Khung ảnh nổi bật bên phải */}
                  {featuredTemplate && (
                    <div className="lg:col-span-5">
                      <div
                        onClick={() => openWebTemplateModal(featuredTemplate)}
                        className="relative mx-auto max-w-md rounded-3xl bg-white p-3 border border-slate-200 shadow-[0_24px_60px_-20px_rgba(18,97,255,0.28)] group cursor-pointer"
                      >
                        <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-900">
                          <img
                            src={featuredTemplate.image || '/images/web-templates/web4s-education-03.jpg'}
                            alt={featuredTemplate.title}
                            className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-700"
                          />
                          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0317]/90 via-[#0A0317]/40 to-transparent pointer-events-none" />
                          <div className="absolute bottom-3.5 left-4 right-4 text-white flex items-center justify-between gap-2">
                            <span className="text-sm font-extrabold truncate">{featuredTemplate.title}</span>
                            <span className="px-3 py-1 rounded-full bg-[#1261FF] text-white text-xs font-bold shrink-0">
                              {featuredTemplate.buttonText || 'Xem mẫu'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* THANH TÌM KIẾM & LỌC LĨNH VỰC NỔI KIỂU WEB4S */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
              <div className="bg-white rounded-2xl p-3 sm:p-4 shadow-[0_14px_40px_-14px_rgba(15,23,42,0.16)] border border-slate-200/80 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-5">
                  <select
                    value={webIndustryFilter}
                    onChange={(e) => setWebIndustryFilter(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 focus:outline-hidden focus:border-[#1261FF] cursor-pointer"
                  >
                    <option value="all">Chọn lĩnh vực (Tất cả)</option>
                    {industryOptions.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-5 relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={webSearchQuery}
                    onChange={(e) => setWebSearchQuery(e.target.value)}
                    placeholder="Bạn tìm giao diện gì? (VD: bán hàng, doanh nghiệp, giáo dục...)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-[#1261FF]"
                  />
                </div>

                <div className="md:col-span-2">
                  <button
                    type="button"
                    onClick={() => {
                      const el = document.getElementById('web-design-catalog');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full py-3 px-4 rounded-xl bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold text-sm flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    <span>Tìm kiếm</span>
                  </button>
                </div>
              </div>
            </div>

            {/* NỘI DUNG 2 MỤC CHÍNH: MỤC 1 THIẾT KẾ LANDING PAGE + MỤC 2 THIẾT KẾ WEBSITE */}
            <section id="web-design-catalog" className="py-12 sm:py-14 space-y-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              {/* MỤC 1: THIẾT KẾ LANDING PAGE */}
              {(webDesignFilter === 'all' || webDesignFilter === 'landing') && (
                <div id="thiet-ke-landing-page" className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-slate-200">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[1.4px] text-[#1261FF]">
                        <span className="w-6 h-[3px] rounded-full bg-[#1261FF]" />
                        <span>MỤC 01 • TỐI ƯU CHUYỂN ĐỔI &amp; THU DATA KHÁCH HÀNG</span>
                      </div>
                      <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#10234A] tracking-tight leading-[1.2]">
                        Thiết Kế Landing Page
                      </h2>
                      <p className="text-[15px] sm:text-[17px] text-slate-600 leading-relaxed max-w-3xl">
                        Trang đích chuyển đổi cao cho tuyển sinh, bán sản phẩm số, thương hiệu cá nhân và chốt đơn nhanh. Bấm &ldquo;Xem mẫu&rdquo; để xem chi tiết giao diện và mô tả đầy đủ.
                      </p>
                    </div>
                  </div>

                  {landingTemplates.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-slate-500 border border-slate-200 text-sm">
                      Không tìm thấy mẫu Landing Page nào phù hợp từ khóa hiện tại.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
                      {landingTemplates.map(renderWeb4sCard)}
                    </div>
                  )}
                </div>
              )}

              {/* MỤC 2 (DƯỚI): THIẾT KẾ WEBSITE */}
              {(webDesignFilter === 'all' || webDesignFilter === 'website') && (
                <div id="thiet-ke-website" className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-slate-200">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[1.4px] text-[#C45050]">
                        <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                        <span>MỤC 02 • HỆ THỐNG WEBSITE ĐA TRANG CHUYÊN NGHIỆP</span>
                      </div>
                      <h2 className="text-[26px] sm:text-[32px] font-extrabold text-[#10234A] tracking-tight leading-[1.2]">
                        Thiết Kế Website
                      </h2>
                      <p className="text-[15px] sm:text-[17px] text-slate-600 leading-relaxed max-w-3xl">
                        Website hoàn chỉnh đầy đủ trang con chuẩn SEO, hệ thống quản trị CMS, bán khóa học E-Learning, giới thiệu công ty hoặc bán hàng thương mại điện tử.
                      </p>
                    </div>
                  </div>

                  {websiteTemplates.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-slate-500 border border-slate-200 text-sm">
                      Không tìm thấy mẫu Website nào phù hợp từ khóa hiện tại.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
                      {websiteTemplates.map(renderWeb4sCard)}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* 3 CỘT CAM KẾT DỊCH VỤ THIẾT KẾ WEB */}
            <section className="py-14 bg-white border-t border-slate-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 items-stretch">
                  {[
                    {
                      icon: <Smartphone className="w-8 h-8 sm:w-10 sm:h-10 text-[#1261FF]" strokeWidth={2.2} />,
                      iconBg: 'bg-blue-50 border-blue-200',
                      title: 'Tối Ưu 100% Trên Điện Thoại & PC',
                      desc: 'Mọi mẫu Landing Page và Website được căn chỉnh sắc nét trên màn hình điện thoại giúp tối đa hóa tỷ lệ chuyển đổi đơn hàng.',
                    },
                    {
                      icon: <Zap className="w-8 h-8 sm:w-10 sm:h-10 text-[#EA580C]" strokeWidth={2.2} />,
                      iconBg: 'bg-orange-50 border-orange-200',
                      title: 'Tích Hợp Sẵn Phễu Lead & VietQR',
                      desc: 'Kết nối tự động Form đăng ký về Google Sheet / Zalo và cổng thanh toán VietQR kích hoạt tự động chỉ trong vài giây.',
                    },
                    {
                      icon: <ShieldCheck className="w-8 h-8 sm:w-10 sm:h-10 text-emerald-600" strokeWidth={2.2} />,
                      iconBg: 'bg-emerald-50 border-emerald-200',
                      title: 'Chuẩn SEO Google & Quản Trị Dễ Dàng',
                      desc: 'Cấu trúc URL con rõ ràng, tích hợp Sitemap XML, Schema JSON-LD và giao diện quản trị để chủ kênh tự sửa nội dung.',
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      className="rounded-3xl bg-[#F8FAFC] border border-slate-200 p-6 sm:p-7 flex flex-col gap-3.5"
                    >
                      <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${item.iconBg}`}>
                        {item.icon}
                      </div>
                      <h3 className="text-lg font-extrabold text-[#10234A]">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* MODAL XEM MẪU GIAO DIỆN WEB & THÔNG TIN MÔ TẢ CHI TIẾT */}
            {activeWebTemplate && (
              <div
                onClick={() => setActiveWebTemplate(null)}
                className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="bg-white rounded-3xl max-w-6xl w-full overflow-hidden shadow-2xl border border-slate-200 my-auto max-h-[94vh] flex flex-col text-slate-900"
                >
                  {/* Header Modal kiểu Web4s view-demo */}
                  <div className="px-4 py-3.5 sm:px-6 bg-[#10234A] text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-2.5 py-1 rounded-full bg-[#1261FF] text-white text-[11px] font-black shrink-0">
                        {activeWebTemplate.categoryLabel}
                      </span>
                      <h3 className="text-sm sm:text-lg font-black truncate">
                        {activeWebTemplate.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {activeWebTemplate.htmlLink && activeWebTemplate.image && (
                        <div className="inline-flex rounded-xl bg-slate-800 p-1 text-xs font-bold">
                          <button
                            type="button"
                            onClick={() => setWebPreviewMode('html')}
                            className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                              webPreviewMode === 'html' ? 'bg-[#1261FF] text-white' : 'text-slate-300'
                            }`}
                          >
                            Xem Trực Tiếp HTML
                          </button>
                          <button
                            type="button"
                            onClick={() => setWebPreviewMode('image')}
                            className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                              webPreviewMode === 'image' ? 'bg-[#1261FF] text-white' : 'text-slate-300'
                            }`}
                          >
                            Xem Ảnh Mẫu
                          </button>
                        </div>
                      )}

                      {activeWebTemplate.htmlLink && webPreviewMode === 'html' && (
                        <div className="hidden md:inline-flex items-center gap-1 rounded-xl bg-slate-800 p-1">
                          <button
                            type="button"
                            onClick={() => setWebPreviewDevice('desktop')}
                            className={`p-1.5 rounded-lg cursor-pointer ${
                              webPreviewDevice === 'desktop' ? 'bg-white text-[#10234A]' : 'text-slate-300'
                            }`}
                            title="Màn hình máy tính"
                          >
                            <Monitor className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setWebPreviewDevice('tablet')}
                            className={`p-1.5 rounded-lg cursor-pointer ${
                              webPreviewDevice === 'tablet' ? 'bg-white text-[#10234A]' : 'text-slate-300'
                            }`}
                            title="Màn hình máy tính bảng"
                          >
                            <Tablet className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setWebPreviewDevice('mobile')}
                            className={`p-1.5 rounded-lg cursor-pointer ${
                              webPreviewDevice === 'mobile' ? 'bg-white text-[#10234A]' : 'text-slate-300'
                            }`}
                            title="Màn hình điện thoại"
                          >
                            <Smartphone className="w-4 h-4" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setActiveWebTemplate(null)}
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
                        title="Đóng xem mẫu"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Body: Khung Preview (Ảnh mẫu hoặc Link HTML Live) + Toàn bộ thông tin mô tả từ Admin */}
                  <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 bg-[#F5F8FF]">
                    <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-white flex justify-center">
                      {activeWebTemplate.htmlLink && (webPreviewMode === 'html' || !activeWebTemplate.image) ? (
                        <div
                          className={`bg-white transition-all duration-300 mx-auto ${
                            webPreviewDevice === 'mobile'
                              ? 'w-[390px] max-w-full border-x-4 border-slate-800'
                              : webPreviewDevice === 'tablet'
                              ? 'w-[768px] max-w-full border-x-4 border-slate-700'
                              : 'w-full'
                          }`}
                        >
                          <iframe
                            src={activeWebTemplate.htmlLink}
                            title={`Xem trực tiếp ${activeWebTemplate.title}`}
                            className="w-full h-[58vh] min-h-[420px] border-0 bg-white"
                          />
                        </div>
                      ) : (
                        <img
                          src={activeWebTemplate.image}
                          alt={`Ảnh giao diện mẫu ${activeWebTemplate.title}`}
                          className="w-full h-auto max-h-[60vh] object-contain mx-auto bg-slate-100"
                        />
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 bg-white p-5 rounded-2xl border border-slate-200">
                      <div className="md:col-span-7 space-y-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-black uppercase tracking-wider text-[#1261FF]">
                            Mô Tả Chi Tiết Mẫu Giao Diện ({activeWebTemplate.num})
                          </span>
                          {activeWebTemplate.industry && (
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                              Lĩnh vực: {activeWebTemplate.industry}
                            </span>
                          )}
                        </div>
                        <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed whitespace-pre-line">
                          {activeWebTemplate.description || 'Giao diện thiết kế chuyên nghiệp, tối ưu tốc độ tải trang và chuyển đổi trên mọi thiết bị.'}
                        </p>
                        {Array.isArray(activeWebTemplate.features) && activeWebTemplate.features.length > 0 && (
                          <ul className="space-y-1.5 pt-1">
                            {activeWebTemplate.features.map((feat, idx) => (
                              <li key={idx} className="flex items-start gap-2 text-sm text-slate-800 font-medium">
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="md:col-span-5 flex flex-col justify-between gap-4 bg-[#EDF3FF]/80 p-4 rounded-xl border border-blue-100">
                        <div className="space-y-2.5">
                          {Number(activeWebTemplate.price || 0) > 0 && (
                            <div className="pb-2 border-b border-blue-200/70">
                              <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                Chi phí triển khai tham khảo
                              </div>
                              <div className="text-lg font-black text-[#C45050] mt-0.5">
                                {Number(activeWebTemplate.price).toLocaleString('vi-VN')} đ
                              </div>
                            </div>
                          )}

                          {activeWebTemplate.idealFor && (
                            <div>
                              <div className="text-xs font-black uppercase tracking-wider text-[#1261FF]">
                                Phù hợp nhất cho:
                              </div>
                              <p className="text-sm font-semibold text-slate-800 leading-relaxed mt-0.5">
                                {activeWebTemplate.idealFor}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          {activeWebTemplate.htmlLink && (
                            <a
                              href={activeWebTemplate.htmlLink}
                              target="_blank"
                              rel="noreferrer"
                              className="w-full py-2.5 px-4 rounded-xl bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                            >
                              <ExternalLink className="w-4 h-4" />
                              <span>Mở Trang Demo HTML Ở Tab Mới</span>
                            </a>
                          )}
                          <a
                            href="https://zalo.me/0975949538"
                            target="_blank"
                            rel="noreferrer"
                            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Đặt Thiết Kế Mẫu Này (Zalo 0975949538)</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => setActiveWebTemplate(null)}
                            className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                          >
                            Đóng Xem Mẫu
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* 6. CÁC TAB KHÓA HỌC, TIN TỨC, CỘNG ĐỒNG                                   */}
      {/* ========================================================================= */}
      {currentTab === 'courses' && (
        <div className="bg-[#FFF0ED] min-h-[85vh] py-10 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {/* HERO BANNER STOREFRONT TỐI GIẢN SANG TRỌNG (KẾ THỪA KHOAHOC24H) */}
            <div className="relative rounded-3xl bg-gradient-to-br from-[#0A0317] via-[#17092E] to-[#271042] text-white p-7 sm:p-10 lg:p-12 overflow-hidden shadow-[0_24px_60px_-20px_rgba(10,3,23,0.45)] border border-white/10">
              <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FF914D]/20 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#C45050]/15 blur-3xl pointer-events-none" />

              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-3.5 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[1.5px] text-[#FF914D]">
                    <span className="w-2 h-2 rounded-full bg-[#FF914D]" />
                    <span>HỆ SINH THÁI ĐÀO TẠO • CẬP NHẬT 2026</span>
                  </div>

                  <h1 className="text-[30px] sm:text-[40px] font-black tracking-tight leading-[1.2] text-white">
                    Kho Khóa Học{' '}
                    <span className="bg-gradient-to-r from-[#FF914D] to-[#D97777] bg-clip-text text-transparent">
                      AI &amp; Xây Kênh Thực Chiến
                    </span>
                  </h1>

                  <p className="text-[17px] sm:text-[20px] text-slate-200 leading-relaxed font-normal">
                    Toàn bộ lộ trình cầm tay chỉ việc tại HoclamOnline.com — cập nhật liên tục, học trọn đời mọi lúc mọi nơi •{' '}
                    <strong className="text-[#FF914D]">{coursesList.length} khóa học thực chiến</strong>.
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-2">
                    <button
                      onClick={() => setCourseCategoryFilter('free')}
                      className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-sm shadow-sm hover:opacity-95 transition-all cursor-pointer"
                    >
                      ✨ Khóa Học Miễn Phí (0đ)
                    </button>
                    <button
                      onClick={() => { setCurrentTab('deals'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                      className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold text-sm backdrop-blur-xs transition-all cursor-pointer"
                    >
                      🔥 Xem Bộ Combo Ưu Đãi
                    </button>
                  </div>
                </div>

                <div className="hidden lg:flex flex-col items-end text-right shrink-0 space-y-2 bg-white/[0.06] border border-white/15 rounded-2xl p-5 backdrop-blur-md">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FF914D]">Ưu đãi học viên 2026</span>
                  <div className="text-3xl font-black text-white">Giảm đến 54%</div>
                  <span className="text-sm text-slate-300">Kích hoạt tự động VietQR 24/7</span>
                </div>
              </div>
            </div>

            {/* BỘ LỌC FILTER NẰM NGANG (THAY HOÀN TOÀN MENU DỌC BÊN TRÁI CỦA TRANG MẪU) */}
            <div className="bg-white rounded-2xl border border-[#F2D9D3] p-4 sm:p-5 shadow-xs space-y-4">
              {/* Hàng 1: Danh mục nằm ngang */}
              <div className="flex flex-wrap items-center gap-2 sm:gap-3 pb-4 border-b border-[#F2D9D3]/70">
                {COURSE_TOPIC_FILTERS.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? coursesList.length
                      : cat.id === 'free'
                        ? coursesList.filter((c) => c.price === 0).length
                        : coursesList.filter((c) => c.topic === cat.id).length;
                  const isActive = courseCategoryFilter === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setCourseCategoryFilter(cat.id)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] transition-all cursor-pointer ${
                        isActive
                          ? 'bg-[#0A0317] text-white font-bold shadow-sm'
                          : 'bg-[#FFF8F6] border border-[#F2D9D3] text-[#111827] hover:border-[#D97777] font-medium'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`text-xs font-bold ${isActive ? 'text-[#FF914D]' : 'text-[#C45050]'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Hàng 2: Catalog Toolbar (Chuyển Lưới/Danh sách + Đếm kết quả + Sắp xếp + Tìm kiếm nhanh) */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-xl border border-[#F2D9D3] bg-[#FFF8F6] p-1">
                    <button
                      onClick={() => setCourseViewMode('grid')}
                      title="Xem dạng lưới"
                      className={`p-2 rounded-lg transition-all cursor-pointer ${
                        courseViewMode === 'grid'
                          ? 'bg-white text-[#C45050] shadow-xs'
                          : 'text-[#111827]/70 hover:text-[#111827]'
                      }`}
                    >
                      <LayoutGrid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCourseViewMode('list')}
                      title="Xem dạng danh sách"
                      className={`p-2 rounded-lg transition-all cursor-pointer ${
                        courseViewMode === 'list'
                          ? 'bg-white text-[#C45050] shadow-xs'
                          : 'text-[#111827]/70 hover:text-[#111827]'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>

                  <span className="text-[15px] font-medium text-[#111827]">
                    Hiển thị <strong>{filteredCourses.length}</strong> / {coursesList.length} khóa học
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <select
                    value={courseSort}
                    onChange={(e) => setCourseSort(e.target.value as any)}
                    className="px-3.5 py-2 rounded-xl border border-[#F2D9D3] bg-[#FFF8F6] text-[15px] font-medium text-[#111827] focus:outline-none focus:border-[#C45050] cursor-pointer"
                  >
                    <option value="default">Sắp xếp: Mới nhất</option>
                    <option value="price-asc">Giá: Thấp → Cao</option>
                    <option value="price-desc">Giá: Cao → Thấp</option>
                    <option value="title-asc">Tên A → Z</option>
                  </select>

                  <div className="relative flex items-center bg-[#FFF8F6] border border-[#F2D9D3] rounded-xl px-3 py-2 focus-within:border-[#C45050] sm:w-64">
                    <Search className="w-4 h-4 text-[#C45050] mr-2 shrink-0" />
                    <input
                      type="text"
                      value={searchKeyword}
                      onChange={(e) => setSearchKeyword(e.target.value)}
                      placeholder="Tìm kiếm khóa học..."
                      className="w-full min-w-0 bg-transparent text-[15px] text-[#111827] placeholder-slate-400 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* LƯỚI / DANH SÁCH KHÓA HỌC */}
            {filteredCourses.length === 0 ? (
              <div className="bg-white rounded-3xl border border-dashed border-[#D97777] p-12 text-center space-y-3">
                <p className="text-[18px] font-bold text-[#111827]">
                  Không tìm thấy khóa học phù hợp với từ khóa hoặc bộ lọc đã chọn.
                </p>
                <button
                  onClick={() => {
                    setCourseCategoryFilter('all');
                    setSearchKeyword('');
                    setCourseSort('default');
                  }}
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-sm cursor-pointer"
                >
                  Xem lại toàn bộ {coursesList.length} khóa học
                </button>
              </div>
            ) : (
              <div
                className={
                  courseViewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch'
                    : 'space-y-5'
                }
              >
                {filteredCourses.map((course) => (
                  <CourseStoreCard
                    key={course.id}
                    course={course}
                    viewMode={courseViewMode}
                    onDetail={() => setSelectedCourseForDetail(course)}
                    onEnroll={() => {
                      if (course.price === 0) {
                        handleEnrollFreeCourse(course);
                      } else {
                        handleOpenCheckout(course);
                      }
                    }}
                    onAddToCart={(c) => {
                      handleAddToCart({
                        id: c.id,
                        title: c.title,
                        price: c.price,
                        originalPrice: c.originalPrice,
                        thumbnail: c.thumbnail,
                        categoryLabel: c.categoryLabel || 'KHÓA HỌC THỰC CHIẾN',
                        type: 'course',
                      });
                    }}
                  />
                ))}
              </div>
            )}

            {/* THANH LỢI ÍCH & CAM KẾT 4 TRỤ CỘT (KẾ THỪA TRUST BAR TRANG MẪU) */}
            <CoursesTrustStrip />
          </div>

          {/* MỤC CUỐI CÙNG TRANG KHÓA HỌC: CÂU HỎI THƯỜNG GẶP (FAQ) */}
          <section className="mt-12 pt-14 pb-6 bg-[#FFF8F6] border-t border-[#F2D9D3] relative overflow-hidden">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Giải Đáp Thắc Mắc"
                title="Câu Hỏi Thường Gặp"
                highlight="(FAQ)"
                subtitle="Những băn khoăn phổ biến nhất của học viên."
              />

              <div className="space-y-3.5">
                {(siteSettings?.faqs && siteSettings.faqs.length > 0 ? siteSettings.faqs : FAQ_DATA).map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`bg-white rounded-2xl border overflow-hidden transition-all ${
                        isOpen
                          ? 'border-[#D97777] shadow-[0_12px_32px_-14px_rgba(196,80,80,0.2)]'
                          : 'border-[#F2D9D3] hover:border-[#D97777]/70 shadow-2xs'
                      }`}
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-[18px] sm:text-[20px] text-[#111827] hover:text-[#C45050] transition-colors cursor-pointer leading-snug"
                      >
                        <span className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#FFF0ED] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center text-xs font-black shrink-0">
                            Q{idx + 1}
                          </span>
                          <span>{item.q}</span>
                        </span>
                        <div className="w-8 h-8 rounded-full bg-[#FFF8F6] flex items-center justify-center shrink-0 text-[#C45050]">
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-6 text-[16px] text-[#111827] leading-relaxed font-normal border-t border-[#F2D9D3]/60 pt-3.5 animate-in fade-in duration-200">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {currentTab === 'deals' && (
        <ComboDealsPage
          combos={combosList}
          cartItems={cartItems}
          onAddToCart={(item) => {
            handleAddToCart({
              id: item.id,
              title: item.title,
              price: item.price,
              originalPrice: item.originalPrice,
              thumbnail: item.thumbnail,
              categoryLabel: 'COMBO ƯU ĐÃI',
              type: 'combo' as any,
            });
          }}
          onDirectBuy={(combo) => {
            handleAddToCart({
              id: combo.id,
              title: combo.title,
              price: combo.price,
              originalPrice: combo.originalPrice,
              thumbnail: combo.thumbnail,
              categoryLabel: combo.category || 'COMBO ƯU ĐÃI',
              type: 'combo' as any,
            });
            setCurrentTab('cart');
            setCartStep(1);
            if (typeof window !== 'undefined') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {currentTab === 'ebook' && (
        <EbookPage
          onNavigateTab={setCurrentTab}
          onPurchaseEbook={handleOpenProductPayment}
          onAddToCart={handleAddToCart}
        />
      )}

      {currentTab === 'blog' && (
        <BaoMoiNewsPortal
          selectedPost={selectedBlogPost}
          onSelectPost={setSelectedBlogPost}
          onNavigateTab={setCurrentTab}
          posts={blogPostsList}
        />
      )}

      {/* TAB ĐỒNG HÀNH (GIỮ NGUYÊN BẢN NHƯ CŨ) */}
      {currentTab === 'community' && (
        <div className="bg-[#FFF8F6] min-h-[85vh] py-16">
          <div className="max-w-5xl mx-auto px-4">
            <SectionHeader
              eyebrow="Kết Nối & Giao Lưu"
              title="Cộng Đồng Học Làm Online &"
              highlight="AI Marketing"
              subtitle="Nơi quy tụ hơn 12.500+ học viên, chủ shop và freelancer cùng nhau chia sẻ case study thực chiến, mẫu prompt mới và giải đáp thắc mắc mỗi ngày."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
              {/* Card 1: Nhóm Zalo */}
              <div className="group bg-white rounded-3xl border border-[#F2D9D3] p-8 sm:p-10 shadow-[0_12px_32px_-14px_rgba(124,58,237,0.08)] hover:border-[#FF914D] hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center justify-between space-y-6">
                <div className="flex flex-col items-center">
                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#0068FF] to-[#004dc2] text-white flex items-center justify-center shadow-[0_10px_25px_-5px_rgba(0,104,255,0.4)] border-2 border-white ring-4 ring-[#0068FF]/15 group-hover:scale-105 transition-transform duration-300 mb-5">
                    <svg className="w-10 h-10 sm:w-11 sm:h-11 fill-current" viewBox="0 0 32 32">
                      <path d="M16 3C8.82 3 3 8.15 3 14.5c0 3.73 1.99 7.04 5.09 9.17l-1.32 4.67a.75.75 0 0 0 .93.92l5.44-1.87c.92.21 1.88.32 2.86.32 7.18 0 13-5.15 13-11.5S23.18 3 16 3zm-5.25 15.25a.75.75 0 0 1-.75-.75c0-.25.1-.47.28-.63l3.22-3.62H10.5a.75.75 0 0 1 0-1.5h4a.75.75 0 0 1 .75.75c0 .25-.1.47-.28.63l-3.22 3.62h3.25a.75.75 0 1 1 0 1.5h-4.25zm6.5 0a.75.75 0 0 1-.75-.75v-5a.75.75 0 0 1 1.5 0v4.25h2a.75.75 0 0 1 0 1.5h-2.75zm5.75 0a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5zm0-1.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5z"/>
                    </svg>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-[#111827] leading-snug mb-3">
                    Nhóm Zalo Học Tập Và Trao Đổi Thực Chiến
                  </h3>
                  <p className="text-slate-600 text-[15px] sm:text-[16px] leading-relaxed max-w-md">
                    Nhận thông báo cập nhật công cụ AI mới nhất, được Huệ Nguyễn và các trợ giảng hỗ trợ kỹ thuật trực tiếp khi làm video hoặc kịch bản.
                  </p>
                </div>
                <a
                  href="https://zalo.me/g/wersug423"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:from-[#ff8133] hover:to-[#b33e3e] text-white font-bold px-7 py-3.5 rounded-full text-sm sm:text-base transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                >
                  <span>Tham Gia Nhóm Zalo VIP</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              {/* Card 2: Group Facebook */}
              <div className="group bg-white rounded-3xl border border-[#F2D9D3] p-8 sm:p-10 shadow-[0_12px_32px_-14px_rgba(124,58,237,0.08)] hover:border-[#FF914D] hover:shadow-xl transition-all duration-300 flex flex-col items-center text-center justify-between space-y-6">
                <div className="flex flex-col items-center">
                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-[#1877F2] to-[#0d59c2] text-white flex items-center justify-center shadow-[0_10px_25px_-5px_rgba(24,119,242,0.4)] border-2 border-white ring-4 ring-[#1877F2]/15 group-hover:scale-105 transition-transform duration-300 mb-5">
                    <svg className="w-9 h-9 sm:w-10 sm:h-10 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black text-[#111827] leading-snug mb-3">
                    Group Facebook: AI Cho Chủ Shop &amp; Creator
                  </h3>
                  <p className="text-slate-600 text-[15px] sm:text-[16px] leading-relaxed max-w-md">
                    Nơi đăng tải các bài phân tích sâu, chữa kênh TikTok, nhận xét video của học viên và kho tài liệu Ebook, Template miễn phí.
                  </p>
                </div>
                <a
                  href={siteSettings.general?.social?.facebook || 'https://www.facebook.com/coach.hue.nguyen/'}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-7 py-3.5 rounded-full text-sm sm:text-base transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                >
                  <span>Tham Gia Group Facebook</span>
                  <ExternalLink className="w-4 h-4 text-[#FF914D]" />
                </a>
              </div>
            </div>

            {/* ================================================================= */}
            {/* BÀI VIẾT TÌM ĐỐI TÁC: CÙNG NHAU PHÁT TRIỂN                      */}
            {/* ================================================================= */}
            <article className="bg-white rounded-3xl border border-[#F2D9D3] shadow-[0_20px_50px_-20px_rgba(255,145,77,0.12)] p-6 sm:p-10 md:p-14 overflow-hidden relative">
              {/* Subtle Ambient Background Gradients */}
              <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-gradient-to-br from-[#FF914D]/10 to-[#C45050]/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 bg-gradient-to-tr from-blue-500/10 to-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 space-y-10">
                {/* Header & Tiêu đề bài viết */}
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF0ED] border border-[#F2D9D3] text-[#C45050] font-bold text-xs sm:text-sm tracking-wide uppercase shadow-sm">
                    <span>🤝 HỢP TÁC ĐỒNG HÀNH • TRAINER, GIẢNG VIÊN & DIỄN GIẢ</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#111827] tracking-tight leading-tight">
                    CÙNG NHAU <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">PHÁT TRIỂN</span>
                  </h2>
                  <div className="w-20 h-1.5 bg-gradient-to-r from-[#FF914D] to-[#C45050] rounded-full mx-auto" />
                </div>

                {/* Đoạn mở đầu */}
                <div className="space-y-4 text-slate-700 text-base sm:text-lg leading-relaxed max-w-4xl mx-auto">
                  <div className="bg-[#FFF8F6] p-5 sm:p-6 rounded-2xl border-l-4 border-[#FF914D] text-slate-800 font-medium">
                    Trong thời đại chuyển đổi số, việc học tập không còn bị giới hạn bởi thời gian, khoảng cách hay không gian lớp học. Bất kỳ ai cũng có thể tiếp cận tri thức, nâng cao năng lực và phát triển bản thân ngay tại nhà.
                  </div>
                  <p>
                    <strong className="text-slate-900 font-bold">HỌC LÀM ONLINE</strong> là nền tảng website học trực tuyến được xây dựng với mong muốn mang đến cho học viên một môi trường học tập dễ dàng, thuận tiện và linh hoạt. Học mọi lúc, mọi nơi, chủ động thời gian và lựa chọn những chương trình đào tạo phù hợp với nhu cầu của mình.
                  </p>
                </div>

                {/* Đối tượng tìm kiếm và kết nối */}
                <div className="space-y-4 max-w-4xl mx-auto">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                    <span>Với định hướng xây dựng hệ sinh thái đào tạo trực tuyến đa lĩnh vực, chúng tôi mong muốn tìm kiếm và kết nối với:</span>
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#FFFBF9] border border-[#F2D9D3]/80 hover:border-[#FF914D] transition-all">
                      <span className="text-xl shrink-0 mt-0.5">🔹</span>
                      <span className="text-slate-800 text-base font-semibold leading-relaxed">
                        Các Trainer, Coach, chuyên gia, diễn giả và nhà đào tạo.
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#FFFBF9] border border-[#F2D9D3]/80 hover:border-[#FF914D] transition-all">
                      <span className="text-xl shrink-0 mt-0.5">🔹</span>
                      <span className="text-slate-800 text-base font-semibold leading-relaxed">
                        Các thầy cô giáo, giảng viên có mong muốn mở rộng phạm vi giảng dạy.
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#FFFBF9] border border-[#F2D9D3]/80 hover:border-[#FF914D] transition-all">
                      <span className="text-xl shrink-0 mt-0.5">🔹</span>
                      <span className="text-slate-800 text-base font-semibold leading-relaxed">
                        Các chủ doanh nghiệp, cá nhân đang sở hữu những sản phẩm, dịch vụ có thể đóng gói thành chương trình đào tạo trực tuyến.
                      </span>
                    </div>

                    <div className="flex items-start gap-3.5 p-4 sm:p-5 rounded-2xl bg-[#FFFBF9] border border-[#F2D9D3]/80 hover:border-[#FF914D] transition-all">
                      <span className="text-xl shrink-0 mt-0.5">🔹</span>
                      <span className="text-slate-800 text-base font-semibold leading-relaxed">
                        Những người có kiến thức, kinh nghiệm, kỹ năng thực tiễn và mong muốn chia sẻ giá trị tới cộng đồng.
                      </span>
                    </div>
                  </div>
                </div>

                {/* Khi hợp tác cùng Học Làm Online */}
                <div className="space-y-4 max-w-4xl mx-auto">
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                    Khi hợp tác cùng HỌC LÀM ONLINE, chúng ta có thể cùng nhau:
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-1">
                    {[
                      'Chuyển hóa kiến thức, kinh nghiệm thành các sản phẩm đào tạo số.',
                      'Xây dựng và phát triển các khóa học trực tuyến chuyên nghiệp.',
                      'Mở rộng phạm vi tiếp cận học viên, không giới hạn địa lý.',
                      'Phát triển thương hiệu cá nhân và nâng cao vị thế chuyên gia.',
                      'Tạo thêm nguồn doanh thu từ chính kiến thức và kinh nghiệm của mình.',
                      'Xây dựng cộng đồng học tập và phát triển bền vững.'
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        className="p-5 rounded-2xl bg-white border border-[#F2D9D3] hover:border-[#FF914D] shadow-sm hover:shadow-md transition-all flex items-start gap-3"
                      >
                        <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                        <p className="text-slate-800 font-medium text-sm sm:text-base leading-relaxed">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Philosophy Quote Box - Tone màu ấm áp, thân thiện, đồng bộ thương hiệu */}
                <div className="max-w-4xl mx-auto rounded-3xl bg-gradient-to-br from-[#FFF5F2] via-[#FFF0ED] to-[#FFEBE5] border-2 border-[#FADCD5] p-7 sm:p-10 shadow-[0_12px_36px_-12px_rgba(255,145,77,0.18)] relative overflow-hidden">
                  <div className="absolute -top-10 -right-10 w-44 h-44 bg-gradient-to-br from-[#FF914D]/20 to-[#C45050]/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="relative z-10 space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF914D] to-[#C45050] text-white flex items-center justify-center font-serif text-3xl font-bold shadow-md shadow-orange-500/20">
                      “
                    </div>
                    <blockquote className="text-xl sm:text-2xl md:text-3xl font-black text-[#111827] leading-snug tracking-tight">
                      Bạn có chuyên môn, chúng tôi có nền tảng. Cùng nhau, chúng ta có thể đưa những giá trị tri thức đến với nhiều người hơn.
                    </blockquote>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed font-medium pt-1">
                      Chúng tôi tin rằng mỗi người đều có những kiến thức, kinh nghiệm và giá trị riêng đáng được lan tỏa. Thay vì chỉ giới hạn trong những lớp học trực tiếp, hãy để công nghệ giúp bạn nhân rộng giá trị, tiếp cận hàng nghìn học viên và tạo ra nhiều cơ hội phát triển mới.
                    </p>
                  </div>
                </div>

                {/* Closing Invitation & CTA */}
                <div className="text-center max-w-3xl mx-auto space-y-6 pt-2">
                  <div className="p-5 sm:p-6 rounded-2xl bg-[#FFF0ED] border border-[#F2D9D3]">
                    <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                      🤝 <strong className="text-[#C45050]">HỌC LÀM ONLINE</strong> trân trọng mời các chuyên gia, nhà đào tạo, giảng viên và đối tác cùng kết nối, hợp tác và phát triển hệ sinh thái giáo dục trực tuyến.
                    </p>
                    <p className="text-slate-700 text-sm sm:text-base font-semibold mt-2">
                      Hãy liên hệ với chúng tôi để cùng trao đổi về những cơ hội hợp tác!
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                    <a
                      href="https://zalo.me/g/wersug423"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-7 py-3.5 rounded-full text-sm sm:text-base transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                      <span>Tham Gia Nhóm Zalo Đối Tác</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    <a
                      href={siteSettings.general?.social?.facebook || 'https://www.facebook.com/coach.hue.nguyen/'}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-7 py-3.5 rounded-full text-sm sm:text-base transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                      <span>Nhắn Tin Qua Facebook</span>
                      <ExternalLink className="w-4 h-4 text-[#FF914D]" />
                    </a>
                  </div>

                  <div className="pt-4 border-t border-slate-200">
                    <p className="text-base sm:text-lg font-black text-slate-900 tracking-wide">
                      HỌC LÀM ONLINE – <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">Số hóa tri thức, nhân rộng giá trị, kiến tạo tương lai.</span>
                    </p>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3.12. TRANG GIỚI THIỆU CHUYÊN GIA HUỆ NGUYỄN (TÁCH RIÊNG THEO YÊU CẦU)   */}
      {/* ========================================================================= */}
      {currentTab === 'about' && (
        <div className="bg-[#FFF8F6] min-h-[85vh]">
          <ExpertTrainerHueNguyenPage />
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3.8. TRANG GIỎ HÀNG & THANH TOÁN (100% THEO ẢNH MẪU THAM CHIẾU)          */}
      {/* ========================================================================= */}
      {currentTab === 'cart' && (
        <div className="bg-[#FFF0ED] min-h-[90vh] py-6 sm:py-10">
          {/* TOP STEPPER BAR (4 BƯỚC) */}
          <div className="max-w-6xl mx-auto px-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mb-6 font-medium">
              <button
                onClick={() => setCurrentTab('home')}
                className="hover:text-indigo-600 transition-colors cursor-pointer"
              >
                Trang chủ
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-900 font-bold">Giỏ hàng</span>
            </div>

            {/* Stepper with 4 Steps - Chỉ hiển thị khi có sản phẩm trong giỏ */}
            {cartItems.length > 0 && (
              <div className="max-w-3xl mx-auto mb-8 sm:mb-12">
                <div className="flex items-center justify-between relative">
                  {/* Step 1: Giỏ hàng */}
                  <div
                    onClick={() => cartItems.length > 0 && setCartStep(1)}
                    className="flex flex-col items-center relative z-10 cursor-pointer group"
                  >
                    <div
                      className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-black text-sm sm:text-base transition-all shadow-sm ${
                        cartStep === 1
                          ? 'bg-[#D4A03D] text-slate-950 ring-4 ring-amber-200/50'
                          : cartStep > 1
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {cartStep > 1 ? <Check className="w-5 h-5 stroke-[3]" /> : '1'}
                    </div>
                    <span
                      className={`mt-2 text-xs sm:text-sm font-bold transition-colors ${
                        cartStep === 1 ? 'text-slate-900 font-extrabold' : 'text-slate-500'
                      }`}
                    >
                      Giỏ hàng
                    </span>
                  </div>

                  {/* Line 1-2 */}
                  <div
                    className={`flex-1 h-0.5 mx-2 sm:mx-4 transition-colors ${
                      cartStep >= 2 ? 'bg-emerald-400' : 'bg-slate-200'
                    }`}
                  />

                  {/* Step 2: Điền thông tin */}
                  <div
                    onClick={() => cartItems.length > 0 && cartStep > 2 && setCartStep(2)}
                    className={`flex flex-col items-center relative z-10 ${
                      cartStep >= 2 ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-black text-sm sm:text-base transition-all shadow-sm ${
                        cartStep === 2
                          ? 'bg-[#D4A03D] text-slate-950 ring-4 ring-amber-200/50'
                          : cartStep > 2
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {cartStep > 2 ? <Check className="w-5 h-5 stroke-[3]" /> : '2'}
                    </div>
                    <span
                      className={`mt-2 text-xs sm:text-sm font-bold transition-colors ${
                        cartStep === 2 ? 'text-slate-900 font-extrabold' : 'text-slate-500'
                      }`}
                    >
                      Điền thông tin
                    </span>
                  </div>

                  {/* Line 2-3 */}
                  <div
                    className={`flex-1 h-0.5 mx-2 sm:mx-4 transition-colors ${
                      cartStep >= 3 ? 'bg-emerald-400' : 'bg-slate-200'
                    }`}
                  />

                  {/* Step 3: Thanh toán */}
                  <div
                    onClick={() => cartStep === 4 && setCartStep(3)}
                    className={`flex flex-col items-center relative z-10 ${
                      cartStep >= 3 ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-black text-sm sm:text-base transition-all shadow-sm ${
                        cartStep === 3
                          ? 'bg-[#D4A03D] text-slate-950 ring-4 ring-amber-200/50'
                          : cartStep > 3
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {cartStep > 3 ? <Check className="w-5 h-5 stroke-[3]" /> : '3'}
                    </div>
                    <span
                      className={`mt-2 text-xs sm:text-sm font-bold transition-colors ${
                        cartStep === 3 ? 'text-slate-900 font-extrabold' : 'text-slate-500'
                      }`}
                    >
                      Thanh toán
                    </span>
                  </div>

                  {/* Line 3-4 */}
                  <div
                    className={`flex-1 h-0.5 mx-2 sm:mx-4 transition-colors ${
                      cartStep === 4 ? 'bg-emerald-400' : 'bg-slate-200'
                    }`}
                  />

                  {/* Step 4: Nhận khóa học */}
                  <div className="flex flex-col items-center relative z-10 cursor-default">
                    <div
                      className={`w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-black text-sm sm:text-base transition-all shadow-sm ${
                        cartStep === 4
                          ? 'bg-emerald-500 text-white ring-4 ring-emerald-200/50'
                          : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      {cartStep === 4 ? <Check className="w-5 h-5 stroke-[3]" /> : '4'}
                    </div>
                    <span
                      className={`mt-2 text-xs sm:text-sm font-bold transition-colors ${
                        cartStep === 4 ? 'text-emerald-700 font-extrabold' : 'text-slate-500'
                      }`}
                    >
                      Nhận khóa học
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ==================== BƯỚC 1: XEM GIỎ HÀNG ==================== */}
          {cartStep === 1 && (
            <div className="max-w-6xl mx-auto px-4 pb-12">
              {cartItems.length === 0 ? (
                /* GIAO DIỆN KHI GIỎ HÀNG TRỐNG: CHỈ HIỆN 1 KHỐI CARD THÔNG BÁO DUY NHẤT */
                <div className="max-w-2xl mx-auto bg-white rounded-3xl p-10 sm:p-14 border border-slate-200/90 shadow-sm text-center my-6 sm:my-10">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#FFF9EE] text-amber-500 flex items-center justify-center mx-auto mb-6 border border-amber-100">
                    <ShoppingCart className="w-8 h-8 sm:w-10 sm:h-10 text-[#F59E0B]" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-3 tracking-tight">
                    Giỏ hàng của bạn đang trống
                  </h2>
                  <p className="text-sm sm:text-base text-slate-500 max-w-md mx-auto leading-relaxed mb-8 font-medium">
                    Hãy chọn cho mình các khóa học, bộ SKILL hoặc công cụ AI tự động để bắt đầu học và thực chiến ngay hôm nay.
                  </p>
                  <button
                    onClick={() => setCurrentTab('courses')}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 active:scale-[0.98] text-white font-bold px-8 py-3.5 rounded-full text-sm sm:text-base transition-all cursor-pointer shadow-md shadow-orange-500/20"
                  >
                    <span>Xem danh sách khóa học</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    {/* CỘT TRÁI: LỰA CHỌN CỦA BẠN (7 cols) */}
                    <div className="lg:col-span-7 space-y-6">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#B45309]">
                          LỰA CHỌN CỦA BẠN
                        </span>
                        <div className="flex items-center justify-between mt-1">
                          <div>
                            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
                              Khóa học đã chọn
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                              {cartItems.length} khóa học · Truy cập trọn đời
                            </p>
                          </div>
                          {cartItems.length > 0 && (
                            <button
                              onClick={handleClearCart}
                              className="text-xs sm:text-sm font-semibold text-slate-400 hover:text-rose-500 flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Xóa tất cả</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Danh sách sản phẩm trong giỏ */}
                      <div className="space-y-4">
                        {cartItems.map((item) => (
                          <div
                            key={item.id}
                            className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-4 relative transition-all hover:border-amber-300"
                          >
                            {/* Thumbnail */}
                            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 border border-slate-100 shadow-xs bg-slate-100">
                              <img
                                src={item.thumbnail}
                                alt={item.title}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 pr-8 sm:pr-0">
                              <div className="flex items-center gap-1.5 text-[11px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200/80 w-fit px-2 py-0.5 rounded-md uppercase tracking-wider mb-1.5">
                                <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                                <span>{item.categoryLabel || 'KHÓA HỌC TRỌN ĐỜI'}</span>
                              </div>

                              <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug line-clamp-2">
                                {item.title}
                              </h3>

                              <div className="flex items-baseline gap-2.5 mt-2 flex-wrap">
                                <span className="text-xl sm:text-2xl font-black text-[#D97706]">
                                  {item.price.toLocaleString('vi-VN')} đ
                                </span>
                                {item.originalPrice > item.price && (
                                  <span className="text-xs sm:text-sm font-semibold text-slate-400 line-through">
                                    {item.originalPrice.toLocaleString('vi-VN')} đ
                                  </span>
                                )}
                                {item.discountPercent && (
                                  <span className="text-[11px] font-black text-rose-600 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full">
                                    -{item.discountPercent}%
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Delete button */}
                            <button
                              onClick={() => handleRemoveCartItem(item.id)}
                              className="absolute top-4 right-4 sm:static sm:ml-auto w-9 h-9 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-500 flex items-center justify-center transition-all cursor-pointer shrink-0 border border-rose-100"
                              title="Xóa khóa học khỏi giỏ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      {/* Link quay lại */}
                      <div className="pt-2">
                        <button
                          onClick={() => setCurrentTab('courses')}
                          className="text-xs sm:text-sm font-bold text-slate-600 hover:text-indigo-600 flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Tiếp tục chọn khóa học</span>
                        </button>
                      </div>
                    </div>

                    {/* CỘT PHẢI: TÓM TẮT THANH TOÁN (Dark Card 5 cols) */}
                    <div className="lg:col-span-5">
                      <div className="bg-[#130E22] text-white rounded-3xl p-6 sm:p-7 border border-white/10 shadow-2xl relative overflow-hidden">
                        {/* Header */}
                        <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-white/10">
                          <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 border border-amber-400/30">
                            <ReceiptText className="w-5 h-5" />
                          </div>
                          <div>
                            <h2 className="text-lg font-extrabold text-white">Tóm tắt thanh toán</h2>
                            <p className="text-xs text-slate-400">Kiểm tra trước khi tiếp tục</p>
                          </div>
                        </div>

                        {/* Ô nhập mã giảm giá */}
                        <div className="mb-5 bg-white/5 rounded-2xl p-3 border border-white/10">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={cartVoucherCode}
                              onChange={(e) => setCartVoucherCode(e.target.value)}
                              placeholder="Nhập mã ưu đãi (VD: KHAITRUONG)"
                              className="flex-1 bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-hidden focus:ring-1 focus:ring-amber-400 uppercase font-semibold"
                            />
                            <button
                              type="button"
                              onClick={handleApplyVoucher}
                              className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:brightness-110 text-slate-950 text-xs font-black rounded-xl transition-all cursor-pointer whitespace-nowrap shadow-xs"
                            >
                              Áp dụng
                            </button>
                          </div>
                          {cartVoucherApplied && (
                            <div className="mt-2 text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" />
                              <span>Đã áp dụng mã {cartVoucherCode.toUpperCase()} (Giảm {Math.round(cartVoucherRate * 100)}%)</span>
                            </div>
                          )}
                        </div>

                        {/* Chi tiết giá */}
                        <div className="space-y-3 text-sm">
                          <div className="flex items-center justify-between text-slate-300">
                            <span>Giá gốc</span>
                            <span className="font-bold text-white">
                              {cartTotalOriginal.toLocaleString('vi-VN')} đ
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-emerald-400 font-semibold">
                            <span>Ưu đãi khóa học</span>
                            <span className="font-bold">
                              -{cartCourseDiscount.toLocaleString('vi-VN')} đ
                            </span>
                          </div>

                          {cartVoucherApplied && (
                            <div className="flex items-center justify-between text-amber-400 font-semibold">
                              <span>Mã giảm giá ({cartVoucherCode.toUpperCase()})</span>
                              <span className="font-bold">
                                -{cartVoucherDiscountAmount.toLocaleString('vi-VN')} đ
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="border-t border-white/10 my-4" />

                        {/* Tổng thanh toán */}
                        <div className="flex items-baseline justify-between mb-5">
                          <span className="text-sm sm:text-base font-bold text-white">Tổng thanh toán</span>
                          <span className="text-2xl sm:text-3xl font-black text-amber-400 tracking-tight">
                            {cartFinalTotal.toLocaleString('vi-VN')} đ
                          </span>
                        </div>

                        {/* CTA Thanh Toán Button */}
                        <button
                          onClick={handleProceedToStep2}
                          className="w-full py-4 px-6 rounded-2xl bg-[#D4A03D] hover:bg-[#c39134] active:scale-[0.99] text-slate-950 font-black text-base sm:text-lg flex items-center justify-center gap-2 shadow-[0_10px_25px_-5px_rgba(212,160,61,0.45)] transition-all cursor-pointer"
                        >
                          <span>Thanh toán {cartFinalTotal.toLocaleString('vi-VN')} đ</span>
                          <ArrowRight className="w-5 h-5" />
                        </button>

                        {/* Ghi chú an toàn */}
                        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 mt-3 font-medium">
                          <Lock className="w-3.5 h-3.5 text-amber-400" />
                          <span>Thanh toán chuyển khoản an toàn</span>
                        </div>

                        {/* Banner tiết kiệm */}
                        <div className="mt-4 py-2.5 px-4 rounded-xl bg-white/5 border border-white/5 text-center">
                          <span className="text-xs font-semibold text-amber-300">
                            Bạn đang tiết kiệm {cartTotalSavings.toLocaleString('vi-VN')} đ ({cartSavingsPercent}%)
                          </span>
                        </div>

                        {/* 3 Cam kết dưới đáy card */}
                        <div className="grid grid-cols-3 gap-2 pt-5 mt-5 border-t border-white/10 text-center">
                          <div>
                            <div className="flex justify-center mb-1">
                              <Zap className="w-4 h-4 text-amber-400" />
                            </div>
                            <div className="font-bold text-xs text-white">Nhận File</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">Ngay sau duyệt</div>
                          </div>
                          <div>
                            <div className="flex justify-center mb-1">
                              <ShieldCheck className="w-4 h-4 text-emerald-400" />
                            </div>
                            <div className="font-bold text-xs text-white">Trọn đời</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">Xem không giới hạn</div>
                          </div>
                          <div>
                            <div className="flex justify-center mb-1">
                              <Headphones className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div className="font-bold text-xs text-white">Hỗ trợ</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">8h-18h</div>
                          </div>
                        </div>

                        {/* Zalo contact */}
                        <div className="mt-5 pt-3 border-t border-white/5 text-center">
                          <a
                            href="https://zalo.me/0975949538"
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-400 transition-colors"
                          >
                            <Headphones className="w-3.5 h-3.5 text-amber-400" />
                            <span>Cần tư vấn? Nhắn Zalo 0975 949 538</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* KHỐI DƯỚI CÙNG: SAU KHI BẤM THANH TOÁN (100% THEO ẢNH THAM CHIẾU) */}
                  <div className="mt-12 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm max-w-5xl mx-auto text-center">
                    <span className="text-[11px] font-black uppercase tracking-widest text-[#B45309]">
                      SAU KHI BẤM THANH TOÁN
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                      Nhận khóa học trong 3 bước rõ ràng
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl mx-auto">
                      Không cần đăng ký trước. Tài khoản được tạo tự động theo email để bạn xem lại khóa học bất cứ lúc nào.
                    </p>

                    {/* 3 Thẻ Bước */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center mt-6">
                      {/* Bước 1 */}
                      <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/60 flex items-center gap-3.5 text-left">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                          <ReceiptText className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">1. Gửi thông tin</h4>
                          <p className="text-xs text-slate-500 mt-0.5">Điền email, số điện thoại và tạo đơn</p>
                        </div>
                      </div>

                      {/* Bước 2 */}
                      <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/60 flex items-center gap-3.5 text-left">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                          <QrCode className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">2. Chuyển khoản</h4>
                          <p className="text-xs text-slate-500 mt-0.5">Quét QR với đúng nội dung đơn hàng</p>
                        </div>
                      </div>

                      {/* Bước 3 */}
                      <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/60 flex items-center gap-3.5 text-left">
                        <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 border border-amber-200">
                          <Mail className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">3. Nhận khóa học</h4>
                          <p className="text-xs text-slate-500 mt-0.5">Link Drive được gửi qua email hoặc Zalo</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ==================== BƯỚC 2: ĐIỀN THÔNG TIN NGƯỜI NHẬN ==================== */}
          {cartStep === 2 && (
            <div className="max-w-4xl mx-auto px-4 pb-12">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm space-y-6">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-widest text-[#B45309]">
                      BƯỚC 2 / 4
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                      Thông tin nhận khóa học & Drive
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      Vui lòng nhập chính xác Email và Số điện thoại/Zalo để hệ thống kích hoạt quyền truy cập trọn đời và gửi link Drive tự động.
                    </p>
                  </div>

                  <form onSubmit={handleProceedToPayment} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Họ và tên của bạn <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={cartBuyerName}
                        onChange={(e) => setCartBuyerName(e.target.value)}
                        placeholder="Ví dụ: Nguyễn Văn An"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#FF914D] font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Số điện thoại / Zalo <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={cartBuyerPhone}
                        onChange={(e) => setCartBuyerPhone(e.target.value)}
                        placeholder="Ví dụ: 0975 949 538"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#FF914D] font-medium"
                      />
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        Đội ngũ trợ giảng sẽ liên hệ qua Zalo này để duyệt link Google Drive và hỗ trợ bạn.
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Email nhận link Google Drive <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={cartBuyerEmail}
                        onChange={(e) => setCartBuyerEmail(e.target.value)}
                        placeholder="Ví dụ: hocvien@gmail.com"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#FF914D] font-medium"
                      />
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        Link xem video và tài liệu full trọn đời sẽ được share trực tiếp vào Gmail này.
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                        Ghi chú thêm (tùy chọn)
                      </label>
                      <textarea
                        rows={2}
                        value={cartBuyerNote}
                        onChange={(e) => setCartBuyerNote(e.target.value)}
                        placeholder="Nội dung cần hỗ trợ thêm hoặc thời gian tiện nghe điện thoại..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#FF914D] font-medium"
                      />
                    </div>

                    <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setCartStep(1)}
                        className="px-5 py-3 rounded-xl border border-slate-300 text-slate-600 font-bold text-xs sm:text-sm hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Quay lại giỏ hàng</span>
                      </button>

                      <button
                        type="submit"
                        disabled={cartIsCreatingOrder}
                        className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-105 disabled:opacity-70 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                      >
                        <span>{cartIsCreatingOrder ? 'Đang khởi tạo đơn hàng...' : 'Tiếp tục thanh toán VietQR'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right side summary */}
                <div className="md:col-span-5 bg-[#130E22] text-white rounded-3xl p-6 border border-white/10 shadow-xl space-y-4">
                  <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                    <ReceiptText className="w-5 h-5 text-amber-400" />
                    <div>
                      <h3 className="font-bold text-sm text-white">Đơn hàng của bạn</h3>
                      <p className="text-xs text-slate-400">{cartItems.length} khóa học / công cụ</p>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-xs">
                        <img src={item.thumbnail} alt={item.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-white truncate">{item.title}</p>
                          <p className="text-amber-400 font-extrabold mt-0.5">{item.price.toLocaleString('vi-VN')} đ</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/10 pt-3 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span>Giá gốc:</span>
                      <span>{cartTotalOriginal.toLocaleString('vi-VN')} đ</span>
                    </div>
                    <div className="flex justify-between text-emerald-400 font-bold">
                      <span>Ưu đãi:</span>
                      <span>-{cartCourseDiscount.toLocaleString('vi-VN')} đ</span>
                    </div>
                    {cartVoucherApplied && (
                      <div className="flex justify-between text-amber-400 font-bold">
                        <span>Giảm giá ({cartVoucherCode}):</span>
                        <span>-{cartVoucherDiscountAmount.toLocaleString('vi-VN')} đ</span>
                      </div>
                    )}
                    <div className="border-t border-white/10 pt-2 flex justify-between text-base font-black text-amber-400">
                      <span>Tổng thanh toán:</span>
                      <span>{cartFinalTotal.toLocaleString('vi-VN')} đ</span>
                    </div>
                  </div>

                  <div className="p-3 bg-white/5 rounded-xl border border-white/5 text-[11px] text-slate-300 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Cam kết bảo mật 100%. Nhận link Drive sau 30s xác nhận thanh toán.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== BƯỚC 3: QUÉT MÃ VIETQR TỰ ĐỘNG ==================== */}
          {cartStep === 3 && (
            <div className="max-w-4xl mx-auto px-4 pb-12">
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xl">
                <div className="text-center max-w-xl mx-auto mb-8">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider mb-2 border border-emerald-200">
                    <Zap className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tự Động Kích Hoạt Qua VietQR 24/7</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                    Quét mã QR để hoàn tất thanh toán
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-1">
                    Mở app ngân hàng bất kỳ (Vietcombank, MB, Techcombank, VPBank, MoMo...) và quét mã QR. Hệ thống sẽ nhận diện đơn hàng #{cartOrderCode} và cấp quyền tự động.
                  </p>

                  {/* Countdown Timer */}
                  <div className="mt-4 inline-flex items-center gap-2 bg-amber-50 text-amber-800 px-4 py-1.5 rounded-full text-xs font-bold border border-amber-200">
                    <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                    <span>
                      Thời gian giữ đơn: {Math.floor(cartTimer / 60).toString().padStart(2, '0')}:{(cartTimer % 60).toString().padStart(2, '0')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                  {/* Cột Trái: Ảnh VietQR */}
                  <div className="md:col-span-5 flex flex-col items-center">
                    <div className="p-4 bg-white rounded-3xl border-2 border-indigo-500/30 shadow-xl relative group">
                      <img
                        src={cartQrUrl || getVietQRUrl(cartFinalTotal, cartOrderCode)}
                        alt="Mã VietQR thanh toán"
                        className="w-56 sm:w-64 h-56 sm:h-64 object-contain"
                      />
                      <div className="text-center mt-2">
                        <span className="text-[11px] font-bold text-slate-400">Quét bằng mọi ứng dụng ngân hàng</span>
                      </div>
                    </div>
                  </div>

                  {/* Cột Phải: Thông tin chuyển khoản chi tiết */}
                  <div className="md:col-span-7 space-y-4">
                    {/* THÔNG TIN HỌC VIÊN ĐÃ NHẬP Ở BƯỚC 2 */}
                    <div className="bg-amber-50/50 rounded-2xl p-4 sm:p-5 border border-amber-200/80 space-y-2.5">
                      <div className="flex items-center justify-between pb-2 border-b border-amber-200/60">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span className="text-xs font-black uppercase text-slate-800 tracking-wider">
                            Thông tin nhận khóa học &amp; Drive
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCartStep(2)}
                          className="text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Sửa thông tin</span>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-500 font-medium">Họ và tên:</span>{' '}
                          <strong className="text-slate-900">{cartBuyerName || 'Học viên'}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 font-medium">Số điện thoại / Zalo:</span>{' '}
                          <strong className="text-slate-900 font-mono">{cartBuyerPhone || '---'}</strong>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-500 font-medium">Email nhận link Drive:</span>{' '}
                          <strong className="text-indigo-600 font-mono">{cartBuyerEmail || '---'}</strong>
                        </div>
                        {cartBuyerNote && (
                          <div className="sm:col-span-2">
                            <span className="text-slate-500 font-medium">Ghi chú:</span>{' '}
                            <span className="text-slate-700 italic">{cartBuyerNote}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="text-xs font-semibold text-slate-500">Ngân hàng:</span>
                        <span className="text-xs font-bold text-slate-900">{BANK_INFO.bankName}</span>
                      </div>

                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="text-xs font-semibold text-slate-500">Chủ tài khoản:</span>
                        <span className="text-xs font-black text-slate-900 uppercase">{BANK_INFO.accountHolder}</span>
                      </div>

                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="text-xs font-semibold text-slate-500">Số tài khoản:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-indigo-700 font-mono">{BANK_INFO.accountNumber}</span>
                          <button
                            type="button"
                            onClick={() => copyCartText(BANK_INFO.accountNumber, 'stk')}
                            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{cartCopiedSTK ? 'Đã chép' : 'Chép'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <span className="text-xs font-semibold text-slate-500">Số tiền:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-[#D97706] font-mono">
                            {cartFinalTotal.toLocaleString('vi-VN')} đ
                          </span>
                          <button
                            type="button"
                            onClick={() => copyCartText(cartFinalTotal.toString(), 'amount')}
                            className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{cartCopiedAmount ? 'Đã chép' : 'Chép'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">Nội dung chuyển khoản:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-black text-rose-600 font-mono bg-rose-50 px-2 py-0.5 rounded-md border border-rose-200">
                            {cartOrderCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyCartText(cartOrderCode, 'memo')}
                            className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{cartCopiedMemo ? 'Đã chép' : 'Chép'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
                      💡 <strong>Lưu ý:</strong> Vui lòng giữ nguyên nội dung chuyển khoản <strong>{cartOrderCode}</strong> để hệ thống tự động kích hoạt tài khoản ngay sau khi chuyển.
                    </div>

                    {/* Thông báo đối soát nếu bấm xác nhận khi giao dịch chưa về */}
                    {cartPaymentError && (
                      <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 space-y-2.5 animate-in fade-in">
                        <div className="flex items-start gap-2.5 text-xs sm:text-sm font-bold leading-relaxed">
                          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                          <span>{cartPaymentError}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pl-6">
                          <a
                            href="https://zalo.me/0975949538"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Nhắn Zalo Hỗ Trợ: 0975949538</span>
                          </a>
                          <a
                            href="tel:0975949538"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-rose-300 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>Gọi Hotline: 0975949538</span>
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setCartPaymentError(null);
                          setCartStep(2);
                        }}
                        className="px-4 py-3 rounded-xl border border-slate-300 text-slate-600 font-bold text-xs hover:bg-slate-50 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Sửa thông tin</span>
                      </button>

                      <button
                        type="button"
                        disabled={cartIsVerifyingPayment}
                        onClick={handleVerifyCartPayment}
                        className="flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 disabled:opacity-70 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-all"
                      >
                        <CheckCircle2 className="w-5 h-5" />
                        <span>{cartIsVerifyingPayment ? 'Đang đối soát giao dịch...' : 'Xác nhận Chuyển Khoản'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== BƯỚC 4: NHẬN KHÓA HỌC & LINK DRIVE ==================== */}
          {cartStep === 4 && (
            <div className="max-w-3xl mx-auto px-4 pb-16">
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/90 shadow-2xl text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner animate-bounce">
                  <CheckCircle2 className="w-12 h-12 stroke-[2.5]" />
                </div>

                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    ĐÃ XÁC NHẬN ĐƠN HÀNG #{cartOrderCode}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-3">
                    🎉 Chuyển khoản Thành Công!
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-lg mx-auto leading-relaxed">
                    Chúc mừng bạn đã gia nhập cộng đồng học viên thực chiến tại <strong>HoclamOnline.com</strong>. Khóa học và toàn bộ tài nguyên trọn đời đã được cấp quyền truy cập.
                  </p>
                </div>

                {/* Khung tóm tắt sản phẩm đã kích hoạt */}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-left space-y-3">
                  <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider">
                    Sản phẩm đã sở hữu:
                  </h4>
                  {(cartCompletedItems.length > 0 ? cartCompletedItems : cartItems).map((item) => (
                    <div key={item.id} className="flex items-center gap-3.5 bg-white p-3 rounded-xl border border-slate-100">
                      <img src={item.thumbnail} alt={item.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">{item.title}</p>
                        <p className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                          <Check className="w-3.5 h-3.5" />
                          <span>Đã kích hoạt trọn đời</span>
                        </p>
                      </div>
                    </div>
                  ))}
                  {cartBuyerEmail && (
                    <div className="text-xs text-slate-500 pt-1">
                      Email nhận quyền: <strong className="text-slate-800">{cartBuyerEmail}</strong>
                    </div>
                  )}
                </div>

                {/* Các Nút hành động chính */}
                <div className="space-y-3 pt-2">
                  {/* Nút 1: Vào trực tiếp Tài Khoản & Quản Lý Khóa Học Của Tôi */}
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('my-courses');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full py-4 px-6 rounded-2xl bg-[#1261FF] hover:bg-blue-700 text-white font-black text-base flex items-center justify-center gap-2.5 shadow-xl shadow-blue-500/25 transition-all cursor-pointer hover:scale-[1.01]"
                  >
                    <BookOpen className="w-5 h-5 text-white" />
                    <span>Vào Tài Khoản &amp; Quản Lý Khóa Học Của Tôi</span>
                    <ArrowRight className="w-5 h-5 text-white" />
                  </button>

                  <a
                    href="https://drive.google.com"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#D4A03D] to-[#B45309] hover:brightness-105 text-slate-950 font-black text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                  >
                    <Download className="w-5 h-5 text-slate-950" />
                    <span>Mở Thư Mục Google Drive Khóa Học</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <a
                    href="https://zalo.me/g/wersug423"
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 px-6 rounded-2xl bg-[#0068FF] hover:bg-[#0055d4] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5" />
                    <span>Vào Nhóm Zalo VIP Đồng Hành 1-1</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    onClick={() => setCurrentTab('home')}
                    className="text-xs sm:text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    ← Quay về Trang Chủ
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3.9. TRANG QUẢN TRỊ HỆ THỐNG CMS TOÀN DIỆN */}
      {currentTab === 'admin' && (
        isAdminUser ? (
          <MasterAdminCMS onBackToSite={() => setCurrentTab('home')} />
        ) : (
          <div className="min-h-[70vh] flex items-center justify-center bg-[#0A0317] text-white p-6 text-center">
            <div className="bg-[#130E22] rounded-3xl p-8 max-w-md border border-white/10 space-y-4 shadow-2xl">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                <Lock className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold">Khu Vực Quản Trị Hệ Thống</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Tính năng quản trị chỉ dành riêng cho tài khoản Quản trị viên <strong>huenguyenvideoai@gmail.com</strong>.
              </p>
              <button
                onClick={() => setCurrentTab('home')}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs cursor-pointer shadow-md"
              >
                ← Quay về Trang Chủ
              </button>
            </div>
          </div>
        )
      )}

      {/* 3.10. TRANG KHÓA HỌC CỦA TÔI (CHUẨN 100% THEO ẢNH MẪU THAM CHIẾU) */}
      {currentTab === 'my-courses' && (
        <MyCoursesDashboard
          currentUser={currentUser}
          coursesList={coursesList}
          toolsList={toolsList}
          skillsList={skillsList}
          onOpenTool={(tool) => {
            setActiveInteractiveTool(tool);
          }}
          onOpenSkill={(skill) => {
            handleRunSkill(skill);
          }}
          onExploreCourses={() => {
            setCurrentTab('courses');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onBackToHome={() => {
            setCurrentTab('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onUpdateUser={(updated) => {
            setCurrentUser(updated);
            try {
              localStorage.setItem('hoclamonline_user', JSON.stringify(updated));
            } catch (e) {}
          }}
        />
      )}

        </>
      ) : (
        <CourseDetailPage
          key={selectedCourseForDetail.id}
          course={selectedCourseForDetail}
          relatedCourses={coursesList.filter((c) => c.id !== selectedCourseForDetail.id)}
          onBack={() => {
            setSelectedCourseForDetail(null);
            setCurrentTabRaw('courses');
          }}
          onCheckout={handleOpenCheckout}
          onSelectCourse={setSelectedCourseForDetail}
          onGoSkills={() => setCurrentTab('skills')}
          onGoCommunity={() => setCurrentTab('community')}
          onAddToCart={(c) => {
            handleAddToCart({
              id: c.id,
              title: c.title,
              price: c.price,
              originalPrice: c.originalPrice,
              thumbnail: c.thumbnail,
              categoryLabel: c.categoryLabel || 'KHÓA HỌC THỰC CHIẾN',
              type: 'course',
            });
          }}
          onEnrollFree={handleEnrollFreeCourse}
        />
      )}

      {/* ========================================================================= */}
      {/* 4. MODAL ĐĂNG NHẬP & ĐĂNG KÝ KHÓA HỌC (CHUẨN 100% THEO ẢNH 4)             */}
      {/* ========================================================================= */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-4xl w-full relative shadow-2xl overflow-hidden border border-[#F2D9D3] my-6">
            {/* Nút đóng */}
            <button
              onClick={() => setLoginModalOpen(false)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* CỘT TRÁI (5 CỘT - GIAO DIỆN DARK EDITORIAL SANG TRỌNG THEO ẢNH 4) */}
              <div className="md:col-span-5 bg-[#0D0819] text-white p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden">
                {/* Background glow nhẹ */}
                <div className="absolute top-0 right-0 w-48 h-48 rounded-full bg-[#FF914D]/10 blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-[#C45050]/15 blur-3xl pointer-events-none" />

                <div className="space-y-6 relative z-10">
                  {/* Logo Brand Tag */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-400 font-black flex items-center justify-center text-sm shadow-xs">
                      H
                    </div>
                    <span className="font-extrabold text-base tracking-wide text-white">
                      Học Làm Online
                    </span>
                  </div>

                  <div className="space-y-2 pt-2">
                    <div className="text-[11px] font-black uppercase tracking-[1.6px] text-[#D4A03D]">
                      HỌC TẬP LIỀN MẠCH
                    </div>
                    <h2 className="text-2xl sm:text-[28px] font-black text-white leading-tight">
                      Mọi khóa học của bạn, luôn sẵn sàng.
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1">
                      Đăng nhập một lần để quản lý đơn hàng, mở lại link học và nhận hỗ trợ nhanh hơn.
                    </p>
                  </div>

                  {/* 3 Lợi ích với icon */}
                  <div className="space-y-3.5 pt-2 text-xs sm:text-[13px] text-slate-200">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-400 shrink-0">
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <span>Lưu khóa học và link truy cập tại một nơi</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-400 shrink-0">
                        <Layers className="w-4 h-4" />
                      </div>
                      <span>Theo dõi đơn hàng, không cần tìm lại tin nhắn</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-amber-400 shrink-0">
                        <Headphones className="w-4 h-4" />
                      </div>
                      <span>Được ưu tiên hỗ trợ khi cần cấp lại khóa học</span>
                    </div>
                  </div>
                </div>

                {/* Footer hỗ trợ góc dưới trái */}
                <div className="pt-8 border-t border-white/10 relative z-10 text-xs text-slate-400">
                  <div>Cần trợ giúp?</div>
                  <a
                    href="https://zalo.me/0975949538"
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-amber-400 hover:text-amber-300 transition-colors inline-block mt-0.5"
                  >
                    Nhắn Zalo 0975 949 538 ↗
                  </a>
                </div>
              </div>

              {/* CỘT PHẢI (7 CỘT - FORM ĐĂNG NHẬP / ĐĂNG KÝ THEO ẢNH 4) */}
              <div className="md:col-span-7 p-7 sm:p-9 bg-white flex flex-col justify-between">
                <div>
                  {/* Top Switcher Tabs: [Đăng nhập] | [Tạo tài khoản] */}
                  <div className="flex items-center justify-end mb-6">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
                      <button
                        onClick={() => setAuthTab('login')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          authTab === 'login'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        Đăng nhập
                      </button>
                      <button
                        onClick={() => setAuthTab('register')}
                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          authTab === 'register'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        Tạo tài khoản
                      </button>
                    </div>
                  </div>

                  {/* Banner Thông báo Yêu Cầu Đăng Nhập */}
                  {authPromptMessage && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 text-amber-950 text-xs font-bold flex items-center gap-2.5 shadow-xs animate-in fade-in slide-in-from-top-2">
                      <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0">
                        <Lock className="w-3.5 h-3.5" />
                      </div>
                      <span className="leading-snug">{authPromptMessage}</span>
                    </div>
                  )}

                  {/* Header Form */}
                  <div className="space-y-1 mb-6">
                    <div className="text-[11px] font-black uppercase tracking-[1.4px] text-[#D4A03D]">
                      {authTab === 'register' ? 'BẮT ĐẦU HỌC NGAY' : 'CHÀO MỪNG BẠN TRỞ LẠI'}
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                      {authTab === 'register' ? 'Tạo tài khoản mới' : 'Đăng nhập tài khoản'}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500">
                      {authTab === 'register'
                        ? 'Tạo tài khoản để lưu khóa học và quản lý đơn hàng thuận tiện hơn.'
                        : 'Đăng nhập để tiếp tục hành trình học tập và mở khóa công cụ.'}
                    </p>
                  </div>

                  {/* Nút Đăng nhập / Đăng ký qua Google */}
                  <button
                    onClick={handleGoogleAuth}
                    type="button"
                    className="w-full py-3 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm flex items-center justify-center gap-3 shadow-2xs transition-all cursor-pointer mb-5"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>{authTab === 'register' ? 'Tiếp tục với Google' : 'Đăng nhập với Google'}</span>
                  </button>

                  <div className="relative flex items-center justify-center mb-5">
                    <div className="border-t border-slate-200 w-full" />
                    <span className="bg-white px-3 text-[11px] uppercase font-bold text-slate-400 shrink-0">
                      hoặc qua email &amp; mật khẩu
                    </span>
                    <div className="border-t border-slate-200 w-full" />
                  </div>

                  {/* Form Email & Password */}
                  {authError && (
                    <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2.5 animate-in fade-in">
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <form onSubmit={handleEmailAuth} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={authEmail}
                          onChange={(e) => setAuthEmail(e.target.value)}
                          placeholder="ban@example.com"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4A03D] focus:border-transparent transition-all"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu</label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type={authShowPassword ? 'text' : 'password'}
                          required
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="Nhập mật khẩu"
                          className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4A03D] focus:border-transparent transition-all"
                        />
                        <button
                          type="button"
                          onClick={() => setAuthShowPassword(!authShowPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        >
                          {authShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {authTab === 'register' && (
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Nhập lại mật khẩu</label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                          <input
                            type={authShowPassword ? 'text' : 'password'}
                            required
                            value={authConfirmPassword}
                            onChange={(e) => setAuthConfirmPassword(e.target.value)}
                            placeholder="Nhập lại mật khẩu"
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#D4A03D] focus:border-transparent transition-all"
                          />
                        </div>
                      </div>
                    )}

                    {authTab === 'login' && (
                      <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                          <input type="checkbox" className="rounded text-[#D4A03D]" defaultChecked />
                          <span>Ghi nhớ đăng nhập</span>
                        </label>
                        <a
                          href="#forgot"
                          onClick={(e) => {
                            e.preventDefault();
                            alert('Vui lòng liên hệ Hotline Zalo 0975 949 538 để được cấp lại mật khẩu tức thì.');
                          }}
                          className="text-[#D4A03D] font-bold hover:underline"
                        >
                          Quên mật khẩu?
                        </a>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-3 px-6 rounded-xl bg-[#D4A03D] hover:bg-[#C28E32] text-white font-bold text-sm sm:text-base shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
                    >
                      {authLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Đang xác thực CSDL...</span>
                        </>
                      ) : (
                        <>
                          <span>{authTab === 'register' ? 'Tạo tài khoản' : 'Đăng nhập ngay'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Footer Switcher */}
                <div className="text-center text-xs text-slate-500 pt-5 border-t border-slate-100 mt-6">
                  {authTab === 'register' ? (
                    <span>
                      Đã có tài khoản?{' '}
                      <button
                        onClick={() => setAuthTab('login')}
                        className="font-bold text-slate-900 hover:text-[#D4A03D] underline cursor-pointer ml-1"
                      >
                        Đăng nhập
                      </button>
                    </span>
                  ) : (
                    <span>
                      Chưa có tài khoản?{' '}
                      <button
                        onClick={() => setAuthTab('register')}
                        className="font-bold text-[#D4A03D] hover:underline cursor-pointer ml-1"
                      >
                        Đăng ký khóa học ngay →
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. POPUP KHUYẾN MÃI RA MẮT WEBSITE GIẢM 50% (CHUẨN 100% THEO ẢNH 1)        */}
      {/* ========================================================================= */}
      {showPromoPopup && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClosePromoPopup(true);
          }}
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
        >
          <div className="max-w-[460px] w-full max-h-[92vh] bg-[#0E1526] text-white rounded-3xl border border-red-500/40 shadow-[0_25px_60px_-15px_rgba(239,68,68,0.35)] overflow-hidden relative my-6 flex flex-col">
            {/* Top Mac-style bar */}
            <div className="flex items-center justify-between px-5 pt-4 pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#EF4444]" />
                <div className="w-3 h-3 rounded-full bg-[#EAB308]" />
                <div className="w-3 h-3 rounded-full bg-[#22C55E]" />
                <span className="text-red-400 font-extrabold text-xs uppercase tracking-wider ml-1">
                  {siteSettings.promoPopup?.badge || 'ƯU ĐÃI RA MẮT WEBSITE'}
                </span>
              </div>
              <button
                onClick={() => handleClosePromoPopup(true)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7 space-y-4">
              {/* Header block with red icon + title */}
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-amber-300 flex items-center justify-center shadow-lg shrink-0 text-3xl font-black border border-amber-400/30">
                  ★
                </div>
                <div>
                  <h3 className="text-[26px] sm:text-[28px] font-black text-white leading-tight">
                    {siteSettings.promoPopup?.title || 'Giảm ngay 50%'}
                  </h3>
                  <p className="text-[13px] text-red-400 font-bold mt-0.5">
                    {siteSettings.promoPopup?.subtitle || 'Mừng ra mắt website Hoclamonline.com'}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-[14px] text-slate-300 leading-relaxed font-normal">
                {siteSettings.promoPopup?.desc ||
                  'Áp dụng cho toàn bộ khóa học, gói Combo SKILL và tài khoản công cụ AI nhân dịp ra mắt website.'}
              </p>

              {/* Code coupon box with dashed border */}
              <div className="p-3.5 rounded-2xl bg-red-950/30 border-2 border-dashed border-red-500/60 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400">Mã ưu đãi</span>
                  <div className="text-red-400 font-black text-lg sm:text-xl tracking-widest mt-0.5">
                    {siteSettings.promoPopup?.couponCode || 'KHAITRUONG'}
                  </div>
                </div>
                <button
                  onClick={handleCopyPromoCode}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  {promoCopied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-red-400" />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              </div>

              {/* Secondary info box */}
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 leading-relaxed">
                {siteSettings.promoPopup?.note || (
                  <>
                    Hoặc giảm 50% trực tiếp khi nhập mã{' '}
                    <span className="font-bold text-white">
                      {siteSettings.promoPopup?.couponCode || 'KHAITRUONG'}
                    </span>{' '}
                    tại bước thanh toán. Chỉ áp dụng một mã cho mỗi đơn hàng.
                  </>
                )}
              </div>

              {/* Bullet points with red dots */}
              <div className="space-y-1.5 text-xs text-slate-300">
                {(siteSettings.promoPopup?.bulletPoints && siteSettings.promoPopup.bulletPoints.length > 0
                  ? siteSettings.promoPopup.bulletPoints
                  : [
                      'Giảm trực tiếp 50% toàn bộ dịch vụ',
                      'Mỗi tài khoản sử dụng 1 lần',
                      'Áp dụng trong tuần lễ khai trương',
                    ]
                ).map((point, ptIdx) => (
                  <div key={ptIdx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              {/* Checkbox "Không hiển thị lại trong hôm nay" */}
              <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={promoDoNotShowToday}
                  onChange={(e) => setPromoDoNotShowToday(e.target.checked)}
                  className="w-4 h-4 rounded text-red-600 focus:ring-red-500 bg-slate-800 border-slate-700"
                />
                <span>Không hiển thị lại trong hôm nay</span>
              </label>

              {/* Main CTA button */}
              <button
                onClick={handleClaimPromo}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#F59E0B] via-[#EAB308] to-[#D97706] hover:brightness-105 text-slate-950 font-black text-[15px] flex items-center justify-center gap-2 shadow-[0_10px_25px_-5px_rgba(234,179,8,0.4)] transition-all cursor-pointer"
              >
                <span>Nhận ưu đãi &amp; mua ngay</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* 2 sub-buttons */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <button
                  onClick={handleCopyPromoCode}
                  className="py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>{promoCopied ? 'Đã sao chép' : 'Sao chép mã 50%'}</span>
                </button>
                <button
                  onClick={() => handleClosePromoPopup(true)}
                  className="py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs transition-all cursor-pointer"
                >
                  Để sau
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. CHATBOX & TRUNG TÂM HỖ TRỢ NỔI (CHUẨN 100% THEO ẢNH 2 & ẢNH 3)         */}
      {/* ========================================================================= */}
      {/* Nút tròn nổi cố định góc dưới phải */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => {
            setSupportWidgetOpen(!supportWidgetOpen);
            if (!supportWidgetOpen) setSupportScreen('menu');
          }}
          className="relative flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.5)] hover:scale-105 transition-all cursor-pointer group"
        >
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
          </span>
          <Headphones className="w-5 h-5" />
          <span className="hidden sm:inline">Hỗ trợ 24/7</span>
        </button>
      </div>

      {/* Cửa sổ widget hỗ trợ */}
      {supportWidgetOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[340px] sm:w-[380px] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* MÀN HÌNH 1: TRUNG TÂM HỖ TRỢ (ẢNH 2) */}
          {supportScreen === 'menu' && (
            <div>
              <div className="bg-[#18181B] text-white px-5 py-4 flex items-start justify-between">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-400">
                    TRUNG TÂM HỖ TRỢ
                  </div>
                  <h4 className="text-lg font-extrabold text-white mt-0.5">
                    Bạn cần hỗ trợ gì?
                  </h4>
                </div>
                <button
                  onClick={() => setSupportWidgetOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 bg-[#FFFDF8]">
                {/* Mục 1: Trợ lý AI */}
                <div
                  onClick={() => setSupportScreen('ai')}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#D97777] shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[15px] text-slate-900 group-hover:text-[#C45050] transition-colors">
                        Trợ lý AI
                      </span>
                      <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                        Online
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Hỏi đáp và tìm khóa học tức thì
                    </div>
                  </div>
                </div>

                {/* Mục 2: Liên hệ tư vấn (chuyển sang màn hình con Ảnh 3) */}
                <div
                  onClick={() => setSupportScreen('contact')}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200/90 hover:border-[#D97777] shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold text-[15px] text-slate-900 group-hover:text-[#C45050] transition-colors">
                      Liên hệ tư vấn
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Zalo hoặc Facebook Messenger
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>

                {/* Mục 3: Tham gia nhóm Zalo (mở link: https://zalo.me/g/wersug423) */}
                <div
                  onClick={() => window.open('https://zalo.me/g/wersug423', '_blank')}
                  className="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-200 hover:border-blue-400 shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5 group"
                >
                  <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <Users className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-extrabold text-[15px] text-slate-900 group-hover:text-blue-700 transition-colors">
                        Tham gia nhóm Zalo
                      </span>
                      <span className="text-[10px] font-black text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                        Cộng đồng
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Nhóm hỗ trợ Học Làm Online
                    </div>
                  </div>
                </div>

                <div className="text-center text-xs text-slate-400 pt-2 pb-1">
                  Tư vấn khóa học và hỗ trợ đơn hàng mỗi ngày.
                </div>
              </div>
            </div>
          )}

          {/* MÀN HÌNH 2: LIÊN HỆ TƯ VẤN (ẢNH 3) */}
          {supportScreen === 'contact' && (
            <div>
              <div className="bg-[#18181B] text-white px-5 py-4">
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={() => setSupportScreen('menu')}
                    className="flex items-center gap-1 text-xs text-amber-400 hover:text-amber-300 font-bold cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Quay lại</span>
                  </button>
                  <button
                    onClick={() => setSupportWidgetOpen(false)}
                    className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white/80 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-400 flex items-center justify-center shrink-0">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-extrabold text-white leading-tight">
                      Bạn cần hỗ trợ?
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      Chọn kênh thuận tiện, đội ngũ phản hồi từ 7h–24h mỗi ngày.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3 bg-white">
                {/* Zalo: sdt 0975949538 */}
                <a
                  href="https://zalo.me/0975949538"
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-2xl border border-blue-200 hover:border-blue-400 hover:bg-blue-50/30 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-[#0068FF] text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
                      Zalo
                    </div>
                    <div>
                      <div className="font-extrabold text-[15px] text-slate-900 group-hover:text-blue-600 transition-colors">
                        Zalo <span className="font-black">0975 949 538</span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Tư vấn nhanh và hỗ trợ đơn hàng
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0" />
                </a>

                {/* Messenger Facebook */}
                <a
                  href="https://www.facebook.com/coach.hue.nguyen/"
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#00B2FF] via-[#006AFF] to-[#8000FF] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <MessageCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="font-extrabold text-[15px] text-slate-900 group-hover:text-indigo-600 transition-colors">
                        Messenger <span className="font-bold">Huệ Nguyễn</span>
                      </div>
                      <div className="text-xs text-slate-500">
                        Nhắn tin trực tiếp qua Facebook
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors shrink-0" />
                </a>

                {/* Box ghi chú bảo chứng vàng */}
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-start gap-2.5 text-xs text-amber-900 leading-relaxed">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Hỗ trợ tư vấn khóa học, kiểm tra đơn hàng và cấp lại link học nhanh chóng.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* MÀN HÌNH 3: TRỢ LÝ AI HỎI ĐÁP (CHUẨN 100% THEO ẢNH 1: GỢI Ý + NHẬP CÂU HỎI TỰ DO) */}
          {supportScreen === 'ai' && (
            <div className="flex flex-col h-[520px]">
              {/* Header màu xanh lá đậm như Ảnh 1 */}
              <div className="bg-[#143E2B] text-white px-5 py-3.5 flex items-center justify-between shrink-0 shadow-xs">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                    <Headphones className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-[14px] sm:text-[15px] font-extrabold text-white leading-tight">
                      Trợ lý AI Hoclamonline.com
                    </h4>
                    <div className="text-[11px] text-emerald-300 flex items-center gap-1 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                      Phản hồi ngay lập tức
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={handleResetAiChat}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Làm mới cuộc trò chuyện"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSupportScreen('menu')}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Quay lại"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setSupportWidgetOpen(false)}
                    className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Đóng"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Khung tin nhắn cuộn */}
              <div className="flex-1 p-4 space-y-3.5 overflow-y-auto bg-[#F7F9F8] text-xs sm:text-[13px]">
                {aiMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    {msg.sender === 'user' ? (
                      <div className="bg-[#1E5136] text-white px-3.5 py-2.5 rounded-2xl rounded-tr-xs max-w-[85%] font-medium shadow-xs leading-relaxed">
                        {msg.text}
                      </div>
                    ) : (
                      <div className="bg-white text-slate-800 p-3.5 rounded-2xl rounded-tl-xs max-w-[92%] border border-slate-200 shadow-2xs space-y-2.5">
                        <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>

                        {/* Thanh tiến trình tư vấn nếu có (0/4 -> 4/4) */}
                        {msg.progress && (
                          <div className="space-y-1 pt-1">
                            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                              <span>Tiến trình tư vấn {msg.progress.current}/{msg.progress.total}</span>
                            </div>
                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-400 rounded-full transition-all duration-300"
                                style={{ width: `${(msg.progress.current / msg.progress.total) * 100}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Thang đánh giá câu trả lời hữu ích 👍 👎 */}
                        {msg.showFeedback && (
                          <div className="flex items-center gap-2 pt-1 border-t border-slate-100 text-[11px] text-slate-400">
                            <span>Câu trả lời hữu ích?</span>
                            <button
                              onClick={() => setToastMessage('Cảm ơn bạn đã đánh giá hữu ích!')}
                              className="p-1 hover:text-emerald-600 transition-colors cursor-pointer"
                            >
                              👍
                            </button>
                            <button
                              onClick={() => setToastMessage('Cảm ơn bạn! Đội ngũ sẽ cải thiện câu trả lời.')}
                              className="p-1 hover:text-red-500 transition-colors cursor-pointer"
                            >
                              👎
                            </button>
                          </div>
                        )}

                        {/* Nút hành động nếu có link khóa học */}
                        {msg.actionCourse && (
                          <button
                            onClick={() => {
                              setCurrentTab('courses');
                              setSupportWidgetOpen(false);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs shadow-xs hover:opacity-95 cursor-pointer mt-1"
                          >
                            <span>Xem khóa học ngay</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {/* Các nút lựa chọn gợi ý (Chips) hiển thị ở cuối hội thoại */}
                {aiCurrentChips && aiCurrentChips.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {aiCurrentChips.map((chip, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendAiMessage(chip)}
                        className="px-3 py-1.5 rounded-full bg-white hover:bg-emerald-50 border border-emerald-600/40 text-[#143E2B] font-bold text-[11px] sm:text-xs shadow-2xs hover:border-emerald-600 transition-all cursor-pointer"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Thanh nhập câu hỏi tự do ở đáy chuẩn Ảnh 1 */}
              <div className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0">
                <input
                  type="text"
                  value={aiUserInput}
                  onChange={(e) => setAiUserInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSendAiMessage(aiUserInput);
                    }
                  }}
                  placeholder="Mô tả trình độ hoặc nhập câu hỏi..."
                  className="flex-1 px-3.5 py-2.5 rounded-full bg-slate-100 border border-transparent focus:bg-white focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 text-xs sm:text-sm text-slate-800 focus:outline-none transition-all"
                />
                <button
                  onClick={() => handleSendAiMessage(aiUserInput)}
                  disabled={!aiUserInput.trim()}
                  className="w-9 h-9 rounded-full bg-amber-400 hover:bg-amber-500 disabled:opacity-40 text-slate-900 flex items-center justify-center shrink-0 shadow-xs transition-all cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOAST THÔNG BÁO TỔNG THỂ */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-[#0A0317] text-white px-5 py-3 rounded-2xl shadow-2xl border border-white/20 flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200 max-w-md">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="p-1 rounded-full hover:bg-white/10 text-white/60 ml-auto cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* POPUP THANH TOÁN & CẤP QUYỀN SỞ HỮU TỰ ĐỘNG (CHUẨN 100% THEO ẢNH 2 & ẢNH 3) */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        product={paymentModalProduct}
        currentUser={currentUser}
        onRequireLogin={() => {
          setIsPaymentModalOpen(false);
          setToastMessage('Bạn cần đăng nhập trước khi thanh toán');
          setAuthPromptMessage('Bạn cần đăng nhập trước khi thanh toán');
          setAuthTab('login');
          setLoginModalOpen(true);
        }}
        onGoToMyCourses={() => {
          setIsPaymentModalOpen(false);
          setSelectedCourseForDetail(null);
          setCurrentTab('my-courses');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoToHome={() => {
          setIsPaymentModalOpen(false);
          setSelectedCourseForDetail(null);
          setCurrentTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* ========================================================================= */}
      {/* MODAL XÓA NỀN ẢNH CHUYÊN NGHIỆP THEO THIẾT KẾ ẢNH 1                       */}
      {/* ========================================================================= */}
      {activeInteractiveTool && activeInteractiveTool.id.includes('remove-bg') && (
        <AiBackgroundRemoverModal
          isOpen={true}
          onClose={() => setActiveInteractiveTool(null)}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL TRẢI NGHIỆM CÁC CÔNG CỤ TƯƠNG TÁC KHÁC                              */}
      {/* ========================================================================= */}
      {activeInteractiveTool && !activeInteractiveTool.id.includes('remove-bg') && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className={`bg-white rounded-3xl ${(activeInteractiveTool.id.includes('font') || activeInteractiveTool.id.includes('vn-fonts')) ? 'max-w-5xl' : 'max-w-2xl'} w-full p-5 sm:p-7 relative my-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200`}>
            {/* Nút đóng */}
            <button
              onClick={() => {
                setActiveInteractiveTool(null);
                setBgRemoveState('original');
                setSelectedSfxIndex(null);
                setActiveScriptContext(null);
                setToolGeneratedResult(null);
                setToolInputTopic('');
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header modal */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Công Cụ Miễn Phí • Trực Tuyến</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {activeInteractiveTool.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {activeInteractiveTool.subtitle}
              </p>
            </div>

            {/* WORKSPACE RIÊNG CHO TỪNG CÔNG CỤ */}
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 border border-slate-200/80">

              {/* 2. TẠO HIỆU ỨNG ÂM THANH: ĐÃ MỞ TRỰC TIẾP TRANG STUDIO /sound-effects (BỎ MÀN HÌNH POPUP) */}

              {/* 3. BÁNH XE MÀU & TRÍCH XUẤT BẢNG MÀU (COLOR PALETTE) */}
              {(activeInteractiveTool.id.includes('color') || activeInteractiveTool.id.includes('palette')) && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600">Nhấp vào từng ô màu để sao chép mã HEX chuẩn thương hiệu:</p>
                  
                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {[
                      { hex: '#FF9500', name: 'Cam Năng Động' },
                      { hex: '#34C759', name: 'Xanh Tươi Mới' },
                      { hex: '#5856D6', name: 'Tím Hiện Đại' },
                      { hex: '#FF2D55', name: 'Hồng Nổi Bật' },
                      { hex: '#007AFF', name: 'Lam Chuyên Nghiệp' }
                    ].map((col, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          navigator.clipboard.writeText(col.hex);
                          setCopiedHex(col.hex);
                          setTimeout(() => setCopiedHex(null), 2000);
                        }}
                        className="group flex flex-col items-center p-2 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all"
                      >
                        <div
                          className="w-full aspect-square rounded-lg shadow-inner group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="text-[11px] font-mono font-bold text-slate-800 mt-2">
                          {col.hex}
                        </span>
                        <span className="text-[9px] text-slate-400 text-center line-clamp-1">
                          {col.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  {copiedHex && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-700 animate-in fade-in">
                      ✓ Đã sao chép mã màu {copiedHex} vào bộ nhớ tạm!
                    </div>
                  )}
                </div>
              )}

              {/* 4. TẠO MÃ QR (QR CODE) */}
              {activeInteractiveTool.id.includes('qr') && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nhập đường link website hoặc số tài khoản:
                    </label>
                    <input
                      type="text"
                      value={qrText}
                      onChange={(e) => setQrText(e.target.value)}
                      placeholder="https://hoclamonline.com hoặc số tài khoản"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-6">
                    <div className="p-2 bg-white border-2 border-slate-800 rounded-xl shadow-md">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrText || 'https://hoclamonline.com')}&color=000000`}
                        alt="Mã QR"
                        className="w-36 h-36"
                      />
                    </div>
                    <div className="space-y-2 text-center sm:text-left">
                      <div className="text-xs font-bold text-slate-800">Mã QR Độ Phân Giải Cao</div>
                      <p className="text-xs text-slate-500 max-w-xs">
                        Tự động cập nhật theo nội dung bạn nhập. Quét bằng camera điện thoại hoặc Zalo.
                      </p>
                      <button
                        onClick={() => alert('Đã tải mã QR dạng ảnh PNG về máy!')}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm mx-auto sm:mx-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải Mã QR (PNG)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. TÌM FONT TIẾNG VIỆT & BỘ SƯU TẬP PRESETS CÁC LĨNH VỰC */}
              {(activeInteractiveTool.id.includes('font') || activeInteractiveTool.id.includes('vn-fonts')) && (
                <div className="space-y-4 text-left">
                  {/* Banner giới thiệu studio */}
                  <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 rounded-2xl p-4 sm:p-5 text-white shadow-xl relative overflow-hidden border border-purple-500/30">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-radial from-amber-500/20 via-purple-500/10 to-transparent blur-2xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[11px] font-bold mb-1.5">
                          <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                          <span>xu hướng text 2026</span>
                        </div>
                        <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
                          Studio Ghép Font Nghệ Thuật & 40+ Text Presets
                        </h3>
                        <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                          Tập hợp các combo font tiếng Việt đẹp nhất, có tính ứng dụng cao cho Bất động sản, Review TikTok, Công nghệ AI, Ẩm thực & Khóa học. Xem trực tiếp câu của bạn và 1-click sao chép tên font dùng ngay cho CapCut, Canva, Premiere.
                        </p>
                      </div>

                      {/* Tab chuyển đổi chế độ */}
                      <div className="flex bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 shrink-0 self-start md:self-center">
                        <button
                          type="button"
                          onClick={() => setFontStudioTab('presets')}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            fontStudioTab === 'presets'
                              ? 'bg-amber-400 text-slate-950 shadow-md'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>mẫu ghép chữ các lĩnh vực ({TEXT_PRESETS.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFontStudioTab('single')}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                            fontStudioTab === 'single'
                              ? 'bg-indigo-500 text-white shadow-md'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Type className="w-3.5 h-3.5" />
                          <span>Kho 17 Font ({SINGLE_GOOGLE_FONTS.length})</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Thanh gõ câu thử nghiệm Live Preview (Đã bỏ mục gợi ý nhanh) */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-slate-800">
                        ✍️ Gõ câu bạn muốn xem thử trực tiếp trên các mẫu:
                      </label>
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useCustomTextInPresets}
                          onChange={(e) => setUseCustomTextInPresets(e.target.checked)}
                          className="rounded text-amber-500 focus:ring-amber-400 w-3.5 h-3.5"
                        />
                        <span>Áp dụng câu này vào chữ chính của các mẫu</span>
                      </label>
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        value={sampleFontText}
                        onChange={(e) => setSampleFontText(e.target.value)}
                        placeholder="Nhập nội dung gõ tiếng Việt có dấu..."
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
                      />
                      {sampleFontText && (
                        <button
                          type="button"
                          onClick={() => setSampleFontText('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Thông báo copy nhanh */}
                  {copiedFontInfo && (
                    <div className="p-3 bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-200 shrink-0" />
                        <span>{copiedFontInfo}</span>
                      </div>
                      <span className="text-[10px] text-emerald-100 uppercase tracking-wider font-mono">Dùng ngay trên CapCut / Canva</span>
                    </div>
                  )}

                  {/* NỘI DUNG TAB 1: MẪU GHÉP CHỮ CÁC LĨNH VỰC (Đã bỏ lọc Kobe Media Hot) */}
                  {fontStudioTab === 'presets' && (
                    <div className="space-y-4">
                      {/* Bộ lọc danh mục ngành hàng */}
                      <div className="flex flex-wrap items-center gap-1.5 pb-1">
                        {[
                          { id: 'all', label: '🌟 Tất Cả Mẫu', count: TEXT_PRESETS.length },
                          { id: 'luxury', label: '💎 Bất Động Sản & Luxury', count: TEXT_PRESETS.filter(p => p.category === 'luxury').length },
                          { id: 'tech', label: '🤖 Công Nghệ & Review Xe', count: TEXT_PRESETS.filter(p => p.category === 'tech').length },
                          { id: 'tiktok', label: '🛍️ TikTok Shop & Bán Hàng', count: TEXT_PRESETS.filter(p => p.category === 'tiktok').length },
                          { id: 'education', label: '🎓 Khóa Học & Đào Tạo', count: TEXT_PRESETS.filter(p => p.category === 'education').length },
                          { id: 'food', label: '🍜 Ẩm Thực & Đời Sống', count: TEXT_PRESETS.filter(p => p.category === 'food').length },
                          { id: 'story', label: '🎙️ Tâm Sự & Podcast', count: TEXT_PRESETS.filter(p => p.category === 'story').length },
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setFontStudioCategory(cat.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                              fontStudioCategory === cat.id
                                ? 'bg-slate-900 text-white shadow-md'
                                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                            }`}
                          >
                            <span>{cat.label}</span>
                            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                              fontStudioCategory === cat.id ? 'bg-slate-700 text-amber-300' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {cat.count}
                            </span>
                          </button>
                        ))}
                      </div>

                      {/* Grid danh sách Presets */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[58vh] overflow-y-auto pr-1">
                        {TEXT_PRESETS.filter(
                          (p) => fontStudioCategory === 'all' || p.category === fontStudioCategory
                        ).map((preset) => {
                          const displayMainText = useCustomTextInPresets && sampleFontText ? sampleFontText : preset.mainText;
                          const isFav = selectedPresetFav === preset.id;

                          return (
                            <div
                              key={preset.id}
                              className={`bg-[#0B031A] rounded-2xl p-5 border transition-all duration-300 relative flex flex-col justify-between group shadow-xl ${
                                isFav
                                  ? 'border-amber-400 ring-2 ring-amber-400/30'
                                  : 'border-purple-900/40 hover:border-amber-400/60'
                              }`}
                            >
                              {/* Header thẻ preset: Hiển thị đúng ngành hàng phù hợp */}
                              <div className="flex items-center justify-between gap-2 mb-4">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-950/80 text-amber-300 border border-purple-800/60">
                                  {preset.categoryBadge}
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  {preset.title.split('•')[0]}
                                </span>
                              </div>

                              {/* Canvas xem trước hiệu ứng chữ */}
                              <div className="py-6 px-3 flex flex-col items-center justify-center text-center min-h-[140px] rounded-xl bg-gradient-to-b from-[#140D24]/80 to-[#0B031A] border border-white/5 relative overflow-hidden group-hover:scale-[1.01] transition-transform">
                                <div className="absolute inset-0 bg-radial from-amber-500/5 via-transparent to-transparent pointer-events-none" />

                                {/* 1. Dòng chữ dẫn (Lead Text) */}
                                {preset.leadText && (
                                  <div
                                    className={`${preset.leadClass} mb-1 transition-all`}
                                    style={{ fontFamily: preset.leadFont }}
                                  >
                                    {preset.leadText}
                                  </div>
                                )}

                                {/* 2. Dòng chữ chính (Main Text) */}
                                <div className="my-1 flex items-center justify-center flex-wrap gap-1.5">
                                  {preset.mainBadgeNum && (
                                    <span
                                      className="text-4xl sm:text-5xl font-black text-amber-300 mr-1 leading-none drop-shadow-[0_2px_10px_rgba(251,191,36,0.6)]"
                                      style={{ fontFamily: preset.mainFont }}
                                    >
                                      {preset.mainBadgeNum}
                                    </span>
                                  )}
                                  <div
                                    className={`${preset.mainClass} transition-all leading-tight`}
                                    style={{ fontFamily: preset.mainFont }}
                                  >
                                    {displayMainText}
                                  </div>
                                </div>

                                {/* 3. Dòng chữ phụ / Badge / Khung bo viền (Sub Text) */}
                                {preset.subText && (
                                  <div className="mt-1.5">
                                    <span
                                      className={`${preset.subClass} transition-all`}
                                      style={{ fontFamily: preset.subFont }}
                                    >
                                      {preset.subText}
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* Footer thông tin Font & Nút bấm thao tác */}
                              <div className="mt-4 pt-3 border-t border-purple-900/30 space-y-2.5">
                                <div className="flex items-center justify-between text-[11px]">
                                  <div className="text-slate-300 font-semibold truncate pr-2 flex items-center gap-1.5">
                                    <span className="text-amber-400 font-bold">Font:</span>
                                    <span className="font-mono text-slate-200">{preset.fontNames}</span>
                                  </div>
                                </div>

                                <p className="text-[11px] text-slate-400 line-clamp-1 italic">
                                  💡 {preset.capcutTip}
                                </p>

                                <div className="grid grid-cols-3 gap-1.5 pt-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(preset.fontNames);
                                      setCopiedFontInfo(`Đã sao chép: "${preset.fontNames}"`);
                                      setTimeout(() => setCopiedFontInfo(null), 3000);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border border-slate-700/80 shadow-xs"
                                    title="Sao chép tên các font để tìm trong CapCut, Canva, Premiere"
                                  >
                                    <Copy className="w-3 h-3 text-amber-400" />
                                    <span>Tên Font</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(preset.cssRule);
                                      setCopiedFontInfo(`Đã sao chép mã CSS của mẫu "${preset.title}"`);
                                      setTimeout(() => setCopiedFontInfo(null), 3000);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border border-slate-700/80 shadow-xs"
                                    title="Sao chép mã CSS nhúng vào web"
                                  >
                                    <span>{`{ CSS }`}</span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedPresetFav(isFav ? null : preset.id);
                                      if (!isFav) {
                                        setCopiedFontInfo(`Đã chọn mẫu "${preset.title}" làm phong cách thiết kế`);
                                        setTimeout(() => setCopiedFontInfo(null), 3000);
                                      }
                                    }}
                                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer shadow-xs ${
                                      isFav
                                        ? 'bg-amber-400 text-slate-950 font-black'
                                        : 'bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-700/50'
                                    }`}
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>{isFav ? 'Đã Chọn' : 'Chọn Mẫu'}</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* NỘI DUNG TAB 2: KHO 17 GOOGLE FONTS TIẾNG VIỆT CHỌN LỌC */}
                  {fontStudioTab === 'single' && (
                    <div className="space-y-4">
                      {/* Bảng điều khiển kích thước và tìm kiếm */}
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                          <span className="text-xs font-bold text-slate-700 shrink-0">Cỡ chữ:</span>
                          <input
                            type="range"
                            min="20"
                            max="54"
                            value={singleFontSize}
                            onChange={(e) => setSingleFontSize(Number(e.target.value))}
                            className="w-32 accent-indigo-600 cursor-pointer"
                          />
                          <span className="text-xs font-mono font-bold text-indigo-600 min-w-[32px]">{singleFontSize}px</span>
                        </div>

                        <div className="relative w-full sm:w-64">
                          <input
                            type="text"
                            value={singleFontSearch}
                            onChange={(e) => setSingleFontSearch(e.target.value)}
                            placeholder="Tìm kiếm tên font..."
                            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                          />
                          <Type className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                          {singleFontSearch && (
                            <button
                              type="button"
                              onClick={() => setSingleFontSearch('')}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Danh sách 17 font */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[56vh] overflow-y-auto pr-1">
                        {SINGLE_GOOGLE_FONTS.filter(f =>
                          !singleFontSearch || f.name.toLowerCase().includes(singleFontSearch.toLowerCase()) || f.category.toLowerCase().includes(singleFontSearch.toLowerCase())
                        ).map((font) => (
                          <div
                            key={font.id}
                            className="p-4 bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all flex flex-col justify-between space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-slate-900 text-sm">{font.name}</h4>
                                <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-md inline-block mt-0.5">
                                  {font.category}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(font.name);
                                  setCopiedFontInfo(`Đã sao chép font: "${font.name}"`);
                                  setTimeout(() => setCopiedFontInfo(null), 3000);
                                }}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer"
                                title="Sao chép tên font"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Demo chữ xem trước */}
                            <div
                              className="py-3 px-2 text-slate-900 min-h-[70px] flex items-center justify-center text-center overflow-hidden border-y border-slate-100"
                              style={{
                                fontFamily: font.fontFamily,
                                fontSize: `${singleFontSize}px`,
                                lineHeight: 1.2
                              }}
                            >
                              {sampleFontText || 'Học Làm Online Mỗi Ngày'}
                            </div>

                            <div className="text-[11px] text-slate-500 space-y-1">
                              <p className="line-clamp-1">🎯 {font.suggestedUse}</p>
                              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                                <span className="font-mono">{font.fontFamily}</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(`font-family: ${font.fontFamily};`);
                                    setCopiedFontInfo(`Đã sao chép mã CSS: font-family: ${font.fontFamily};`);
                                    setTimeout(() => setCopiedFontInfo(null), 3000);
                                  }}
                                  className="text-indigo-600 hover:underline font-bold cursor-pointer"
                                >
                                  Sao chép CSS
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 6. CẮT & CROP VIDEO / NÉN VIDEO */}
              {(activeInteractiveTool.id.includes('crop') || activeInteractiveTool.id.includes('video')) && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Chọn tỉ lệ khung hình xuất video:</span>
                    <div className="flex gap-2">
                      {(['9:16', '1:1', '16:9'] as const).map((ratio) => (
                        <button
                          key={ratio}
                          onClick={() => setVideoCropRatio(ratio)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                            videoCropRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-56 bg-slate-900 rounded-2xl flex items-center justify-center p-3 relative overflow-hidden">
                    <div className={`border-2 border-dashed border-indigo-400 rounded-xl overflow-hidden shadow-2xl relative flex items-center justify-center bg-slate-800 transition-all ${
                      videoCropRatio === '9:16' ? 'w-32 h-52' : videoCropRatio === '1:1' ? 'w-48 h-48' : 'w-72 h-40'
                    }`}>
                      <img
                        src="https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=400&q=80"
                        alt="Khung hình"
                        className="w-full h-full object-cover opacity-80"
                      />
                      <span className="absolute bg-indigo-600/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {videoCropRatio === '9:16' ? 'TikTok / Reels' : videoCropRatio === '1:1' ? 'Facebook / Square' : 'YouTube ngang'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">Dung lượng ước tính sau nén:</span>
                      <span className="text-emerald-600 font-bold ml-1.5">14.8 MB (-72%)</span>
                    </div>
                    <button
                      onClick={() => alert('Đã xử lý video thành công và sẵn sàng tải về!')}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
                    >
                      Xuất Video Ngay
                    </button>
                  </div>
                </div>
              )}

                            {/* 7. KIỂM TRA MÀU CÁ NHÂN & TRẮC NGHIỆM */}
              {(activeInteractiveTool.id.includes('personal-color') || activeInteractiveTool.id.includes('cat-quiz')) && (
                <div className="space-y-4 text-left">
                  <div className="bg-white p-5 rounded-2xl border border-orange-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>Trắc nghiệm cá nhân 3 câu hỏi nhanh</span>
                      <span className="text-[#F28A24]">Khám phá bảng màu định vị thương hiệu</span>
                    </div>

                    {!quizResult ? (
                      <div className="space-y-3">
                        <div className="font-bold text-sm text-[#0C4E80]">
                          {quizStep === 0 && 'Câu 1: Tone da tự nhiên của bạn thường nghiêng về sắc độ nào?'}
                          {quizStep === 1 && 'Câu 2: Bạn thấy mình nổi bật và tự tin nhất khi đeo trang sức nào?'}
                          {quizStep === 2 && 'Câu 3: Màu trang phục nào khiến khuôn mặt bạn sáng và có sức sống nhất?'}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {quizStep === 0 && (
                            <>
                              <button onClick={() => { setQuizStep(1); setQuizAnswers(p => [...p, 'warm']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">✨ Trắng vàng hoặc ngăm ấm (Warm tone)</button>
                              <button onClick={() => { setQuizStep(1); setQuizAnswers(p => [...p, 'cool']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">❄️ Trắng hồng hoặc trắng xanh (Cool tone)</button>
                            </>
                          )}
                          {quizStep === 1 && (
                            <>
                              <button onClick={() => { setQuizStep(2); setQuizAnswers(p => [...p, 'gold']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">🪙 Vàng kim (Gold) hoặc Rose Gold</button>
                              <button onClick={() => { setQuizStep(2); setQuizAnswers(p => [...p, 'silver']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">💍 Bạc trắng (Silver) hoặc Bạch kim</button>
                            </>
                          )}
                          {quizStep === 2 && (
                            <>
                              <button onClick={() => { setQuizResult('Warm Autumn - Năng lượng & Sang trọng'); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">🍂 Màu đất, be, cam đất, navy (#0C4E80, #F28A24)</button>
                              <button onClick={() => { setQuizResult('Cool Winter - Chuyên nghiệp & Sắc sảo'); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">💎 Xanh cô ban, đen tuyền, đỏ ruby</button>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-2 text-center animate-in fade-in">
                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl">🎨</div>
                        <h4 className="font-bold text-[#0C4E80] text-base">Bảng màu định vị của bạn: {quizResult}</h4>
                        <div className="flex justify-center gap-2 pt-2">
                          {['#0C4E80', '#F28A24', '#D97706', '#059669', '#1E293B'].map((c, i) => (
                            <div key={i} className="w-10 h-10 rounded-lg shadow-sm border border-white" style={{ backgroundColor: c }} title={c} />
                          ))}
                        </div>
                        <button onClick={() => { setQuizStep(0); setQuizAnswers([]); setQuizResult(null); }} className="text-xs text-[#F28A24] font-bold underline cursor-pointer mt-2 inline-block">Làm lại trắc nghiệm</button>
                      </div>
                    )}
                  </div>
                </div>
              )}

{/* 7. PHOTOBOOTH / PERSONAL COLOR / CÁC CÔNG CỤ KHÁC */}
              {!(
                activeInteractiveTool.id.includes('remove-bg') ||
                activeInteractiveTool.id.includes('sfx') ||
                activeInteractiveTool.id.includes('color') ||
                activeInteractiveTool.id.includes('palette') ||
                activeInteractiveTool.id.includes('qr') ||
                activeInteractiveTool.id.includes('font') ||
                activeInteractiveTool.id.includes('crop') ||
                activeInteractiveTool.id.includes('video') ||
                activeInteractiveTool.id.includes('personal-color') ||
                activeInteractiveTool.id.includes('cat-quiz')
              ) && (
                <div className="space-y-4 text-left">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-slate-700">
                        {(activeInteractiveTool?.id.includes('script') || ((activeInteractiveTool as any)?.visualType === 'script-ai') || activeInteractiveTool?.title.toLowerCase().includes('kịch bản'))
                          ? 'Nhập yêu cầu kịch bản (sản phẩm, thời lượng, nhân vật, bối cảnh, CTA...):'
                          : 'Nhập chủ đề / Sản phẩm / Từ khóa bạn muốn tạo:'}
                      </label>
                      {activeScriptContext && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveScriptContext(null);
                            setToolInputTopic('');
                            setToolGeneratedResult(null);
                          }}
                          className="text-[11px] text-[#F28A24] hover:text-orange-700 font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <RotateCw className="w-3 h-3" /> Tạo chủ đề mới
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={toolInputTopic}
                        onChange={(e) => setToolInputTopic(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleRunTool();
                          }
                        }}
                        placeholder={
                          (activeInteractiveTool?.id.includes('script') || ((activeInteractiveTool as any)?.visualType === 'script-ai') || activeInteractiveTool?.title.toLowerCase().includes('kịch bản'))
                            ? (activeScriptContext
                                ? 'Nhập thêm yêu cầu (VD: Thêm tình huống con đòi ăn lúc nửa đêm, kết thúc bằng CTA mua hàng...)'
                                : 'Ví dụ: Mì gói Omachi 30s, hài hước, nhân vật mẹ nấu ăn cho con...')
                            : 'Ví dụ: Khóa học xây kênh, Mỹ phẩm organic, Quán cà phê...'
                        }
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                      />
                      <button
                        onClick={handleRunTool}
                        disabled={isToolGenerating}
                        className="bg-[#F28A24] hover:bg-orange-600 disabled:opacity-60 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {isToolGenerating ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Đang xử lý...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            {activeScriptContext ? 'Cập Nhật Kịch Bản' : 'Chạy Công Cụ Ngay'}
                          </>
                        )}
                      </button>
                    </div>
                    {activeScriptContext && (
                      <p className="text-[11px] text-slate-500 leading-snug">
                        💡 Đang giữ ngữ cảnh: <strong className="text-slate-700">{activeScriptContext.product}</strong> ({activeScriptContext.duration}s). Gõ thêm yêu cầu phía trên để AI cập nhật kịch bản liên tục!
                      </p>
                    )}
                  </div>

                  {/* KẾT QUẢ TẠO THỰC TẾ */}
                  {toolGeneratedResult && (
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200 shadow-md space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                          <Check className="w-4 h-4" /> Kết quả AI tạo thành công:
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(toolGeneratedResult);
                            setIsResultCopied(true);
                            setTimeout(() => setIsResultCopied(false), 2000);
                          }}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {isResultCopied ? '✓ Đã sao chép!' : '📋 Sao chép kết quả'}
                        </button>
                      </div>
                      <pre className="text-xs sm:text-sm text-slate-800 font-sans whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                        {toolGeneratedResult}
                      </pre>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Footer modal */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
              <span>Chạy 100% trên trình duyệt • Không cần tải ứng dụng</span>
              <button
                onClick={() => {
                  setActiveInteractiveTool(null);
                  setBgRemoveState('original');
                  setSelectedSfxIndex(null);
                  setActiveScriptContext(null);
                  setToolGeneratedResult(null);
                  setToolInputTopic('');
                }}
                className="text-slate-600 hover:text-slate-900 font-bold"
              >
                Đóng cửa sổ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* FOOTER: NỀN XANH NAVY ĐẲNG CẤP #142B49 - BỎ ĐƯỜNG CONG LƯỢN SÓNG THEO YÊU CẦU */}
      {/* ========================================================================= */}
      
      {/* MODAL TẠO CÔNG CỤ AI TÙY BIẾN CỦA NGƯỜI DÙNG */}
      {isCreateToolModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 relative my-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsCreateToolModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#F28A24] text-xs font-bold mb-2 border border-orange-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Trình Tạo Công Cụ Tự Động</span>
              </div>
              <h2 className="text-2xl font-black text-[#0C4E80]">
                Tạo Công Cụ AI Của Riêng Bạn
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Thiết lập công cụ theo quy trình kinh doanh của riêng bạn và dùng thử ngay lập tức.
              </p>
            </div>

            <form onSubmit={handleCreateNewTool} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tên công cụ:</label>
                <input
                  type="text"
                  required
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  placeholder="Ví dụ: Tạo kịch bản Livestream chốt đơn, Viết bài SEO..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả ngắn gọn chức năng:</label>
                <input
                  type="text"
                  value={newToolDesc}
                  onChange={(e) => setNewToolDesc(e.target.value)}
                  placeholder="Ví dụ: Tự động hóa kịch bản bán hàng giữ chân 3s..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Danh mục:</label>
                <select
                  value={newToolCategory}
                  onChange={(e) => setNewToolCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                >
                  <option value="ai">AI & Kịch Bản Tự Động</option>
                  <option value="image">Hình Ảnh & Thiết Kế</option>
                  <option value="video-audio">Video & Âm Thanh</option>
                  <option value="work">Công Việc & Bán Hàng</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Câu lệnh hướng dẫn AI (Prompt Template):</label>
                <textarea
                  rows={3}
                  value={newToolPrompt}
                  onChange={(e) => setNewToolPrompt(e.target.value)}
                  placeholder="Hãy đóng vai chuyên gia content, phân tích chủ đề {input} và tạo kịch bản..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateToolModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="bg-[#F28A24] hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Lưu &amp; Dùng Công Cụ Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-[#0A0317] text-white border-t border-white/10 pt-12 pb-16 sm:pb-24 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* CỘT 1: HỌC LÀM ONLINE MỖI NGÀY (BỎ LOGO, ĐẨY DỮ LIỆU TIẾN LÊN) */}
            <div className="md:col-span-5 space-y-4">
              <h3 className="text-[20px] font-black text-white uppercase tracking-tight">
                {siteSettings.general?.siteName || 'HỌC LÀM ONLINE MỖI NGÀY'}
              </h3>

              {/* Vạch gradient Coral-Orange */}
              <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />

              <p className="text-[15px] sm:text-[16px] text-slate-200 leading-relaxed font-normal max-w-sm pt-0.5">
                {siteSettings.general?.description ||
                  'Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số. Tự học - Tự làm - Tự chủ.'}
              </p>

              <div className="space-y-3 text-[15px] sm:text-[16px] text-slate-200 pt-1">
                {/* Email */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-[#FF914D] shrink-0 border border-white/10">
                    <Mail className="w-4 h-4" />
                  </div>
                  <a
                    href={`mailto:${siteSettings.general?.email || 'huenguyenvideoai@gmail.com'}`}
                    className="text-white hover:text-[#FF914D] transition-colors font-medium"
                  >
                    {siteSettings.general?.email || 'huenguyenvideoai@gmail.com'}
                  </a>
                </div>

                {/* Liên hệ */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-[#FF914D] shrink-0 border border-white/10">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-300 font-medium">Liên hệ:</span>
                    <a
                      href={`tel:${siteSettings.general?.hotline || '0975949538'}`}
                      className="text-[#FF914D] font-bold hover:underline"
                    >
                      {siteSettings.general?.hotline || '0975949538'}
                    </a>
                  </div>
                </div>

                {/* Hàng icon mạng xã hội: Facebook, Zalo, YouTube, TikTok - đẩy sát số liên hệ, căn lề trái */}
                <div className="!mt-2.5 flex items-center justify-start gap-4 text-slate-400">
                  {/* Facebook */}
                  <a
                    href={siteSettings.general?.social?.facebook || 'https://www.facebook.com/coach.hue.nguyen/'}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="Facebook"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>

                  {/* Zalo */}
                  <a
                    href={siteSettings.general?.social?.zalo || 'https://zalo.me/0975949538'}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="Zalo"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 32 32">
                      <path d="M16 3C8.82 3 3 8.15 3 14.5c0 3.73 1.99 7.04 5.09 9.17l-1.32 4.67a.75.75 0 0 0 .93.92l5.44-1.87c.92.21 1.88.32 2.86.32 7.18 0 13-5.15 13-11.5S23.18 3 16 3zm-5.25 15.25a.75.75 0 0 1-.75-.75c0-.25.1-.47.28-.63l3.22-3.62H10.5a.75.75 0 0 1 0-1.5h4a.75.75 0 0 1 .75.75c0 .25-.1.47-.28.63l-3.22 3.62h3.25a.75.75 0 1 1 0 1.5h-4.25zm6.5 0a.75.75 0 0 1-.75-.75v-5a.75.75 0 0 1 1.5 0v4.25h2a.75.75 0 0 1 0 1.5h-2.75zm5.75 0a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5zm0-1.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5z"/>
                    </svg>
                  </a>

                  {/* YouTube */}
                  <a
                    href={siteSettings.general?.social?.youtube || 'https://www.youtube.com/@xaykenhcunghue'}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="YouTube"
                  >
                    <svg className="w-5.5 h-5.5 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>

                  {/* TikTok */}
                  <a
                    href={siteSettings.general?.social?.tiktok || 'https://www.tiktok.com/@xaykenhcunghue'}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="TikTok"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.27 6.27 0 0 0 1.87-4.48V8.69a8.18 8.18 0 0 0 4.79 1.54V6.78a4.85 4.85 0 0 1-.89-.09z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* CỘT 2: THÔNG TIN */}
            <div className="md:col-span-3 space-y-3.5">
              <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Thông tin</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li>
                  <Link
                    href="/gioi-thieu"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('about');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer font-bold text-white"
                  >
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ebooks"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('ebook');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                  >
                    Ebook
                  </Link>
                </li>
                <li>
                  <Link
                    href="/blog"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('blog');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                  >
                    Blog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dong-hanh"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('community');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                  >
                    Đồng Hành
                  </Link>
                </li>
                <li><button onClick={() => setActivePolicyModal('payment')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Thông tin thanh toán</button></li>
                <li><button onClick={() => setActivePolicyModal('refund')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Chính sách hoàn tiền</button></li>
                <li><a href={`tel:${siteSettings.general?.hotline || '0975949538'}`} className="hover:text-[#FF914D] transition-colors">Liên hệ hỗ trợ</a></li>
                <li><button onClick={() => setActivePolicyModal('privacy')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Chính sách bảo mật</button></li>
              </ul>
            </div>

            {/* CỘT 3: BLOGS (BỎ MỤC LIÊN KẾT, DỊCH BLOGS SANG TRÁI) */}
            <div className="md:col-span-4 space-y-3.5">
              <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Blogs</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Kinh doanh online</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Marketing - Bán hàng</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Quản lý &amp; Tự động hóa</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Xây dựng nhân hiệu</button></li>
                <li>
                  <Link
                    href="/khoa-hoc"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('courses');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                  >
                    Khóa học trực tuyến
                  </Link>
                </li>
                <li>
                  <Link
                    href="/combo"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('deals');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer font-bold text-amber-300"
                  >
                    Combo Ưu đãi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cong-cu"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('tools');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                  >
                    AI &amp; Công cụ số
                  </Link>
                </li>
                <li>
                  <Link
                    href="/thiet-ke-web"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentTab('skills');
                    }}
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                  >
                    Thiết kế Web &amp; Landing Page
                  </Link>
                </li>
              </ul>
            </div>

          </div>

          {/* ĐƯỜNG KẺ NGANG + PHẦN CHÂN TRANG CUỐI CÙNG (BẢN QUYỀN & CHÍNH SÁCH) */}
          <div className="border-t border-white/10 mt-10 sm:mt-12 pt-6 sm:pt-7">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center text-xs sm:text-sm text-slate-300 font-medium">
              {/* Bản quyền bên trái - căn lề thẳng hàng Cột 1 */}
              <div className="md:col-span-5 flex items-center">
                <span>{siteSettings.general?.copyrightText || 'Bản quyền thuộc về © Học Làm Online'}</span>
              </div>

              {/* Hướng dẫn thanh toán & Điều khoản sử dụng & Chính sách hoàn tiền (Căn thẳng hàng bên dưới cột menu Footer) */}
              <div className="md:col-span-7 flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 md:justify-start text-slate-400 text-xs sm:text-sm whitespace-nowrap">
                <button
                  onClick={() => setActivePolicyModal('payment')}
                  className="hover:text-[#FF914D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Hướng dẫn thanh toán
                </button>
                <span className="text-white/20 inline">•</span>
                <button
                  onClick={() => setActivePolicyModal('terms')}
                  className="hover:text-[#FF914D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Điều khoản sử dụng
                </button>
                <span className="text-white/20 inline">•</span>
                <button
                  onClick={() => setActivePolicyModal('refund')}
                  className="hover:text-[#FF914D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Chính sách hoàn tiền
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* MODAL HIỂN THỊ CHÍNH SÁCH BẢO MẬT & ĐIỀU KHOẢN DỊCH VỤ & THANH TOÁN */}
      {activePolicyModal && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePolicyModal(null);
          }}
          className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200"
        >
          <div className="max-w-3xl w-full max-h-[88vh] bg-white text-slate-800 rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-4.5 bg-gradient-to-r from-[#FFF8F6] to-[#FFF0ED] border-b border-[#F2D9D3] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF914D] to-[#C45050] text-white flex items-center justify-center shadow-md">
                  {activePolicyModal === 'privacy' && <ShieldCheck className="w-5 h-5" />}
                  {activePolicyModal === 'terms' && <FileText className="w-5 h-5" />}
                  {activePolicyModal === 'refund' && <Award className="w-5 h-5" />}
                  {activePolicyModal === 'payment' && <QrCode className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#111827]">
                    {activePolicyModal === 'privacy' && 'Chính Sách Bảo Mật Thông Tin'}
                    {activePolicyModal === 'terms' && 'Điều Khoản Sử Dụng Dịch Vụ'}
                    {activePolicyModal === 'refund' && 'Chính Sách Hoàn Tiền & Đổi Trả'}
                    {activePolicyModal === 'payment' && 'Hướng Dẫn & Quy Định Thanh Toán'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Cập nhật mới nhất từ hệ thống {siteSettings.general?.siteName || 'Học Làm Online'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActivePolicyModal(null)}
                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body with formatted Markdown */}
            <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-4">
              {activePolicyModal === 'privacy' && renderPolicyMarkdown(siteSettings.policies?.privacyPolicy)}
              {activePolicyModal === 'terms' && renderPolicyMarkdown(siteSettings.policies?.termsOfService)}
              {activePolicyModal === 'refund' && renderPolicyMarkdown(siteSettings.policies?.refundPolicy)}
              {activePolicyModal === 'payment' && renderPolicyMarkdown(siteSettings.policies?.paymentGuide)}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <div className="text-xs text-slate-500 hidden sm:block">
                Hotline hỗ trợ:{' '}
                <a href={`tel:${siteSettings.general?.hotline || '0975949538'}`} className="font-bold text-[#C45050]">
                  {siteSettings.general?.hotline || '0975949538'}
                </a>
              </div>
              <button
                onClick={() => setActivePolicyModal(null)}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm shadow-md hover:brightness-105 cursor-pointer ml-auto"
              >
                Đã Hiểu &amp; Đóng
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
export default AiAcademyWeb;
