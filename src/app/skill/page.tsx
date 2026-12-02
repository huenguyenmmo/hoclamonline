import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Thiết Kế Website & Landing Page Thực Chiến | Học Làm Online',
  description:
    'Dịch vụ thiết kế Landing Page và Website chuyên nghiệp chuẩn SEO tại Học Làm Online.',
  alternates: {
    canonical: 'https://hoclamonline.com/thiet-ke-web',
  },
};

export default function SkillFallbackPage() {
  return <AiAcademyWeb initialTab="skills" />;
}
