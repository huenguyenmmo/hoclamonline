import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL("https://hoclamonline.com"),
  title: {
    default: "Học Làm Online & Huệ Xây Kênh — Hệ Thống 1 Người Vận Hành & Tiếp Thị Liên Kết Bằng AI",
    template: "%s | Học Làm Online — Huệ Xây Kênh",
  },
  description:
    "Học Làm Online cùng Huệ Xây Kênh: Nền tảng thực chiến đào tạo xây kênh đa nền tảng (TikTok, Reels, Shorts), làm chủ tiếp thị liên kết và thiết lập hệ thống 1 người vận hành tự động bằng AI Agent 2026.",
  keywords: [
    "hoclamonline.com",
    "huệ xây kênh",
    "học làm online",
    "hoclamonline",
    "xây kênh đa nền tảng",
    "tiếp thị liên kết",
    "hệ thống 1 người vận hành",
    "huệ nguyễn xây kênh",
    "xây kênh tiktok triệu view",
    "làm video ai ngắn",
    "affiliate shopee tiktok shop",
    "tự động hóa marketing",
    "ai agent 2026",
    "khóa học xây kênh thực chiến",
    "kịch bản video chuyển đổi cao",
  ],
  authors: [{ name: "Huệ Nguyễn (Huệ Xây Kênh)", url: "https://hoclamonline.com" }],
  creator: "Huệ Nguyễn — Học Làm Online",
  publisher: "Học Làm Online",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Học Làm Online & Huệ Xây Kênh — Xây Kênh Đa Nền Tảng & Tiếp Thị Liên Kết Bằng AI",
    description:
      "Tự động hóa quy trình xây kênh đa nền tảng, thiết lập hệ thống 1 người vận hành và bùng nổ doanh số tiếp thị liên kết cùng Huệ Xây Kênh.",
    url: "https://hoclamonline.com",
    siteName: "Học Làm Online",
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: "/images/slide-ai-video-creator.jpg",
        width: 1200,
        height: 630,
        alt: "Học Làm Online & Huệ Xây Kênh - Hệ thống 1 người vận hành",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Học Làm Online & Huệ Xây Kênh — Xây Kênh Đa Nền Tảng Bằng AI",
    description:
      "Tự động hóa quy trình xây kênh đa nền tảng và tiếp thị liên kết cùng Huệ Xây Kênh.",
    images: ["/images/slide-ai-video-creator.jpg"],
  },
  alternates: {
    canonical: "https://hoclamonline.com",
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "tr7yWl8SgmGD9VnpY9Cgr4g9QcVEuuYtYWuZ-AfLysw",
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION }
      : undefined,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Baloo+2:wght@600;800&family=Bebas+Neue&family=Caveat:wght@600;700&family=Cinzel:wght@700;900&family=Dancing+Script:wght@600;700&family=Ephesis&family=Great+Vibes&family=Merriweather:ital,wght@0,700;1,400&family=Montserrat:ital,wght@0,700;0,900;1,700&family=Oswald:wght@600;700&family=Pacifico&family=Playfair+Display:ital,wght@0,700;0,900;1,400;1,700&family=Prata&family=Quicksand:wght@600;700&family=Syne:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-[#FFF8F6] text-[#0A0317] antialiased" suppressHydrationWarning>
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
