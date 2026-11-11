import { CourseItem, ResourceItem, ToolItem } from "@/types";

export const MOCK_TOOL: ToolItem = {
  id: "tool-1",
  title: "Trợ Lý Soạn Giáo Án Theo Chuẩn 5512",
  description:
    "Tự động khởi tạo và gợi ý cấu trúc bài giảng, hoạt động học tập, câu hỏi gợi mở chuẩn khung Công văn 5512 BGD&ĐT.",
  category: "Soạn Giáo Án AI",
  isFree: true,
  badgeText: "Miễn phí",
  iconName: "Sparkles",
  slug: "tro-ly-soan-giao-an-5512",
};

export const MOCK_RESOURCE: ResourceItem = {
  id: "res-1",
  title: "Bộ Giáo Án Điện Tử & Slide Bài Giảng Tương Tác Môn Toán Khối 6 - Học Kỳ I",
  subject: "Toán học",
  grade: "Khối 6",
  format: "PPTX",
  isFree: true,
  slug: "giao-an-dien-tu-toan-6-hk1",
  thumbnailType: "presentation",
};

export const MOCK_COURSE: CourseItem = {
  id: "course-1",
  title: "Ứng Dụng AI & Canva Nâng Cao Trong Thiết Kế Bài Giảng Điện Tử Tương Tác",
  description: "Làm quen với các công cụ AI hỗ trợ thiết kế slide, worksheet và bài giảng tương tác.",
  level: "ỨNG DỤNG",
  slug: "ung-dung-ai-canva-thiet-ke-bai-giang",
  visualType: "design",
};
