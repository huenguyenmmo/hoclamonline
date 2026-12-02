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
    id: 'lp-workshop-lead',
    num: 'LP-01',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Giáo dục & Hội thảo',
    badge: 'THU LEAD CAO',
    title: 'Landing Page Tuyển Sinh & Hội Thảo AI',
    description:
      'Thiết kế tối ưu chuyển đổi thu thông tin học viên, đồng bộ tự động vào Google Sheet và mời vào nhóm Zalo lớp học.',
    image: '/images/web-templates/lp-workshop-lead.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'hoclamonline.com/workshop-ai-thuc-chien',
    idealFor: 'Diễn giả, Giảng viên, Trung tâm đào tạo, Tổ chức sự kiện & Zoom Workshop',
    features: [
      'Form đăng ký thông minh tự động đồng bộ Google Sheet theo thời gian thực',
      'Popup xác nhận thành công kèm nút điều hướng thẳng vào nhóm Zalo',
      'Bố cục rõ ràng: Lịch học, giảng viên, lợi ích khóa học & CTA nổi bật',
    ],
    isPublished: true,
  },
  {
    id: 'lp-digital-product',
    num: 'LP-02',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Sản phẩm số & Ebook',
    badge: 'BÁN HÀNG 24/7',
    title: 'Landing Page Bán Sản Phẩm Số & VietQR',
    description:
      'Trang bán hàng 1 chạm giúp trình bày bảng giá ưu đãi, quà tặng đi kèm và tự động mở khóa tài khoản khi quét mã VietQR.',
    image: '/images/web-templates/lp-digital-product.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'hoclamonline.com/combo-san-pham-so-2026',
    idealFor: 'Bán Khóa học Online, Ebook, Template, Bộ Công Cụ AI & Phần mềm',
    features: [
      'Bảng so sánh gói Tiêu Chuẩn vs Combo Pro kích thích nâng cấp đơn hàng',
      'Tích hợp thanh toán VietQR tự động xác nhận và cấp quyền truy cập ngay',
      'Khối quà tặng kèm & cam kết hoàn tiền tăng độ tin cậy tối đa',
    ],
    isPublished: true,
  },
  {
    id: 'lp-personal-brand',
    num: 'LP-03',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Thương hiệu cá nhân',
    badge: 'CHUYÊN GIA KOL',
    title: 'Landing Page Thương Hiệu Cá Nhân & Coaching',
    description:
      'Giao diện sang trọng giúp định vị uy tín chuyên gia, trưng bày bảng thành tích số liệu thực tế và đặt lịch tư vấn 1-1.',
    image: '/images/web-templates/lp-personal-brand.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'chuyengia.hoclamonline.com',
    idealFor: 'Chuyên gia, Coach 1-1, Nhà sáng lập, KOL & Người làm dịch vụ cao cấp',
    features: [
      'Phong cách Editorial tinh tế làm nổi bật chân dung & câu chuyện thương hiệu',
      'Thanh thước đo thành tích (lượt xem, học viên, dự án) tạo uy tín tức thì',
      'Khối đánh giá thực tế của khách hàng và nút đặt lịch qua Zalo nhanh gọn',
    ],
    isPublished: true,
  },
  {
    id: 'lp-product-promo',
    num: 'LP-04',
    category: 'landing',
    categoryLabel: 'Thiết Kế Landing Page',
    industry: 'Mỹ phẩm & Bán lẻ',
    badge: 'CHỐT ĐƠN NHANH',
    title: 'Landing Page Bán Sản Phẩm Vật Lý & Mỹ Phẩm',
    description:
      'Tập trung 1 sản phẩm chủ lực với thanh Flash Sale, ảnh thực tế sắc nét, chứng nhận cam kết và form đặt hàng 10 giây.',
    image: '/images/web-templates/lp-product-promo.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'shop.hoclamonline.com/san-pham-noi-bat',
    idealFor: 'Chủ shop TikTok Shop/Shopee, Thương hiệu mỹ phẩm, Thực phẩm & Gia dụng',
    features: [
      'Hiển thị thông tin ưu đãi, số lượng đã bán và bộ tem cam kết chính hãng',
      'Form đặt hàng tối giản ngay trên màn hình giúp giảm 60% tỷ lệ rớt đơn',
      'Tối ưu hiển thị 100% trên màn hình dọc điện thoại khi chạy quảng cáo',
    ],
    isPublished: true,
  },
  {
    id: 'web-elearning',
    num: 'WEB-01',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Giáo dục & E-Learning',
    badge: 'HỆ THỐNG ĐẦY ĐỦ',
    title: 'Website Đào Tạo E-Learning & Bán Khóa Học',
    description:
      'Hệ thống website trọn gói gồm trang chủ, các trang con chuẩn URL SEO, phòng học video HD, quản trị học viên & CMS.',
    image: '/images/web-templates/web-elearning.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'hoclamonline.com/khoa-hoc',
    idealFor: 'Học viện trực tuyến, Giảng viên muốn sở hữu nền tảng riêng không phụ thuộc bên thứ 3',
    features: [
      'Cấu trúc đa trang chuẩn SEO: Trang chủ, Khóa học, Công cụ, Blog, Giới thiệu',
      'Tích hợp Giỏ hàng, Mã giảm giá, VietQR tự động & Khu vực Học viên',
      'Trang quản trị CMS tự thay ảnh, giá, bài viết và quản lý đơn hàng 24/7',
    ],
    isPublished: true,
  },
  {
    id: 'web-corporate',
    num: 'WEB-02',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Doanh nghiệp & B2B',
    badge: 'DOANH NGHIỆP',
    title: 'Website Giới Thiệu Công Ty & Doanh Nghiệp',
    description:
      'Giao diện chuẩn mực doanh nghiệp hiện đại giúp trình bày hồ sơ năng lực, giải pháp, dự án tiêu biểu và tiếp nhận báo giá.',
    image: '/images/web-templates/web-corporate.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'doanhnghiep.hoclamonline.com',
    idealFor: 'Công ty dịch vụ, Agency, Doanh nghiệp B2B, Bất động sản & Xây dựng',
    features: [
      'Thiết kế chuyên nghiệp tạo ấn tượng mạnh với đối tác và khách hàng lớn',
      'Tốc độ tải trang siêu nhanh, tương thích hoàn hảo trên PC & Mobile',
      'Tích hợp sẵn Sitemap XML, Schema Google & cổng liên hệ đa kênh',
    ],
    isPublished: true,
  },
  {
    id: 'web-ecommerce',
    num: 'WEB-03',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Thương mại điện tử',
    badge: 'BÁN HÀNG ONLINE',
    title: 'Website Bán Hàng Thương Mại Điện Tử',
    description:
      'Cửa hàng trực tuyến đa danh mục với thanh tìm kiếm thông minh, banner khuyến mãi, bộ lọc và giỏ hàng tiện lợi.',
    image: '/images/web-templates/web-ecommerce.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'store.hoclamonline.com',
    idealFor: 'Shop bán lẻ đa sản phẩm, Chuỗi cửa hàng thời trang, Thiết bị & Quà tặng',
    features: [
      'Phân loại danh mục sản phẩm khoa học giúp khách tìm món đồ trong 3 giây',
      'Giỏ hàng tự động tính tổng tiền, áp dụng voucher giảm giá & phí ship',
      'Theo dõi trạng thái đơn hàng và quản lý tồn kho ngay trong trang quản trị',
    ],
    isPublished: true,
  },
  {
    id: 'web-editorial-blog',
    num: 'WEB-04',
    category: 'website',
    categoryLabel: 'Thiết Kế Website',
    industry: 'Tin tức & Blog SEO',
    badge: 'TIN TỨC & SEO',
    title: 'Website Tin Tức, Blog & Tạp Chí Tri Thức',
    description:
      'Bố cục tạp chí sạch đẹp giúp thu hút traffic tự nhiên từ Google Search và lồng ghép phễu tặng Ebook / đăng ký khóa học.',
    image: '/images/web-templates/web-editorial-blog.png',
    htmlLink: '',
    price: 0,
    buttonText: 'Xem mẫu',
    previewDomain: 'hoclamonline.com/blog',
    idealFor: 'Chuyên gia xây kênh SEO, Tạp chí chuyên ngành, Cộng đồng chia sẻ kiến thức',
    features: [
      'Phân chia tin nổi bật, bài đọc nhiều nhất và lọc chuyên mục mượt mà',
      'Tối ưu thẻ Heading, Meta SEO & Rich Snippet lên Top Google bền vững',
      'Chèn tự động khối CTA thu Lead và gợi ý khóa học ngay trong bài viết',
    ],
    isPublished: true,
  },
];
