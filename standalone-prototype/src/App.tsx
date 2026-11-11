"use client";

import React, { useState } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Download,
  ArrowRight,
  CheckCircle2,
  Clock,
  Menu,
  X,
  ChevronRight,
  QrCode,
  Copy,
  Check,
  Award,
  Zap,
  Phone,
  Search,
  Mic,
  DollarSign,
  FileEdit,
  TrendingUp,
  Lightbulb,
  Rocket,
  BarChart3
} from 'lucide-react';

// --- DỮ LIỆU CÔNG CỤ DÙNG MIỄN PHÍ ---
export interface FreeTool {
  id: string;
  title: string;
  subtitle: string;
  category: 'image' | 'video' | 'script' | 'shop' | 'color-font' | 'ai';
  categoryLabel: string;
  profession: 'shop' | 'video' | 'content' | 'freelancer' | 'branding';
  professionLabel: string;
  badge?: string;
  bgGradient: string;
  previewImage: string;
}

export const FREE_TOOLS_DATA: FreeTool[] = [
  {
    id: 'remove-bg-ai',
    title: 'Xóa nền ảnh',
    subtitle: 'Tách chủ thể, tải PNG nền trong suốt',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'shop',
    professionLabel: 'Chủ shop online',
    bgGradient: 'bg-white',
    previewImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'color-wheel-ai',
    title: 'Bánh xe màu & Tone AI',
    subtitle: 'Tạo bảng màu hài hoà như Adobe Color',
    category: 'color-font',
    categoryLabel: 'Màu sắc',
    profession: 'branding',
    professionLabel: 'Xây nhân hiệu',
    bgGradient: 'bg-white',
    previewImage: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'script-hook-ai',
    title: 'Kịch bản TikTok 3s',
    subtitle: 'Tạo câu mở đầu giật tít & kịch bản giữ chân',
    category: 'script',
    categoryLabel: 'Kịch bản & Chữ',
    profession: 'shop',
    professionLabel: 'Chủ shop online',
    badge: 'Hot',
    bgGradient: 'bg-white',
    previewImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80'
  },
  {
    id: 'brand-qr-generator',
    title: 'Tạo mã QR online',
    subtitle: 'QR có logo, màu sắc thương hiệu & số tài khoản',
    category: 'shop',
    categoryLabel: 'Kinh doanh online',
    profession: 'branding',
    professionLabel: 'Xây nhân hiệu',
    bgGradient: 'bg-white',
    previewImage: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://hoclamonline.com'
  }
];

// --- DỮ LIỆU KHÓA HỌC THỰC CHIẾN ---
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
    id: 'speak-out-podcast',
    title: 'AI Video & Podcast Mastery - Xây Dựng Kênh Triệu View',
    category: 'course',
    categoryLabel: 'Khóa học thực chiến',
    badge: 'Nổi bật nhất',
    price: 890000,
    originalPrice: 1890000,
    duration: '8 Buổi (16 Giờ học thực chiến)',
    shortDesc: 'Tạo, xây dựng & quảng bá kênh video/podcast của bạn để gia tăng sự ảnh hưởng. Tự động hóa sản xuất nội dung, tiếp cận hàng triệu người xem và nhân bản doanh số bán hàng.',
    thumbnail: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80',
    highlights: [
      'Làm chủ quy trình sản xuất 10-20 video/ngày không cần lộ mặt',
      'Thành thạo ChatGPT, Kling, Runway, ElevenLabs & CapCut AI',
      'Bộ công thức kịch bản giữ chân người xem 3 giây đầu tiên',
      'Được sửa bài và định hướng kênh 1:1 trọn đời'
    ],
    curriculum: [
      { title: 'Chương 1: Tư duy xây kênh & Tìm ngách kiếm tiền 2026', desc: 'Xác định tệp khách hàng tiềm năng, ngách bán hàng hoặc làm affiliate.' },
      { title: 'Chương 2: Viết kịch bản viral bằng Prompt Engineering', desc: 'Khai thác ChatGPT/Claude tạo 100 kịch bản chuyển đổi cao trong 30 phút.' },
      { title: 'Chương 3: Tạo nhân vật AI & Hình ảnh điện ảnh nhất quán', desc: 'Cách giữ gương mặt nhân vật giống nhau qua hàng trăm khung hình.' },
      { title: 'Chương 4: Lồng tiếng AI & Dựng phim tự động bằng CapCut', desc: 'Tạo giọng nói truyền cảm hứng và hoàn thiện video chỉ trong 5 phút.' }
    ]
  },
  {
    id: 'affiliate-marketing-az',
    title: 'Tiếp Thị Liên Kết (Affiliate Marketing) Từ A - Z',
    category: 'course',
    categoryLabel: 'Khóa học thực chiến',
    price: 690000,
    originalPrice: 1490000,
    duration: '6 Buổi đào tạo',
    shortDesc: 'Bí mật giúp tạo nguồn thu nhập bằng cách bán sản phẩm qua phương pháp tiếp thị liên kết (Affiliate Marketing) trên TikTok Shop, Shopee và Web.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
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
    id: 'ai-content-blogger',
    title: 'AI Content & Viết Kịch Bản Triệu View (Học Free)',
    category: 'course',
    categoryLabel: 'Khóa học miễn phí',
    price: 0,
    originalPrice: 490000,
    duration: 'Khóa học online tự học',
    shortDesc: 'Khóa học miễn phí giúp bạn làm chủ câu lệnh Prompt, viết kịch bản video ngắn và bài viết blog chuẩn SEO thu hút khách hàng tiềm năng.',
    thumbnail: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    highlights: [
      '500+ Câu lệnh Prompt bán hàng copy-paste',
      'Công thức giật tít 3 giây đầu giữ chân khán giả',
      'Lập lịch nội dung 30 ngày chỉ trong 1 giờ'
    ],
    curriculum: [
      { title: 'Buổi 1: Thấu hiểu thuật toán nội dung 2026', desc: 'Tại sao video của bạn ít view và cách khắc phục.' },
      { title: 'Buổi 2: Thực hành viết kịch bản cùng AI', desc: 'Các mẫu prompt chuyển đổi cao cho chủ shop.' }
    ]
  },
  {
    id: 'digital-product-set-forget',
    title: 'Set & Forget - Kinh Doanh Sản Phẩm Số & Starter Kits',
    category: 'starter-kit',
    categoryLabel: 'Bộ công cụ số',
    price: 490000,
    originalPrice: 990000,
    duration: 'Tải về dùng ngay',
    shortDesc: 'Biến mọi kiến thức, kỹ năng, đam mê thành sản phẩm số & bán nó đến N lần ngay cả trong lúc ngủ với quy trình đóng gói tự động.',
    thumbnail: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=800&q=80',
    highlights: [
      '50+ Workflow sơ đồ Mindmap quy trình từng bước',
      'Template kịch bản bán lẻ, dịch vụ, tuyển sinh',
      'Cổng thanh toán quét mã VietQR tự động hóa 100%'
    ],
    curriculum: [
      { title: 'Phần 1: Đóng gói tài nguyên thành sản phẩm số', desc: 'Cách tạo Ebook, Prompt Pack, File mẫu.' },
      { title: 'Phần 2: Xây dựng trang bán hàng chuyển đổi cao', desc: 'Cài đặt quy trình nhận tiền tự động.' }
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

export function AiAcademyWeb() {
  const [currentTab, setCurrentTab] = useState<'home' | 'tools' | 'courses' | 'blog' | 'about'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search input state
  const [searchKeyword, setSearchKeyword] = useState('');

  // Interactive Tools state
  const [activeInteractiveTool, setActiveInteractiveTool] = useState<FreeTool | null>(null);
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
      
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-600 text-white text-xs sm:text-sm py-2 px-4 text-center font-medium shadow-sm flex items-center justify-center gap-2">
        <span className="bg-amber-400 text-indigo-950 px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
          Ưu Đãi Đặc Biệt
        </span>
        <span>Tặng Trọn Bộ 500+ Prompt AI Bán Hàng khi đăng ký bất kỳ khóa học trong tháng này!</span>
      </div>

      {/* 2. HEADER NAVIGATION */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Brand */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-extrabold tracking-tight text-slate-900">HỌC LÀM</span>
                <span className="text-xl font-extrabold text-indigo-600">ONLINE</span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                Học Viện Ứng Dụng AI Thực Chiến
              </p>
            </div>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1.5 rounded-full border border-slate-200/60">
            <button
              onClick={() => setCurrentTab('home')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'home'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Trang Chủ
            </button>
            <button
              onClick={() => setCurrentTab('tools')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'tools'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Công Cụ
            </button>
            <button
              onClick={() => setCurrentTab('courses')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'courses'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Khóa Học
            </button>
            <button
              onClick={() => setCurrentTab('blog')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'blog'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tin Tức
            </button>
            <button
              onClick={() => setCurrentTab('about')}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                currentTab === 'about'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Về Huệ Nguyễn
            </button>
          </nav>

          {/* Contact & Hotline */}
          <div className="hidden lg:flex items-center gap-4">
            <a
              href="tel:0988000000"
              className="flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-indigo-600">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">Tư Vấn Trực Tiếp</div>
                <div className="text-slate-800">0988.xxx.xxx</div>
              </div>
            </a>

            <button
              onClick={() => setCurrentTab('courses')}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-indigo-200 transition-all hover:shadow-indigo-300"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Đăng Ký Học</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setCurrentTab('courses')}
              className="p-2 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-lg border border-indigo-200"
            >
              Khóa Học
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2 shadow-lg">
            <button
              onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Trang Chủ
            </button>
            <button
              onClick={() => { setCurrentTab('tools'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Công Cụ
            </button>
            <button
              onClick={() => { setCurrentTab('courses'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Khóa Học
            </button>
            <button
              onClick={() => { setCurrentTab('blog'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Tin Tức
            </button>
            <button
              onClick={() => { setCurrentTab('about'); setMobileMenuOpen(false); }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Về Huệ Nguyễn
            </button>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 3. TRANG CHỦ (ĐÃ ĐƯỢC CẬP NHẬT THEO ĐÚNG 4 ẢNH THAM CHIẾU CỦA CHỊ)        */}
      {/* ========================================================================= */}
      {currentTab === 'home' && (
        <>
          {/* SECTION 1: HERO SECTION + MỤC TÌM KIẾM THEO ẢNH THAM CHIẾU SỐ 1 */}
          <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-20 bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* Hero Banner Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
                
                {/* Left Column */}
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100/90 border border-indigo-200 text-indigo-800 text-xs sm:text-sm font-bold shadow-xs">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>Nền tảng đào tạo AI ứng dụng #1 cho người kinh doanh online & Freelancer</span>
                  </div>

                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.18]">
                    Tự Động Hóa Xây Kênh Triệu View & <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800">X3 Doanh Số Bán Hàng</span> Bằng AI
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0">
                    Học cách biến các công cụ AI thành cỗ máy sản xuất nội dung đa kênh: Tiết kiệm 80% thời gian làm video, xây dựng nhân hiệu thu hút khách hàng tự nhiên, và mở ra cơ hội kiếm thêm thu nhập 15-30 triệu/tháng.
                  </p>

                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                    <button
                      onClick={() => {
                        const el = document.getElementById('courses-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-7 py-4 rounded-2xl font-bold text-base shadow-lg shadow-indigo-300 hover:shadow-indigo-400 hover:-translate-y-0.5 transition-all"
                    >
                      <span>Xem Các Khóa Học</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                      onClick={() => {
                        const el = document.getElementById('lead-magnet-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 hover:border-slate-300 px-6 py-4 rounded-2xl font-bold text-base transition-all"
                    >
                      <Download className="w-5 h-5 text-indigo-600" />
                      <span>Nhận Ebook 500+ Prompt Miễn Phí</span>
                    </button>
                  </div>
                </div>

                {/* Right Column: Visual Mockup */}
                <div className="lg:col-span-5 relative">
                  <div className="relative mx-auto max-w-md lg:max-w-none">
                    <div className="bg-white rounded-3xl p-6 shadow-2xl shadow-indigo-100 border border-slate-100 relative z-10 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                          <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
                            Quy Trình Tạo Video Tự Động
                          </span>
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full">
                          Tiết kiệm 80% thời gian
                        </span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                            01
                          </div>
                          <div className="flex-1 text-xs">
                            <span className="font-bold text-slate-800">Prompt Kịch Bản Viral</span>
                            <p className="text-slate-500">ChatGPT viết 10 kịch bản ngách bán lẻ trong 2 phút</p>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        </div>

                        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs">
                            02
                          </div>
                          <div className="flex-1 text-xs">
                            <span className="font-bold text-slate-800">Nhân Vật & B-Roll AI</span>
                            <p className="text-slate-500">Midjourney & Kling tạo hình ảnh chuẩn điện ảnh</p>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        </div>

                        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-bold text-xs">
                            03
                          </div>
                          <div className="flex-1 text-xs">
                            <span className="font-bold text-slate-800">Giọng Đọc & Dựng Tự Động</span>
                            <p className="text-slate-500">Lồng tiếng truyền cảm & xuất video 4K sẵn sàng đăng</p>
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-100/80 flex items-center justify-between">
                        <div>
                          <div className="text-xs text-slate-500">Kết quả kênh học viên:</div>
                          <div className="text-lg font-black text-indigo-950">1.200.000+ Lượt xem</div>
                          <div className="text-xs font-semibold text-emerald-600">+350 Đơn hàng tự nhiên</div>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-300">
                          <TrendingUp className="w-6 h-6" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* YÊU CẦU 1: MỤC TÌM KIẾM THAY THẾ CÁC CON SỐ THỐNG KÊ (THEO ĐÚNG ẢNH THAM CHIẾU SỐ 1) */}
              <div className="pt-8 border-t border-slate-200/80 text-center max-w-4xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6 tracking-tight">
                  Hôm nay bạn muốn học gì?
                </h2>
                
                {/* Search Bar Container */}
                <div className="relative flex items-center bg-white rounded-2xl shadow-xl shadow-slate-200/60 border-2 border-slate-200 overflow-hidden p-1.5 focus-within:border-indigo-500 transition-all">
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
                    className="bg-slate-700 hover:bg-slate-800 text-white font-bold px-7 py-3.5 rounded-xl text-sm transition-all shadow-sm"
                  >
                    Tìm kiếm
                  </button>
                </div>

                {/* Từ khóa tìm nhiều nhất (Các từ khóa bám sát nội dung web) */}
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 mt-5 text-xs sm:text-sm text-slate-500">
                  <span className="font-bold text-slate-700">Tìm nhiều nhất:</span>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">Kiếm tiền online</button>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">Video AI</button>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">Xây kênh TikTok</button>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">AI Marketing</button>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">Tạo kịch bản viral</button>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">Xây nhân hiệu</button>
                  <button onClick={() => setCurrentTab('courses')} className="text-emerald-600 hover:underline font-semibold">Khoá học online</button>
                </div>
              </div>

            </div>
          </section>

          {/* SECTION 2: ĐỐI TƯỢNG PHÙ HỢP (YÊU CẦU 2: ĐÃ BỎ "MỤC TIÊU ĐÀO TẠO" & SỬA CÂU THEO YÊU CẦU) */}
          <section className="py-16 bg-white border-y border-slate-200/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-12">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Nền Tảng Này Dành Riêng Cho Ai?
                </h2>
                {/* Dòng chữ được thay thế chính xác theo yêu cầu 2 */}
                <p className="text-slate-600 text-sm sm:text-base mt-2.5 leading-relaxed font-medium">
                  Dù bạn là ai, đang bắt đầu từ đâu, Học Làm Online mang đến kiến thức thực chiến để bạn từng bước tự tin làm được, ngay cả khi chưa biết gì
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-7 rounded-3xl bg-slate-50/80 border border-slate-200/70 hover:border-indigo-300 hover:shadow-lg transition-all group">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">1. Người Kinh Doanh Online</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Chủ shop Facebook, Shopee, TikTok Shop muốn tự sản xuất video review, livestream và bài viết bán hàng hàng ngày mà không mất chi phí thuê media đắt đỏ.
                  </p>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Tự động hóa nội dung 30 ngày</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Tăng lượng đơn tự nhiên không phụ thuộc ads</li>
                  </ul>
                </div>

                <div className="p-7 rounded-3xl bg-slate-50/80 border border-slate-200/70 hover:border-indigo-300 hover:shadow-lg transition-all group">
                  <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <Zap className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">2. Người Muốn Kiếm Thêm Thu Nhập</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Nhân viên văn phòng, mẹ bỉm sữa, sinh viên muốn làm nghề <strong>AI Freelancer</strong>: Nhận làm video, viết kịch bản, làm ảnh quảng cáo tại nhà với thu nhập 10-25tr/tháng.
                  </p>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Có thêm nghề tay trái ổn định</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Chỉ cần máy tính & kết nối internet</li>
                  </ul>
                </div>

                <div className="p-7 rounded-3xl bg-slate-50/80 border border-slate-200/70 hover:border-indigo-300 hover:shadow-lg transition-all group">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                    <Award className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">3. Người Muốn Xây Nhân Hiệu</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">
                    Chuyên gia, diễn giả, quản lý muốn biến câu chuyện và năng lực thành thương hiệu cá nhân uy tín đa kênh, thu hút học viên, đối tác và khách hàng chất lượng cao.
                  </p>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Định vị chuyên gia trong ngành</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Bán sản phẩm giá cao dễ dàng</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          {/* YÊU CẦU 4: MỤC "CÔNG CỤ MIỄN PHÍ" ĐẶT TRƯỚC MỤC KHÓA HỌC (THEO ĐÚNG ẢNH THAM CHIẾU SỐ 3) */}
          <section className="py-20 bg-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Header Mục Công Cụ Miễn Phí */}
              <div className="text-center max-w-3xl mx-auto mb-12">
                <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Công cụ miễn phí
                </h2>
                <p className="text-slate-600 text-sm sm:text-base mt-2.5">
                  Hơn 150 công cụ cho người học thiết kế & làm nội dung, chạy ngay trên trình duyệt.
                </p>
              </div>

              {/* 4 Cards bo góc mềm mại, đổ bóng nhẹ theo ảnh tham chiếu số 3 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {FREE_TOOLS_DATA.map((tool) => (
                  <div
                    key={tool.id}
                    onClick={() => setActiveInteractiveTool(tool)}
                    className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-1 relative"
                  >
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                        {tool.subtitle}
                      </p>
                      <h3 className="text-lg font-black text-slate-900 mt-1 leading-snug group-hover:text-indigo-600 transition-colors">
                        {tool.title}
                      </h3>
                    </div>

                    {/* Ảnh minh họa nổi bật trung tâm thẻ */}
                    <div className="my-5 rounded-2xl overflow-hidden aspect-square w-full shadow-md border border-slate-100 group-hover:scale-105 transition-transform duration-300">
                      <img
                        src={tool.previewImage}
                        alt={tool.title}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Nút tròn mũi tên ở góc dưới bên phải */}
                    <div className="flex justify-end">
                      <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-indigo-600 text-slate-600 group-hover:text-white flex items-center justify-center transition-colors shadow-xs">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Nút "Tất cả công cụ" ở giữa */}
              <div className="text-center">
                <button
                  onClick={() => setCurrentTab('tools')}
                  className="px-8 py-3.5 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-slate-800 text-sm font-bold transition-all shadow-xs"
                >
                  Tất cả công cụ
                </button>
              </div>

            </div>
          </section>

          {/* YÊU CẦU 3: MỤC "KHÓA HỌC THỰC CHIẾN" (BỐ CỤC THEO ĐÚNG ẢNH THAM CHIẾU SỐ 2 - KHÔNG ĐƯA HỌC PHÍ) */}
          <section id="courses-section" className="py-20 bg-white border-t border-slate-200/60">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Header mục Khóa học */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div className="max-w-3xl">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Khoá học thực chiến
                  </span>
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 mt-2 tracking-tight leading-snug">
                    Học cách xây dựng chiến lược kinh doanh, cộng đồng & tạo nguồn thu nhập từ Internet.
                  </h2>
                </div>

                <button
                  onClick={() => setCurrentTab('courses')}
                  className="self-start md:self-auto text-sm font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Xem các khoá học</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* HÀNG TRÊN: CARD LỚN NỔI BẬT (THEO ĐÚNG ẢNH THAM CHIẾU SỐ 2) */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-10 shadow-sm hover:shadow-xl transition-all duration-300 mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  
                  {/* Ảnh minh họa bên trái (Bo góc lớn, đổ bóng mềm như ảnh chiếc micro podcast) */}
                  <div className="lg:col-span-5">
                    <div className="rounded-3xl overflow-hidden shadow-xl aspect-4/3 relative">
                      <img
                        src={COURSES_DATA[0].thumbnail}
                        alt={COURSES_DATA[0].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Nội dung bên phải */}
                  <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                    <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto lg:mx-0 shadow-xs">
                      <Mic className="w-7 h-7" />
                    </div>

                    <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {COURSES_DATA[0].title}
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                      {COURSES_DATA[0].shortDesc}
                    </p>

                    {/* Nút màu cam/đỏ cam bo tròn: "Vào khoá học →" (KHÔNG HIỆN GIÁ TIỀN) */}
                    <div className="pt-2">
                      <button
                        onClick={() => setSelectedCourseForDetail(COURSES_DATA[0])}
                        className="inline-flex items-center gap-2 bg-[#E75A3C] hover:bg-[#D44A2D] text-white px-7 py-3 rounded-full font-bold text-sm shadow-md transition-all hover:shadow-lg"
                      >
                        <span>Vào khoá học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* HÀNG DƯỚI: 3 CARDS THỨC CHIẾN (THEO ĐÚNG ẢNH THAM CHIẾU SỐ 2 - KHÔNG HIỆN GIÁ TIỀN) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Card 1: Tiếp Thị Liên Kết */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-5 shadow-xs group-hover:scale-110 transition-transform">
                      <DollarSign className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-3 leading-snug">
                      {COURSES_DATA[1].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                      {COURSES_DATA[1].shortDesc}
                    </p>
                  </div>

                  <div>
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[1])}
                      className="text-sm font-bold text-[#E75A3C] hover:underline flex items-center justify-center gap-1.5 mx-auto"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card 2: 1.2.3Blog / AI Content */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mx-auto mb-5 shadow-xs group-hover:scale-110 transition-transform">
                      <FileEdit className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-3 leading-snug">
                      {COURSES_DATA[2].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                      {COURSES_DATA[2].shortDesc}
                    </p>
                  </div>

                  <div>
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[2])}
                      className="text-sm font-bold text-[#E75A3C] hover:underline flex items-center justify-center gap-1.5 mx-auto"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card 3: Set & Forget - Kinh Doanh Sản Phẩm Số */}
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all duration-300 text-center flex flex-col justify-between group">
                  <div>
                    <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto mb-5 shadow-xs group-hover:scale-110 transition-transform">
                      <TrendingUp className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-black text-slate-900 mb-3 leading-snug">
                      {COURSES_DATA[3].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                      {COURSES_DATA[3].shortDesc}
                    </p>
                  </div>

                  <div>
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[3])}
                      className="text-sm font-bold text-[#E75A3C] hover:underline flex items-center justify-center gap-1.5 mx-auto"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </section>

          {/* SECTION: LEAD MAGNET EBOOK */}
          <section id="lead-magnet-section" className="py-16 bg-gradient-to-tr from-indigo-900 via-indigo-950 to-slate-900 text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 sm:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  <div className="lg:col-span-7 space-y-4">
                    <span className="bg-amber-400 text-indigo-950 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
                      Quà Tặng Miễn Phí 100%
                    </span>
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
                      Nhận Ngay: Ebook 100+ Workflow AI Video & 500+ Prompt Bán Hàng Cho Chủ Shop
                    </h2>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                      Toàn bộ kho tài liệu tinh gọn: Từ câu lệnh viết kịch bản giật tít, prompt tạo hình ảnh chân dung nhất quán, đến quy trình tự động lồng tiếng. Không cần mò mẫm tự học mất thời gian!
                    </p>
                    
                    <div className="flex items-center gap-6 pt-2 text-xs text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" /> File PDF + Notion tương tác
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Cập nhật tháng 11/2026
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Hơn 1.840 lượt tải
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-white text-slate-800 p-6 sm:p-8 rounded-2xl shadow-2xl">
                    {leadDownloaded ? (
                      <div className="text-center py-6 space-y-3">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <Check className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-bold text-slate-900">Gửi Tài Liệu Thành Công!</h4>
                        <p className="text-xs text-slate-600">
                          Bộ tài liệu đã được gửi vào Zalo/Email của bạn.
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
                        <h4 className="font-bold text-slate-900 text-base">Điền thông tin để nhận tài liệu tức thì:</h4>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên của bạn</label>
                          <input
                            type="text"
                            required
                            placeholder="Ví dụ: Huệ Nguyễn"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại (Nhận qua Zalo)</label>
                          <input
                            type="tel"
                            required
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value)}
                            placeholder="0988xxxxxx"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">Email nhận file PDF</label>
                          <input
                            type="email"
                            required
                            value={leadEmail}
                            onChange={(e) => setLeadEmail(e.target.value)}
                            placeholder="email@cuaban.com"
                            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4" />
                          <span>Tải Ngay Bộ Tài Liệu (Miễn Phí)</span>
                        </button>
                      </form>
                    )}
                  </div>

                </div>
              </div>
            </div>
          </section>

          {/* SECTION: TIN TỨC & BÀI VIẾT */}
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    Góc Chia Sẻ Thực Chiến
                  </span>
                  <h2 className="text-3xl font-black text-slate-900 mt-2">
                    Tin Tức, Case Study & Kiến Thức AI
                  </h2>
                  <p className="text-slate-600 text-sm mt-1">
                    Cập nhật các mẹo dùng AI, case study tạo doanh số thực tế và tư duy xây dựng nhân hiệu.
                  </p>
                </div>
                <button
                  onClick={() => setCurrentTab('blog')}
                  className="self-start sm:self-auto text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                >
                  <span>Xem tất cả bài viết</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {BLOG_POSTS.map((post) => (
                  <article
                    key={post.id}
                    onClick={() => setCurrentTab('blog')}
                    className="group cursor-pointer rounded-2xl overflow-hidden border border-slate-200/80 hover:shadow-lg transition-all flex flex-col bg-slate-50/50"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-md text-indigo-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                          <span>{post.date}</span>
                          <span>•</span>
                          <span>{post.readTime}</span>
                        </div>
                        <h3 className="font-bold text-slate-900 text-base group-hover:text-indigo-600 transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                          {post.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-indigo-600">
                        <span>Đọc tiếp →</span>
                        <span className="text-slate-400 font-normal">{post.views} lượt xem</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* YÊU CẦU 5: PHẦN NGƯỜI ĐỒNG HÀNH (CHUẨN 100% THEO ẢNH THAM CHIẾU SỐ 4) */}
          <section className="py-20 bg-slate-100/70 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Banner bo góc tròn màu cam / vàng ấm áp với hình cung lượn sóng */}
              <div className="relative rounded-[40px] overflow-hidden bg-gradient-to-r from-amber-500/10 via-orange-500/15 to-amber-400/20 border-2 border-orange-200 shadow-xl">
                
                {/* Dải cong màu cam uốn lượn đặc trưng (theo ảnh 4) */}
                <div className="absolute inset-y-0 right-0 w-full lg:w-1/2 pointer-events-none">
                  <div className="absolute right-0 top-0 bottom-0 w-full bg-gradient-to-l from-orange-400/25 to-transparent rounded-l-[160px]" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12 lg:p-16 relative z-10">
                  
                  {/* Cột trái: Văn bản giới thiệu (Chuẩn xác theo ảnh 4) */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* Tiêu đề lớn: "Tôi là Huệ Nguyễn, tôi là "bộ não" phía sau website này!" */}
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#0B2545] tracking-tight leading-tight">
                      Tôi là <span className="text-[#FF6600]">Huệ Nguyễn</span>,<br />
                      tôi là &ldquo;bộ não&rdquo; phía sau website này!
                    </h2>

                    {/* Đoạn 1: Rời môi trường công sở */}
                    <p className="text-slate-800 text-sm sm:text-base leading-relaxed font-semibold">
                      Năm 2023 tôi rời môi trường công sở, từ bỏ công việc kĩ sư kiểm thử phần mềm tại tập đoàn hàng đầu Việt Nam, để theo đuổi ước mơ tự chủ, tự do.
                    </p>

                    {/* Đoạn 2: Xây dựng cỗ máy Marketing Automation */}
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                      Với mong muốn xây dựng nên cỗ máy <strong>Marketing Automation (Tự động hóa tiếp thị)</strong>, tôi đã không ngừng học hỏi và nghiên cứu, tôi lập nên website <strong className="text-indigo-900 font-bold">hoclamonline.com</strong> với mong muốn chia sẻ về hành trình này hi vọng sẽ hữu ích với ai đang vận hành hệ thống online và muốn tối ưu quy trình, thì hãy theo dõi hành trình này của tôi!
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={() => setCurrentTab('about')}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B2545] hover:bg-[#133560] text-white text-xs sm:text-sm font-bold shadow-md transition-all"
                      >
                        <span>Đọc tiếp câu chuyện của Huệ</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                  </div>

                  {/* Cột phải: Chân dung Chị Huệ Nguyễn + Doodles vẽ tay (theo ảnh 4) */}
                  <div className="lg:col-span-5 relative flex justify-center">
                    
                    <div className="relative w-full max-w-md">
                      
                      {/* Doodles Icon Vẽ Tay (Bóng đèn, Tên lửa, Biểu đồ) */}
                      {/* 1. Bóng đèn ý tưởng */}
                      <div className="absolute -top-4 left-4 z-20 w-12 h-12 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-lg animate-bounce">
                        <Lightbulb className="w-6 h-6 fill-amber-300" />
                      </div>

                      {/* 2. Tên lửa cất cánh */}
                      <div className="absolute -top-3 right-6 z-20 w-11 h-11 rounded-2xl bg-orange-500 text-white flex items-center justify-center shadow-lg">
                        <Rocket className="w-6 h-6" />
                      </div>

                      {/* 3. Biểu đồ tăng trưởng */}
                      <div className="absolute bottom-6 -right-3 z-20 w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg">
                        <BarChart3 className="w-6 h-6" />
                      </div>

                      {/* Khung ảnh chân dung với đường viền bo cong cam ôm lấy */}
                      <div className="rounded-[36px] overflow-hidden border-4 border-white shadow-2xl relative z-10 bg-white">
                        <img
                          src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=800&q=80"
                          alt="Huệ Nguyễn - Bộ não phía sau hoclamonline.com"
                          className="w-full h-auto object-cover"
                        />
                      </div>

                    </div>

                  </div>

                </div>

              </div>

            </div>
          </section>

        </>
      )}

      {/* ========================================================================= */}
      {/* 4. TRANG CÔNG CỤ (TAB "CÔNG CỤ")                                          */}
      {/* ========================================================================= */}
      {currentTab === 'tools' && (
        <div className="py-12 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200 mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Kho Vũ Khí Sáng Tạo AI Cho Chủ Shop & Creator</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Tất cả công cụ
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Dùng thử ngay trên trình duyệt mà không cần cài đặt phần mềm phức tạp.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FREE_TOOLS_DATA.map((tool) => (
                <div
                  key={tool.id}
                  onClick={() => setActiveInteractiveTool(tool)}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <p className="text-[11px] text-slate-500 font-medium">
                      {tool.subtitle}
                    </p>
                    <h3 className="text-lg font-black text-slate-900 mt-1">
                      {tool.title}
                    </h3>
                  </div>

                  <div className="my-5 rounded-2xl overflow-hidden aspect-square w-full shadow-md border border-slate-100">
                    <img
                      src={tool.previewImage}
                      alt={tool.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex justify-end">
                    <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-indigo-600 text-slate-600 group-hover:text-white flex items-center justify-center transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. CÁC TAB KHÓA HỌC, TIN TỨC, VỀ HUỆ NGUYỄN                               */}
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

      {currentTab === 'about' && (
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-6">
            <h1 className="text-3xl font-black text-slate-900">Về Huệ Nguyễn & Nền Tảng Học Làm Online</h1>
            <p className="text-slate-600 text-base leading-relaxed">
              Chào bạn, tôi là <strong>Huệ Nguyễn</strong> – người sáng lập nền tảng Học Làm Online.
            </p>
            <p className="text-slate-600 text-base leading-relaxed">
              Sứ mệnh của tôi là đồng hành cùng các chủ shop, người đi làm và bạn trẻ ứng dụng Trí Tuệ Nhân Tạo (AI) vào việc xây kênh bán hàng, tạo thu nhập thực chiến 24/7.
            </p>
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

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200/80 py-12 text-center text-xs text-slate-400">
        © 2026 Học Làm Online • Huệ Nguyễn. All rights reserved.
      </footer>
    </div>
  );
}
export default AiAcademyWeb;
