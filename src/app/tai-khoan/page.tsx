import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Tài Khoản & Khóa Học Của Tôi | Học Làm Online',
  description:
    'Quản lý khóa học đã kích hoạt, bộ công cụ AI, SKILL thực chiến và thông tin tài khoản học viên tại Học Làm Online.',
  alternates: {
    canonical: 'https://hoclamonline.com/tai-khoan',
  },
};

export default function AccountPage() {
  return <AiAcademyWeb initialTab="my-courses" />;
}
