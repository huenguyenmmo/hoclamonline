export interface SiteSettings {
  // 1. General Brand & Website Info
  general: {
    siteName: string;
    siteTitle: string;
    slogan: string;
    description: string;
    logoUrl: string;
    faviconUrl: string;
    hotline: string;
    email: string;
    address: string;
    businessLicense: string;
    workingHours: string;
    copyrightText: string;
    social: {
      facebook: string;
      zalo: string;
      youtube: string;
      tiktok: string;
    };
  };

  // 2. Legal Policies & Terms
  policies: {
    privacyPolicy: string;
    termsOfService: string;
    refundPolicy: string;
    paymentGuide: string;
  };

  // 3. Pricing Bundles (Bảng giá gói SKILL / Combo)
  pricingBundles: Array<{
    id: string;
    tag: string;
    title: string;
    priceText: string;
    subPrice: string;
    highlighted: boolean;
    desc: string;
    features: string[];
    ctaText: string;
    courseId?: string | null;
  }>;

  // 4. Hero Carousel Slides
  heroSlides: Array<{
    id: number;
    tag: string;
    tagBadge: string;
    title: string;
    desc: string;
    shortDesc: string;
    image: string;
    metricBadge: { icon: string; text: string; sub: string };
    highlightPill: { icon: string; text: string };
    ctaTarget: string;
    ctaText: string;
  }>;

  // 5. Frequently Asked Questions (FAQ)
  faqs: Array<{
    q: string;
    a: string;
  }>;

  // 6. Founder / Giới thiệu Huệ Nguyễn
  founder: {
    name: string;
    roleTag: string;
    headline: string;
    quote: string;
    avatar: string;
    bioParagraph1: string;
    bioParagraph2: string;
    stats: Array<{ title: string; sub: string }>;
  };

  // 7. Pain Points (Nỗi đau khách hàng)
  painPoints: Array<{
    num: string;
    tag: string;
    img: string;
    alt: string;
    title: string;
    desc: string;
    impact: string;
  }>;

  // 8. Target Audience (Đối tượng phù hợp)
  audiences: Array<{
    id: string;
    role: string;
    subtitle: string;
    image: string;
    alt: string;
    painPoint: string;
    whyNeed: string;
  }>;

  // 9. Promo Popup
  promoPopup: {
    enabled: boolean;
    badge: string;
    title: string;
    subtitle: string;
    desc: string;
    couponCode: string;
    note: string;
    bulletPoints: string[];
  };

  // 10. Community Info
  community: {
    eyebrow: string;
    title: string;
    highlight: string;
    subtitle: string;
    zaloTitle: string;
    zaloDesc: string;
    zaloLink: string;
    fbTitle: string;
    fbDesc: string;
    fbLink: string;
  };

  // 11. Bank Info
  bank: {
    bankName: string;
    bankAccount: string;
    bankOwner: string;
    qrImageUrl: string;
  };

  // 12. Dynamic Taxonomies
  taxonomies: {
    toolGroups: string[];
    skillCategories: string[];
    ebookCategories: string[];
    courseCategories: string[];
    blogCategories: string[];
  };

  // Backward compatibility
  heroBanner?: any;
  contacts?: any;
  features?: any;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  general: {
    siteName: "Học Làm Online",
    siteTitle: "Học Làm Online — Đột Phá Xây Kênh Triệu View & X3 Doanh Số Bằng AI",
    slogan: "Tự học - Tự làm - Tự chủ | AI Marketing & Kinh Doanh",
    description: "Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số. Tự học - Tự làm - Tự chủ.",
    logoUrl: "/logo-v3.png",
    faviconUrl: "/favicon.ico",
    hotline: "0975949538",
    email: "huenguyenvideoai@gmail.com",
    address: "Hà Nội, Việt Nam",
    businessLicense: "GPKD: 0123456789 do Sở KH&ĐT cấp",
    workingHours: "08:00 - 22:00 (Thứ 2 - Chủ Nhật)",
    copyrightText: "Bản quyền thuộc về © Học Làm Online",
    social: {
      facebook: "https://www.facebook.com/coach.hue.nguyen/",
      zalo: "https://zalo.me/0975949538",
      youtube: "https://www.youtube.com/@xaykenhcunghue",
      tiktok: "https://www.tiktok.com/@xaykenhcunghue",
    },
  },

  policies: {
    privacyPolicy: `## 1. Mục Đích Thu Thập Thông Tin
Học Làm Online (hoclamonline.com) cam kết bảo mật tuyệt đối thông tin cá nhân của học viên. Chúng tôi chỉ thu thập các thông tin cần thiết như Họ tên, Email, Số điện thoại để:
- Kích hoạt tài khoản học tập và gửi link truy cập tài liệu khóa học, Ebook, SKILL.
- Xác nhận trạng thái thanh toán và cấp quyền sử dụng hệ thống AI.
- Hỗ trợ giải đáp thắc mắc và cập nhật kiến thức mới nhất trong năm 2026.

## 2. Phạm Vi Sử Dụng Thông Tin
Thông tin của học viên chỉ được sử dụng trong phạm vi nội bộ nền tảng Học Làm Online. Chúng tôi cam kết KHÔNG bán, chia sẻ hoặc tiết lộ thông tin của bạn cho bất kỳ bên thứ ba nào vì mục đích thương mại.

## 3. Thời Gian Lưu Trữ Thông Tin
Dữ liệu cá nhân và lịch sử học tập của học viên được lưu trữ an toàn trọn đời trên hệ thống bảo mật đám mây, đảm bảo bạn luôn có thể đăng nhập và tiếp tục học tập bất cứ lúc nào.

## 4. Quyền Của Học Viên
Học viên có quyền yêu cầu tra cứu, điều chỉnh hoặc hủy bỏ thông tin cá nhân của mình bằng cách liên hệ ban quản trị qua Email: huenguyenvideoai@gmail.com hoặc Zalo: 0975949538.`,

    termsOfService: `## 1. Chấp Thuận Điều Khoản
Khi đăng ký tài khoản hoặc mua bất kỳ sản phẩm nào trên hoclamonline.com (Khóa học, Bộ SKILL, Công cụ AI, Ebook), bạn đồng ý tuân thủ toàn bộ các điều khoản sử dụng được nêu tại đây.

## 2. Quyền Sở Hữu Trí Tuệ
- Toàn bộ nội dung video bài giảng, tài liệu Ebook, mã nguồn công cụ AI và cấu hình SKILL.md thuộc quyền sở hữu trí tuệ của Học Làm Online và Huệ Nguyễn.
- Học viên được cấp quyền sử dụng cá nhân trọn đời. Nghiêm cấm hành vi sao chép, phân phối lại hoặc bán lại tài liệu dưới mọi hình thức khi chưa có sự đồng ý bằng văn bản.

## 3. Trách Nhiệm Của Người Dùng
- Học viên có trách nhiệm bảo mật thông tin tài khoản đăng nhập và mã kích hoạt.
- Không sử dụng các công cụ AI của nền tảng vào các mục đích vi phạm pháp luật, truyền bá văn hóa phẩm độc hại hoặc xâm phạm quyền lợi của người khác.

## 4. Giới Hạn Trách Nhiệm
Học Làm Online nỗ lực tối đa để cung cấp kiến thức thực chiến và công nghệ mới nhất. Tuy nhiên, kết quả doanh số thực tế phụ thuộc vào sự kiên trì, nỗ lực thực hành và mô hình kinh doanh cụ thể của từng học viên.`,

    refundPolicy: `## 1. Điều Kiện Hoàn Tiền
Học Làm Online áp dụng chính sách cam kết chất lượng 100%:
- Nếu trong vòng 07 ngày kể từ ngày kích hoạt khóa học, bạn đã học và làm theo hướng dẫn nhưng nhận thấy nội dung không đúng như cam kết, bạn có quyền gửi yêu cầu hoàn tiền 100%.
- Không áp dụng hoàn tiền đối với các sản phẩm tệp số tải về trực tiếp (như file SKILL.md, Ebook PDF đã tải về máy tính).

## 2. Quy Trình Hoàn Tiền
- Bước 1: Gửi email tới huenguyenvideoai@gmail.com kèm Mã đơn hàng (ví dụ #HVCH-XXXX) và lý do yêu cầu.
- Bước 2: Ban quản trị xác nhận và tiến hành chuyển khoản hoàn lại tiền trong vòng 24 - 48 giờ làm việc.`,

    paymentGuide: `## 1. Phương Thức Thanh Toán
Học Làm Online hỗ trợ chuyển khoản ngân hàng tự động qua mã VietQR 24/7 (hỗ trợ tất cả các ngân hàng Việt Nam và ví điện tử MoMo, ZaloPay, ViettelPay).

## 2. Quy Trình Thanh Toán & Kích Hoạt
- Bước 1: Chọn khóa học, gói SKILL hoặc công cụ AI cần mua và bấm Đặt Mua / Thanh Toán.
- Bước 2: Quét mã VietQR hiển thị trên màn hình với đúng nội dung chuyển khoản tự động.
- Bước 3: Hệ thống tự động xác nhận sau 30 giây và kích hoạt quyền học trọn đời ngay trong mục "Khóa học của tôi".`,
  },

  pricingBundles: [
    {
      id: "bundle-free",
      tag: "TRẢI NGHIỆM NGAY",
      title: "Gói SKILL Khởi Đầu",
      priceText: "0 ₫",
      subPrice: "Miễn phí trọn đời",
      highlighted: false,
      desc: "Sử dụng toàn bộ 7 SKILL miễn phí, sao chép file SKILL.md và chạy trực tiếp công cụ AI ngay trên trình duyệt.",
      features: [
        "7 SKILL cốt lõi từ Sảnh I, II & III",
        "Copy & Tải file SKILL.md không giới hạn",
        "Dùng trên ChatGPT, Claude, Gemini & Web",
        "Truy cập trực tiếp 9 công cụ miễn phí",
      ],
      ctaText: "Bắt Đầu Miễn Phí",
      courseId: null,
    },
    {
      id: "bundle-12-skills",
      tag: "PHỔ BIẾN NHẤT • TIẾT KIỆM 65%",
      title: "Combo Trọn Bộ 12 SKILL Thực Chiến",
      priceText: "490.000 ₫",
      subPrice: "Giá gốc 1.350.000 ₫ • Mở khóa toàn bộ 3 Sảnh",
      highlighted: true,
      desc: "Sở hữu toàn bộ 12 bộ SKILL hình ảnh, kịch bản video ngắn và phễu bán hàng 24/7 kèm Ebook hướng dẫn từng bước.",
      features: [
        "Trọn bộ 12 SKILL ở Sảnh I, II & III",
        "Kèm 30 mẫu Prompt & Poster đồng bộ",
        "Ebook Quy Trình Xây Kênh Chuẩn SEO",
        "Cập nhật SKILL mới miễn phí trong năm 2026",
      ],
      ctaText: "Mua Combo 12 SKILL",
      courseId: "combo-12-skill-thuc-chien",
    },
    {
      id: "bundle-all-in-one",
      tag: "ĐẶC QUYỀN MENTORING 1-1",
      title: "Hệ Thống HoclamOnline All-in-One",
      priceText: "1.990.000 ₫",
      subPrice: "Trọn bộ 12 SKILL + Khóa học + 4 AI Agent",
      highlighted: false,
      desc: "Giải pháp toàn diện cho chủ shop & doanh nghiệp muốn tự động hóa toàn bộ quy trình xây kênh và bán hàng 24/7.",
      features: [
        "Tất cả 12 SKILL Pro & toàn bộ file nguồn",
        "Khóa học Quy trình xây kênh chuẩn SEO (8 buổi)",
        "Bộ cài đặt 4 AI Agent tự động chi phí 0đ",
        "Hỗ trợ kỹ thuật trực tiếp trong nhóm Zalo VIP",
      ],
      ctaText: "Đăng Ký All-in-One",
      courseId: "hoclamonline-all-in-one-system",
    },
  ],

  heroSlides: [
    {
      id: 0,
      tag: "⚡ AI AUTOMATION",
      tagBadge: "HOT TRENDING",
      title: "Quy Trình Xây Kênh Chuẩn SEO & AI Agent Triệu View",
      desc: "Làm chủ công nghệ AI biến kịch bản thành video ngắn viral trên TikTok, Shorts & Reels. Tối ưu thuật toán tìm kiếm và tăng trưởng tệp khách hàng tự nhiên.",
      shortDesc: "Biến kịch bản thành video viral đa nền tảng, tối ưu SEO hút khách tự nhiên.",
      image: "/images/slide-ai-agent-workflow.png",
      metricBadge: { icon: "📈", text: "+300% Doanh Số", sub: "Tăng trưởng tự động" },
      highlightPill: { icon: "🔥", text: "12.500+ Học viên thực chiến" },
      ctaTarget: "courses-section",
      ctaText: "Xem Khóa Học Xây Kênh",
    },
    {
      id: 1,
      tag: "🤖 100% AI TECH",
      tagBadge: "FREE 100%",
      title: "AI Biến Ảnh & Kịch Bản Thành Video Tự Động",
      desc: "Tự động hóa hoàn toàn từ ảnh tĩnh sang video nói mượt mà, gõ lệnh typewriter, ghép nhạc chuẩn xác, không cần lộ mặt hay thiết bị quay đắt đỏ.",
      shortDesc: "Chuyển ảnh tĩnh thành video nói mượt mà, ghép nhạc tự động, không cần lộ mặt.",
      image: "/images/slide-ai-video-creator.jpg",
      metricBadge: { icon: "⚡", text: "Xuất Video 60s", sub: "Tiết kiệm 90% thời gian" },
      highlightPill: { icon: "✨", text: "Trọn bộ công cụ AI miễn phí" },
      ctaTarget: "tools-section",
      ctaText: "Trải Nghiệm Công Cụ AI",
    },
    {
      id: 2,
      tag: "💰 KIẾM TIỀN ONLINE",
      tagBadge: "PASSIVE INCOME",
      title: "Đội Ngũ AI Agent Bán Hàng Tự Động 24/7 Chi Phí 0đ",
      desc: "Xây dựng phễu bán hàng khép kín từ nội dung AI đến trang thanh toán VietQR tự động, biến đam mê công nghệ thành nguồn thu nhập thụ động bền vững.",
      shortDesc: "Vận hành phễu bán hàng đến thanh toán VietQR 24/7, tạo thu nhập tự động.",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85",
      metricBadge: { icon: "💰", text: "Cỗ Máy Tự Động 24/7", sub: "Chốt đơn không ngưng nghỉ" },
      highlightPill: { icon: "🎯", text: "Tối ưu quy trình X3 kết quả" },
      ctaTarget: "lead-magnet-section",
      ctaText: "Nhận Ebook Bán Hàng",
    },
  ],

  faqs: [
    {
      q: "Tôi không biết lập trình / không biết code có tự xây được AI Agent không?",
      a: "Hoàn toàn làm được! Khóa học được thiết kế theo phương pháp \"Cầm tay chỉ việc 100%\" dành riêng cho người kinh doanh và văn phòng. Toàn bộ hệ thống AI Agent được thiết lập qua giao diện kéo thả trực quan tiếng Việt và bộ kịch bản Template nạp sẵn 1-click. Bạn chỉ cần biết dùng máy tính cơ bản là đã có thể vận hành trơn tru.",
    },
    {
      q: "Tôi có cần cài đặt Chat GPT hay Claude AI không?",
      a: "Không bắt buộc, bạn hoàn toàn có thể tạo ra các Agent trợ lý mà không cần nâng cấp tài khoản Chat GPT hoặc Claude AI. Khóa học hướng dẫn bạn tận dụng các nền tảng và tài nguyên miễn phí sẵn có để vận hành đội ngũ Agent hiệu quả nhất.",
    },
    {
      q: "Máy tính cấu hình yếu hoặc laptop văn phòng có làm việc được không?",
      a: "Hoàn toàn được! Toàn bộ quá trình xử lý kịch bản, tạo ảnh và render video được vận hành trên nền tảng đám mây (Cloud AI). Máy tính của bạn không cần card đồ họa rời đắt tiền, chỉ cần kết nối Internet ổn định là có thể quản lý cả đội ngũ Agent.",
    },
    {
      q: "Sau khi học bao lâu thì tôi có thể áp dụng ra kết quả thực tế?",
      a: "Ngay trong tuần đầu tiên! Bạn sẽ tự tay kích hoạt được 2 Agent đầu tiên: Agent quét từ khóa xu hướng và Agent viết kịch bản video viral. Nhiều học viên đã sản xuất được 10-20 video ngắn đầu tiên và nhận đơn hàng tự nhiên ngay trong quá trình thực hành.",
    },
  ],

  founder: {
    name: "Huệ Nguyễn",
    roleTag: "Người Đồng Hành Cùng Bạn",
    headline: "Tôi là Huệ Nguyễn, tôi là \"bộ não\" phía sau website này!",
    quote: "Tự học - Tự làm - Tự chủ — xây dựng cỗ máy Marketing Automation giúp bạn vận hành hệ thống kinh doanh bền vững.",
    avatar: "/images/hue-nguyen-portrait.jpg",
    bioParagraph1: "Năm 2023 tôi rời môi trường công sở, từ bỏ công việc kĩ sư kiểm thử phần mềm tại tập đoàn hàng đầu Việt Nam, để theo đuổi ước mơ tự chủ, tự do.",
    bioParagraph2: "Với mong muốn xây dựng nên cỗ máy Marketing Automation (Tự động hóa tiếp thị), tôi đã không ngừng học hỏi và nghiên cứu, tôi lập nên website hoclamonline.com với mong muốn chia sẻ về hành trình này hi vọng sẽ hữu ích với ai đang vận hành hệ thống online và muốn tối ưu quy trình, thì hãy theo dõi hành trình này của tôi!",
    stats: [
      { title: "Ý Tưởng Đột Phá", sub: "dẫn đầu xu hướng" },
      { title: "Tự Động Hóa", sub: "Tiếp thị 24/7" },
      { title: "X3 Doanh Số", sub: "Tự do tài chính" },
    ],
  },

  painPoints: [
    {
      num: "01",
      tag: "Vấn Đề 01",
      img: "/images/pain-ref-1.jpg",
      alt: "Dùng AI rồi nhưng vẫn phải tự làm",
      title: "Dùng AI rồi nhưng vẫn phải tự làm?",
      desc: "Hỏi AI → Copy nội dung → Chỉnh sửa → Xuất file → Lặp lại mỗi ngày. Quy trình này tốn thời gian và không tự động.",
      impact: "Tốn thời gian gấp đôi",
    },
    {
      num: "02",
      tag: "Vấn Đề 02",
      img: "/images/pain-ref-2.jpg",
      alt: "Làm cả ngày vẫn không hết việc",
      title: "Làm cả ngày vẫn không hết việc?",
      desc: "Email, báo cáo, Excel, PowerPoint, họp hành, tổng hợp dữ liệu. Bạn đuối sức với khối lượng công việc văn phòng.",
      impact: "Kiệt sức, không thể mở rộng",
    },
    {
      num: "03",
      tag: "Vấn Đề 03",
      img: "/images/pain-ref-3.jpg",
      alt: "Muốn tự động hóa nhưng sợ code phức tạp",
      title: "Muốn tự động hóa nhưng sợ code phức tạp?",
      desc: "Không biết code, không có IT, không biết bắt đầu từ đâu. Công cụ automation phức tạp không dành cho bạn.",
      impact: "Rào cản công nghệ",
    },
    {
      num: "04",
      tag: "Vấn Đề 04",
      img: "/images/pain-ref-4.jpg",
      alt: "AI trả lời hay nhưng kết quả không dùng được",
      title: "AI trả lời hay nhưng kết quả không dùng được?",
      desc: "Sai format, sai quy chuẩn doanh nghiệp, phải làm lại từ đầu. Output của AI chưa đạt tiêu chuẩn công việc thực tế.",
      impact: "Lãng phí thời gian sửa lỗi",
    },
  ],

  audiences: [
    {
      id: "business",
      role: "1. Người Kinh Doanh Online",
      subtitle: "Chủ shop Facebook, TikTok Shop, Shopee, Bán hàng đa kênh...",
      image: "/images/audience-vn-1-business.jpg",
      alt: "Người kinh doanh online người Việt",
      painPoint: "Cạn ý tưởng làm video, quay dựng mất cả ngày nhưng ít view; chi phí thuê media ngoài đắt đỏ, chạy ads tốn kém mà đơn hàng bấp bênh.",
      whyNeed: "Tự động tạo kịch bản, ảnh sản phẩm chuẩn studio và dựng video ngắn bán hàng đa kênh trong vài phút, kéo khách tự nhiên và bứt phá doanh số mà không tốn tiền ads.",
    },
    {
      id: "freelancer",
      role: "2. Muốn Kiếm Thêm Thu Nhập",
      subtitle: "Nhân viên văn phòng, Mẹ bỉm sữa, Sinh viên, Freelancer...",
      image: "/images/audience-vn-2-freelancer.jpg",
      alt: "Freelancer và người muốn kiếm thêm thu nhập người Việt",
      painPoint: "Lương cố định không đủ chi tiêu, muốn tìm việc làm thêm kiếm thu nhập nhưng không có vốn, thiếu kỹ năng đồ họa và sợ mất thời gian vô ích.",
      whyNeed: "Nắm trọn quy trình AI Freelancer đóng gói sẵn để nhận làm video ngắn, viết bài, thiết kế ảnh theo yêu cầu, tạo nguồn thu nhập 10 - 25 triệu/tháng tại nhà.",
    },
    {
      id: "branding",
      role: "3. Xây Dựng Nhân Hiệu",
      subtitle: "Chuyên gia, Diễn giả, Giảng viên, Nhà sáng lập, Coach...",
      image: "/images/audience-vn-3-branding.jpg",
      alt: "Chuyên gia xây dựng nhân hiệu người Việt",
      painPoint: "Giỏi chuyên môn nhưng bí cách làm nội dung, sợ trước ống kính và không đủ thời gian quay dựng video đều đặn mỗi ngày.",
      whyNeed: "Biến 1 ý tưởng thành hàng chục video ngắn đa kênh chuẩn phong cách riêng chỉ với 1 giờ/tuần, khẳng định uy tín đầu ngành và thu hút khách hàng giá cao.",
    },
    {
      id: "company",
      role: "4. Doanh Nghiệp & Vận Hành AI",
      subtitle: "Chủ doanh nghiệp SMEs, Quản lý phòng ban, Trưởng nhóm...",
      image: "/images/audience-vn-4-company.jpg",
      alt: "Chủ doanh nghiệp và quản lý người Việt",
      painPoint: "Gánh nặng quỹ lương lớn nhưng hiệu suất thấp, nhân sự làm thủ công hay sai sót, quy trình marketing và chăm sóc khách hàng rời rạc.",
      whyNeed: "Thiết lập đội ngũ AI Agent vận hành 24/7 tự động hóa marketing, CSKH và xử lý dữ liệu, cắt giảm 50 - 70% chi phí và nhân x3 hiệu suất phòng ban.",
    },
  ],

  promoPopup: {
    enabled: true,
    badge: "ƯU ĐÃI RA MẮT WEBSITE",
    title: "Giảm ngay 50%",
    subtitle: "Mừng ra mắt website Hoclamonline.com",
    desc: "Áp dụng cho toàn bộ khóa học, gói Combo SKILL và tài khoản công cụ AI nhân dịp ra mắt website.",
    couponCode: "KHAITRUONG",
    note: "Hoặc giảm 50% trực tiếp khi nhập mã KHAITRUONG tại bước thanh toán. Chỉ áp dụng một mã cho mỗi đơn hàng.",
    bulletPoints: [
      "Giảm trực tiếp 50% toàn bộ dịch vụ",
      "Mỗi tài khoản sử dụng 1 lần",
      "Áp dụng trong tuần lễ khai trương",
    ],
  },

  community: {
    eyebrow: "Kết Nối & Giao Lưu",
    title: "Cộng Đồng Học Làm Online &",
    highlight: "AI Marketing",
    subtitle: "Nơi quy tụ hơn 12.500+ học viên, chủ shop và freelancer cùng nhau chia sẻ case study thực chiến, mẫu prompt mới và giải đáp thắc mắc mỗi ngày.",
    zaloTitle: "Nhóm Zalo Trao Đổi Thực Chiến (Free)",
    zaloDesc: "Nhận thông báo cập nhật công cụ AI mới nhất, được Huệ Nguyễn và các trợ giảng hỗ trợ kỹ thuật trực tiếp khi làm video hoặc kịch bản.",
    zaloLink: "https://zalo.me/0975949538",
    fbTitle: "Group Facebook: AI Cho Chủ Shop & Creator",
    fbDesc: "Nơi đăng tải các bài phân tích sâu, chữa kênh TikTok, nhận xét video của học viên và kho tài liệu Ebook, Template miễn phí.",
    fbLink: "https://www.facebook.com/coach.hue.nguyen/",
  },

  bank: {
    bankName: "Techcombank",
    bankAccount: "19036555515555",
    bankOwner: "NGUYEN THI HUE",
    qrImageUrl: "",
  },

  taxonomies: {
    toolGroups: ["Miễn phí 100%", "Làm video bán hàng", "Làm video giáo dục", "Xây dựng nhân hiệu"],
    skillCategories: ["Thiết kế & Ảnh", "Video & Kịch bản", "Bán hàng 24/7"],
    ebookCategories: ["Kinh doanh & Bán hàng", "Video ngắn & Kịch bản", "Trợ lý AI & Tự động hóa"],
    courseCategories: ["Xây Kênh & Video AI", "Marketing & Bán Hàng", "AI Agent Automation"],
    blogCategories: ["Bản tin AI", "Tự động hóa", "Kiếm tiền Online", "Kỹ năng Prompts"],
  },
};
