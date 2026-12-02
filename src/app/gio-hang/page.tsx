import { Metadata } from 'next';
import { AiAcademyWeb } from '@/components/AiAcademyWeb';

export const metadata: Metadata = {
  title: 'Giỏ Hàng & Thanh Toán | Học Làm Online',
  description:
    'Xem lại khóa học và tài nguyên đã chọn, áp dụng mã ưu đãi và thanh toán chuyển khoản VietQR tự động kích hoạt tại Học Làm Online.',
  alternates: {
    canonical: 'https://hoclamonline.com/gio-hang',
  },
};

export default function GioHangPage() {
  return <AiAcademyWeb initialTab="cart" />;
}
