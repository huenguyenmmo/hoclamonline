import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Thiết Kế Website & Landing Page Thực Chiến | Học Làm Online',
  description:
    'Dịch vụ thiết kế Website doanh nghiệp, E-Learning bán khóa học và Landing Page tối ưu chuyển đổi thu phễu Zalo, Google Sheet, thanh toán VietQR tự động 24/7.',
  keywords: [
    'thiết kế web',
    'thiết kế website',
    'thiết kế landing page',
    'landing page bán hàng',
    'website bán khóa học',
    'học làm online',
  ],
  alternates: {
    canonical: 'https://hoclamonline.com/thiet-ke-web',
  },
};

export default function ThietKeWebPage() {
  return <AiAcademyWeb initialTab="skills" />;
}
