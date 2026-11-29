import { Metadata } from 'next';
import { ExpertTrainerHueNguyenPage } from '@/components/ExpertTrainerHueNguyenPage';
import Link from 'next/link';
import { ArrowLeft, Home, PhoneCall, MessageCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Chuyên Gia Đào Tạo AI Huệ Nguyễn — Hệ Thống 1 Người Vận Hành & Xây Kênh Triệu View',
  description:
    'Huệ Nguyễn (Huệ Xây Kênh): Đào tạo thực chiến ứng dụng AI Agent 2026, sản xuất video ngắn nuôi kênh đa nền tảng, thiết kế hình ảnh chuyên nghiệp, đăng kênh tự động và tối ưu hóa vận hành doanh nghiệp.',
  keywords: [
    'huệ nguyễn',
    'huệ xây kênh',
    'chuyên gia đào tạo ai',
    'khóa học ai thực chiến',
    'hệ thống 1 người vận hành',
    'video ngắn triệu view',
    'đăng kênh tự động',
    'hoclamonline',
  ],
  openGraph: {
    title: 'Chuyên Gia Đào Tạo AI Huệ Nguyễn — Huệ Xây Kênh 28.1M Lượt Xem',
    description:
      'Hành trình chuyển hóa vận hành doanh nghiệp bằng AI và xây dựng cỗ máy bán hàng tự động 24/7 cùng Huệ Nguyễn.',
    url: 'https://hoclamonline.com/chuyen-gia-hue-nguyen',
    siteName: 'Học Làm Online',
    locale: 'vi_VN',
    type: 'website',
    images: [
      {
        url: '/images/hue-nguyen/hue-nguyen-class-heart.jpg',
        width: 1200,
        height: 630,
        alt: 'Huệ Nguyễn đào tạo ứng dụng AI tại giảng đường',
      },
    ],
  },
};

export default function ChuyenGiaHueNguyenRoute() {
  return (
    <main className="min-h-screen bg-[#FFF8F6]">
      {/* Sticky Top Header Navigation Mini */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#F2D9D3] px-4 py-3 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#C45050] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Trang Chủ Hoclamonline.com</span>
          </Link>

          <div className="flex items-center gap-3">
            <a
              href="tel:0975949538"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#C45050]"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
              <span>0975 949 538</span>
            </a>
            <a
              href="https://zalo.me/0975949538"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-xs font-black shadow-xs hover:opacity-95 transition-all flex items-center gap-1.5"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Zalo Huệ Nguyễn</span>
            </a>
          </div>
        </div>
      </header>

      {/* Nội dung trang Chuyên Gia Đào Tạo AI Huệ Nguyễn */}
      <ExpertTrainerHueNguyenPage />
    </main>
  );
}
