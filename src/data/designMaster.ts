import { 
  Laptop, 
  Video, 
  Bot, 
  Share2, 
  TrendingUp, 
  ShoppingBag, 
  Sparkles, 
  DollarSign, 
  Users, 
  Award, 
  Clock, 
  Zap,
  Code,
  FileSpreadsheet
} from "lucide-react";
import type { CourseItem, ResourceItem } from "@/types";

export const NEEDS = [
  { title: "Tạo Video AI Viral", description: "Sản xuất video ngắn triệu view TikTok/Reels tự động", icon: Video, tone: "red", href: "/cong-cu-ai" },
  { title: "Kinh doanh Khóa học Online", description: "Đóng gói kiến thức & xây dựng hệ thống bán tự động", icon: Laptop, tone: "blue", href: "/khoa-hoc" },
  { title: "Affiliate & Bán hàng số", description: "Bán sản phẩm số, hoa hồng tự động về tài khoản", icon: DollarSign, tone: "green", href: "/khoa-hoc" },
  { title: "Ứng dụng Tool & Tự động hóa", description: "Tự động gửi tin nhắn, chăm sóc khách hàng 24/7", icon: Zap, tone: "orange", href: "/cong-cu-ai" },
  { title: "Sáng tạo nội dung với AI", description: "Tạo kịch bản, viết bài bán hàng và bài chuẩn SEO", icon: Sparkles, tone: "purple", href: "/blog" },
  { title: "Xây kênh & Tăng tương tác", description: "Kỹ thuật kéo traffic từ Facebook, YouTube, TikTok", icon: Share2, tone: "cyan", href: "/blog" },
];

export const TRUST_ITEMS = [
  { title: "Học Thực Chiến 100%", icon: Award, tone: "orange" },
  { title: "Bộ Tool & Phần mềm độc quyền", icon: Zap, tone: "cyan" },
  { title: "Cộng đồng hỗ trợ 24/7", icon: Users, tone: "blue" },
  { title: "Kích hoạt & Học ngay lập tức", icon: Clock, tone: "purple" },
];

export const COURSES: CourseItem[] = [
  { 
    id: "course-1", 
    title: "AI Video Automation Mastery: Sản xuất 100 video viral mỗi ngày", 
    description: "Lộ trình từ con số 0 làm chủ quy trình tạo video AI tự động đăng đa kênh: TikTok, YouTube Shorts, Reels.", 
    level: "THỰC CHIẾN", 
    slug: "ai-video-automation-mastery", 
    visualType: "video", 
    rating: "4.9", 
    students: "1,450 học viên" 
  },
  { 
    id: "course-2", 
    title: "Xây dựng Hệ thống Bán Khóa học & Sản phẩm số Tự động", 
    description: "Quy trình trọn gói từ khâu đóng gói sản phẩm số, tạo phễu bán hàng đến tích hợp thanh toán tự động qua QR.", 
    level: "CHUYÊN SÂU", 
    slug: "xay-he-thong-ban-khoa-hoc-tu-dong", 
    visualType: "design", 
    rating: "4.95", 
    students: "980 học viên" 
  },
  { 
    id: "course-3", 
    title: "Kinh doanh Affiliate Marketing & Traffic Không Cần Lộ Mặt", 
    description: "Bí quyết kéo hàng triệu lượt xem tự nhiên và chuyển đổi ra đơn hàng affiliate trên các sàn thương mại lớn.", 
    level: "CƠ BẢN", 
    slug: "kinh-doanh-affiliate-marketing", 
    visualType: "ai-basics", 
    rating: "4.8", 
    students: "2,310 học viên" 
  },
  { 
    id: "course-4", 
    title: "Lập trình & Tự động hóa Tool MMO với Python / Next.js", 
    description: "Tự viết bot cào dữ liệu, tool tự động đăng bài, tạo website vệ tinh nhanh chóng với sự hỗ trợ của AI.", 
    level: "NÂNG CAO", 
    slug: "tu-dong-hoa-tool-mmo", 
    visualType: "ai-basics", 
    rating: "4.85", 
    students: "620 học viên" 
  },
];

export const ASSISTANTS = [
  { title: "Tool Tạo Video Ngắn Tự Động", description: "Render hàng loạt video từ ảnh và kịch bản có sẵn.", icon: Video, tone: "red" },
  { title: "AI Copywriter Bán Hàng", description: "Viết kịch bản video viral và bài quảng cáo chốt sale.", icon: Sparkles, tone: "blue" },
  { title: "Bot Seeding & Đẩy Traffic", description: "Tự động tương tác và kéo lượng xem tự nhiên.", icon: Share2, tone: "green" },
  { title: "Hệ thống Thanh toán QR Code", description: "Tự động nhận tiền và kích hoạt đơn hàng trong 3 giây.", icon: DollarSign, tone: "purple" },
];

export const HUBS = [
  { title: "Kho Khóa Học", description: "Lộ trình đào tạo kiếm tiền online thực chiến từ chuyên gia.", icon: Laptop, tone: "blue", href: "/khoa-hoc", cta: "Khám phá ngay" },
  { title: "Tool & Phần Mềm", description: "Các công cụ bản quyền giúp tối ưu 80% thời gian vận hành.", icon: Zap, tone: "purple", href: "/cong-cu-ai", cta: "Xem kho phần mềm" },
  { title: "Đội ngũ Giảng viên", description: "Những người làm thực tế có doanh số thật chia sẻ kinh nghiệm.", icon: Users, tone: "green", href: "/giang-vien", cta: "Gặp giảng viên" },
];

export const RESOURCES: ResourceItem[] = [];
export const GRADES = [
  { label: "Tất cả", id: "all", icon: Laptop, tone: "blue" },
  { label: "Video Automation", id: "video", icon: Video, tone: "red" },
  { label: "Bán hàng & Affiliate", id: "affiliate", icon: DollarSign, tone: "green" },
  { label: "Công cụ & Tool", id: "tools", icon: Zap, tone: "purple" },
];
export const FREEBIES = [
  { title: "Template Kịch bản Video AI", icon: Video, tone: "red" },
  { title: "Checklist Mở gian hàng số", icon: DollarSign, tone: "green" },
  { title: "Bộ Prompt AI Copywriting", icon: Sparkles, tone: "blue" },
];

