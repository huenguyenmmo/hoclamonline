/* eslint-disable @typescript-eslint/no-explicit-any */
import { COURSES } from "@/data/designMaster";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export interface SitemapEntryItem {
  url: string;
  lastModified: Date;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
}

export async function getAllSitemapEntries(): Promise<SitemapEntryItem[]> {
  const now = new Date();
  const staticRoutes: SitemapEntryItem[] = [
    { url: "https://hoclamonline.com/", lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: "https://hoclamonline.com/khoa-hoc", lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: "https://hoclamonline.com/thiet-ke-web", lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: "https://hoclamonline.com/skills", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/combo", lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: "https://hoclamonline.com/ebooks", lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: "https://hoclamonline.com/cong-cu", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/cong-cu-ai", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/dong-hanh", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/sound-effects", lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/blog", lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: "https://hoclamonline.com/gioi-thieu", lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: "https://hoclamonline.com/chuyen-gia-hue-nguyen", lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: "https://hoclamonline.com/dao-tao-ai", lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: "https://hoclamonline.com/giang-vien", lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: "https://hoclamonline.com/uu-dai", lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: "https://hoclamonline.com/community", lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: "https://hoclamonline.com/huong-dan", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: "https://hoclamonline.com/lien-he", lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: "https://hoclamonline.com/chinh-sach-bao-mat", lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const courseRoutes: SitemapEntryItem[] = COURSES.map((c) => ({
    url: `https://hoclamonline.com/khoa-hoc/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  let blogRoutes: SitemapEntryItem[] = [];
  try {
    const supabase = getAdminSupabase();
    const { data: posts } = await (supabase.from("blog_posts" as any) as any)
      .select("slug, updated_at, published_at")
      .eq("is_published", true);

    if (posts && Array.isArray(posts)) {
      blogRoutes = posts
        .filter((p: any) => Boolean(p?.slug))
        .map((p: any) => ({
          url: `https://hoclamonline.com/blog/${encodeURIComponent(String(p.slug).trim())}`,
          lastModified: p.updated_at
            ? new Date(p.updated_at)
            : p.published_at
            ? new Date(p.published_at)
            : now,
          changeFrequency: "weekly",
          priority: 0.7,
        }));
    }
  } catch (err) {
    console.error("Sitemap blog fetch error:", err);
  }

  return [...staticRoutes, ...courseRoutes, ...blogRoutes];
}
