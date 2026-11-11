"use client";

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Download,
  ArrowRight,
  CheckCircle2,
  Clock,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  QrCode,
  Copy,
  Check,
  Award,
  Zap,
  Mic,
  DollarSign,
  FileEdit,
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
  Scissors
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
    previewImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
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
    previewImage: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80',
    customVisual: 'photobooth-strip'
  },
  {
    id: 'personal-color',
    title: 'Kiểm tra màu cá nhân',
    subtitle: 'Kiểm tra Personal Color của bạn',
    category: 'color',
    previewImage: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80',
    customVisual: 'personal-color-portrait'
  }
];

// --- DỮ LIỆU TẤT CẢ CÔNG CỤ (TAB "CÔNG CỤ" - THEO ẢNH THAM CHIẾU COLORME SỐ 1) ---
export interface CatalogTool {
  id: string;
  title: string;
  subtitle: string;
  category: 'image' | 'video-audio' | 'typography' | 'color' | 'work' | 'ai';
  categoryLabel: string;
  profession: 'design' | 'video' | 'content' | 'photo' | 'art' | 'genz';
  professionLabel: string;
  badge?: string;
  bgClass: string;
  visualType: string;
  previewImage?: string;
}

export const ALL_TOOLS_CATALOG: CatalogTool[] = [
  {
    id: 'remove-bg',
    title: 'Xoá nền ảnh',
    subtitle: 'Tách chủ thể, xuất PNG nền trong suốt',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f4f1fb]',
    visualType: 'perfume-cutout'
  },
  {
    id: 'sfx-ai',
    title: 'Tạo hiệu ứng âm thanh',
    subtitle: 'Thư viện SFX miễn phí, tạo mới bằng AI',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#fdf2f2]',
    visualType: 'sfx-pads'
  },
  {
    id: 'upscale-img',
    title: 'Tăng độ phân giải',
    subtitle: 'Phóng to ảnh 2x - 4x mà vẫn nét',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f0f7ff]',
    visualType: 'upscale-compare'
  },
  {
    id: 'compress-img',
    title: 'Nén & đổi định dạng ảnh',
    subtitle: 'JPG, PNG, WebP, AVIF nhẹ hơn',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'content',
    professionLabel: 'Làm content',
    bgClass: 'bg-[#fcf8ec]',
    visualType: 'img-badges'
  },
  {
    id: 'font-pairing',
    title: 'Gợi ý ghép font',
    subtitle: 'Cặp font tiêu đề & nội dung hợp nhau',
    category: 'typography',
    categoryLabel: 'Thiết kế & chữ',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f4f1fd]',
    visualType: 'font-summer'
  },
  {
    id: 'qr-code',
    title: 'Tạo mã QR',
    subtitle: 'QR có logo, màu theo thương hiệu',
    category: 'work',
    categoryLabel: 'Học tập & công việc',
    profession: 'content',
    professionLabel: 'Làm content',
    bgClass: 'bg-[#fff1f2]',
    visualType: 'qr-logo'
  },
  {
    id: 'vector-convert',
    title: 'Chuyển ảnh sang vector',
    subtitle: 'Từ PNG/JPG sang SVG để in ấn',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#fff5ec]',
    visualType: 'vector-art'
  },
  {
    id: 'color-palette',
    title: 'Trích xuất bảng màu',
    subtitle: 'Lấy mã HEX từ ảnh bất kỳ',
    category: 'color',
    categoryLabel: 'Màu sắc & bố cục',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f0faf4]',
    visualType: 'palette-deck'
  },
  {
    id: 'compress-video',
    title: 'Nén video',
    subtitle: 'Giảm dung lượng MP4 ngay trên trình duyệt',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#edf9f8]',
    visualType: 'video-compress'
  },
  {
    id: 'crop-video',
    title: 'Cắt & crop video',
    subtitle: 'Cắt đoạn, cắt khung 9:16, 1:1, 16:9',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#f1f4fe]',
    visualType: 'video-ratio'
  },
  {
    id: 'chroma-key',
    title: 'Xoá phông xanh video',
    subtitle: 'Tách nền xanh, nền trong suốt hoặc nền mới',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#ebfbf2]',
    visualType: 'green-screen'
  },
  {
    id: 'video-gif',
    title: 'Video ⇄ GIF',
    subtitle: 'Đổi video sang GIF và ngược lại',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'genz',
    professionLabel: 'Gen Z / hằng ngày',
    bgClass: 'bg-[#fff1f5]',
    visualType: 'gif-frames'
  },
  {
    id: 'upscale-video',
    title: 'Tăng độ phân giải video',
    subtitle: 'Làm nét, phóng to video ngay trên máy bạn',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#f0f8ff]',
    visualType: 'video-4k'
  },
  {
    id: 'vn-fonts',
    title: 'Tìm font tiếng Việt',
    subtitle: 'Gần 500 font Google gõ đủ dấu tiếng Việt',
    category: 'typography',
    categoryLabel: 'Thiết kế & chữ',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    badge: 'Hot',
    bgClass: 'bg-[#fffdec]',
    visualType: 'fonts-vn'
  },
  {
    id: 'colormeow',
    title: 'ColorMeow',
    subtitle: 'Trắc nghiệm tính cách sáng tạo: bạn là chú mèo nào?',
    category: 'work',
    categoryLabel: 'Học tập & công việc',
    profession: 'genz',
    professionLabel: 'Gen Z / hằng ngày',
    bgClass: 'bg-[#fef6ea]',
    visualType: 'cat-quiz'
  },
  {
    id: 'crop-rotate-img',
    title: 'Cắt & xoay ảnh',
    subtitle: 'Cắt theo tỉ lệ, xoay, lật, chỉnh thẳng ảnh',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'photo',
    professionLabel: 'Nhiếp ảnh',
    bgClass: 'bg-[#f0faf4]',
    visualType: 'crop-landscape'
  }
];

// --- DỮ LIỆU KHÓA HỌC THỰC CHIẾN (CHUẨN 100% THEO ẢNH THAM CHIẾU SỐ 3) ---
export interface Course {
  id: string;
  title: string;
  category: 'course' | 'starter-kit' | 'coaching';
  categoryLabel: string;
  badge?: string;
  price: number;
  originalPrice: number;
  duration: string;
  shortDesc: string;
  thumbnail: string;
  highlights: string[];
  curriculum: { title: string; desc: string }[];
}

export const COURSES_DATA: Course[] = [
  {
    id: 'quy-trinh-xay-kenh-seo',
    title: 'Quy trình xây kênh chuẩn SEO',
    category: 'course',
    categoryLabel: 'Khoá học thực chiến',
    badge: 'Nổi bật nhất',
    price: 890000,
    originalPrice: 1890000,
    duration: '8 Buổi (16 Giờ học thực chiến)',
    shortDesc: 'Từng bước làm chủ quy trình xây dựng kênh video ngắn chuẩn SEO từ nghiên cứu từ khóa, lên kịch bản AI, sản xuất hàng loạt video chất lượng cao và giữ chân người xem 3 giây đầu tiên để bứt phá view tự nhiên.',
    thumbnail: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80',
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
    categoryLabel: 'Khoá học thực chiến',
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
    id: 'blogger-123blog',
    title: '1.2.3Blog - Trở Thành Blogger (Học Free)',
    category: 'course',
    categoryLabel: 'Khóa học miễn phí',
    price: 0,
    originalPrice: 490000,
    duration: 'Khóa học online tự học',
    shortDesc: 'Khóa học miễn phí giúp bạn xây dựng blog & trở thành một Blogger chuyên nghiệp, tạo cộng đồng - gia tăng thu nhập.',
    thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    highlights: [
      'Các bước tạo blog cá nhân chuẩn SEO từ số 0',
      'Kỹ năng viết bài thu hút và giữ chân độc giả',
      'Cách kiếm tiền từ quảng cáo, tiếp thị liên kết và tài trợ blog'
    ],
    curriculum: [
      { title: 'Buổi 1: Xây dựng nền tảng blog cá nhân vững chắc', desc: 'Thiết lập tên miền, hosting và giao diện blog chuyên nghiệp.' },
      { title: 'Buổi 2: Sáng tạo nội dung chất lượng cao & SEO', desc: 'Chiến lược từ khóa giúp blog lên top Google tự nhiên.' }
    ]
  },
  {
    id: 'set-forget-digital-product',
    title: 'Set & Forget - Kinh Doanh Sản Phẩm Số',
    category: 'starter-kit',
    categoryLabel: 'Bộ công cụ số',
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
  }
];

// --- DỮ LIỆU TIN TỨC ---
export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
  summary: string;
  image: string;
  views: number;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Cách một chủ shop thời trang sản xuất 30 video TikTok mỗi tháng chỉ trong 2 tiếng cuối tuần',
    category: 'AI Cho Chủ Shop',
    readTime: '6 phút đọc',
    date: '01/11/2026',
    author: 'Huệ Nguyễn AI',
    summary: 'Chi tiết quy trình tự động hóa từ bước cào xu hướng, dùng AI sinh 30 kịch bản ngắn, dựng template hàng loạt trên CapCut mà không cần thuê đội ngũ media đắt đỏ.',
    image: 'https://images.unsplash.com/photo-1579208575657-c595a05383b7?auto=format&fit=crop&w=600&q=80',
    views: 3420
  },
  {
    id: '2',
    title: 'Hành trình từ người làm công ăn lương đến AI Freelancer kiếm 25 triệu/tháng tại nhà',
    category: 'Nghề Tự Do (FINlancer)',
    readTime: '8 phút đọc',
    date: '28/10/2026',
    author: 'Huệ Nguyễn AI',
    summary: 'Bài học thực tế về việc làm chủ kỹ năng Prompt Engineering và dựng video AI để nhận hợp đồng quản trị kênh cho các doanh nghiệp vừa và nhỏ.',
    image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80',
    views: 5120
  },
  {
    id: '3',
    title: 'Top 5 công cụ tạo video AI không lộ mặt đỉnh nhất năm 2026 dành cho người mới',
    category: 'Công Cụ AI',
    readTime: '5 phút đọc',
    date: '25/10/2026',
    author: 'Huệ Nguyễn AI',
    summary: 'Đánh giá chi tiết điểm mạnh và chi phí của Kling 2.0, Runway Gen-3, Midjourney v7 và ElevenLabs tiếng Việt để tối ưu chi phí làm kênh.',
    image: 'https://images.unsplash.com/photo-1535378917042-10a22c95931a?auto=format&fit=crop&w=600&q=80',
    views: 4890
  }
];


// DỮ LIỆU SLIDE CHO MÔ HÌNH HERO TƯƠNG TÁC LAI (HYBRID HERO) - CẢM HỨNG VINBUS
const HERO_SLIDES = [
  {
    id: 0,
    tag: '⚡ AI AUTOMATION',
    tagBadge: 'HOT TRENDING',
    title: 'Quy Trình Xây Kênh Chuẩn SEO & Triệu View',
    desc: 'Làm chủ công nghệ AI biến kịch bản thành video ngắn viral trên TikTok, Shorts & Reels. Tối ưu thuật toán tìm kiếm và tăng trưởng tệp khách hàng tự nhiên.',
    image: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=1000&q=80',
    metricBadge: { icon: '📈', text: '+300% Doanh Số', sub: 'Tăng trưởng tự động' },
    highlightPill: { icon: '🔥', text: '12.500+ Học viên thực chiến' },
    ctaTarget: 'courses-section',
    ctaText: 'Xem Khóa Học Xây Kênh',
  },
  {
    id: 1,
    tag: '🤖 100% AI TECH',
    tagBadge: 'FREE 100%',
    title: 'AI Biến Ảnh & Kịch Bản Thành Video Tự Động',
    desc: 'Tự động hóa hoàn toàn từ ảnh tĩnh sang video nói mượt mà, gõ lệnh typewriter, ghép nhạc chuẩn xác, không cần lộ mặt hay thiết bị quay đắt đỏ.',
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=80',
    metricBadge: { icon: '⚡', text: 'Xuất Video 60s', sub: 'Tiết kiệm 90% thời gian' },
    highlightPill: { icon: '✨', text: 'Hơn 150+ công cụ miễn phí' },
    ctaTarget: 'tools-section',
    ctaText: 'Trải Nghiệm Công Cụ AI',
  },
  {
    id: 2,
    tag: '💰 KIẾM TIỀN ONLINE',
    tagBadge: 'PASSIVE INCOME',
    title: 'Cỗ Máy Marketing & Bán Hàng Tự Động 24/7',
    desc: 'Xây dựng phễu bán hàng khép kín từ nội dung AI đến trang thanh toán VietQR tự động, biến đam mê công nghệ thành nguồn thu nhập thụ động bền vững.',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
    metricBadge: { icon: '💰', text: 'Cỗ Máy Tự Động 24/7', sub: 'Chốt đơn không ngưng nghỉ' },
    highlightPill: { icon: '🎯', text: 'Tối ưu quy trình X3 kết quả' },
    ctaTarget: 'lead-magnet-section',
    ctaText: 'Nhận Ebook Bán Hàng',
  },
];

export function AiAcademyWeb() {
  // Navigation: home | tools | courses | blog | community
  const [currentTab, setCurrentTab] = useState<'home' | 'tools' | 'courses' | 'blog' | 'community'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search input state
  const [searchKeyword, setSearchKeyword] = useState('');
  // State cho Mô hình Hero Tương Tác Lai (Hybrid Hero)
  const [heroSlide, setHeroSlide] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHeroHovered]);


  // Login Modal state
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginPhone, setLoginPhone] = useState('');

  // Interactive Tools state (Hỗ trợ Tab Công Cụ colorME & Modal tương tác)
  const [activeInteractiveTool, setActiveInteractiveTool] = useState<CatalogTool | FreeToolCard | null>(null);
  const [toolFilterCategory, setToolFilterCategory] = useState<string>('all');
  const [toolFilterProfession, setToolFilterProfession] = useState<string>('all');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [sampleFontText, setSampleFontText] = useState('Học Làm Online - Tự do tài chính & nhân hiệu');
  const [bgRemoveState, setBgRemoveState] = useState<'original' | 'processing' | 'done'>('original');
  const [videoCropRatio, setVideoCropRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [selectedSfxIndex, setSelectedSfxIndex] = useState<number | null>(null);
  const [scriptTopic, setScriptTopic] = useState('thời trang');
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [qrText, setQrText] = useState('https://hoclamonline.com');

  // Checkout modal
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState<Course | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'qr' | 'success'>('form');
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [copiedSTK, setCopiedSTK] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [orderCode, setOrderCode] = useState('');

  // Lead magnet state
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadDownloaded, setLeadDownloaded] = useState(false);

  const handleOpenCheckout = (course: Course) => {
    setSelectedCourseForDetail(null);
    setCheckoutCourse(course);
    setCheckoutStep('form');
    setOrderCode(`HLO${Math.floor(1000 + Math.random() * 9000)}`);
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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* 2. HEADER NAVIGATION - MÀU XANH NAVY #142B49, CHỮ TRẮNG, LOGO CHUẨN MỚI */}
      <header className="sticky top-0 z-40 bg-[#0C4E80] text-white border-b border-white/15 shadow-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Brand theo ảnh đính kèm mới */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            {/* Vệt nền trắng mềm mại làm logo nổi bật rực rỡ trên nền xanh #0C4E80 */}
            <div className="inline-flex items-center bg-white px-3 sm:px-3.5 py-1.5 rounded-2xl shadow-md border border-white/40 group-hover:shadow-lg transition-all">
              <img
                src="/logo.png"
                alt="HoclamOnline.com - Tự học - Tự làm - Tự chủ"
                className="h-7 sm:h-8.5 w-auto object-contain transition-transform group-hover:scale-102"
              />
            </div>
          </div>

          {/* Desktop Nav Links (5 Tab: Trang Chủ, Công Cụ, Khóa Học, Tin Tức, Cộng Đồng) */}
          <nav className="hidden md:flex items-center gap-1 bg-white/10 p-1.5 rounded-full border border-white/10">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                currentTab === 'home'
                  ? 'bg-[#F28A24] text-white shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              Trang Chủ
            </button>
            <button
              onClick={() => setCurrentTab('tools')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                currentTab === 'tools'
                  ? 'bg-[#F28A24] text-white shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              Công Cụ
            </button>
            <button
              onClick={() => setCurrentTab('courses')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                currentTab === 'courses'
                  ? 'bg-[#F28A24] text-white shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              Khóa Học
            </button>
            <button
              onClick={() => setCurrentTab('blog')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                currentTab === 'blog'
                  ? 'bg-[#F28A24] text-white shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              Tin Tức
            </button>
            <button
              onClick={() => setCurrentTab('community')}
              className={`px-3.5 py-1.5 rounded-full text-[13px] font-semibold transition-all ${
                currentTab === 'community'
                  ? 'bg-[#F28A24] text-white shadow-sm'
                  : 'text-white/80 hover:text-white hover:bg-white/5 font-medium'
              }`}
            >
              Cộng Đồng
            </button>
          </nav>

          {/* NÚT ĐĂNG NHẬP (MÀU CAM NĂNG LƯỢNG #F28A24, BO GÓC 12-16px) */}
          <div className="hidden lg:flex items-center gap-3">
            <button
              onClick={() => setLoginModalOpen(true)}
              className="flex items-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white px-6 py-2.5 rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg"
            >
              <User className="w-4 h-4" />
              <span>Đăng Nhập</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setLoginModalOpen(true)}
              className="p-2 text-xs font-semibold bg-[#F28A24] text-white rounded-xl flex items-center gap-1 shadow-sm"
            >
              <User className="w-3.5 h-3.5" />
              <span>Đăng Nhập</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white/90 hover:bg-white/10 rounded-xl"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#142B49] px-4 pt-3 pb-5 space-y-2 shadow-xl">
            <button
              onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
            >
              Trang Chủ
            </button>
            <button
              onClick={() => { setCurrentTab('tools'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
            >
              Công Cụ
            </button>
            <button
              onClick={() => { setCurrentTab('courses'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
            >
              Khóa Học
            </button>
            <button
              onClick={() => { setCurrentTab('blog'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
            >
              Tin Tức
            </button>
            <button
              onClick={() => { setCurrentTab('community'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10"
            >
              Cộng Đồng
            </button>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 3. TRANG CHỦ                                                              */}
      {/* ========================================================================= */}
      {currentTab === 'home' && (
        <>
          {/* SECTION 1: HERO SECTION TƯƠNG TÁC LAI (HYBRID HERO) + MỤC TÌM KIẾM - NỀN TRẮNG KEM #FFF9F0 */}
          <section className="relative overflow-hidden pt-6 pb-12 lg:pt-8 lg:pb-14 bg-[#FFF9F0]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* MÔ HÌNH HERO TƯƠNG TÁC LAI (HYBRID HERO): CỘT TRÁI TĨNH + CỘT PHẢI 3 SLIDE ĐỘNG */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-16">
                
                {/* Left Column: Text + Nhãn Công Nghệ VinBus + 2 Nút Bấm Cam #F28A24 */}
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  
                  {/* Nhãn tag công nghệ nhỏ Xanh Neon / Mint (#00D26A) học từ VinBus */}
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-[#00D26A]/40 text-[#059669] text-xs sm:text-sm font-bold tracking-wide shadow-2xs">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D26A] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00D26A]"></span>
                    </span>
                    <span>⚡ AI AUTOMATION • THỰC CHIẾN 100%</span>
                  </div>

                  {/* Tiêu đề chính */}
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0C6467] tracking-tight leading-[1.24]">
                    Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, <span className="text-[#F28A24]">X3 doanh số</span>
                  </h1>

                  {/* Vạch gạch gradient trang trí dưới tiêu đề (giống phong cách vạch xanh VinBus) */}
                  <div className="flex items-center gap-2 pt-0.5 justify-center lg:justify-start">
                    <div className="w-16 sm:w-24 h-1.5 rounded-full bg-gradient-to-r from-[#00D26A] via-[#10B981] to-[#F28A24]" />
                    <div className="w-3.5 h-1.5 rounded-full bg-[#F28A24]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#142B49]" />
                  </div>

                  <p className="text-base sm:text-lg text-slate-700 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0">
                    Học Làm Online đồng hành cùng bạn làm chủ công nghệ AI, biến các quy trình sản xuất video, kịch bản, và bán hàng phức tạp thành cỗ máy tự động hóa hoạt động 24/7.
                  </p>

                  {/* 2 Nút Bấm: Nhận ebook quy trình xây kênh & Xem Khóa Học */}
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                    <button
                      onClick={() => {
                        const el = document.getElementById('lead-magnet-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white px-7 py-3.5 rounded-xl font-semibold text-base shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Download className="w-5 h-5" />
                      <span>Nhận ebook quy trình xây kênh</span>
                    </button>

                    <button
                      onClick={() => {
                        const el = document.getElementById('courses-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-transparent hover:bg-[#F28A24] text-[#F28A24] hover:text-white border-2 border-[#F28A24] px-7 py-3.5 rounded-xl font-semibold text-base transition-all hover:shadow-md cursor-pointer"
                    >
                      <span>Xem Khóa Học</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Cam kết thực tế */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 pt-2 text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tự học - Tự làm - Tự chủ</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cầm tay chỉ việc 100%</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Ra kết quả ngay tuần đầu</span>
                  </div>
                </div>

                {/* Right Column: CỤM SLIDER TƯƠNG TÁC 3 SLIDE VỚI BADGE CÔNG NGHỆ (HYBRID CAROUSEL) */}
                <div className="lg:col-span-5 relative">
                  <div 
                    className="relative mx-auto max-w-lg lg:max-w-none group"
                    onMouseEnter={() => setIsHeroHovered(true)}
                    onMouseLeave={() => setIsHeroHovered(false)}
                  >
                    {/* Khung ảnh công nghệ bo góc 24px với bóng đổ sâu */}
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#142B49] aspect-4/3 sm:aspect-16/11 lg:aspect-4/3">
                      
                      {/* Render các slide với hiệu ứng chuyển đổi mượt mà */}
                      {HERO_SLIDES.map((slide, idx) => {
                        const isActive = heroSlide === idx;
                        return (
                          <div
                            key={slide.id}
                            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                              isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
                            }`}
                          >
                            {/* Ảnh nền slide thực tế */}
                            <img
                              src={slide.image}
                              alt={slide.title}
                              className="w-full h-full object-cover"
                            />

                            {/* Lớp phủ gradient chuyển mượt từ đen/navy ở đáy */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#142B49] via-[#142B49]/60 to-black/25" />

                            {/* Badge Top-Left: Tag AI & Badge nổi bật */}
                            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                              <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider bg-slate-950/80 backdrop-blur-md text-[#00D26A] border border-[#00D26A]/50 flex items-center gap-1.5 shadow-md">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#00D26A] animate-pulse" />
                                {slide.tag}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#00D26A] text-slate-950 uppercase shadow-sm">
                                {slide.tagBadge}
                              </span>
                            </div>

                            {/* Badge Top-Right: Metric nổi bật (Glassmorphism) */}
                            <div className="absolute top-4 right-4 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-white/60 flex items-center gap-2.5 animate-in fade-in zoom-in-95">
                              <span className="text-xl">{slide.metricBadge.icon}</span>
                              <div>
                                <div className="text-xs font-black text-[#0C6467] leading-tight">{slide.metricBadge.text}</div>
                                <div className="text-[10px] text-slate-500 font-medium">{slide.metricBadge.sub}</div>
                              </div>
                            </div>

                            {/* Nội dung Text chính ở chân Slide */}
                            <div className="absolute bottom-16 left-4 right-4 z-20 space-y-1.5 text-white">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md text-[11px] font-bold text-amber-300 border border-white/20">
                                <span>{slide.highlightPill.icon}</span>
                                <span>{slide.highlightPill.text}</span>
                              </div>

                              <h3 className="text-lg sm:text-xl font-black text-white leading-snug drop-shadow-md">
                                {slide.title}
                              </h3>

                              <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed font-normal">
                                {slide.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}

                      {/* BỘ ĐIỀU KHIỂN CHUYỂN SLIDE (STYLE TAB SỐ 01 02 03 VINBUS + MŨI TÊN) */}
                      <div className="absolute bottom-3 left-4 right-4 z-30 flex items-center justify-between pt-2.5 border-t border-white/15">
                        
                        {/* 3 Tab số: 01, 02, 03 */}
                        <div className="flex items-center gap-2">
                          {HERO_SLIDES.map((slide, idx) => {
                            const isActive = heroSlide === idx;
                            return (
                              <button
                                key={slide.id}
                                onClick={() => setHeroSlide(idx)}
                                className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  isActive
                                    ? 'bg-[#00D26A] text-slate-950 shadow-md scale-105'
                                    : 'bg-white/20 hover:bg-white/30 text-white/90 backdrop-blur-xs'
                                }`}
                              >
                                <span>0{idx + 1}</span>
                                {isActive && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* 2 Nút Prev / Next mũi tên */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                            title="Slide trước"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                            title="Slide kế tiếp"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                      </div>

                    </div>
                  </div>
                </div>

              </div>

              {/* MỤC TÌM KIẾM THEO ĐÚNG YÊU CẦU MỚI */}
              <div className="pt-10 border-t border-orange-200/60 text-center max-w-4xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C6467] mb-2 tracking-tight">
                  Hôm nay bạn muốn học gì?
                </h2>
                
                {/* Vạch gradient trang trí dưới tiêu đề */}
                <div className="w-12 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24] mx-auto mb-6" />

                <div className="relative flex items-center bg-white rounded-xl shadow-lg shadow-orange-950/5 border-2 border-slate-200 overflow-hidden p-1.5 focus-within:border-[#F28A24] transition-all">
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="Nhập từ khoá bạn muốn tìm..."
                    className="flex-1 px-5 py-3.5 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (searchKeyword.trim()) {
                        setCurrentTab('courses');
                      }
                    }}
                    className="bg-[#0C4E80] hover:bg-[#093d65] text-white font-semibold px-7 py-3.5 rounded-xl text-sm transition-all shadow-sm cursor-pointer"
                  >
                    Tìm kiếm
                  </button>
                </div>

                {/* Danh sách từ khóa tìm nhiều nhất: Đã đổi sang 4 từ khóa mới & Chữ màu cam + Badge HOT TRENDING */}
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-5 text-xs sm:text-sm text-slate-600 font-medium">
                  <span className="font-bold text-[#0C6467]">Tìm nhiều nhất:</span>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Quy trình Xây kênh
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Tạo video từ ảnh
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Edit video tự động
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Tạo landing page
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Affiliate marketing
                  </button>
                </div>

              </div>

            </div>
          </section>

          {/* SECTION 2: ĐỐI TƯỢNG PHÙ HỢP - NỀN XANH NHẠT #EAF2F8 */}
          <section className="pt-8 pb-14 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-8">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0C6467]">
                  Nền Tảng Này Dành Cho Ai?
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2.5 leading-relaxed font-normal">
                  Dù bạn là ai, đang bắt đầu từ đâu, Học Làm Online mang đến kiến thức thực chiến để bạn từng bước tự tin làm được, ngay cả khi chưa biết gì
                </p>
              </div>

              {/* 3 Mục: BỎ ICON, THAY VÀO ĐỂ HÌNH ẢNH CHÂN THỰC MINH HỌA */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* 1. Người kinh doanh online */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-5 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=700&q=80"
                        alt="Người kinh doanh online"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C6467] mb-2 group-hover:text-[#F28A24] transition-colors">
                      1. Người Kinh Doanh Online
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-normal mb-4">
                      Chủ shop Facebook, Shopee, TikTok Shop muốn tự sản xuất video review, livestream và bài viết bán hàng hàng ngày mà không mất chi phí thuê media đắt đỏ.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium pt-3 border-t border-slate-100">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Tự động hóa nội dung 30 ngày</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Tăng lượng đơn tự nhiên không phụ thuộc ads</li>
                  </ul>
                </div>

                {/* 2. Kiếm thêm thu nhập */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-5 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80"
                        alt="Kiếm thêm thu nhập"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C6467] mb-2 group-hover:text-[#F28A24] transition-colors">
                      2. Muốn Kiếm Thêm Thu Nhập
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-normal mb-4">
                      Nhân viên văn phòng, mẹ bỉm sữa, sinh viên muốn làm nghề <strong>AI Freelancer</strong>: Nhận làm video, viết kịch bản, làm ảnh quảng cáo tại nhà với thu nhập 10-25tr/tháng.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium pt-3 border-t border-slate-100">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Có thêm nghề tay trái ổn định</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Chỉ cần máy tính & kết nối internet</li>
                  </ul>
                </div>

                {/* 3. Xây nhân hiệu */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-5 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80"
                        alt="Xây dựng nhân hiệu"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C6467] mb-2 group-hover:text-[#F28A24] transition-colors">
                      3. Xây Dựng Nhân Hiệu
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-normal mb-4">
                      Chuyên gia, diễn giả, quản lý muốn biến câu chuyện và năng lực thành thương hiệu cá nhân uy tín đa kênh, thu hút học viên, đối tác và khách hàng chất lượng cao.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium pt-3 border-t border-slate-100">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Định vị chuyên gia trong ngành</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Bán sản phẩm giá cao dễ dàng</li>
                  </ul>
                </div>

              </div>
            </div>
          </section>

          {/* SECTION 3: MỤC "CÔNG CỤ MIỄN PHÍ" - NỀN TRẮNG KEM #FFF9F0 */}
          <section className="pt-8 pb-14 bg-[#FFF9F0] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="text-center max-w-3xl mx-auto mb-8">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0C6467] tracking-tight">
                  Công cụ miễn phí
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2.5 font-normal">
                  Hơn 150 công cụ cho người học thiết kế, chạy ngay trên trình duyệt.
                </p>
              </div>

              {/* 4 Card: MŨI TÊN LÊN PHÍA TRÊN BÊN CẠNH DÒNG TIÊU ĐỀ TÊN CÔNG CỤ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {HOMEPAGE_FREE_TOOLS.map((tool) => (
                  <div
                    key={tool.id}
                    onClick={() => {
                      const matchTool = ALL_TOOLS_CATALOG.find(t => t.id === tool.id) || ALL_TOOLS_CATALOG[0];
                      setActiveInteractiveTool(matchTool);
                    }}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-1 relative"
                  >
                    <div>
                      {/* Tiêu đề công cụ + Mũi tên nằm ngay phía trên bên cạnh */}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-[#0C6467] leading-snug group-hover:text-[#F28A24] transition-colors">
                          {tool.title}
                        </h3>
                        <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#F28A24] text-slate-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0 shadow-2xs">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1">
                        {tool.subtitle}
                      </p>
                    </div>

                    <div className="my-5 rounded-xl overflow-hidden aspect-square w-full shadow-md border border-slate-100 group-hover:scale-103 transition-transform duration-300 relative bg-slate-50 flex items-center justify-center">
                      {tool.id === 'remove-bg' && (
                        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                          <div 
                            className="absolute inset-0 opacity-40"
                            style={{
                              backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                              backgroundSize: '16px 16px',
                              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px'
                            }}
                          />
                          <img
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80"
                            alt="Xóa nền ảnh"
                            className="w-4/5 h-4/5 object-cover rounded-xl shadow-lg relative z-10"
                          />
                        </div>
                      )}

                      {tool.id === 'color-wheel' && (
                        <div className="relative w-full h-full flex items-center justify-center p-3 bg-white">
                          <div 
                            className="w-36 h-36 rounded-full shadow-inner flex items-center justify-center"
                            style={{
                              background: 'conic-gradient(from 0deg, #ff0000, #ff9500, #ffcc00, #34c759, #007aff, #5856d6, #af52de, #ff2d55, #ff0000)'
                            }}
                          >
                            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center" />
                          </div>
                          <div className="absolute left-4 top-4 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs border border-slate-200 text-[10px] font-bold text-slate-800 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#FF9500]"></span>
                            <span>#FF9500</span>
                          </div>
                          <div className="absolute left-4 top-11 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs border border-slate-200 text-[10px] font-bold text-slate-800 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#34C759]"></span>
                            <span>#34C759</span>
                          </div>
                          <div className="absolute left-4 top-18 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs border border-slate-200 text-[10px] font-bold text-slate-800 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#5856D6]"></span>
                            <span>#5856D6</span>
                          </div>
                        </div>
                      )}

                      {tool.id === 'photobooth' && (
                        <div className="relative w-full h-full p-2.5 flex items-center justify-center bg-gradient-to-tr from-amber-200 via-rose-300 to-sky-300 overflow-hidden">
                          <div className="w-24 bg-white p-1 rounded-lg shadow-xl -rotate-6 space-y-1">
                            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" alt="Photobooth 1" className="w-full h-9 object-cover rounded-xs" />
                            <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80" alt="Photobooth 2" className="w-full h-9 object-cover rounded-xs" />
                            <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80" alt="Photobooth 3" className="w-full h-9 object-cover rounded-xs" />
                          </div>
                        </div>
                      )}

                      {tool.id === 'personal-color' && (
                        <div className="relative w-full h-full flex items-center justify-center p-2 bg-gradient-to-br from-rose-50 to-indigo-50">
                          <img
                            src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80"
                            alt="Kiểm tra màu cá nhân"
                            className="w-4/5 h-4/5 object-cover rounded-xl shadow-md rotate-2"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-2 text-right">
                      <span className="text-[11px] font-semibold text-[#F28A24] group-hover:underline">
                        Dùng thử ngay →
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <button
                  onClick={() => {
                    setCurrentTab('tools');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-8 py-3.5 rounded-xl bg-[#F28A24] hover:bg-[#d9771a] text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                >
                  Tất cả công cụ
                </button>
              </div>

            </div>
          </section>

          {/* SECTION 4: MỤC "KHÓA HỌC" - NỀN XANH NHẠT #EAF2F8 */}
          <section id="courses-section" className="pt-8 pb-14 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div className="max-w-3xl">
                  <span className="text-sm font-semibold text-[#F28A24] uppercase tracking-wider">
                    Khoá học thực chiến
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0C6467] mt-1 tracking-tight leading-snug">
                    Học cách xây dựng chiến lược kinh doanh, cộng đồng & tạo nguồn thu nhập từ Internet.
                  </h2>
                </div>

                <button
                  onClick={() => setCurrentTab('courses')}
                  className="self-start md:self-auto text-sm font-semibold text-[#F28A24] hover:text-[#d9771a] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Xem các khoá học</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* HÀNG TRÊN: KHÓA ĐẦU TIÊN LÀ QUY TRÌNH XÂY KÊNH CHUẨN SEO (BỎ ICON MIC) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all duration-300 mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Ảnh minh họa phù hợp */}
                  <div className="lg:col-span-5">
                    <div className="rounded-xl overflow-hidden shadow-lg aspect-4/3 relative">
                      <img
                        src={COURSES_DATA[0].thumbnail}
                        alt={COURSES_DATA[0].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Nội dung khóa học chuẩn SEO */}
                  <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                    <span className="inline-block bg-orange-50 text-[#F28A24] font-semibold text-xs px-3 py-1 rounded-full border border-orange-200">
                      Khóa học thực chiến nổi bật nhất
                    </span>

                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0C6467] tracking-tight">
                      {COURSES_DATA[0].title}
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                      {COURSES_DATA[0].shortDesc}
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={() => setSelectedCourseForDetail(COURSES_DATA[0])}
                        className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white px-7 py-3 rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg"
                      >
                        <span>Vào khoá học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* HÀNG DƯỚI: 3 MỤC PHÍA DƯỚI (BỎ ICON, ĐỂ ẢNH MINH HỌA CHÂN THỰC) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Tiếp thị liên kết */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-4 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={COURSES_DATA[1].thumbnail}
                        alt={COURSES_DATA[1].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C6467] mb-2 leading-snug group-hover:text-[#F28A24] transition-colors">
                      {COURSES_DATA[1].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal mb-5">
                      {COURSES_DATA[1].shortDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[1])}
                      className="text-sm font-semibold text-[#F28A24] hover:underline flex items-center gap-1.5"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2. Trở thành Blogger */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-4 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={COURSES_DATA[2].thumbnail}
                        alt={COURSES_DATA[2].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C6467] mb-2 leading-snug group-hover:text-[#F28A24] transition-colors">
                      {COURSES_DATA[2].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal mb-5">
                      {COURSES_DATA[2].shortDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[2])}
                      className="text-sm font-semibold text-[#F28A24] hover:underline flex items-center gap-1.5"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 3. Sản phẩm số */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-4 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={COURSES_DATA[3].thumbnail}
                        alt={COURSES_DATA[3].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C6467] mb-2 leading-snug group-hover:text-[#F28A24] transition-colors">
                      {COURSES_DATA[3].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal mb-5">
                      {COURSES_DATA[3].shortDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[3])}
                      className="text-sm font-semibold text-[#F28A24] hover:underline flex items-center gap-1.5"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </section>

          {/* SECTION 5: LEAD MAGNET EBOOK - NỀN TRẮNG KEM #FFF9F0 */}
          <section id="lead-magnet-section" className="pt-8 pb-14 bg-[#FFF9F0] text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="bg-[#0C4E80] border border-white/15 rounded-3xl p-8 sm:p-12 shadow-2xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  <div className="lg:col-span-7 space-y-4">
                    <span className="bg-[#F28A24] text-white font-bold text-xs px-3.5 py-1 rounded-full uppercase tracking-wider">
                      Quà Tặng Miễn Phí 100%
                    </span>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                      Ebook Quy Trình Xây Kênh Thực Chiến Chuẩn SEO
                    </h2>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-normal">
                      Toàn bộ quy trình từng bước làm chủ kênh video ngắn: Từ nghiên cứu từ khóa ngách, công thức câu lệnh Prompt AI giật tít 3 giây đầu, kịch bản chuyển đổi cao đến kỹ thuật tối ưu hóa thuật toán lên xu hướng tự nhiên.
                    </p>
                    
                    <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-slate-300 font-medium">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#F28A24]" /> File PDF + Notion tương tác
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#F28A24]" /> Cập nhật thuật toán 2026
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#F28A24]" /> Hơn 1.840 lượt tải về
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white text-slate-800 p-6 sm:p-8 rounded-2xl shadow-xl">
                    {leadDownloaded ? (
                      <div className="text-center py-6 space-y-3">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <Check className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-bold text-[#0C6467]">Gửi Ebook Thành Công!</h4>
                        <p className="text-xs text-slate-600">
                          Bộ tài liệu Ebook Quy Trình Xây Kênh Chuẩn SEO đã được gửi vào Zalo/Email của bạn.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setLeadDownloaded(true);
                        }}
                        className="space-y-4"
                      >
                        <h4 className="font-bold text-[#0C6467] text-base">Điền thông tin để nhận Ebook tức thì:</h4>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên của bạn</label>
                          <input
                            type="text"
                            required
                            placeholder="Ví dụ: Huệ Nguyễn"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F28A24]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại (Nhận qua Zalo)</label>
                          <input
                            type="tel"
                            required
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value)}
                            placeholder="0988xxxxxx"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F28A24]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Email nhận file PDF</label>
                          <input
                            type="email"
                            required
                            value={leadEmail}
                            onChange={(e) => setLeadEmail(e.target.value)}
                            placeholder="email@cuaban.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F28A24]"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-[#F28A24] hover:bg-[#d9771a] text-white font-semibold py-3.5 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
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

          {/* SECTION 6: TIN TỨC & BÀI VIẾT - NỀN XANH NHẠT #EAF2F8 */}
          <section className="pt-8 pb-14 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Tiêu đề căn giữa theo đúng yêu cầu */}
              <div className="text-center max-w-3xl mx-auto mb-12">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F28A24] bg-orange-100/80 px-3 py-1 rounded-full">
                  Góc Chia Sẻ Thực Chiến
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0C6467] mt-2">
                  Tin Tức, Case Study & Kiến Thức AI
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2 font-normal">
                  Cập nhật các mẹo dùng AI, case study tạo doanh số thực tế và tư duy xây dựng nhân hiệu.
                </p>
              </div>

              {/* Lưới 3 bài viết */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {BLOG_POSTS.map((post) => (
                  <article
                    key={post.id}
                    onClick={() => setCurrentTab('blog')}
                    className="group cursor-pointer rounded-2xl overflow-hidden border border-slate-200/80 hover:shadow-xl transition-all duration-300 flex flex-col bg-white"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 bg-[#142B49]/90 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                          <span>{post.date}</span>
                          <span>•</span>
                          <span>{post.readTime}</span>
                        </div>
                        <h3 className="font-bold text-[#0C6467] text-base group-hover:text-[#F28A24] transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed font-normal">
                          {post.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#F28A24]">
                        <span>Đọc tiếp →</span>
                        <span className="text-slate-400 font-normal">{post.views} lượt xem</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Nút Xem tất cả bài viết cho xuống dưới căn giữa theo đúng yêu cầu */}
              <div className="text-center mt-12">
                <button
                  onClick={() => setCurrentTab('blog')}
                  className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white font-semibold px-8 py-3.5 rounded-xl text-sm shadow-md transition-all hover:shadow-lg"
                >
                  <span>Xem tất cả bài viết</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </section>

          {/* SECTION 7: VỀ HUỆ NGUYỄN - KHỐI ĐỒNG NHẤT MƯỢT MÀ, HÒA QUYỆN BACKGROUND, BỎ KHUNG HỘP */}
          <section className="pt-8 pb-14 bg-[#FFF9F0] relative overflow-hidden">
            {/* Ambient light glow mềm mại phía sau tạo chiều sâu không gian */}
            <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-96 h-96 bg-amber-200/40 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 -left-20 -translate-y-1/2 w-80 h-80 bg-teal-100/40 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* Canvas đồng nhất mượt mà: Text và ảnh nhân vật cùng nằm trên 1 không gian mềm mại, không có khung viền hộp cứng nhắc */}
              <div className="relative rounded-3xl bg-gradient-to-r from-white via-white/95 to-amber-50/70 border border-orange-100/80 shadow-xl overflow-hidden min-h-[500px] flex items-center">
                
                {/* Ảnh nhân vật Huệ Nguyễn đưa thẳng vào background ở phía phải, hòa quyện mượt mà không tách khung */}
                <div className="absolute right-0 top-0 bottom-0 w-full lg:w-1/2 pointer-events-none overflow-hidden flex justify-end">
                  <img
                    src="/hue-nguyen-banner.png"
                    alt="Huệ Nguyễn - hoclamonline.com"
                    className="h-full w-full object-cover object-right mix-blend-multiply opacity-95"
                  />
                  {/* Lớp gradient mask tan dần từ trái sang phải để giữ chữ đọc rõ ràng 100% */}
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 lg:via-white/30 to-transparent" />
                </div>

                {/* Khối Text & Thông Điệp Bên Trái: Nằm trực tiếp trên canvas chung */}
                <div className="relative z-10 max-w-2xl p-7 sm:p-10 lg:p-12 space-y-5 text-center lg:text-left">
                  
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200/70 text-[#0C6467] text-xs font-bold shadow-2xs">
                    <Sparkles className="w-4 h-4 text-[#F28A24]" />
                    <span>Người Đồng Hành Cùng Bạn</span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0C6467] tracking-tight leading-snug">
                    Tôi là <span className="text-[#F28A24]">Huệ Nguyễn</span>,<br className="hidden sm:inline" /> tôi là &quot;bộ não&quot; phía sau website này!
                  </h2>

                  {/* Vạch gradient trang trí phong cách VinBus */}
                  <div className="flex items-center gap-2 justify-center lg:justify-start">
                    <div className="w-14 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24]" />
                    <div className="w-2.5 h-1 rounded-full bg-[#F28A24]" />
                  </div>

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                    Năm 2023 tôi rời môi trường công sở, từ bỏ công việc kĩ sư kiểm thử phần mềm tại tập đoàn hàng đầu Việt Nam, để theo đuổi ước mơ tự chủ, tự do.
                  </p>

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                    Với mong muốn xây dựng nên cỗ máy Marketing Automation (Tự động hóa tiếp thị), tôi đã không ngừng học hỏi và nghiên cứu, tôi lập nên website <strong className="text-[#0C6467] font-bold">hoclamonline.com</strong> với mong muốn chia sẻ về hành trình này hi vọng sẽ hữu ích với ai đang vận hành hệ thống online và muốn tối ưu quy trình, thì hãy theo dõi hành trình này của tôi!
                  </p>

                  {/* 3 Hộp điểm nhấn mềm mại dạng Pill */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-left">
                    <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-xs border border-orange-200/60 shadow-2xs space-y-0.5 hover:shadow-sm transition-all">
                      <div className="text-xl">💡</div>
                      <div className="text-xs font-bold text-[#0C6467]">Ý Tưởng Đột Phá</div>
                      <p className="text-[11px] text-slate-500">Ứng dụng AI dẫn đầu xu hướng</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-xs border border-teal-200/60 shadow-2xs space-y-0.5 hover:shadow-sm transition-all">
                      <div className="text-xl">🚀</div>
                      <div className="text-xs font-bold text-[#0C6467]">Tự Động Hóa</div>
                      <p className="text-[11px] text-slate-500">Tiếp thị 24/7 không ngơi nghỉ</p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white/85 backdrop-blur-xs border border-orange-200/60 shadow-2xs space-y-0.5 hover:shadow-sm transition-all">
                      <div className="text-xl">📈</div>
                      <div className="text-xs font-bold text-[#0C6467]">X3 Doanh Số</div>
                      <p className="text-[11px] text-slate-500">Tự do tài chính & thời gian</p>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        const el = document.getElementById('courses-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white px-7 py-3.5 rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg cursor-pointer"
                    >
                      <span>Đồng Hành Cùng Huệ Nguyễn</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                </div>

              </div>
            </div>
          </section>

        </>
      )}

      {/* ========================================================================= */}
      {/* 4. TRANG CÔNG CỤ (TAB "CÔNG CỤ" - CHUẨN 100% THEO ẢNH COLORME SỐ 1)      */}
      {/* ========================================================================= */}
      {currentTab === 'tools' && (
        <div className="py-12 bg-white min-h-[85vh]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Header: Tiêu đề lớn */}
            <div className="mb-6">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Tất cả công cụ
              </h1>
            </div>

            {/* Hàng filter 1: Danh mục với số lượng */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-4 text-xs sm:text-sm text-slate-600 font-medium">
              {[
                { id: 'all', label: 'Tất cả', count: 184 },
                { id: 'image', label: 'Hình ảnh', count: 57 },
                { id: 'video-audio', label: 'Video & âm thanh', count: 32 },
                { id: 'typography', label: 'Thiết kế & chữ', count: 38 },
                { id: 'color', label: 'Màu sắc & bố cục', count: 21 },
                { id: 'work', label: 'Học tập & công việc', count: 36 },
                { id: 'ai', label: 'AI', count: 58 },
              ].map((cat) => {
                const isActive = toolFilterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setToolFilterCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                      isActive
                        ? 'bg-slate-900 text-white font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {cat.id === 'all' && <span className="text-xs">•</span>}
                    <span>{cat.label}</span>
                    <span className={`text-[11px] ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hàng filter 2: Theo nghề */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-10 text-xs sm:text-sm text-slate-500 font-medium pb-4 border-b border-slate-100">
              <span className="text-slate-400 text-xs mr-1">Theo nghề</span>
              {[
                { id: 'all', label: 'Tất cả nghề', count: 184 },
                { id: 'design', label: 'Thiết kế đồ hoạ', count: 86 },
                { id: 'video', label: 'Dựng video', count: 33 },
                { id: 'content', label: 'Làm content', count: 43 },
                { id: 'photo', label: 'Nhiếp ảnh', count: 24 },
                { id: 'art', label: 'Vẽ & Digital art', count: 36 },
                { id: 'genz', label: 'Gen Z / hằng ngày', count: 57 },
              ].map((prof) => {
                const isActive = toolFilterProfession === prof.id;
                return (
                  <button
                    key={prof.id}
                    onClick={() => setToolFilterProfession(prof.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition-all ${
                      isActive
                        ? 'bg-slate-200 text-slate-900 font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>{prof.label}</span>
                    <span className="text-[10px] text-slate-400">{prof.count}</span>
                  </button>
                );
              })}
            </div>

            {/* LƯỚI 16 CÔNG CỤ (4 CỘT X 4 HÀNG THEO ĐÚNG ẢNH COLORME SỐ 1) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
              {ALL_TOOLS_CATALOG
                .filter((tool) => {
                  if (toolFilterCategory !== 'all') {
                    if (toolFilterCategory === 'ai' && !tool.subtitle.toLowerCase().includes('ai')) return false;
                    if (toolFilterCategory !== 'ai' && tool.category !== toolFilterCategory) return false;
                  }
                  if (toolFilterProfession !== 'all' && tool.profession !== toolFilterProfession) {
                    return false;
                  }
                  return true;
                })
                .map((tool) => (
                  <div
                    key={tool.id}
                    onClick={() => setActiveInteractiveTool(tool)}
                    className={`${tool.bgClass} rounded-3xl p-5 border border-slate-100 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:-translate-y-1 relative min-h-[190px] overflow-hidden`}
                  >
                    {/* Header card: Subtitle & Title & Badge */}
                    <div className="z-10 relative">
                      <p className="text-[11px] text-slate-500 font-medium leading-tight">
                        {tool.subtitle}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                          {tool.title}
                        </h3>
                        {tool.badge && (
                          <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Visual element on bottom/right */}
                    <div className="mt-3 flex justify-end items-end relative h-24">
                      {tool.visualType === 'perfume-cutout' && (
                        <div className="relative w-28 h-20 rounded-xl overflow-hidden shadow-sm border border-white/60">
                          <div 
                            className="absolute inset-0 opacity-40"
                            style={{
                              backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                              backgroundSize: '10px 10px',
                              backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0px'
                            }}
                          />
                          <img
                            src="https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=200&q=80"
                            alt="Xoá nền ảnh"
                            className="w-full h-full object-cover relative z-10"
                          />
                        </div>
                      )}

                      {tool.visualType === 'sfx-pads' && (
                        <div className="grid grid-cols-3 gap-1 bg-white/90 p-1.5 rounded-xl shadow-xs border border-white/80">
                          <div className="w-6 h-6 rounded-md bg-rose-200 flex items-center justify-center text-[10px]">🔔</div>
                          <div className="w-6 h-6 rounded-md bg-sky-200 flex items-center justify-center text-[10px]">🌧️</div>
                          <div className="w-6 h-6 rounded-md bg-purple-200 flex items-center justify-center text-[10px]">🎵</div>
                          <div className="w-6 h-6 rounded-md bg-emerald-200 flex items-center justify-center text-[10px]">🎚️</div>
                          <div className="w-6 h-6 rounded-md bg-amber-200 flex items-center justify-center text-[10px]">🔊</div>
                          <div className="w-6 h-6 rounded-md bg-indigo-200 flex items-center justify-center text-[10px]">💧</div>
                        </div>
                      )}

                      {tool.visualType === 'upscale-compare' && (
                        <div className="relative w-28 h-20 rounded-xl overflow-hidden shadow-sm border border-white">
                          <img
                            src="https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=200&q=80"
                            alt="Tăng độ phân giải"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/70 text-white text-[9px] font-bold px-1 rounded-sm">2x - 4x</span>
                        </div>
                      )}

                      {tool.visualType === 'img-badges' && (
                        <div className="relative w-28 h-20 rounded-xl overflow-hidden shadow-sm border border-white bg-white/70 p-1">
                          <img src="https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=200&q=80" alt="Nén ảnh" className="w-full h-full object-cover rounded-lg" />
                          <div className="absolute top-1.5 left-1.5 flex gap-0.5">
                            <span className="bg-emerald-600 text-white text-[8px] font-bold px-1 rounded-xs">WEBP</span>
                            <span className="bg-sky-600 text-white text-[8px] font-bold px-1 rounded-xs">-70%</span>
                          </div>
                        </div>
                      )}

                      {tool.visualType === 'font-summer' && (
                        <div className="bg-white/95 p-2 rounded-xl shadow-xs border border-purple-100 text-center w-28">
                          <div className="text-[10px] font-serif font-bold text-slate-800 leading-tight">Mùa hè rực rỡ</div>
                          <div className="text-[8px] font-sans text-slate-500 mt-0.5">Aa Bb Cc 123</div>
                        </div>
                      )}

                      {tool.visualType === 'qr-logo' && (
                        <div className="bg-white p-1.5 rounded-xl shadow-xs border border-rose-100 flex items-center gap-1">
                          <img src="https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=https://hoclamonline.com&color=e11d48" alt="QR" className="w-12 h-12 rounded-xs" />
                        </div>
                      )}

                      {tool.visualType === 'vector-art' && (
                        <div className="w-24 h-20 rounded-xl overflow-hidden shadow-xs border border-white bg-gradient-to-tr from-amber-400 via-rose-400 to-indigo-500 flex items-center justify-center p-2">
                          <div className="w-10 h-10 border-2 border-white rounded-full flex items-center justify-center text-white text-xs font-bold shadow-xs">SVG</div>
                        </div>
                      )}

                      {tool.visualType === 'palette-deck' && (
                        <div className="flex -space-x-2">
                          <div className="w-6 h-16 rounded-md bg-[#ec4899] shadow-sm transform -rotate-12 border border-white" />
                          <div className="w-6 h-16 rounded-md bg-[#f43f5e] shadow-sm transform -rotate-6 border border-white" />
                          <div className="w-6 h-16 rounded-md bg-[#8b5cf6] shadow-sm border border-white" />
                          <div className="w-6 h-16 rounded-md bg-[#64748b] shadow-sm transform rotate-6 border border-white" />
                        </div>
                      )}

                      {tool.visualType === 'video-compress' && (
                        <div className="bg-slate-900 text-white p-2 rounded-xl w-28 shadow-xs border border-slate-700 space-y-1">
                          <div className="flex items-center justify-between text-[9px] text-slate-400">
                            <span>MP4</span>
                            <span className="text-emerald-400">-65%</span>
                          </div>
                          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-cyan-400 h-full w-2/3" />
                          </div>
                        </div>
                      )}

                      {tool.visualType === 'video-ratio' && (
                        <div className="bg-white/95 p-1.5 rounded-xl shadow-xs border border-blue-100 flex items-center gap-1 text-[9px] font-bold text-slate-700">
                          <span className="px-1.5 py-1 bg-indigo-50 rounded-md border border-indigo-200">9:16</span>
                          <span className="px-1.5 py-1 bg-slate-50 rounded-md">1:1</span>
                          <span className="px-1.5 py-1 bg-slate-50 rounded-md">16:9</span>
                        </div>
                      )}

                      {tool.visualType === 'green-screen' && (
                        <div className="relative w-28 h-20 rounded-xl overflow-hidden shadow-xs border border-white bg-[#00ff00] flex items-center justify-center">
                          <img
                            src="https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=150&q=80"
                            alt="Green screen"
                            className="w-16 h-16 object-contain"
                          />
                        </div>
                      )}

                      {tool.visualType === 'gif-frames' && (
                        <div className="grid grid-cols-2 gap-1 bg-white p-1 rounded-xl shadow-xs border border-pink-100">
                          <div className="w-8 h-8 rounded-xs bg-rose-200 flex items-center justify-center text-[10px]">🎞️ 1</div>
                          <div className="w-8 h-8 rounded-xs bg-rose-300 flex items-center justify-center text-[10px]">🎞️ 2</div>
                          <div className="w-8 h-8 rounded-xs bg-rose-400 flex items-center justify-center text-[10px] text-white">🎞️ 3</div>
                          <div className="w-8 h-8 rounded-xs bg-rose-500 flex items-center justify-center text-[10px] text-white">GIF</div>
                        </div>
                      )}

                      {tool.visualType === 'video-4k' && (
                        <div className="relative w-28 h-20 rounded-xl overflow-hidden shadow-xs border border-white">
                          <img
                            src="https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=200&q=80"
                            alt="4K Video"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[8px] font-black px-1 rounded-xs">4K UHD</span>
                        </div>
                      )}

                      {tool.visualType === 'fonts-vn' && (
                        <div className="bg-white p-2 rounded-xl shadow-xs border border-yellow-200 text-center w-28">
                          <div className="text-sm font-black text-slate-800">Aa</div>
                          <div className="text-[9px] text-amber-700 font-bold mt-0.5">Tiếng Việt</div>
                        </div>
                      )}

                      {tool.visualType === 'cat-quiz' && (
                        <div className="flex -space-x-2 bg-white/80 p-1.5 rounded-xl shadow-xs border border-amber-100">
                          <span className="text-xl">🐱</span>
                          <span className="text-xl">😺</span>
                          <span className="text-xl">😸</span>
                        </div>
                      )}

                      {tool.visualType === 'crop-landscape' && (
                        <div className="relative w-28 h-20 rounded-xl overflow-hidden shadow-xs border-2 border-dashed border-emerald-500">
                          <img
                            src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=200&q=80"
                            alt="Cắt xoay ảnh"
                            className="w-full h-full object-cover opacity-90"
                          />
                          <span className="absolute bottom-1 right-1 bg-white/90 text-emerald-700 text-[8px] font-bold px-1 rounded-xs">4:5</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>

            {/* Nút xem tất cả dưới cùng theo ảnh colorME */}
            <div className="text-center pt-2 pb-8">
              <button
                onClick={() => {
                  setToolFilterCategory('all');
                  setToolFilterProfession('all');
                }}
                className="px-8 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition-all shadow-xs"
              >
                Xem tất cả 184 công cụ
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CÁC TAB KHÓA HỌC, TIN TỨC, CỘNG ĐỒNG                                   */}
      {/* ========================================================================= */}
      {currentTab === 'courses' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Hệ Sinh Thái Đào Tạo
            </span>
            <h1 className="text-3xl font-black text-slate-900 mt-3">
              Danh Sách Các Khóa Học
            </h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {COURSES_DATA.map((course) => (
              <div key={course.id} className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-xl transition-all">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{course.title}</h3>
                  <p className="text-slate-600 text-xs sm:text-sm mb-4">{course.shortDesc}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button onClick={() => setSelectedCourseForDetail(course)} className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    Vào Khóa Học
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === 'blog' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="text-3xl font-black text-slate-900">Tin Tức, Case Study & Kiến Thức AI</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {BLOG_POSTS.map((post) => (
              <div key={post.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                <img src={post.image} alt="" className="h-48 w-full object-cover" />
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <h3 className="font-bold text-slate-900 text-lg">{post.title}</h3>
                  <p className="text-slate-600 text-xs mt-2">{post.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CỘNG ĐỒNG MỚI */}
      {currentTab === 'community' && (
        <div className="max-w-5xl mx-auto px-4 py-16">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Kết Nối & Giao Lưu
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
              Cộng Đồng Học Làm Online & AI Marketing
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Nơi quy tụ hơn 12.500+ học viên, chủ shop và freelancer cùng nhau chia sẻ case study thực chiến, mẫu prompt mới và giải đáp thắc mắc mỗi ngày.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Nhóm Zalo VIP */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <MessageCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Nhóm Zalo Trao Đổi Thực Chiến (Free)</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Nhận thông báo cập nhật công cụ AI mới nhất, được Huệ Nguyễn và các trợ giảng hỗ trợ kỹ thuật trực tiếp khi làm video hoặc kịch bản.
              </p>
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all"
              >
                <span>Tham Gia Nhóm Zalo VIP</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Group Facebook */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Group Facebook: AI Cho Chủ Shop & Creator</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Nơi đăng tải các bài phân tích sâu, chữa kênh TikTok, nhận xét video của học viên và kho tài liệu Ebook, Template miễn phí.
              </p>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all"
              >
                <span>Tham Gia Group Facebook</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ĐĂNG NHẬP (LOGIN MODAL) */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl space-y-5">
            <button
              onClick={() => setLoginModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-slate-900">Đăng Nhập Tài Khoản</h3>
              <p className="text-xs text-slate-500">Truy cập khóa học và kho tài nguyên của bạn</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(`Đăng nhập thành công với SĐT/Email: ${loginPhone}`);
                setLoginModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại hoặc Email</label>
                <input
                  type="text"
                  required
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="0988xxxxxx hoặc email@cuaban.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                  <input type="checkbox" className="rounded text-indigo-600" defaultChecked />
                  <span>Ghi nhớ đăng nhập</span>
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Vui lòng liên hệ Hotline 0975949538 để đặt lại mật khẩu.'); }} className="text-indigo-600 font-semibold hover:underline">
                  Quên mật khẩu?
                </a>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm shadow-md transition-all"
              >
                Đăng Nhập Ngay
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
              Chưa có tài khoản?{' '}
              <button
                onClick={() => {
                  setLoginModalOpen(false);
                  setCurrentTab('courses');
                }}
                className="text-indigo-600 font-bold hover:underline"
              >
                Đăng ký khóa học ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT KHÓA HỌC */}
      {selectedCourseForDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl">
            <button
              onClick={() => setSelectedCourseForDetail(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              {selectedCourseForDetail.categoryLabel}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-2 mb-3">
              {selectedCourseForDetail.title}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              {selectedCourseForDetail.shortDesc}
            </p>

            <div className="mb-6">
              <h4 className="font-bold text-slate-900 text-sm mb-3">Nội Dung Chương Trình:</h4>
              <div className="space-y-2.5">
                {selectedCourseForDetail.curriculum.map((curr, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-900">{curr.title}</span>
                    <p className="text-slate-500 mt-0.5">{curr.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400">Thời lượng:</span>
                <div className="text-sm font-bold text-slate-800">
                  {selectedCourseForDetail.duration}
                </div>
              </div>
              <button
                onClick={() => handleOpenCheckout(selectedCourseForDetail)}
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md flex items-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                <span>Đăng Ký & Bắt Đầu Học</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT VIETQR */}
      {checkoutCourse && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 relative my-8 shadow-2xl">
            <button onClick={() => setCheckoutCourse(null)} className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500">
              <X className="w-5 h-5" />
            </button>

            {checkoutStep === 'form' && (
              <form onSubmit={handleGenerateQR} className="space-y-4">
                <h3 className="text-xl font-black text-slate-900">Xác Nhận Đăng Ký Khóa Học</h3>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{checkoutCourse.title}</span>
                  <span className="text-sm font-black text-orange-600">
                    {checkoutCourse.price > 0 ? `${checkoutCourse.price.toLocaleString('vi-VN')} đ` : 'Miễn phí'}
                  </span>
                </div>
                <input type="text" required value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Họ và tên của bạn" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <input type="tel" required value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="Số điện thoại / Zalo" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl text-sm shadow-md">
                  {checkoutCourse.price > 0 ? 'Tiếp Tục Quét Mã VietQR' : 'Kích Hoạt Khóa Học Ngay'}
                </button>
              </form>
            )}

            {checkoutStep === 'qr' && (
              <div className="space-y-4 text-center">
                <h3 className="text-xl font-black text-slate-900">Quét Mã VietQR Bằng App Ngân Hàng</h3>
                <div className="mx-auto w-56 p-3 bg-white border-2 border-indigo-500 rounded-2xl shadow-lg">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=vietqr%3A//pay?acc=1903888888&bank=MB&amount=${checkoutCourse.price}&desc=${orderCode}`} alt="VietQR" className="w-full h-auto rounded-lg" />
                  <div className="mt-2 text-xs font-bold text-indigo-700">Số tiền: {checkoutCourse.price.toLocaleString('vi-VN')} đ</div>
                </div>
                <button onClick={() => setCheckoutStep('success')} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl text-sm">
                  Tôi Đã Chuyển Khoản Thành Công
                </button>
              </div>
            )}

            {checkoutStep === 'success' && (
              <div className="text-center py-6 space-y-3">
                <Check className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-2xl font-black text-slate-900">Đăng Ký Thành Công!</h3>
                <p className="text-xs text-slate-600">Thông tin khóa học đã được gửi tới SĐT: {buyerPhone}.</p>
                <button onClick={() => setCheckoutCourse(null)} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl text-sm">
                  Hoàn Tất
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TRẢI NGHIỆM CÔNG CỤ TƯƠNG TÁC (INTERACTIVE TOOL MODAL)               */}
      {/* ========================================================================= */}
      {activeInteractiveTool && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Nút đóng */}
            <button
              onClick={() => {
                setActiveInteractiveTool(null);
                setBgRemoveState('original');
                setSelectedSfxIndex(null);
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
              
              {/* 1. XÓA NỀN ẢNH (REMOVE BG) */}
              {activeInteractiveTool.id.includes('remove-bg') && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Xem thử tách nền AI:</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setBgRemoveState('original')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          bgRemoveState === 'original' ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        Ảnh Gốc
                      </button>
                      <button
                        onClick={() => {
                          setBgRemoveState('processing');
                          setTimeout(() => setBgRemoveState('done'), 800);
                        }}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                          bgRemoveState === 'done' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
                        }`}
                      >
                        Sau Tách Nền (PNG)
                      </button>
                    </div>
                  </div>

                  <div className="relative h-64 rounded-2xl overflow-hidden border-2 border-slate-200 flex items-center justify-center bg-white shadow-inner">
                    {bgRemoveState === 'original' && (
                      <img
                        src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
                        alt="Ảnh gốc"
                        className="w-full h-full object-cover"
                      />
                    )}

                    {bgRemoveState === 'processing' && (
                      <div className="text-center space-y-3">
                        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="text-xs font-bold text-indigo-600">AI đang nhận diện chủ thể & tách nền...</p>
                      </div>
                    )}

                    {bgRemoveState === 'done' && (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <div 
                          className="absolute inset-0 opacity-50"
                          style={{
                            backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                            backgroundSize: '16px 16px',
                            backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px'
                          }}
                        />
                        <img
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80"
                          alt="Tách nền thành công"
                          className="max-h-56 object-contain relative z-10 drop-shadow-2xl"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      onClick={() => {
                        setBgRemoveState('processing');
                        setTimeout(() => setBgRemoveState('done'), 700);
                      }}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Xóa Nền Bằng AI Ngay</span>
                    </button>
                    <button
                      onClick={() => alert('Đã tải ảnh PNG không nền chất lượng cao về máy!')}
                      className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 font-bold px-5 py-3 rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Tải Về (PNG)</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 2. TẠO HIỆU ỨNG ÂM THANH (SFX AI) */}
              {activeInteractiveTool.id.includes('sfx') && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600">Bấm vào từng nút để nghe thử âm thanh SFX chuẩn dùng cho video ngắn:</p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { name: 'Whoosh video ngắn', emoji: '💨', desc: 'Chuyển cảnh nhanh' },
                      { name: 'Ting chốt đơn', emoji: '🔔', desc: 'Thông báo thành công' },
                      { name: 'Pop-up hiệu ứng', emoji: '✨', desc: 'Xuất hiện chữ/icon' },
                      { name: 'Magic phép màu', emoji: '🪄', desc: 'Hiệu ứng lung linh' },
                      { name: 'Bàn phím cơ', emoji: '⌨️', desc: 'Gõ chữ Typewriter' },
                      { name: 'Đếm tiền Cash', emoji: '💵', desc: 'Âm thanh tiền về' }
                    ].map((sfx, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedSfxIndex(idx)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selectedSfxIndex === idx
                            ? 'bg-rose-500 text-white border-rose-600 shadow-md scale-102'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                        }`}
                      >
                        <div className="text-xl mb-1">{sfx.emoji}</div>
                        <div className="font-bold text-xs">{sfx.name}</div>
                        <div className={`text-[10px] mt-0.5 ${selectedSfxIndex === idx ? 'text-rose-100' : 'text-slate-400'}`}>
                          {sfx.desc}
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedSfxIndex !== null && (
                    <div className="p-3 bg-white rounded-xl border border-rose-200 flex items-center justify-between text-xs animate-in fade-in">
                      <div className="flex items-center gap-2 text-rose-600 font-bold">
                        <Volume2 className="w-4 h-4 animate-pulse" />
                        <span>Đang phát: Âm thanh mẫu đã sẵn sàng!</span>
                      </div>
                      <button
                        onClick={() => alert('Đã tải file âm thanh SFX về máy tính!')}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải MP3</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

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

              {/* 5. TÌM FONT TIẾNG VIỆT & GHÉP FONT */}
              {(activeInteractiveTool.id.includes('font') || activeInteractiveTool.id.includes('vn-fonts')) && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Gõ câu bạn muốn xem thử:
                    </label>
                    <input
                      type="text"
                      value={sampleFontText}
                      onChange={(e) => setSampleFontText(e.target.value)}
                      placeholder="Nhập nội dung gõ tiếng Việt..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { name: 'Be Vietnam Pro', style: 'font-sans font-bold', desc: 'Hiện đại, tối giản, chuẩn giao diện số' },
                      { name: 'Playfair Display', style: 'font-serif font-black italic', desc: 'Sang trọng, điện ảnh, bìa Ebook' },
                      { name: 'Montserrat', style: 'font-sans font-black uppercase tracking-wider', desc: 'Mạnh mẽ, giật tít thumbnail YouTube' }
                    ].map((font, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                          <span className="font-bold text-slate-700">{font.name}</span>
                          <span>{font.desc}</span>
                        </div>
                        <div className={`text-base sm:text-lg text-slate-900 ${font.style}`}>
                          {sampleFontText || 'Học Làm Online Mỗi Ngày'}
                        </div>
                      </div>
                    ))}
                  </div>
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

              {/* 7. PHOTOBOOTH / PERSONAL COLOR / CÁC CÔNG CỤ KHÁC */}
              {!(
                activeInteractiveTool.id.includes('remove-bg') ||
                activeInteractiveTool.id.includes('sfx') ||
                activeInteractiveTool.id.includes('color') ||
                activeInteractiveTool.id.includes('palette') ||
                activeInteractiveTool.id.includes('qr') ||
                activeInteractiveTool.id.includes('font') ||
                activeInteractiveTool.id.includes('crop') ||
                activeInteractiveTool.id.includes('video')
              ) && (
                <div className="text-center py-6 space-y-4">
                  <div className="w-16 h-16 rounded-3xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-sm">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div className="max-w-md mx-auto space-y-1">
                    <h4 className="font-bold text-slate-900 text-base">Công cụ đã được nạp sẵn vào trình duyệt!</h4>
                    <p className="text-xs text-slate-500">
                      Bạn có thể bắt đầu sử dụng để tối ưu hóa hình ảnh, âm thanh hoặc kịch bản cho các dự án kinh doanh online và xây nhân hiệu.
                    </p>
                  </div>
                  <button
                    onClick={() => alert(`Đã kích hoạt chế độ làm việc với công cụ: ${activeInteractiveTool.title}`)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-2.5 rounded-xl text-xs shadow-md transition-all"
                  >
                    Bắt Đầu Sử Dụng Ngay
                  </button>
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
      <footer className="bg-[#0C4E80] text-white border-t border-white/15 pt-12 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 mb-12">
            
            {/* CỘT 1: THÔNG TIN CÔNG TY + LOGO KHÔNG CÓ VIỀN TÁCH NỀN */}
            <div className="md:col-span-5 space-y-4">
              <div 
                onClick={() => { setCurrentTab('home'); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                className="cursor-pointer inline-block group"
              >
                {/* Vệt nền trắng mềm mại dưới logo trong footer */}
                <div className="inline-flex items-center bg-white px-3.5 py-2 rounded-2xl shadow-md border border-white/40 group-hover:shadow-lg transition-all">
                  <img
                    src="/logo.png"
                    alt="HoclamOnline.com - Tự học - Tự làm - Tự chủ"
                    className="h-9 sm:h-10 w-auto object-contain transition-transform group-hover:scale-102"
                  />
                </div>
              </div>

              <h3 className="text-lg font-black text-white uppercase tracking-tight">
                HỌC LÀM ONLINE MỖI NGÀY
              </h3>

              {/* Vạch gradient trang trí dưới tiêu đề (phong cách VinBus) */}
              <div className="w-14 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24]" />

              <p className="text-xs text-slate-300 leading-relaxed font-normal max-w-sm">
                Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số. Tự học - Tự làm - Tự chủ.
              </p>

              <div className="space-y-3 text-sm text-slate-300 pt-2">
                {/* Email */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#F28A24] shrink-0 border border-white/10">
                    <Mail className="w-4 h-4" />
                  </div>
                  <a
                    href="mailto:huenguyenvideoai@gmail.com"
                    className="text-white hover:text-[#F28A24] transition-colors font-medium"
                  >
                    huenguyenvideoai@gmail.com
                  </a>
                </div>

                {/* Liên hệ */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#F28A24] shrink-0 border border-white/10">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-300 font-medium">Liên hệ:</span>
                    <a
                      href="tel:0975949538"
                      className="text-[#F28A24] font-bold hover:underline"
                    >
                      0975949538
                    </a>
                  </div>
                </div>

                {/* Website */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#F28A24] shrink-0 border border-white/10">
                    <Globe className="w-4 h-4" />
                  </div>
                  <a
                    href="https://hoclamonline.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-white hover:text-[#F28A24] transition-colors font-medium"
                  >
                    https://hoclamonline.com/
                  </a>
                </div>
              </div>
            </div>

            {/* CỘT 2: CÔNG TY */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="font-bold text-white text-sm uppercase tracking-wide">Công ty</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li><button onClick={() => { setCurrentTab('home'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:text-[#F28A24] transition-colors">Về chúng tôi</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Tin tức</button></li>
                <li><a href="#tuyendung" onClick={(e) => { e.preventDefault(); alert('Chương trình tuyển dụng cộng tác viên & AI Creator.'); }} className="hover:text-[#F28A24] transition-colors">Tuyển dụng</a></li>
                <li><a href="#hoptac" onClick={(e) => { e.preventDefault(); alert('Liên hệ hợp tác đào tạo & giải pháp doanh nghiệp.'); }} className="hover:text-[#F28A24] transition-colors">Hợp tác</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#F28A24] transition-colors">Liên hệ</a></li>
                <li><a href="#chinhsach" onClick={(e) => { e.preventDefault(); alert('Chính sách bảo vệ quyền riêng tư & dữ liệu người dùng.'); }} className="hover:text-[#F28A24] transition-colors">Chính sách bảo vệ dữ liệu</a></li>
                <li><a href="#thanhtoan" onClick={(e) => { e.preventDefault(); alert('Hỗ trợ chuyển khoản ngân hàng VietQR tự động 24/7.'); }} className="hover:text-[#F28A24] transition-colors">Thông tin thanh toán</a></li>
              </ul>
            </div>

            {/* CỘT 3: LIÊN KẾT */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="font-bold text-white text-sm uppercase tracking-wide">Liên kết</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li><a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Facebook</a></li>
                <li><a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Youtube</a></li>
                <li><a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">LinkedIn</a></li>
                <li><a href="https://zalo.me/0975949538" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Zalo</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#F28A24] transition-colors">Liên hệ</a></li>
                <li><a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Tiktok</a></li>
              </ul>
            </div>

            {/* CỘT 4: BLOGS */}
            <div className="md:col-span-3 space-y-3">
              <h4 className="font-bold text-white text-sm uppercase tracking-wide">Blogs</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Kinh doanh online</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Video AI triệu view</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Marketing - Bán hàng</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Quản lý & Tự động hóa</button></li>
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Xây dựng nhân hiệu</button></li>
                <li><button onClick={() => setCurrentTab('courses')} className="hover:text-[#F28A24] transition-colors">Khóa học trực tuyến</button></li>
                <li><button onClick={() => setCurrentTab('tools')} className="hover:text-[#F28A24] transition-colors">AI & Công cụ số</button></li>
              </ul>
            </div>

          </div>

          {/* Dòng bản quyền dưới cùng */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
            <div>© 2026 Học Làm Online Mỗi Ngày • hoclamonline.com. Tất cả quyền được bảo lưu.</div>
            <div className="flex gap-4">
              <span className="hover:text-white cursor-pointer transition-colors">Điều khoản sử dụng</span>
              <span className="hover:text-white cursor-pointer transition-colors">Chính sách bảo mật</span>
              <span className="text-[#F28A24] font-medium">Hỗ trợ kỹ thuật: 0975949538</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
export default AiAcademyWeb;
