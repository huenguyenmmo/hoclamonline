import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Thiết Kế Website & Landing Page Thực Chiến | Học Làm Online',
  description:
    'Dịch vụ thiết kế Landing Page thu lead & bán hàng, thiết kế Website trọn gói chuẩn SEO tích hợp Google Sheet, Zalo và VietQR.',
  keywords: [
    'thiết kế web',
    'thiết kế landing page',
    'thiết kế website',
    'học làm online',
  ],
  alternates: {
    canonical: 'https://hoclamonline.com/thiet-ke-web',
  },
};

export default function SkillsPage() {
  return <AiAcademyWeb initialTab="skills" />;
}
