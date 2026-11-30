import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Giới Thiệu Huệ Nguyễn — Huệ Xây Kênh & Hệ Thống 1 Người Vận Hành Bằng AI',
  description:
    'Giới thiệu Huệ Nguyễn: Người sáng lập Học Làm Online, chuyên gia đào tạo thực chiến ứng dụng AI Agent 2026, xây kênh video ngắn triệu view và tối ưu hóa vận hành doanh nghiệp tự động.',
  keywords: [
    'giới thiệu huệ nguyễn',
    'huệ nguyễn',
    'huệ xây kênh',
    'học làm online',
    'chuyên gia đào tạo ai',
    'hệ thống 1 người vận hành',
  ],
  openGraph: {
    title: 'Giới Thiệu Huệ Nguyễn — Huệ Xây Kênh & Học Làm Online',
    description:
      'Hành trình chuyển hóa vận hành doanh nghiệp bằng AI và xây dựng cỗ máy bán hàng tự động 24/7 cùng Huệ Nguyễn.',
    url: 'https://hoclamonline.com/gioi-thieu',
    siteName: 'Học Làm Online',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: '/images/hue-nguyen/hue-nguyen-class-heart.jpg',
        width: 1200,
        height: 630,
        alt: 'Huệ Nguyễn đào tạo ứng dụng AI tại giảng đường',
      },
    ],
  },
  alternates: {
    canonical: 'https://hoclamonline.com/gioi-thieu',
  },
};

export default function GioiThieuPage() {
  return <AiAcademyWeb initialTab="about" />;
}
