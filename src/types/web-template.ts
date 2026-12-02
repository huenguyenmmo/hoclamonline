export interface WebTemplateItem {
  id: string;
  num: string;
  category: 'landing' | 'website';
  categoryLabel: string;
  industry?: string;
  badge: string;
  title: string;
  description: string;
  image: string;
  htmlLink?: string;
  price?: number;
  buttonText: string;
  previewDomain?: string;
  idealFor?: string;
  features?: string[];
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_WEB_TEMPLATES: WebTemplateItem[] = [
  {
    id: 'lp-fashion-linen-01',
    num: 'LP-01',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Thời trang - Trang sức',
    badge: 'THỜI TRANG',
    title: 'Mẫu Landing Page Thời Trang 01',
    description:
      'Giao diện thời trang Linen tối giản chuẩn Lookbook, nổi bật bộ sưu tập mới, dải cam kết đổi trả và lưới sản phẩm thanh lịch tối ưu chốt đơn trên di động.',
    image: '/images/web-templates/web4s-fashion-01.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'thoitrang.hoclamonline.com',
    idealFor: 'Thương hiệu thời trang thiết kế, Local Brand, Shop quần áo nữ & phụ kiện',
    features: [
      'Hero banner sáng thoáng tôn trọn bộ sưu tập và CTA Xem Bộ Sưu Tập',
      'Dải cam kết Giao hàng nhanh - Đổi trả 30 ngày - Vải tự nhiên tăng niềm tin',
      'Lưới sản phẩm 4 cột sắc nét tối ưu tỷ lệ chuyển đổi trên PC & Mobile',
    ],
    isPublished: true,
  },
  {
    id: 'lp-gifts-floral-02',
    num: 'LP-02',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Quà tặng & Hoa tươi',
    badge: 'QUÀ TẶNG',
    title: 'Mẫu Landing Page Quà Tặng 02',
    description:
      'Bố cục tông hồng pastel tinh tế dành cho shop hoa tươi, hộp quà tặng và nến thơm, tích hợp danh mục lọc nhanh và giỏ hàng 1 chạm.',
    image: '/images/web-templates/web4s-gifts-05.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'quatang.hoclamonline.com',
    idealFor: 'Cửa hàng hoa tươi, Set quà tặng doanh nghiệp, Mỹ phẩm handmade & Nến thơm',
    features: [
      'Banner khuyến mãi mềm mại nổi bật thông điệp Quà Tặng Tinh Tế',
      'Cột danh mục sản phẩm trực quan giúp khách chọn đúng dịp tặng trong 3 giây',
      'Tích hợp nút đặt hàng nhanh và form nhắn Zalo tư vấn gói quà theo yêu cầu',
    ],
    isPublished: true,
  },
  {
    id: 'lp-jewelry-luxury-03',
    num: 'LP-03',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Thời trang - Trang sức',
    badge: 'TRANG SỨC',
    title: 'Mẫu Landing Page Trang Sức 03',
    description:
      'Thiết kế High-Key sang trọng chuẩn boutique quốc tế cho nhẫn, dây chuyền, bông tai và phụ kiện cao cấp giúp nâng tầm giá trị thương hiệu.',
    image: '/images/web-templates/web4s-jewelry-06.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'trangsuc.hoclamonline.com',
    idealFor: 'Cửa hàng trang sức vàng bạc, Đá quý, Đồng hồ & Phụ kiện làm đẹp cao cấp',
    features: [
      'Font chữ Serif thanh lịch kết hợp ảnh chụp cận cảnh trang sức sắc nét',
      'Phân chia rõ bộ sưu tập Nhẫn - Bông Tai - Dây Chuyền dễ khám phá',
      'Tối ưu trải nghiệm lướt xem bộ sưu tập mượt mà trên điện thoại',
    ],
    isPublished: true,
  },
  {
    id: 'lp-office-interior-04',
    num: 'LP-04',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Nội thất - Kiến trúc',
    badge: 'NỘI THẤT VP',
    title: 'Mẫu Landing Page Nội Thất Văn Phòng 04',
    description:
      'Trang đích thu lead chuyên nghiệp cho đơn vị thiết kế & thi công nội thất văn phòng, tích hợp video dự án tiêu biểu và thư viện công trình thực tế.',
    image: '/images/web-templates/web4s-office-08.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'vanphong.hoclamonline.com',
    idealFor: 'Công ty thiết kế nội thất văn phòng, Showroom bàn ghế & Nhà thầu thi công trọn gói',
    features: [
      'Hero chia đôi ấn tượng kết hợp nút Nhận Tư Vấn thu data khách hàng B2B',
      'Khối Video Dự Án Tiêu Biểu tạo sự tin cậy ngay giữa trang',
      'Thư viện ảnh 4 hạng mục: Phòng họp, Lễ tân, Văn phòng mở, Phòng giám đốc',
    ],
    isPublished: true,
  },
  {
    id: 'web-education-01',
    num: 'WEB-01',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Giáo dục & E-Learning',
    badge: 'GIÁO DỤC',
    title: 'Mẫu Website Giáo Dục 01',
    description:
      'Website đào tạo trực tuyến & bán khóa học hiện đại với thanh tìm kiếm khóa học, bộ đếm học viên uy tín, danh mục nổi bật và phòng học video HD.',
    image: '/images/web-templates/web4s-education-03.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'giaoduc.hoclamonline.com',
    idealFor: 'Học viện trực tuyến, Trung tâm ngoại ngữ, Giảng viên & Chuyên gia bán khóa học',
    features: [
      'Header tích hợp tìm kiếm khóa học, menu danh mục và nút Đăng ký nổi bật',
      'Khối giới thiệu thống kê 15.000+ học viên và 4 nhóm tiện ích học tập trực quan',
      'Lưới khóa học hiển thị đánh giá sao, giỏ hàng VietQR và khu vực học viên riêng',
    ],
    isPublished: true,
  },
  {
    id: 'web-appliances-02',
    num: 'WEB-02',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Đồ gia dụng - Điện máy',
    badge: 'GIA DỤNG',
    title: 'Mẫu Website Đồ Gia Dụng 02',
    description:
      'Website thương mại điện tử chuyên ngành đồ gia dụng, thiết bị nhà bếp thông minh với thanh tìm kiếm lớn, danh mục icon tròn và thẻ sản phẩm chuẩn siêu thị.',
    image: '/images/web-templates/web4s-appliances-02.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'giadung.hoclamonline.com',
    idealFor: 'Siêu thị điện máy, Shop đồ gia dụng nhà bếp, Đại lý phân phối thiết bị thông minh',
    features: [
      'Thanh tìm kiếm sản phẩm rộng kết hợp hotline tư vấn ngay trên đầu trang',
      'Hàng icon danh mục trực quan (Nồi chiên, Máy xay, Bếp từ, Bộ nồi)',
      'Lưới sản phẩm 4 cột tích hợp đánh giá 5 sao, tem giảm giá & giỏ hàng nhanh',
    ],
    isPublished: true,
  },
  {
    id: 'web-interior-studio-03',
    num: 'WEB-03',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Nội thất - Kiến trúc',
    badge: 'NỘI THẤT',
    title: 'Mẫu Website Nội Thất 03',
    description:
      'Giao diện trưng bày nội thất kiến trúc & showroom đồ gỗ sang trọng với ảnh không gian toàn màn hình và bộ sưu tập sản phẩm sạch đẹp tinh tế.',
    image: '/images/web-templates/web4s-interior-04.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'noithat.hoclamonline.com',
    idealFor: 'Showroom nội thất cao cấp, Kiến trúc sư, Xưởng sản xuất đồ gỗ & Decor',
    features: [
      'Menu tối giản làm nổi bật ảnh chụp không gian phòng khách toàn chiều rộng',
      'Lưới trưng bày sản phẩm Sofa, Bàn ăn, Ghế thư giãn, Tủ kệ rõ nét từng góc cạnh',
      'Tối ưu SEO hình ảnh & trang chi tiết dự án giúp thu hút khách hàng thiết kế',
    ],
    isPublished: true,
  },
  {
    id: 'web-corporate-arch-04',
    num: 'WEB-04',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Doanh nghiệp & BĐS',
    badge: 'DOANH NGHIỆP',
    title: 'Mẫu Website Doanh Nghiệp 04',
    description:
      'Website giới thiệu công ty kiến trúc, xây dựng & bất động sản chuẩn mực chuyên nghiệp với phần hồ sơ năng lực, số liệu dự án và dịch vụ cốt lõi.',
    image: '/images/web-templates/web4s-corporate-07.jpg',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'doanhnghiep.hoclamonline.com',
    idealFor: 'Công ty xây dựng, Sàn bất động sản, Tập đoàn B2B & Agency dịch vụ chuyên nghiệp',
    features: [
      'Tông xanh navy doanh nghiệp kết hợp banner tòa nhà kính sang trọng uy tín',
      'Khối Giới Thiệu Dự Án nổi bật 200+ công trình hoàn thành & 15+ năm kinh nghiệm',
      '4 thẻ Dịch Vụ Nổi Bật kèm biểu tượng chuyên môn và cổng liên hệ báo giá nhanh',
    ],
    isPublished: true,
  },
];
