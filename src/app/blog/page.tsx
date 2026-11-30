import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Blog Chia Sẻ Kiến Thức AI, Xây Kênh & Bán Hàng | Học Làm Online',
  description:
    'Tổng hợp bài viết chuyên sâu về Trí tuệ nhân tạo, quy trình xây kênh đa nền tảng triệu view và chiến lược tiếp thị liên kết tự động.',
  alternates: {
    canonical: 'https://hoclamonline.com/blog',
  },
};

export default function BlogPage() {
  return <AiAcademyWeb initialTab="blog" />;
}
