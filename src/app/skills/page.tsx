import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Bộ SKILL AI Agent 2026 Thực Chiến | Học Làm Online',
  description:
    '12 bộ SKILL AI độc quyền tích hợp cho trợ lý AI: Tự động nghiên cứu trend, viết kịch bản, dựng video, chăm sóc khách hàng và bán hàng 24/7.',
  keywords: [
    'skill ai',
    'ai agent',
    'bộ skill ai',
    'tự động hóa xây kênh',
    'học làm online',
  ],
  alternates: {
    canonical: 'https://hoclamonline.com/skills',
  },
};

export default function SkillsPage() {
  return <AiAcademyWeb initialTab="skills" />;
}
