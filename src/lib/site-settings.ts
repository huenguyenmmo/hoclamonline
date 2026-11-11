import fs from "fs";
import path from "path";

export interface SiteSettings {
  heroBanner: {
    title: string;
    subtitle: string;
    imageUrl: string;
  };
  contacts: {
    hotline: string;
    email: string;
    address: string;
    facebookUrl: string;
    youtubeUrl: string;
    zaloNumber: string;
    copyrightText: string;
  };
  features: {
    courses: boolean;
    learning_resources: boolean;
    ai_assistants: boolean;
    cart_payment: boolean;
    blog_news: boolean;
    interactive_games: boolean;
  };
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  heroBanner: {
    title: "Đột Phá Kỷ Nguyên Số Cùng AI Trong Giáo Dục",
    subtitle: "Cung cấp khóa học công nghệ giáo dục, học liệu chuẩn SGK và bộ công cụ AI toàn diện cho giáo viên.",
    imageUrl: "/images/hero-banner.jpg",
  },
  contacts: {
    hotline: "0988.123.456",
    email: "hotro@giaoviencongnghe.vn",
    address: "Tầng 5, Tòa nhà Công Nghệ, Quận Cầu Giấy, Hà Nội",
    facebookUrl: "https://facebook.com/giaoviencongnghe",
    youtubeUrl: "https://youtube.com/@giaoviencongnghe",
    zaloNumber: "0988.123.456",
    copyrightText: "© 2026 Giáo Viên Công Nghệ. All rights reserved.",
  },
  features: {
    courses: true,
    learning_resources: true,
    ai_assistants: true,
    cart_payment: true,
    blog_news: true,
    interactive_games: true,
  },
};

const SETTINGS_FILE_PATH = path.join(process.cwd(), "src", "data", "site-settings.json");

/**
 * Server-side helper to read persistent site settings
 */
export function getStoredSiteSettings(): SiteSettings {
  try {
    if (fs.existsSync(SETTINGS_FILE_PATH)) {
      const raw = fs.readFileSync(SETTINGS_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw);
      return {
        heroBanner: { ...DEFAULT_SITE_SETTINGS.heroBanner, ...parsed.heroBanner },
        contacts: { ...DEFAULT_SITE_SETTINGS.contacts, ...parsed.contacts },
        features: { ...DEFAULT_SITE_SETTINGS.features, ...parsed.features },
      };
    }
  } catch (error) {
    console.warn("Lỗi đọc cấu hình site-settings.json:", error);
  }
  return DEFAULT_SITE_SETTINGS;
}

/**
 * Server-side helper to persist site settings
 */
export function saveStoredSiteSettings(settings: Partial<SiteSettings>): SiteSettings {
  try {
    const current = getStoredSiteSettings();
    const updated: SiteSettings = {
      heroBanner: { ...current.heroBanner, ...(settings.heroBanner || {}) },
      contacts: { ...current.contacts, ...(settings.contacts || {}) },
      features: { ...current.features, ...(settings.features || {}) },
    };

    const dir = path.dirname(SETTINGS_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(SETTINGS_FILE_PATH, JSON.stringify(updated, null, 2), "utf-8");
    return updated;
  } catch (error) {
    console.error("Lỗi lưu cấu hình site-settings.json:", error);
    throw error;
  }
}
