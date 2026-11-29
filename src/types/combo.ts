export interface ComboIncludedItem {
  id: string;
  type: 'course' | 'skill' | 'tool' | 'ebook';
  title: string;
  originalPrice?: number;
  price?: number;
}

export interface ComboDeal {
  id: string;
  title: string;
  category: string; // VD: 'Combo Khóa Học', 'Combo SKILL Pro', 'Combo Toàn Năng', 'Combo Công Cụ', 'Trí Tuệ Nhân Tạo'
  thumbnail: string;
  description: string;
  originalPrice: number; // Tổng giá gốc của các sản phẩm được chọn
  price: number; // Giá ưu đãi mới
  badge?: string;
  salesCount?: number;
  sortOrder?: number;
  isPublished?: boolean;
  includedItems: ComboIncludedItem[];
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_COMBOS: ComboDeal[] = [
  {
    id: 'combo-claude-ai-master',
    title: 'Combo 16+ Khóa Học Làm Chủ Claude AI: Văn Phòng, Claude Code & AI Agent Thực Chiến 2026',
    category: 'Combo Khóa Học',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    description: 'Trọn bộ kiến thức làm chủ Claude AI từ cơ bản đến nâng cao. Tự động hóa công việc văn phòng, lập trình bằng Claude Code và xây dựng hệ thống AI Agent tự động hóa bán hàng & chăm sóc khách hàng.',
    originalPrice: 30000000,
    price: 199000,
    badge: 'HOT SALE • TIẾT KIỆM 99%',
    salesCount: 1240,
    sortOrder: 1,
    isPublished: true,
    includedItems: [
      { id: 'quy-trinh-xay-kenh-seo', type: 'course', title: 'Quy trình xây kênh chuẩn SEO', originalPrice: 1890000, price: 890000 },
      { id: 'xay-dung-doi-ngu-tro-ly-ai-agent', type: 'course', title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent', originalPrice: 990000, price: 0 },
      { id: 'skill-doi-ngu-4-ai-agent', type: 'skill', title: 'SKILL: Đội Ngũ 4 AI Agent Chạy Việc Tự Động', originalPrice: 990000, price: 0 },
      { id: 'tool-ai-voice', type: 'tool', title: 'AI Voice Studio & Lồng Tiếng Tự Động', originalPrice: 190000, price: 190000 },
    ],
    createdAt: '2026-11-20T10:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'combo-2000-khoa-hoc-vip',
    title: 'Trọn Bộ 2000+ Khóa Học Trên Website Với Quyền Truy Cập Vĩnh Viễn & Cập Nhật Liên Tục',
    category: 'Combo Khóa Học',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
    description: 'Mở khóa toàn bộ kho tài nguyên, khóa học kinh doanh online, affiliate marketing, video ngắn, AI automation và đồ họa số. Truy cập trọn đời và được cập nhật các khóa học mới nhất mỗi tuần.',
    originalPrice: 99999999,
    price: 599999,
    badge: 'GIÁ CHỈ 599K • VĨNH VIỄN',
    salesCount: 3890,
    sortOrder: 2,
    isPublished: true,
    includedItems: [
      { id: 'affiliate-marketing-az', type: 'course', title: 'Tiếp Thị Liên Kết (Affiliate Marketing) Từ A -Z', originalPrice: 1490000, price: 690000 },
      { id: 'set-forget-digital-product', type: 'course', title: 'Set & Forget - Kinh Doanh Sản Phẩm Số', originalPrice: 990000, price: 490000 },
      { id: 'combo-12-skills', type: 'skill', title: 'Trọn Bộ 12 SKILL Thực Chiến', originalPrice: 1350000, price: 490000 },
    ],
    createdAt: '2026-11-21T10:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'combo-vibe-coding-ai',
    title: 'Combo 11+ Khóa Học Vibe Coding Thực Chiến – Làm Chủ AI & Lập Trình Hiện Đại',
    category: 'Combo Khóa Học',
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80',
    description: 'Hướng dẫn từ con số 0 đến tự xây dựng phần mềm, web app và công cụ tự động hóa thông qua kỹ thuật Vibe Coding với Cursor, Claude Code, Antigravity và Windsurf.',
    originalPrice: 50000000,
    price: 199999,
    badge: 'XU HƯỚNG 2026',
    salesCount: 820,
    sortOrder: 3,
    isPublished: true,
    includedItems: [
      { id: 'xay-dung-doi-ngu-tro-ly-ai-agent', type: 'course', title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent', originalPrice: 990000, price: 0 },
      { id: 'skill-phea-ban-hang-vietqr', type: 'skill', title: 'SKILL: Phễu Bán Hàng VietQR Tự Động 24/7', originalPrice: 490000, price: 0 },
    ],
    createdAt: '2026-11-22T10:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'combo-tool-video-automation',
    title: 'Tool Tải Video Google Drive Bị Chặn Tải & Trọn Bộ Công Cụ Video AI',
    category: 'Trí Tuệ Nhân Tạo',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    description: 'Bao gồm công cụ tải file Google Drive chỉ xem (chặn download), bộ tách nền 4K, công cụ tạo video không cần lộ mặt và định hình giọng nói cá nhân.',
    originalPrice: 20000000,
    price: 199999,
    badge: 'CÔNG CỤ ĐỘC QUYỀN',
    salesCount: 1540,
    sortOrder: 4,
    isPublished: true,
    includedItems: [
      { id: 'tool-brand-identity', type: 'tool', title: 'AI Định Hình Phong Cách & Tone Giọng Cá Nhân', originalPrice: 490000, price: 290000 },
      { id: 'tool-avatar-spokesperson', type: 'tool', title: 'Tạo Avatar AI Người Thật Phát Ngôn', originalPrice: 590000, price: 350000 },
      { id: 'tool-pro-thumbnail', type: 'tool', title: 'Thiết Kế Thumbnail Triệu View Chuẩn Chuyên Gia', originalPrice: 390000, price: 190000 },
    ],
    createdAt: '2026-11-23T10:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'combo-shopee-seller-pro',
    title: 'Trọn Bộ 25+ Khóa Học Shopee & Bán Hàng Online – Học Trọn Đời, Cập Nhật Miễn Phí',
    category: 'Combo Khóa Học',
    thumbnail: '/images/course-featured-vn.jpg',
    description: 'Bộ bí kíp toàn diện xây dựng gian hàng Shopee, TikTok Shop từ nghiên cứu từ khóa, tối ưu SEO, chạy quảng cáo chi phí thấp và video review sản phẩm chuyển đổi cao.',
    originalPrice: 3000000,
    price: 249999,
    badge: 'DÀNH CHO CHỦ SHOP',
    salesCount: 2100,
    sortOrder: 5,
    isPublished: true,
    includedItems: [
      { id: 'affiliate-marketing-az', type: 'course', title: 'Tiếp Thị Liên Kết (Affiliate Marketing) Từ A -Z', originalPrice: 1490000, price: 690000 },
      { id: 'skill-researcher-seo', type: 'skill', title: 'SKILL: Researcher Quét Từ Khóa & Trend Ngách', originalPrice: 490000, price: 0 },
      { id: 'tool-sales-hook', type: 'tool', title: 'AI Viết Kịch Bản Hook 3s Bán Hàng', originalPrice: 290000, price: 0 },
    ],
    createdAt: '2026-11-24T10:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
  {
    id: 'combo-12-skills-pro',
    title: 'Trọn Bộ 12 SKILL AI Thực Chiến & Hệ Thống Tự Động Bán Hàng 24/7',
    category: 'Combo SKILL Pro',
    thumbnail: '/images/course-ai-agent-team.jpg',
    description: 'Sở hữu trọn bộ 12 file SKILL.md chuyên sâu bao gồm Thiết kế hình ảnh thương hiệu, Kịch bản video ngắn triệu view và Phễu chốt đơn tự động VietQR.',
    originalPrice: 1350000,
    price: 490000,
    badge: 'BÁN CHẠY NHẤT 2026',
    salesCount: 4200,
    sortOrder: 6,
    isPublished: true,
    includedItems: [
      { id: 'skill-01', type: 'skill', title: 'Xưởng Ảnh Thương Hiệu Cá Nhân', originalPrice: 299000, price: 0 },
      { id: 'skill-02', type: 'skill', title: 'Hook 3 Giây Đầu Giữ Chân Người Xem', originalPrice: 199000, price: 0 },
      { id: 'skill-04', type: 'skill', title: 'Bộ 10 Poster Sản Phẩm Đồng Bộ', originalPrice: 299000, price: 135000 },
      { id: 'skill-09', type: 'skill', title: 'Phễu Bán Hàng VietQR Tự Động 24/7', originalPrice: 490000, price: 0 },
    ],
    createdAt: '2026-11-25T10:00:00Z',
    updatedAt: '2026-11-28T09:00:00Z',
  },
];
