export interface NavItem {
  label: string;
  href: string;
  badge?: string;
  isExternal?: boolean;
}

export interface FooterLinkGroup {
  title: string;
  links: NavItem[];
}

export type GradeLevel = "all" | "mam-non" | "tieu-hoc" | "thcs" | "thpt";

export interface GradeOption {
  id: GradeLevel;
  label: string;
}

export interface ToolItem {
  id: string;
  title: string;
  description: string;
  category: string;
  isFree: boolean;
  badgeText?: string;
  iconName: string;
  slug: string;
}

export type ResourceThumbnailType = "worksheet" | "flashcard" | "mindmap" | "presentation";

export interface ResourceItem {
  id: string;
  title: string;
  subject: string;
  grade: string;
  format: "DOCX" | "PPTX" | "PDF" | "ZIP";
  isFree: boolean;
  slug: string;
  thumbnailType: ResourceThumbnailType;
}

export type CourseVisualType = "ai-basics" | "chatgpt" | "design" | "video";

export interface CourseItem {
  thumbnailUrl?: string | null;
  instructorName?: string;
  totalDuration?: string;
  id: string;
  title: string;
  description: string;
  level: "CƠ BẢN" | "ỨNG DỤNG" | "NÂNG CAO" | "CHUYÊN ĐỀ" | "THỰC CHIẾN" | "CHUYÊN SÂU";
  slug: string;
  visualType: CourseVisualType;
  rating?: string;
  students?: string;
}
