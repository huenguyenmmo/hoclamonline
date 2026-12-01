import type { MetadataRoute } from "next";
import { COURSES } from "@/data/designMaster";
import { getAdminSupabase } from "@/lib/supabase/server-admin";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: "https://hoclamonline.com", lastModified: new Date(), changeFrequency: "daily", priority: 1.0 },
    { url: "https://hoclamonline.com/khoa-hoc", lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: "https://hoclamonline.com/skills", lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: "https://hoclamonline.com/combo", lastModified: new Date(), changeFrequency: "weekly", priority: 0.85 },
    { url: "https://hoclamonline.com/ebooks", lastModified: new Date(), changeFrequency: "weekly", priority: 0.85 },
    { url: "https://hoclamonline.com/cong-cu", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/cong-cu-ai", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/dong-hanh", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/sound-effects", lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: "https://hoclamonline.com/blog", lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: "https://hoclamonline.com/gioi-thieu", lastModified: new Date(), changeFrequency: "weekly", priority: 0.85 },
    { url: "https://hoclamonline.com/chuyen-gia-hue-nguyen", lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://hoclamonline.com/dao-tao-ai", lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: "https://hoclamonline.com/giang-vien", lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: "https://hoclamonline.com/uu-dai", lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: "https://hoclamonline.com/community", lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
    { url: "https://hoclamonline.com/huong-dan", lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: "https://hoclamonline.com/lien-he", lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    { url: "https://hoclamonline.com/chinh-sach-bao-mat", lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  ];

  const courseRoutes: MetadataRoute.Sitemap = COURSES.map((c) => ({
    url: `https://hoclamonline.com/khoa-hoc/${c.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const supabase = getAdminSupabase();
    const { data: posts } = await (supabase.from("blog_posts" as any) as any)
      .select("slug, updated_at, published_at")
      .eq("is_published", true);

    if (posts && Array.isArray(posts)) {
      blogRoutes = posts.map((p: any) => ({
        url: `https://hoclamonline.com/blog/${p.slug}`,
        lastModified: p.updated_at ? new Date(p.updated_at) : (p.published_at ? new Date(p.published_at) : new Date()),
        changeFrequency: "weekly",
        priority: 0.7,
      }));
    }
  } catch (err) {
    console.error("Sitemap blog fetch error:", err);
  }

  return [...staticRoutes, ...courseRoutes, ...blogRoutes];
}
