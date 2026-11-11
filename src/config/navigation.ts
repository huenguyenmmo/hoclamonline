import { FooterLinkGroup, NavItem } from "@/types";

export const BRAND_CONFIG = {
  name: "HỌC LÀM ONLINE",
  domain: "hoclamonline.com",
  slogan: "Học Thực Chiến — Làm Thực Tế — Xây Dựng Thu Nhập Online",
  brandLine: "NỀN TẢNG ĐÀO TẠO KHÓA HỌC & GIẢI PHÁP TOOL PHẦN MỀM",
  quote: "Không chỉ học lý thuyết, chúng tôi đồng hành cùng bạn làm ra kết quả thật trên môi trường Internet.",
  copyright: "© 2026 Hoclamonline.com. Tất cả quyền được bảo lưu.",
};

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: "Trang chủ", href: "/" },
  { label: "Khóa học online", href: "/khoa-hoc" },
  { label: "Tool & Phần mềm", href: "/cong-cu-ai" },
  { label: "Giảng viên", href: "/giang-vien" },
  { label: "Blog kinh nghiệm", href: "/blog" },
  { label: "Giới thiệu", href: "/gioi-thieu" },
  { label: "Liên hệ", href: "/lien-he" },
];

export const FOOTER_LINK_GROUPS: FooterLinkGroup[] = [
  {
    title: "VỀ HỌC LÀM ONLINE",
    links: [
      { label: "Giới thiệu nền tảng", href: "/gioi-thieu" },
      { label: "Khóa học online thực chiến", href: "/khoa-hoc" },
      { label: "Kho Tool & Phần mềm AI", href: "/cong-cu-ai" },
      { label: "Đội ngũ chuyên gia giảng viên", href: "/giang-vien" },
      { label: "Blog & Tin tức MMO", href: "/blog" },
    ],
  },
  {
    title: "GIẢI PHÁP THƯƠNG MẠI",
    links: [
      { label: "Bán khóa học online", href: "/khoa-hoc" },
      { label: "Bản quyền phần mềm & Tools", href: "/cong-cu-ai" },
      { label: "Thanh toán tự động 24/7", href: "/gio-hang" },
      { label: "Kích hoạt học tập ngay", href: "/tai-khoan" },
    ],
  },
  {
    title: "HỖ TRỢ & ĐIỀU KHOẢN",
    links: [
      { label: "Hướng dẫn mua hàng & kích hoạt", href: "/huong-dan" },
      { label: "Chính sách bảo mật", href: "/chinh-sach-bao-mat" },
      { label: "Điều khoản dịch vụ", href: "/chinh-sach-bao-mat" },
      { label: "Liên hệ tư vấn", href: "/lien-he" },
    ],
  },
];
