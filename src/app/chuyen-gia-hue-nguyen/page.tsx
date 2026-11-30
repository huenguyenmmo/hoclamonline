import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Chuyên Gia Đào Tạo AI Huệ Nguyễn — Hệ Thống 1 Người Vận Hành & Xây Kênh Triệu View',
  description:
    'Huệ Nguyễn (Huệ Xây Kênh): Đào tạo thực chiến ứng dụng AI Agent 2026, sản xuất video ngắn nuôi kênh đa nền tảng, thiết kế hình ảnh chuyên nghiệp, đăng kênh tự động và tối ưu hóa vận hành doanh nghiệp.',
  keywords: [
    'huệ nguyễn',
    'huệ xây kênh',
    'chuyên gia đào tạo ai',
    'khóa học ai thực chiến',
    'hệ thống 1 người vận hành',
    'video ngắn triệu view',
    'đăng kênh tự động',
    'hoclamonline',
  ],
  openGraph: {
    title: 'Chuyên Gia Đào Tạo AI Huệ Nguyễn — Huệ Xây Kênh 28.1M Lượt Xem',
    description:
      'Hành trình chuyển hóa vận hành doanh nghiệp bằng AI và xây dựng cỗ máy bán hàng tự động 24/7 cùng Huệ Nguyễn.',
    url: 'https://hoclamonline.com/chuyen-gia-hue-nguyen',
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

export default function ChuyenGiaHueNguyenRoute() {
  return <AiAcademyWeb initialTab="about" />;
}
