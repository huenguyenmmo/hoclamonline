import fs from "fs";
import path from "path";
import { SiteSettings, DEFAULT_SITE_SETTINGS } from "@/types/site-settings";

export * from "@/types/site-settings";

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
        ...DEFAULT_SITE_SETTINGS,
        ...parsed,
        general: { ...DEFAULT_SITE_SETTINGS.general, ...(parsed.general || {}) },
        policies: { ...DEFAULT_SITE_SETTINGS.policies, ...(parsed.policies || {}) },
        pricingBundles: parsed.pricingBundles || DEFAULT_SITE_SETTINGS.pricingBundles,
        heroSlides: parsed.heroSlides || DEFAULT_SITE_SETTINGS.heroSlides,
        faqs: parsed.faqs || DEFAULT_SITE_SETTINGS.faqs,
        founder: { ...DEFAULT_SITE_SETTINGS.founder, ...(parsed.founder || {}) },
        painPoints: parsed.painPoints || DEFAULT_SITE_SETTINGS.painPoints,
        audiences: parsed.audiences || DEFAULT_SITE_SETTINGS.audiences,
        promoPopup: { ...DEFAULT_SITE_SETTINGS.promoPopup, ...(parsed.promoPopup || {}) },
        community: { ...DEFAULT_SITE_SETTINGS.community, ...(parsed.community || {}) },
        bank: { ...DEFAULT_SITE_SETTINGS.bank, ...(parsed.bank || {}) },
        taxonomies: { ...DEFAULT_SITE_SETTINGS.taxonomies, ...(parsed.taxonomies || {}) },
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
      ...current,
      ...settings,
      general: { ...current.general, ...(settings.general || {}) },
      policies: { ...current.policies, ...(settings.policies || {}) },
      pricingBundles: settings.pricingBundles || current.pricingBundles,
      heroSlides: settings.heroSlides || current.heroSlides,
      faqs: settings.faqs || current.faqs,
      founder: { ...current.founder, ...(settings.founder || {}) },
      painPoints: settings.painPoints || current.painPoints,
      audiences: settings.audiences || current.audiences,
      promoPopup: { ...current.promoPopup, ...(settings.promoPopup || {}) },
      community: { ...current.community, ...(settings.community || {}) },
      bank: { ...current.bank, ...(settings.bank || {}) },
      taxonomies: { ...current.taxonomies, ...(settings.taxonomies || {}) },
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
