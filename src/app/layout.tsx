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
  title: "Học Làm Online | Tự học - Tự làm - Tự chủ | AI Marketing & Kinh Doanh",
  description:
    "Học Làm Online - Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số.",
  keywords: [
    "học làm online",
    "hoclamonline",
    "quy trình xây kênh",
    "video AI",
    "kinh doanh online",
    "marketing automation",
    "khóa học AI thực chiến",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} scroll-smooth`}>
      <body className="min-h-screen flex flex-col font-sans bg-[#FFF8F6] text-[#0A0317] antialiased">
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
