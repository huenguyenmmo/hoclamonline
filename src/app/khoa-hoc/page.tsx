import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Khóa Học Online Thực Chiến & Xây Kênh Bằng AI | Huệ Nguyễn',
  description:
    'Lộ trình đào tạo thực chiến về AI Video, Affiliate Marketing, Kinh doanh sản phẩm số và Tự động hóa cỗ máy 1 người vận hành cùng Huệ Nguyễn.',
  keywords: [
    'khóa học huệ nguyễn',
    'khóa học ai thực chiến',
    'học làm online',
    'xây kênh bằng ai',
    'tiếp thị liên kết',
    'affiliate marketing',
  ],
  openGraph: {
    title: 'Khóa Học Online Thực Chiến & Xây Kênh Bằng AI | Huệ Nguyễn',
    description:
      'Lộ trình đào tạo thực chiến về AI Video, Affiliate Marketing, Kinh doanh sản phẩm số và Tự động hóa cỗ máy 1 người vận hành cùng Huệ Nguyễn.',
    url: 'https://hoclamonline.com/khoa-hoc',
    siteName: 'Học Làm Online',
    locale: 'vi_VN',
    type: 'website',
  },
  alternates: {
    canonical: 'https://hoclamonline.com/khoa-hoc',
  },
};

export default function KhoaHocPage() {
  return <AiAcademyWeb initialTab="courses" />;
}
