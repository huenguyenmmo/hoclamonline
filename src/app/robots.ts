import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const isPreview = process.env.VERCEL_ENV === "preview" || process.env.NEXT_PUBLIC_STAGING === "true";

  if (isPreview) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/tai-khoan/",
        "/dang-nhap",
        "/dang-ky",
        "/api/admin/",
        "/api/payment/",
      ],
    },
    sitemap: [
      "https://hoclamonline.com/sitemap.xml",
      "https://hoclamonline.com/sitemap-chinh.xml",
    ],
  };
}