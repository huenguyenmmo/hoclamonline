import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Kho Công Cụ AI Thực Chiến & Tự Động Hóa | Học Làm Online',
  description:
    'Bộ công cụ AI độc quyền giúp tách nền ảnh sản phẩm, viết kịch bản video ngắn triệu view và chọn font chữ tiếng Việt chuẩn xác.',
  keywords: [
    'công cụ ai',
    'phần mềm ai',
    'tách nền ảnh ai',
    'kịch bản video ai',
    'học làm online',
  ],
  alternates: {
    canonical: 'https://hoclamonline.com/cong-cu',
  },
};

export default function CongCuPage() {
  return <AiAcademyWeb initialTab="tools" />;
}
