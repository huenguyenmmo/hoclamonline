import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Thư Viện Ebook & Tài Liệu Thực Chiến AI | Học Làm Online',
  description:
    'Tải miễn phí các bộ Ebook cẩm nang xây kênh, tạo phễu bán hàng tự động 24/7 và ứng dụng AI Agent cho người mới bắt đầu.',
  alternates: {
    canonical: 'https://hoclamonline.com/ebooks',
  },
};

export default function EbooksPage() {
  return <AiAcademyWeb initialTab="ebook" />;
}
