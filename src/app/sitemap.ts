import type { MetadataRoute } from "next";
import { COURSES } from "@/data/designMaster";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/khoa-hoc",
    "/cong-cu-ai",
    "/sound-effects",
    "/giang-vien",
    "/blog",
    "/gioi-thieu",
    "/huong-dan",
    "/chinh-sach-bao-mat",
    "/lien-he",
    ...COURSES.map((c) => "/khoa-hoc/" + c.slug),
  ];

  return routes.map((path) => ({
    url: `https://hoclamonline.com${path}`,
    lastModified: new Date(),
  }));
}
