import { CourseItem, ResourceItem, ToolItem } from "@/types";

export interface NeedItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  href: string;
  color: string;
}

export interface ResourceHubItem {
  id: string;
  title: string;
  description: string;
  ctaText: string;
  href: string;
  iconName: string;
  accentBg: string;
  accentColor: string;
}

export interface FreeResourceItem {
  id: string;
  title: string;
  type: string;
  badge: string;
  iconName: string;
}

export const HOME_NEEDS: NeedItem[] = [
  {
    id: "need-1",
    title: "Soạn bài",
    description: "Xây dựng kế hoạch bài dạy nhanh hơn.",
    iconName: "FileText",
    href: "/cong-cu-ai/giao-an-5512",
    color: "text-blue-600 bg-blue-50/80 border-blue-100",
  },
  {
    id: "need-2",
    title: "Ra đề",
    description: "Tạo đề kiểm tra và bài luyện tập.",
    iconName: "HelpCircle",
    href: "/cong-cu-ai/de-kiem-tra",
    color: "text-emerald-600 bg-emerald-50/80 border-emerald-100",
  },
  {
    id: "need-3",
    title: "Tạo học liệu",
    description: "Worksheet, flashcard và tài liệu trực quan.",
    iconName: "Layout",
    href: "/hoc-lieu",
    color: "text-indigo-600 bg-indigo-50/80 border-indigo-100",
  },
  {
    id: "need-4",
    title: "Làm PowerPoint",
    description: "Xây dựng slide bài giảng chuyên nghiệp.",
    iconName: "Presentation",
    href: "/cong-cu-ai/kich-ban-slide",
    color: "text-amber-600 bg-amber-50/80 border-amber-100",
  },
  {
    id: "need-5",
    title: "Tạo trò chơi",
    description: "Biến bài học thành hoạt động thú vị.",
    iconName: "Gamepad2",
    href: "/hoc-lieu",
    color: "text-rose-600 bg-rose-50/80 border-rose-100",
  },
  {
    id: "need-6",
    title: "Sơ đồ tư duy",
    description: "Hệ thống kiến thức trực quan, dễ nhớ.",
    iconName: "GitFork",
    href: "/hoc-lieu",
    color: "text-cyan-600 bg-cyan-50/80 border-cyan-100",
  },
  {
    id: "need-7",
    title: "Nhận xét học sinh",
    description: "Hỗ trợ xây dựng nhận xét phù hợp.",
    iconName: "MessageSquareQuote",
    href: "/cong-cu-ai/nhan-xet-hoc-sinh",
    color: "text-purple-600 bg-purple-50/80 border-purple-100",
  },
  {
    id: "need-8",
    title: "Tạo video bài giảng",
    description: "Từ ý tưởng đến nội dung video giáo dục.",
    iconName: "Video",
    href: "/khoa-hoc/tao-video-bai-giang",
    color: "text-teal-600 bg-teal-50/80 border-teal-100",
  },
];

export const HOME_AI_TOOLS: ToolItem[] = [
  {
    id: "tool-1",
    title: "Trợ lý Soạn bài",
    description: "Khởi tạo khung giáo án chuẩn Công văn 5512 BGD&ĐT nhanh chóng, gợi ý mục tiêu & hoạt động.",
    category: "Soạn bài",
    isFree: true,
    badgeText: "Miễn phí",
    iconName: "FileSpreadsheet",
    slug: "tro-ly-soan-bai",
  },
  {
    id: "tool-2",
    title: "Trợ lý Ra đề",
    description: "Tạo ma trận và câu hỏi kiểm tra đánh giá theo các mức độ nhận thức (Nhận biết, Thông hiểu, Vận dụng).",
    category: "Kiểm tra",
    isFree: true,
    badgeText: "Miễn phí",
    iconName: "FileQuestion",
    slug: "tro-ly-ra-de",
  },
  {
    id: "tool-3",
    title: "Trợ lý Tạo học liệu",
    description: "Gợi ý ý tưởng worksheet, thiết kế phiếu bài tập và sơ đồ tư duy theo chủ đề bài học.",
    category: "Học liệu",
    isFree: true,
    badgeText: "Miễn phí",
    iconName: "Sparkles",
    slug: "tro-ly-tao-hoc-lieu",
  },
  {
    id: "tool-4",
    title: "Trợ lý Tạo trò chơi",
    description: "Thiết kế kịch bản trò chơi học tập khởi động và củng cố kiến thức sinh động.",
    category: "Trò chơi",
    isFree: false,
    badgeText: "Sắp ra mắt",
    iconName: "Gamepad2",
    slug: "tro-ly-tao-tro-choi",
  },
  {
    id: "tool-5",
    title: "Trợ lý Chủ nhiệm",
    description: "Hỗ trợ soạn lời kịch bản họp phụ huynh, bài phát biểu và nhận xét rèn luyện học sinh.",
    category: "Chủ nhiệm",
    isFree: false,
    badgeText: "Sắp ra mắt",
    iconName: "UserCheck",
    slug: "tro-ly-chu-nhiem",
  },
];

export const HOME_FEATURED_RESOURCES: (ResourceItem & { categorySubject: string })[] = [
  {
    id: "res-1",
    title: "Phiếu bài tập Phép cộng trong phạm vi 100",
    subject: "Toán",
    grade: "Lớp 2",
    format: "PDF",
    isFree: true,
    slug: "phieu-bai-tap-phep-cong-pham-vi-100",
    categorySubject: "toan",
    thumbnailType: "worksheet",
  },
  {
    id: "res-2",
    title: "Bộ Flashcard từ vựng chủ đề Gia đình",
    subject: "Tiếng Anh",
    grade: "Lớp 3",
    format: "PDF",
    isFree: true,
    slug: "bo-flashcard-tu-vung-chu-de-gia-dinh",
    categorySubject: "tieng-anh",
    thumbnailType: "flashcard",
  },
  {
    id: "res-3",
    title: "Sơ đồ tư duy Từ loại Tiếng Việt",
    subject: "Tiếng Việt",
    grade: "Lớp 5",
    format: "PDF",
    isFree: true,
    slug: "so-do-tu-duy-tu-loai",
    categorySubject: "tieng-viet",
    thumbnailType: "mindmap",
  },
  {
    id: "res-4",
    title: "Phiếu luyện tập Phân số & Phép tính",
    subject: "Toán",
    grade: "Lớp 4",
    format: "PDF",
    isFree: true,
    slug: "phieu-luyen-tap-phan-so",
    categorySubject: "toan",
    thumbnailType: "worksheet",
  },
  {
    id: "res-5",
    title: "Slide bài giảng Khám phá cơ thể người",
    subject: "Khoa học",
    grade: "Lớp 4",
    format: "PPTX",
    isFree: true,
    slug: "kham-pha-co-the-nguoi",
    categorySubject: "khoa-hoc",
    thumbnailType: "presentation",
  },
  {
    id: "res-6",
    title: "Phiếu bài tập Em và trường học",
    subject: "TNXH",
    grade: "Lớp 2",
    format: "PDF",
    isFree: true,
    slug: "em-va-truong-hoc",
    categorySubject: "tnxh",
    thumbnailType: "worksheet",
  },
];

export const RESOURCE_HUBS: ResourceHubItem[] = [
  {
    id: "hub-1",
    title: "KHO BÀI GIẢNG",
    description: "Giáo án, PowerPoint và bộ bài dạy được sắp xếp theo lớp, môn học và chủ đề.",
    ctaText: "Khám phá bài giảng",
    href: "/bai-giang",
    iconName: "Presentation",
    accentBg: "bg-blue-50 text-blue-600 border-blue-200/80",
    accentColor: "from-blue-600 to-indigo-700",
  },
  {
    id: "hub-2",
    title: "KHO HỌC LIỆU",
    description: "Phiếu bài tập, flashcard, sơ đồ tư duy và học liệu trực quan dành cho từng bài học.",
    ctaText: "Xem học liệu",
    href: "/hoc-lieu",
    iconName: "FileSpreadsheet",
    accentBg: "bg-emerald-50 text-emerald-600 border-emerald-200/80",
    accentColor: "from-emerald-600 to-teal-700",
  },
  {
    id: "hub-3",
    title: "KHO TÀI NGUYÊN",
    description: "Trò chơi, template, biểu mẫu và tài nguyên hỗ trợ công việc của giáo viên.",
    ctaText: "Xem tài nguyên",
    href: "/tai-nguyen",
    iconName: "FolderKanban",
    accentBg: "bg-purple-50 text-purple-600 border-purple-200/80",
    accentColor: "from-purple-600 to-pink-700",
  },
];

export const HOME_COURSES: CourseItem[] = [
  {
    id: "course-1",
    title: "AI cho giáo viên từ con số 0",
    description: "Làm quen AI và ứng dụng vào những công việc thường ngày.",
    level: "CƠ BẢN",
    slug: "ai-cho-giao-vien-tu-con-so-0",
    visualType: "ai-basics",
  },
  {
    id: "course-2",
    title: "ChatGPT – Trợ lý giáo viên",
    description: "Soạn bài, ra đề, xây dựng học liệu và hỗ trợ công tác chủ nhiệm.",
    level: "ỨNG DỤNG",
    slug: "chatgpt-tro-ly-giao-vien",
    visualType: "chatgpt",
  },
  {
    id: "course-3",
    title: "Thiết kế học liệu bằng AI",
    description: "Tạo hình ảnh, worksheet, slide và học liệu trực quan.",
    level: "NÂNG CAO",
    slug: "thiet-ke-hoc-lieu-bang-ai",
    visualType: "design",
  },
  {
    id: "course-4",
    title: "Tạo video bài giảng bằng AI",
    description: "Từ kịch bản đến video phục vụ giảng dạy.",
    level: "CHUYÊN ĐỀ",
    slug: "tao-video-bai-giang-bang-ai",
    visualType: "video",
  },
];

export const FREE_RESOURCES: FreeResourceItem[] = [
  {
    id: "free-1",
    title: "100 Prompt AI dành cho giáo viên",
    type: "Bộ Prompt Soạn Bài & Ra Đề",
    badge: "PDF / Ebook",
    iconName: "Sparkles",
  },
  {
    id: "free-2",
    title: "30 mẫu trò chơi PowerPoint",
    type: "Game Khởi Động & Củng Cố",
    badge: "PPTX Template",
    iconName: "Gamepad2",
  },
  {
    id: "free-3",
    title: "20 mẫu phiếu học tập",
    type: "Mẫu Worksheet Đẹp Dễ In",
    badge: "Word / PDF",
    iconName: "FileText",
  },
  {
    id: "free-4",
    title: "10 mẫu giáo án AI",
    type: "Kế Hoạch Bài Dạy Mẫu 5512",
    badge: "DOCX Form",
    iconName: "BookOpen",
  },
];

export const PRO_BENEFITS = [
  { title: "Kho học liệu nâng cao", desc: "Truy cập bộ tài liệu giáo án, slide bài giảng chọn lọc." },
  { title: "Công cụ AI nâng cao", desc: "Mở khóa toàn bộ tính năng trợ lý AI không giới hạn." },
  { title: "Bài giảng chọn lọc", desc: "Bộ slide giảng dạy thiết kế chuyên nghiệp, sẵn sàng dùng ngay." },
  { title: "Khóa học thành viên", desc: "Tham gia các khóa bồi dưỡng công nghệ số chuyên sâu." },
  { title: "Tài nguyên cập nhật thường xuyên", desc: "Được nạp học liệu mới liên tục theo chương trình." },
];
