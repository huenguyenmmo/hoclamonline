export interface FormFieldConfig {
  enabled: boolean;
  required: boolean;
  label?: string;
  placeholder?: string;
}

export interface CourseFormItem {
  id: string;
  title: string; // Tiêu đề khóa học
  bannerImage?: string; // Ảnh banner khóa học
  instructor: string; // Thông tin giảng viên
  curriculum: string; // Nội dung đào tạo
  outcomes: string; // Kết quả đạt được
  schedule: string; // Thời gian học
  location: string; // Địa điểm học
  format: 'online' | 'offline' | 'hybrid'; // Hình thức học
  hasPrice: boolean; // Tích chọn hiển thị chi phí (nếu tích thì cho nhập giá, nếu không tích thì không hiển thị)
  price?: string; // Chi phí tham gia
  enabled: boolean; // Khóa học nào tick chọn hiển thị thì mới hiển thị trong danh sách đăng ký trên web
}

export interface LeadFormSettings {
  // 1. Giao diện & Tiêu đề Form
  formTitle: string;
  formSubtitle: string;
  formBgColor: string; // mã màu hex hoặc tailwind
  submitButtonText: string;
  submitButtonColor: string;

  // 2. Cấu hình các trường dữ liệu
  fields: {
    fullName: FormFieldConfig;
    phone: FormFieldConfig;
    email: FormFieldConfig;
    address: FormFieldConfig;
    courseSelect: FormFieldConfig & {
      showCourseInfoButton: boolean;
      customOptionsText?: string; // Tùy chọn nhập thủ công từng dòng
    };
    referrerName: FormFieldConfig;
    referrerPhone: FormFieldConfig;
    reason: FormFieldConfig;
  };

  // 3. Danh sách thông tin các khóa học cho Form Đăng Ký
  courses: CourseFormItem[];

  // 4. Phễu Thu Lead & Kết Nối Zalo
  funnel: {
    zaloGroupUrl: string;
    zaloGroupName: string;
    googleDriveOrSheetUrl: string;
    webhookUrl?: string; // Link Webhook Google Apps Script Web App để tự động ghi dữ liệu vào Sheet
    autoSyncWebhook: boolean;
  };

  // 5. Màn hình thông báo Đăng Ký Thành Công
  successState: {
    title: string;
    message: string;
    zaloButtonText: string;
    showZaloButton: boolean;
    secondaryButtonText: string;
  };

  updatedAt?: string;
}

export const DEFAULT_FORM_COURSES: CourseFormItem[] = [
  {
    id: "course_video_ai",
    title: "Dựng Video Ngắn AI & Edit CapCut Chuyên nghiệp",
    bannerImage: "/images/slide-ai-video-creator.jpg",
    instructor: "Chuyên gia Huệ Nguyễn (Huệ Xây Kênh - 28.1M views)",
    curriculum: "Module 1: Tư duy kịch bản Hook 3s giữ chân người xem\nModule 2: Ứng dụng AI tạo ảnh & video hàng loạt không cần lộ mặt\nModule 3: Kỹ thuật dựng CapCut Pro, chèn chữ kinetic, âm thanh hiệu ứng mechanical\nModule 4: Xuất bản và phân phối đa kênh TikTok, Reels, YouTube Shorts",
    outcomes: "Tự sản xuất được 3-5 video ngắn chất lượng cao mỗi ngày; Thành thạo quy trình dùng AI tiết kiệm 80% thời gian; Nắm vững thuật toán đề xuất video triệu view.",
    schedule: "Tối Thứ 3 & Thứ 5 hàng tuần (20:00 - 22:00)",
    location: "Online qua Zoom bản quyền + Kho lưu trữ video xem lại trọn đời",
    format: "online",
    hasPrice: true,
    price: "1.990.000đ",
    enabled: true,
  },
  {
    id: "course_sales_funnel",
    title: "Thiết Lập Phễu Bán Hàng Tự Động 24/7 & VietQR",
    bannerImage: "/images/course-seo-youtube.jpg",
    instructor: "Huệ Nguyễn & Đội ngũ Kỹ thuật AI Học Làm Online",
    curriculum: "Module 1: Cấu trúc phễu thu Lead tự động từ video ngắn\nModule 2: Thiết lập trang quà tặng Lead Magnet thu hút data\nModule 3: Tích hợp cổng thanh toán VietQR tự động kích hoạt tài khoản trong 5s\nModule 4: Kịch bản chăm sóc khách hàng tự động qua Zalo và Email",
    outcomes: "Sở hữu cỗ máy bán hàng tự động 24/7 không cần trực tin nhắn; Thu hồi vốn và tạo dòng tiền thụ động từ sản phẩm số.",
    schedule: "Tối Thứ 4 & Thứ 6 hàng tuần (20:00 - 22:00)",
    location: "Online qua Zoom VIP + Hỗ trợ 1-1 qua UltraViewer",
    format: "online",
    hasPrice: true,
    price: "2.490.000đ",
    enabled: true,
  },
  {
    id: "course_seo_channel",
    title: "Quy Trình Xây Kênh Chuẩn SEO & Viral Đa Nền Tảng",
    bannerImage: "/images/course-featured-vn.jpg",
    instructor: "Chuyên gia Huệ Nguyễn",
    curriculum: "Module 1: Nghiên cứu từ khóa ngách và insight khách hàng tiềm năng\nModule 2: Tối ưu tiêu đề, mô tả, thẻ tag chuẩn SEO YouTube & TikTok\nModule 3: Chiến lược re-up và phân phối đa nền tảng an toàn, không bị bóp tương tác\nModule 4: Đọc chỉ số phân tích Analytics để tối ưu chuyển đổi",
    outcomes: "Kênh đạt chuẩn SEO, video lên top tìm kiếm bền vững; Thu hút lượng lớn khách hàng tự nhiên không tốn tiền quảng cáo.",
    schedule: "Chiều Thứ 7 & Sáng Chủ Nhật (09:00 - 11:30)",
    location: "Online Zoom + Nhóm thực chiến Telegram",
    format: "online",
    hasPrice: true,
    price: "1.490.000đ",
    enabled: true,
  },
  {
    id: "course_affiliate_pro",
    title: "Tiếp Thị Liên Kết (Affiliate Marketing) Từ A - Z",
    bannerImage: "/images/blog-sales-funnel-vietqr.jpg",
    instructor: "Huệ Nguyễn - Top Affiliate Creator",
    curriculum: "Module 1: Lựa chọn sản phẩm hoa hồng cao trên Shopee, TikTok Shop, Digital Products\nModule 2: Kỹ thuật gắn link bio và kêu gọi hành động tinh tế\nModule 3: Tối ưu tỷ lệ nhấp và chuyển đổi đơn hàng thực tế\nModule 4: Quản lý dòng tiền và nhân bản nhiều kênh affiliate",
    outcomes: "Bắt đầu kiếm hoa hồng đầu tiên ngay trong tuần đầu; Xây dựng nguồn thu nhập thụ động bền vững từ tiếp thị liên kết.",
    schedule: "Lịch học linh hoạt qua Video bài giảng HD + Hỏi đáp trực tiếp hàng tuần",
    location: "Online qua cổng học tập E-Learning Học Làm Online",
    format: "online",
    hasPrice: true,
    price: "990.000đ",
    enabled: true,
  },
  {
    id: "course_set_forget",
    title: "Set & Forget - Kinh Doanh Sản Phẩm Số",
    bannerImage: "/images/course-ai-video-k02.jpg",
    instructor: "Chuyên gia Huệ Nguyễn",
    curriculum: "Quy trình trọn gói đóng gói Ebook, Template, Tool AI và đưa lên cỗ máy bán hàng tự động; Khách hàng tự thanh toán, nhận hàng tự động mà không cần nhân sự trực chat.",
    outcomes: "Đóng gói hoàn chỉnh ít nhất 1 sản phẩm số có thể bán ngay; Vận hành mô hình 1 người làm chủ doanh nghiệp tinh gọn.",
    schedule: "Khóa học kèm 1-1 theo lịch hẹn riêng",
    location: "Online Zoom 1-1",
    format: "online",
    hasPrice: false,
    price: "",
    enabled: true,
  },
  {
    id: "course_coaching_vip",
    title: "Coaching 1-1 Cùng Huệ Nguyễn: Hệ Thống 1 Người Vận Hành Pro",
    bannerImage: "/images/hue-nguyen-portrait.jpg",
    instructor: "Trực tiếp Chuyên gia Huệ Nguyễn",
    curriculum: "Đồng hành cầm tay chỉ việc trong 30 ngày: Thiết kế chiến lược nhân hiệu, xây kênh, đóng gói sản phẩm số, set up cỗ máy AI Agent vận hành độc quyền cho riêng doanh nghiệp hoặc cá nhân bạn.",
    outcomes: "Xây dựng trọn vẹn toàn bộ hệ thống kinh doanh tự động; Cam kết có kết quả rõ ràng và quy trình vận hành tự chủ 100%.",
    schedule: "Lịch kèm riêng 1-1 trực tiếp",
    location: "Văn phòng Huệ Nguyễn hoặc Online qua Zoom VIP 1-1",
    format: "hybrid",
    hasPrice: false,
    price: "",
    enabled: true,
  },
];

export const DEFAULT_LEAD_FORM_SETTINGS: LeadFormSettings = {
  formTitle: "Đăng Ký Tham Gia Khoá Học",
  formSubtitle: "Vui lòng điền thông tin để đăng ký lộ trình đào tạo thực chiến cùng Chuyên gia Huệ Nguyễn",
  formBgColor: "#29B6F6", // Màu xanh dương sky chuẩn giao diện
  submitButtonText: "Đăng Ký Tham Gia Khoá Học",
  submitButtonColor: "#FF0000", // Đỏ nổi bật thu hút click

  fields: {
    fullName: {
      enabled: true,
      required: true,
      label: "Họ và Tên",
      placeholder: "Họ và Tên Của Bạn",
    },
    phone: {
      enabled: true,
      required: true,
      label: "Số điện thoại",
      placeholder: "Số điện thoại (Zalo)",
    },
    email: {
      enabled: true,
      required: true,
      label: "Email",
      placeholder: "Email Của Bạn",
    },
    address: {
      enabled: true,
      required: false,
      label: "Địa chỉ",
      placeholder: "Địa Chỉ Của Bạn",
    },
    courseSelect: {
      enabled: true,
      required: true,
      label: "Khóa học / Lớp học",
      placeholder: "-- Chọn khoá học bạn muốn tham gia --",
      showCourseInfoButton: true,
      customOptionsText: "",
    },
    referrerName: {
      enabled: true,
      required: false,
      label: "Người giới thiệu",
      placeholder: "Họ Tên Người Giới Thiệu Bạn (Nếu Không Có Thì Bỏ Trống)",
    },
    referrerPhone: {
      enabled: true,
      required: false,
      label: "SĐT người giới thiệu",
      placeholder: "SĐT Người Giới Thiệu Bạn (Nếu Không có thì bỏ trống)",
    },
    reason: {
      enabled: true,
      required: false,
      label: "Lý do tham gia",
      placeholder: "Lý do lớn nhất bạn muốn tham gia khoá học là gì?",
    },
  },

  courses: DEFAULT_FORM_COURSES,

  funnel: {
    zaloGroupUrl: "https://zalo.me/g/vjfqol552", // Link nhóm Zalo thông báo lớp học (fallback nhóm Zalo Huệ Nguyễn)
    zaloGroupName: "Nhóm Zalo Nhận Thông Báo Lớp Học Huệ Nguyễn",
    googleDriveOrSheetUrl: "https://docs.google.com/spreadsheets/d/1qp_u4bkpEA_q5QzANiX5VGLc14T6kaiOADpnZHig8UY/edit?gid=0#gid=0",
    webhookUrl: "", // URL Webhook Google Apps Script tự động thêm dòng vào Sheet
    autoSyncWebhook: true,
  },

  successState: {
    title: "Đăng Ký Thành Công!",
    message: "Cảm ơn bạn đã đăng ký thông tin, vui lòng tham gia nhóm Zalo để nhận thông báo về lớp học.",
    zaloButtonText: "Tham gia nhóm Zalo lớp học nhận thông báo",
    showZaloButton: true,
    secondaryButtonText: "Về Trang Chủ",
  },
};
