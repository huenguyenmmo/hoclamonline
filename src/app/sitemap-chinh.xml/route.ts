import { getAllSitemapEntries } from "@/lib/sitemap-data";

export const dynamic = "force-dynamic";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const entries = await getAllSitemapEntries();

  const urlsXml = entries
    .map((item) => {
      const lastmod = item.lastModified.toISOString();
      return `  <url>\n    <loc>${escapeXml(item.url)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${item.changeFrequency}</changefreq>\n    <priority>${item.priority.toFixed(1)}</priority>\n  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
