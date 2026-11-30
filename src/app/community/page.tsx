import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Cộng Đồng Đồng Hành Cùng Huệ Nguyễn | Học Làm Online',
  description:
    'Gia nhập cộng đồng học viên Học Làm Online: Hỗ trợ 24/7, hỏi đáp trực tiếp cùng Huệ Nguyễn và chia sẻ tài nguyên ứng dụng AI thực chiến.',
  alternates: {
    canonical: 'https://hoclamonline.com/dong-hanh',
  },
};

export default function CommunityPage() {
  return <AiAcademyWeb initialTab="community" />;
}
