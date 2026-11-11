import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const isStaging =
    process.env.VERCEL_ENV === "preview" ||
    process.env.NEXT_PUBLIC_STAGING === "true" ||
    process.env.NODE_ENV !== "production";

  if (isStaging) {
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
      disallow: ["/admin/", "/tai-khoan/", "/dang-nhap", "/dang-ky"],
    },
    sitemap: "https://giaoviencongnghe.com/sitemap.xml",
  };
}