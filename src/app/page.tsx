import { AiAcademyWeb } from "@/components/AiAcademyWeb";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Huệ Xây Kênh & Học Làm Online — Hệ Thống 1 Người Vận Hành & Xây Kênh Đa Nền Tảng AI",
  description:
    "Học Làm Online cùng Huệ Xây Kênh: Lộ trình thực chiến xây kênh đa nền tảng triệu view, bùng nổ tiếp thị liên kết (Affiliate Marketing) và làm chủ hệ thống 1 người vận hành tự động bằng AI Agent 2026.",
  keywords: [
    "hoclamonline.com",
    "hoclamonline",
    "huệ xây kênh",
    "học làm online",
    "hệ thống 1 người vận hành",
    "xây kênh đa nền tảng",
    "tiếp thị liên kết",
    "huệ nguyễn xây kênh",
    "làm video ai",
    "tiếp thị liên kết shopee",
    "affiliate tiktok shop",
    "kịch bản video triệu view",
    "tự động hóa kinh doanh online",
  ],
  alternates: {
    canonical: "https://hoclamonline.com",
  },
  openGraph: {
    title: "Huệ Xây Kênh & Học Làm Online — Hệ Thống 1 Người Vận Hành Xây Kênh Đa Nền Tảng",
    description:
      "Quy trình từng bước xây kênh đa nền tảng, kiếm tiền tiếp thị liên kết và nhân bản doanh số với hệ thống 1 người vận hành cùng Huệ Xây Kênh.",
    url: "https://hoclamonline.com",
    siteName: "Học Làm Online",
    locale: "vi_VN",
    type: "website",
    images: [
      {
        url: "/images/slide-ai-video-creator.jpg",
        width: 1200,
        height: 630,
        alt: "Huệ Xây Kênh - Học Làm Online - Hệ thống 1 người vận hành",
      },
    ],
  },
};

export default function Home() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://hoclamonline.com/#website",
        "url": "https://hoclamonline.com",
        "name": "Học Làm Online — Huệ Xây Kênh",
        "alternateName": ["hoclamonline.com", "Học Làm Online", "Huệ Xây Kênh"],
        "description": "Nền tảng đào tạo AI Marketing, Hệ thống 1 người vận hành, Xây kênh đa nền tảng và Tiếp thị liên kết thực chiến.",
        "inLanguage": "vi-VN",
      },
      {
        "@type": "Organization",
        "@id": "https://hoclamonline.com/#organization",
        "name": "Học Làm Online",
        "url": "https://hoclamonline.com",
        "logo": "https://hoclamonline.com/logo-v3.png",
        "founder": {
          "@type": "Person",
          "name": "Huệ Nguyễn",
          "alternateName": "Huệ Xây Kênh",
          "description": "Chuyên gia đào tạo AI, Xây kênh đa nền tảng và Tiếp thị liên kết thực chiến tại Hoclamonline.com",
        },
        "sameAs": [
          "https://www.facebook.com/coach.hue.nguyen/",
          "https://www.youtube.com/@xaykenhcunghue",
          "https://www.tiktok.com/@xaykenhcunghue",
          "https://zalo.me/g/wersug423"
        ],
      },
      {
        "@type": "FAQPage",
        "@id": "https://hoclamonline.com/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Học Làm Online là gì và phù hợp với ai?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Học Làm Online là nền tảng đào tạo kỹ năng thực chiến do Huệ Xây Kênh sáng lập, giúp người kinh doanh online, chủ shop, creator và người mới xây dựng hệ thống 1 người vận hành, phát triển kênh đa nền tảng và làm tiếp thị liên kết bằng công nghệ AI 2026."
            }
          },
          {
            "@type": "Question",
            "name": "Huệ Xây Kênh là ai?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Huệ Xây Kênh (Huệ Nguyễn) là chuyên gia đào tạo video ngắn, xây kênh đa nền tảng và ứng dụng AI tự động hóa kinh doanh thực chiến, đồng hành cùng hơn 12.500+ học viên trên toàn quốc."
            }
          },
          {
            "@type": "Question",
            "name": "Hệ thống 1 người vận hành hoạt động như thế nào?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Hệ thống 1 người vận hành ứng dụng đội ngũ AI Agent (Nghiên cứu từ khóa, Viết kịch bản, Dựng video tự động và Chăm sóc bán hàng VietQR 24/7) giúp 1 cá nhân có thể tạo ra sản lượng và doanh số tương đương phòng ban 5-7 nhân sự."
            }
          },
          {
            "@type": "Question",
            "name": "Làm tiếp thị liên kết (Affiliate) tại Học Làm Online có cần lộ mặt không?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text": "Không bắt buộc. Bạn hoàn toàn có thể xây dựng kênh tiếp thị liên kết dạng video review, tin tức, avatar ảo AI hoặc đồ họa motion mà không cần lộ mặt."
            }
          }
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AiAcademyWeb />
    </>
  );
}
