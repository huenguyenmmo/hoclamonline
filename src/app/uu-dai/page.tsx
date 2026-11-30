import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Combo Ưu Đãi Khóa Học & Công Cụ AI 2026 | Học Làm Online',
  description:
    'Ưu đãi đặc biệt giảm tới 50% trọn bộ khóa học, công cụ AI và 12 SKILL thực chiến tự động hóa kinh doanh.',
  alternates: {
    canonical: 'https://hoclamonline.com/combo',
  },
};

export default function UuDaiPage() {
  return <AiAcademyWeb initialTab="deals" />;
}
