import sampleManifestRaw from '@/data/sfxSampleManifest.json';
import type {
  SoundCategorySlug,
  SoundEffectItem,
  SoundGroupInfo,
  SoundIntensity,
} from './types';

interface SampleManifestEntry {
  id: string;
  filename: string;
  format: 'MP3' | 'WAV';
  durationSeconds: number;
  fileSize: number;
  waveformPeaks: number[];
  mimeType: string;
}

const SAMPLE_MANIFEST = sampleManifestRaw as Record<string, SampleManifestEntry>;

export const CATEGORY_TABS: { slug: SoundCategorySlug; label: string; description: string; highlight?: boolean }[] = [
  { slug: 'all', label: 'Tất cả', description: '80 hiệu ứng hay dùng nhất, chọn lọc không trùng lặp' },
  { slug: 'thinh-hanh', label: '🔥 Đang thịnh hành', description: 'Top hiệu ứng viral dùng nhiều nhất trên CapCut & TikTok', highlight: true },
  { slug: 'asmr', label: '🎧 ASMR', description: 'Mở hộp unboxing, gõ phím, gõ hộp, đồ uống & nấu ăn cực đã tai', highlight: true },
  { slug: 'luot-chuyen-canh', label: '💨 Lướt & Chuyển cảnh', description: 'Whoosh, vuốt Swipe, Flash, Glitch & Tua ngược mượt mà', highlight: true },
  { slug: 'hai-huoc-meme', label: '😂 Hài hước & Hoạt hình', description: 'Pop, lò xo Boing, Bonk, phép thuật & âm thanh meme vui nhộn' },
  { slug: 'kinh-doanh', label: '💰 Kinh doanh & Bán hàng', description: 'Tiền xu, Ka-Ching, chốt đơn TikTok Shop & thanh toán' },
  { slug: 'cong-nghe-ui', label: '💻 Công nghệ & Văn phòng', description: 'Click chuột, tin nhắn, báo lỗi Error, Laser & AI Scan' },
  { slug: 'dien-anh-kinh-di', label: '🎬 Điện ảnh & Kinh dị', description: 'Tension Riser, Va chạm mạnh, nhịp tim, cửa kẽo kẹt & Jumpscare' },
  { slug: 'thien-nhien-doi-song', label: '🌿 Thiên nhiên & Đời sống', description: 'Sóng biển, chim hót, mở cửa, chuông nhà & đường phố' },
  { slug: 'nhac-nen-loop', label: '🎵 Nhạc nền Loop', description: 'Track nhạc nền lặp liền mạch cho Vlog, AI & Quảng cáo' },
];

export const SOUND_GROUPS: SoundGroupInfo[] = [
  { groupNumber: 1, code: 'CAPCUT-TREND', name: 'Đang thịnh hành (Trending)', englishName: 'CapCut Trending & Viral', category: 'thinh-hanh', description: 'Các âm thanh viral được dùng nhiều nhất trong video TikTok, Reels và Shorts.' },
  { groupNumber: 2, code: 'CAPCUT-ASMR', name: 'ASMR & Cảm giác thư giãn', englishName: 'ASMR, Food & Unboxing', category: 'asmr', description: 'Âm thanh gõ hộp, gõ phím cơ, rót nước, chiên giòn, lật sách chuẩn ASMR.' },
  { groupNumber: 3, code: 'CAPCUT-SWOOSH', name: 'Lướt & Chuyển cảnh', englishName: 'Transitions & Swooshes', category: 'luot-chuyen-canh', description: 'Bộ âm lướt Whoosh, vuốt Swipe, Zoom & Glitch không trùng lặp.' },
  { groupNumber: 4, code: 'CAPCUT-MEME', name: 'Hài hước, Hoạt hình & Game', englishName: 'Comedy, Cartoon & Retro', category: 'hai-huoc-meme', description: 'Bật bong bóng, lò xo nảy, phép thuật biến hình và hiệu ứng game vui.' },
  { groupNumber: 5, code: 'CAPCUT-SALES', name: 'Kinh doanh & Chốt đơn', englishName: 'Sales & E-Commerce', category: 'kinh-doanh', description: 'Tiền xu rơi, máy tính tiền, mở hộp sản phẩm và fanfare chốt sale.' },
  { groupNumber: 6, code: 'CAPCUT-TECH', name: 'Công nghệ, UI & Văn phòng', englishName: 'Tech, UI & Office', category: 'cong-nghe-ui', description: 'Nhấn chuột, AI Scan, báo lỗi, chuông điện thoại và kỹ xảo Laser.' },
  { groupNumber: 7, code: 'CAPCUT-CINE', name: 'Điện ảnh, Va chạm & Kinh dị', englishName: 'Cinematic, Hits & Horror', category: 'dien-anh-kinh-di', description: 'Riser dồn dập, đấm/nổ kính kịch tính, nhịp tim hồi hộp và ma mị.' },
  { groupNumber: 8, code: 'CAPCUT-LIFE', name: 'Thiên nhiên, Nhà ở & Xe cộ', englishName: 'Nature, Home & Ambient', category: 'thien-nhien-doi-song', description: 'Tiếng sấm, sóng biển, chim hót, mở cửa, chuông nhà và xe cộ thực tế.' },
  { groupNumber: 9, code: 'CAPCUT-LOOP', name: 'Nhạc nền lặp liền mạch (Loop)', englishName: 'Background Loops', category: 'nhac-nen-loop', description: 'Nhạc nền Lo-fi, Vlog, Công nghệ AI, Quảng cáo & Hồi hộp phát lặp vô tận.' },
];

type CuratedEntry = [
  string,         // Exact ID matching storage sample manifest (e.g., 'SFX-046')
  number,         // Display priority order (1 = hottest CapCut usage)
  string,         // Vietnamese Name (polished, CapCut familiar)
  string,         // English Name
  number,         // Group Number 1..9
  boolean,        // isLoop
  SoundIntensity, // intensity
  string,         // mood
  string,         // contextSetting
  string,         // soundObject
  number,         // Popularity downloads weight (reflects high usage)
  string[],       // Search tags (Vietnamese + English + CapCut terms)
  string          // Curated concise description
];

// 80 ÂM THANH CHỌN LỌC CÓ LƯỢT SỬ DỤNG CAO NHẤT (KHÔNG TRÙNG LẶP)
const CURATED_HIGH_USAGE_SFX: CuratedEntry[] = [
  // === NHÓM 1: ĐANG THỊNH HÀNH (10 HIỆU ỨNG HOT NHẤT) ===
  ['SFX-046', 1, 'Bật lên Pop Up', 'Pop Up', 1, false, 'vua-phai', 'vui-nhon', 'studio', 'sfx', 980,
    ['pop', 'bat len', 'hien chu', 'icon', 'capcut trend', 'tiktok'],
    'Âm thanh bật nảy dùng nhiều nhất khi hiện chữ, icon hoặc sticker trên CapCut.'],
  ['SFX-167', 2, 'Vine Boom / Đập trầm', 'Cinematic Boom', 1, false, 'manh-me', 'kich-tinh', 'studio', 'dien-anh', 940,
    ['vine boom', 'boom', 'tram', 'bat ngo', 'quay xe', 'meme'],
    'Tiếng bass trầm uy lực cực hot cho cảnh bất ngờ, nhấn mạnh câu nói hoặc quay xe.'],
  ['SFX-288', 3, 'Dừng hình Đĩa than', 'Vinyl Scratch', 1, false, 'vua-phai', 'vui-nhon', 'studio', 'sfx', 890,
    ['dia than', 'record scratch', 'dung hinh', 'tua bang', 'meme'],
    'Hiệu ứng tua đĩa than cắt nhạc đột ngột khi nhân vật sững người hay đổi cảnh hài.'],
  ['SFX-031', 4, 'Chuông thông báo Ting', 'Notification Ting', 1, false, 'vua-phai', 'hao-hung', 'studio', 'chuong', 860,
    ['ting', 'thong bao', 'iphone', 'zalo', 'nhac nho'],
    'Tiếng Ting trong trẻo báo hiệu ý chính, thông báo tin vui hoặc xuất hiện ghi chú.'],
  ['SFX-228', 5, 'Máy tính tiền Ka-Ching', 'Cash Register', 1, false, 'manh-me', 'hao-hung', 'kinh-doanh', 'tien', 830,
    ['ka ching', 'chot don', 'tinh tien', 'ban hang', 'doanh thu'],
    'Âm thanh chốt đơn kinh điển cho video bán hàng, báo giá khuyến mãi và tài chính.'],
  ['SFX-301', 6, 'Chụp ảnh Flash', 'Camera Shutter', 1, false, 'vua-phai', 'hao-hung', 'studio', 'thiet-bi', 810,
    ['chup anh', 'camera shutter', 'flash', 'chuyen canh', 'outfit'],
    'Tiếng bấm máy ảnh sắc nét rất thịnh hành cho video biến hình outfit & khoe thành quả.'],
  ['SFX-303', 7, 'Tiếng Bíp Censored', 'TV Censor Bleep', 1, false, 'vua-phai', 'vui-nhon', 'studio', 'chuong', 790,
    ['bip', 'censor', 'bleep', 'che am', 'hai huoc'],
    'Tiếng bíp 1kHz chuẩn truyền hình dùng che từ nhạy cảm hoặc tạo điểm nhấn hài hước.'],
  ['SFX-048', 8, 'Lấp lánh tỏa sáng', 'Sparkle Shimmer', 1, false, 'nhe-nhang', 'hao-hung', 'studio', 'phep-thuat', 770,
    ['lap lanh', 'sparkle', 'toa sang', 'my pham', 'dep'],
    'Chuỗi chuông gió lấp lánh làm nổi bật sản phẩm làm đẹp, đồ trang sức hoặc phép màu.'],
  ['SFX-216', 9, 'Vỗ tay cổ vũ', 'Applause Crowd', 1, false, 'manh-me', 'hao-hung', 'con-nguoi', 'vo-tay', 740,
    ['vo tay', 'applause', 'chuc mung', 'thanh cong', 'san khau'],
    'Tiếng vỗ tay rộn ràng dùng cho khoảnh khắc chiến thắng, công bố kết quả và chúc mừng.'],
  ['SFX-299', 10, 'Đồng hồ tích tắc đếm ngược', 'Clock Ticking', 1, true, 'nhe-nhang', 'hoi-hop', 'studio', 'dong-ho', 720,
    ['dong ho', 'tick tock', 'dem nguoc', 'thoi gian', 'loop'],
    'Nhịp kim đồng hồ tích tắc đều đặn tạo cảm giác gấp gáp hoặc đếm ngược ưu đãi.'],

  // === NHÓM 2: ASMR & THƯ GIÃN (10 HIỆU ỨNG ASMR HAY DÙNG NHẤT) ===
  ['SFX-302', 11, 'Gõ móng tay ASMR lên hộp', 'ASMR Box Tapping', 2, false, 'nhe-nhang', 'thu-gian', 'studio', 'go', 850,
    ['asmr', 'tapping', 'go hop', 'unboxing', 'my pham', 'nail tap'],
    'Tiếng gõ ngón tay êm tai lên bề mặt hộp cực hot cho video ASMR & review sản phẩm.'],
  ['SFX-121', 12, 'Gõ bàn phím cơ ASMR', 'Mechanical Keyboard', 2, true, 'vua-phai', 'chuyen-nghiep', 'van-phong', 'ban-phim', 820,
    ['asmr', 'ban phim co', 'keyboard', 'go chu', 'lam viec', 'study vlog'],
    'Âm thanh phím cơ rõ từng nhịp đặc trưng cho vlog học tập, dân văn phòng và video AI.'],
  ['SFX-137', 13, 'Mở lon nước có ga', 'Can Opening & Fizz', 2, false, 'vua-phai', 'hao-hung', 'gia-dinh', 'nuoc', 780,
    ['asmr', 'mo lon', 'soda fizz', 'nuoc ngot', 'giai khat'],
    'Tiếng bật nắp lon tách kèm xì ga sảng khoái dùng trong video đồ uống & ẩm thực.'],
  ['SFX-136', 14, 'Rót nước đá vào ly', 'Pouring Water', 2, false, 'nhe-nhang', 'thu-gian', 'gia-dinh', 'nuoc', 760,
    ['asmr', 'rot nuoc', 'pouring', 'do uong', 'ca phe', 'aesthetic'],
    'Âm thanh dòng nước róc rách đổ đầy ly tạo cảm giác thư giãn cho vlog sáng sớm.'],
  ['SFX-141', 15, 'Cắn giòn tan ASMR', 'Crunch Bite', 2, false, 'vua-phai', 'hao-hung', 'gia-dinh', 'thuc-pham', 730,
    ['asmr', 'can gion', 'crunch', 'snack', 'do an', 'mukbang'],
    'Tiếng nhai cắn giòn rụm dùng cho video mukbang, quảng cáo đồ ăn vặt và nhà hàng.'],
  ['SFX-142', 16, 'Chiên xèo xèo trong chảo', 'Sizzling Frying', 2, true, 'vua-phai', 'tu-nhien', 'gia-dinh', 'lua', 710,
    ['asmr', 'chien xeo xeo', 'frying', 'nau an', 'bep', 'loop'],
    'Tiếng dầu nóng xèo xèo hấp dẫn kích thích vị giác cho video nấu ăn và bếp gia đình.'],
  ['SFX-129', 17, 'Lật trang sách giấy', 'Book Page Turn', 2, false, 'nhe-nhang', 'thu-gian', 'van-phong', 'giay', 690,
    ['asmr', 'lat sach', 'page turn', 'giay', 'hoc tap', 'nhat ky'],
    'Tiếng giấy lật sột soạt nhẹ nhàng phù hợp video đọc sách, học tập và chuyển đoạn nhật ký.'],
  ['SFX-120', 18, 'Đặt đồ vật lên bàn gỗ', 'Wood Object Place', 2, false, 'nhe-nhang', 'tu-nhien', 'gia-dinh', 'go', 660,
    ['asmr', 'dat coc', 'object placement', 'ban go', 'aesthetic'],
    'Âm thanh đặt cốc hoặc lọ sản phẩm lên bàn gỗ gọn gàng trong vlog hàng ngày.'],
  ['SFX-061', 19, 'Mưa rơi mái nhà ASMR', 'Light Rain Loop', 2, true, 'nhe-nhang', 'thu-gian', 'thien-nhien', 'nuoc', 840,
    ['asmr', 'mua roi', 'mai nha', 'light rain', 'chill', 'loop'],
    'Tiếng mưa rơi êm dịu lặp liền mạch tạo không gian thư giãn, học bài hoặc đêm khuya.'],
  ['SFX-075', 20, 'Lửa trại tách tách ASMR', 'Fire Crackling Loop', 2, true, 'nhe-nhang', 'thu-gian', 'thien-nhien', 'lua', 640,
    ['asmr', 'lua chay', 'fire crackling', 'cam trai', 'am cung', 'loop'],
    'Tiếng củi cháy lách tách ấm áp cho vlog cắm trại, mùa đông hoặc kể chuyện đêm.'],

  // === NHÓM 3: LƯỚT & CHUYỂN CẢNH (8 ÂM LƯỚT ĐẶC TRƯNG KHÔNG TRÙNG LẶP) ===
  ['SFX-001', 21, 'Lướt nhanh Whoosh', 'Fast Whoosh', 3, false, 'manh-me', 'hao-hung', 'studio', 'gio', 960,
    ['luot', 'whoosh', 'swoosh', 'chuyen canh nhanh', 'tiktok', 'reels'],
    'Âm lướt nhanh số 1 trên CapCut dùng đồng bộ khi chuyển góc máy, zoom hoặc trượt chữ.'],
  ['SFX-003', 22, 'Whoosh trầm uy lực', 'Heavy Boom Whoosh', 3, false, 'manh-me', 'kich-tinh', 'studio', 'gio', 880,
    ['luot manh', 'heavy whoosh', 'chuyen canh manh', 'hien dai', 'trailer'],
    'Tiếng gió lướt kết hợp âm trầm mạnh dùng mở đầu phân đoạn hoặc chuyển cảnh ấn tượng.'],
  ['SFX-009', 23, 'Vuốt màn hình Swipe', 'Swipe Air Transition', 3, false, 'vua-phai', 'hao-hung', 'studio', 'chuyen-canh', 820,
    ['vuot', 'swipe', 'quet ngang', 'luot slide', 'capcut'],
    'Hiệu ứng quét gió ngắn gọn khi vuốt chuyển thẻ nội dung hoặc thay hình minh họa.'],
  ['SFX-007', 24, 'Lướt điện tử Glitch', 'Digital Whoosh', 3, false, 'manh-me', 'hao-hung', 'studio', 'cong-nghe', 790,
    ['luot dien tu', 'digital whoosh', 'glitch', 'ai', 'cong nghe', 'sci-fi'],
    'Âm chuyển cảnh kỹ thuật số hiện đại dành riêng cho video công nghệ, AI và gaming.'],
  ['SFX-008', 25, 'Hút ngược Reverse Swell', 'Reverse Whoosh', 3, false, 'vua-phai', 'hoi-hop', 'studio', 'gio', 750,
    ['reverse whoosh', 'hut nguoc', 'riser', 'transition', 'capcut'],
    'Hiệu ứng hút gió ngược dồn lực dẫn vào ngay trước khung hình biến hình hoặc drop nhạc.'],
  ['SFX-012', 26, 'Phóng to Zoom In', 'Zoom In Transition', 3, false, 'manh-me', 'hao-hung', 'studio', 'chuyen-canh', 710,
    ['zoom in', 'phong to', 'lao vao', 'chuyen canh'],
    'Âm thanh tăng cao độ dứt khoát khớp nhịp phóng to camera vào chi tiết sản phẩm.'],
  ['SFX-015', 27, 'Chuyển cảnh điện ảnh', 'Cinematic Transition', 3, false, 'manh-me', 'kich-tinh', 'studio', 'dien-anh', 680,
    ['cinematic transition', 'dien anh', 'phim', 'hien dai'],
    'Chuyển cảnh kết hợp gió sâu và tiếng vang điện ảnh chuẩn dựng phim ngắn & TVC.'],
  ['SFX-286', 28, 'Tua ngược băng', 'Tape Rewind', 3, false, 'vua-phai', 'vui-nhon', 'studio', 'sfx', 700,
    ['rewind', 'tua nguoc', 'quay lai', 'storytelling', 'flashback'],
    'Tiếng tua băng cassette ngược về quá khứ rất hay dùng cho cảnh hồi tưởng hoặc sửa sai.'],

  // === NHÓM 4: HÀI HƯỚC & HOẠT HÌNH (9 HIỆU ỨNG MEME & HOẠT HÌNH HOT) ===
  ['SFX-047', 29, 'Bong bóng nổ', 'Bubble Pop', 4, false, 'nhe-nhang', 'vui-nhon', 'studio', 'nuoc', 740,
    ['bong bong', 'bubble pop', 'de thuong', 'hoat hinh', 'cute'],
    'Tiếng bong bóng vỡ gọn nhẹ cho chữ thoại bong bóng, sticker đáng yêu và vlog thú cưng.'],
  ['SFX-056', 30, 'Nảy lò xo Boing', 'Cartoon Bounce', 4, false, 'vua-phai', 'vui-nhon', 'game', 'sfx', 720,
    ['boing', 'lo xo', 'hai huoc', 'meme', 'nhay'],
    'Âm thanh lò xo nhún nhảy tạo tiếng cười khi nhân vật bật nhảy hoặc biểu cảm hài.'],
  ['SFX-057', 31, 'Trượt dài Slide Whistle', 'Slide Whistle', 4, false, 'vua-phai', 'vui-nhon', 'studio', 'sfx', 690,
    ['slide whistle', 'truot nga', 'hai huoc', 'hoat hinh'],
    'Tiếng sáo trượt cao thấp vui nhộn cho tình huống trượt chân, ngạc nhiên kiểu hoạt hình.'],
  ['SFX-028', 32, 'Đập đầu hài hước Bonk', 'Cartoon Bonk', 4, false, 'vua-phai', 'vui-nhon', 'game', 'va-cham', 710,
    ['bonk', 'hai huoc', 'va cham hoat hinh', 'meme'],
    'Cú cốc nhẹ hài hước quen thuộc trong các clip meme giải trí và bình luận vui.'],
  ['SFX-049', 33, 'Phép thuật biến hình', 'Magic Spell', 4, false, 'vua-phai', 'hao-hung', 'studio', 'phep-thuat', 680,
    ['phep thuat', 'magic spell', 'bien hinh', 'before after'],
    'Âm thanh phép màu kỳ diệu cho cảnh lột xác, make-up hoặc mở tính năng đặc biệt.'],
  ['SFX-218', 34, 'Huýt sáo yêu đời', 'Cheerful Whistle', 4, false, 'nhe-nhang', 'vui-nhon', 'con-nguoi', 'giong-noi', 640,
    ['huyt sao', 'whistle', 'vui ve', 'thu gian'],
    'Tiếng huýt sáo sảng khoái tạo không khí thoải mái, vô tư hoặc lảng tránh hài hước.'],
  ['SFX-199', 35, 'Thất bại / Quê xệ', 'Game Over Fail', 4, false, 'vua-phai', 'vui-nhon', 'game', 'sfx', 670,
    ['game over', 'fail', 'that bai', 'que xe', 'hai huoc'],
    'Âm điệu tụt dốc kinh điển cho khoảnh khắc thất bại, nhầm lẫn hoặc tình huống dở khóc cười.'],
  ['SFX-196', 36, 'Ăn xu Arcade 8-Bit', 'Coin Pickup 8-Bit', 4, false, 'vua-phai', 'hao-hung', 'game', 'chuong', 650,
    ['an xu', 'item pickup', 'game', '8-bit', 'cong diem'],
    'Tiếng nhặt vật phẩm cổ điển thích hợp khi đếm số liệu tăng hoặc hoàn thành từng bước.'],
  ['SFX-197', 37, 'Lên cấp Level Up', 'Level Up Fanfare', 4, false, 'manh-me', 'hao-hung', 'game', 'chuong', 660,
    ['level up', 'len cap', 'nang cap', 'thanh cong'],
    'Giai điệu thăng hạng nhanh dùng khi mở khóa kỹ năng mới hoặc lên cấp kết quả.'],

  // === NHÓM 5: KINH DOANH & BÁN HÀNG (7 HIỆU ỨNG E-COMMERCE ĐỈNH CAO) ===
  ['SFX-226', 38, 'Tiền xu rơi leng keng', 'Coin Drop', 5, false, 'vua-phai', 'hao-hung', 'kinh-doanh', 'tien', 810,
    ['tien xu', 'coin drop', 'ban hang', 'gia re', 'gioi thieu san pham'],
    'Tiếng tiền xu rơi nảy liên tiếp rất hợp khi tung voucher, giảm giá hoặc nói về thu nhập.'],
  ['SFX-227', 39, 'Đếm tiền giấy', 'Cash Counting', 5, false, 'nhe-nhang', 'hao-hung', 'kinh-doanh', 'tien', 740,
    ['dem tien', 'tien mat', 'cash counting', 'doanh thu'],
    'Âm thanh xoẹt xoẹt của xấp tiền mặt khi chia sẻ case study kiếm tiền & doanh số.'],
  ['SFX-230', 40, 'Ting đơn hàng mới', 'New Order Alert', 5, false, 'vua-phai', 'hao-hung', 'kinh-doanh', 'chuong', 730,
    ['don hang moi', 'new order', 'shopee', 'tiktok shop', 'chot don'],
    'Thông báo có đơn hàng nổ liên tục cho video kho hàng, đóng gói và livestream bán hàng.'],
  ['SFX-231', 41, 'Thanh toán thành công', 'Payment Success', 5, false, 'vua-phai', 'hao-hung', 'kinh-doanh', 'tien', 760,
    ['thanh toan', 'chuyen khoan', 'payment success', 'fintech'],
    'Âm báo giao dịch hoàn tất tinh gọn, chuyên nghiệp cho app bán hàng và QR chuyển khoản.'],
  ['SFX-232', 42, 'Mở hộp sản phẩm', 'Package Unboxing', 5, false, 'nhe-nhang', 'tu-nhien', 'kinh-doanh', 'giay', 700,
    ['unboxing', 'mo hop', 'dap hop', 'review'],
    'Tiếng trượt mở nắp hộp cứng sạch sẽ phục vụ cảnh bóc seal sản phẩm mới.'],
  ['SFX-235', 43, 'Chuông cửa hàng', 'Shop Bell', 5, false, 'nhe-nhang', 'tu-nhien', 'kinh-doanh', 'chuong', 650,
    ['shop bell', 'chuong cua hang', 'khach vao'],
    'Chuông gió kim loại đón khách bước vào cửa tiệm, quán cà phê hoặc showroom.'],
  ['SFX-240', 44, 'Hoàn thành xuất sắc', 'Success Fanfare', 5, false, 'manh-me', 'hao-hung', 'kinh-doanh', 'chuong', 680,
    ['thanh cong', 'success', 'muc tieu', 'fanfare'],
    'Hợp âm rạng rỡ kết thúc video chia sẻ bí quyết, thành tựu hoặc công bố ưu đãi lớn.'],

  // === NHÓM 6: CÔNG NGHỆ & VĂN PHÒNG (8 HIỆU ỨNG TECH / UI HAY DÙNG) ===
  ['SFX-122', 45, 'Nhấn chuột Click', 'Mouse Click', 6, false, 'nhe-nhang', 'chuyen-nghiep', 'van-phong', 'chuot', 870,
    ['click', 'nhan chuot', 'bam nut', 'subscribe', 'ui'],
    'Tiếng click chuột chuẩn xác dùng nhấn mạnh hành động bấm nút Đăng ký, Mua ngay hoặc trỏ link.'],
  ['SFX-036', 46, 'Quét mã / AI Scan', 'Scanner Beep', 6, false, 'vua-phai', 'chuyen-nghiep', 'kinh-doanh', 'thiet-bi', 730,
    ['scan', 'ai scan', 'quet ma', 'bip'],
    'Tiếng máy quét công nghệ ngắn gọn cho hiệu ứng nhận diện khuôn mặt AI hoặc check mã vạch.'],
  ['SFX-041', 47, 'Báo lỗi Error', 'System Error', 6, false, 'vua-phai', 'kich-tinh', 'studio', 'chuong', 790,
    ['error', 'bao loi', 'sai lam', 'dung lam', 'canh bao'],
    'Âm báo sai hai nốt trầm cực hiệu quả khi liệt kê các lỗi sai cần tránh trong video chia sẻ.'],
  ['SFX-032', 48, 'Tin nhắn đến', 'Message Popup', 6, false, 'nhe-nhang', 'tu-nhien', 'van-phong', 'chuong', 760,
    ['tin nhan', 'message', 'chat', 'hoi thoai'],
    'Âm thanh bật bong bóng tin nhắn cho đoạn dựng hội thoại màn hình điện thoại.'],
  ['SFX-132', 49, 'Chuông điện thoại reo', 'Phone Ring', 6, true, 'vua-phai', 'chuyen-nghiep', 'van-phong', 'chuong', 690,
    ['dien thoai', 'phone ring', 'goi den', 'sale'],
    'Tiếng đổ chuông điện thoại bàn/di động phục vụ tiểu phẩm tư vấn khách hàng hoặc drama.'],
  ['SFX-125', 50, 'Đóng dấu xác nhận', 'Office Stamp', 6, false, 'manh-me', 'chuyen-nghiep', 'van-phong', 'go', 660,
    ['dong dau', 'stamp', 'da duyet', 'cam ket'],
    'Tiếng đóng con dấu dứt khoát dùng kèm chữ "ĐÃ DUYỆT", "UY TÍN" hoặc "SAI LẦM".'],
  ['SFX-296', 51, 'Tia Laser kỹ xảo', 'Laser Beam', 6, false, 'manh-me', 'hao-hung', 'game', 'vu-khi', 680,
    ['laser', 'sci fi', 'ky xao', 'ban tia'],
    'Âm bắn tia năng lượng dứt điểm cho motion graphics công nghệ và game.'],
  ['SFX-289', 52, 'Nhiễu sóng TV Glitch', 'TV Static Glitch', 6, true, 'vua-phai', 'hoi-hop', 'studio', 'thiet-bi', 750,
    ['glitch', 'nhieu song', 'radio static', 'chuyen canh'],
    'Tiếng nhiễu tín hiệu điện tử ngắn dùng cắt cảnh đột ngột kiểu TV mất sóng.'],

  // === NHÓM 7: ĐIỆN ẢNH, VA CHẠM & KINH DỊ (12 HIỆU ỨNG CAO TRÀO ĐẮT GIÁ) ===
  ['SFX-166', 53, 'Căng thẳng tăng dần', 'Tension Riser', 7, false, 'manh-me', 'hoi-hop', 'studio', 'dien-anh', 840,
    ['riser', 'cang thang', 'don nen', 'cao trao', 'trailer'],
    'Âm thanh dồn nén tăng dần cao độ dẫn thẳng vào điểm bùng nổ hoặc tiết lộ bí mật.'],
  ['SFX-168', 54, 'Xuất hiện bất ngờ', 'Dramatic Reveal', 7, false, 'manh-me', 'kich-tinh', 'studio', 'dien-anh', 770,
    ['reveal', 'bat ngo', 'plot twist', 'lo dien'],
    'Hợp âm điện ảnh vang dội làm nổi bật nhân vật xuất hiện hoặc sự thật được phơi bày.'],
  ['SFX-171', 55, 'Nhịp tim hồi hộp', 'Heartbeat Loop', 7, true, 'vua-phai', 'hoi-hop', 'con-nguoi', 'tim', 790,
    ['nhip tim', 'heartbeat', 'hoi hop', 'lo lang', 'loop'],
    'Nhịp tim đập thình thịch đều đặn tạo tâm lý hồi hộp cho cảnh công bố hoặc chờ đợi.'],
  ['SFX-173', 56, 'Trống dồn kịch tính', 'Dramatic Drums', 7, false, 'manh-me', 'kich-tinh', 'studio', 'dien-anh', 720,
    ['trong don', 'dramatic drums', 'kich tinh', 'hanh dong'],
    'Nhịp trống dồn dập kết thúc bằng cú đập mạnh cho màn đếm ngược hoặc đối đầu.'],
  ['SFX-174', 57, 'Còi báo nguy hiểm', 'Danger Alert', 7, false, 'manh-me', 'kich-tinh', 'studio', 'chuong', 710,
    ['canh bao', 'danger alert', 'nguy hiem', 'bao dong'],
    'Hồi còi cảnh báo khẩn cấp dùng nhắc nhở rủi ro, lừa đảo hoặc tình huống báo động đỏ.'],
  ['SFX-016', 58, 'Cú đấm mạnh', 'Punch Hit', 7, false, 'manh-me', 'kich-tinh', 'game', 'va-cham', 780,
    ['cu dam', 'punch hit', 'danh nhau', 'hanh dong', 'va cham'],
    'Tiếng va chạm mạnh gọn gàng cho cảnh hành động, đánh võ hoặc tung cú chốt hạ.'],
  ['SFX-024', 59, 'Vỡ kính choáng váng', 'Glass Shatter', 7, false, 'manh-me', 'kich-tinh', 'gia-dinh', 'kinh', 740,
    ['vo kinh', 'glass shatter', 'thuy tinh', 'cao trao'],
    'Tiếng kính vỡ tan tành cực kỳ ấn tượng khi phá vỡ giới hạn hoặc cảnh tan vỡ bất ngờ.'],
  ['SFX-202', 60, 'Chém kiếm sắc bén', 'Sword Slash', 7, false, 'manh-me', 'kich-tinh', 'game', 'vu-khi', 690,
    ['chem kiem', 'sword slash', 'kiem hiep', 'chuyen canh'],
    'Tiếng vung kiếm xé gió kèm ánh thép cho video hành động, cổ trang hoặc cắt khung hình.'],
  ['SFX-200', 61, 'Tiếng súng nổ', 'Gunshot', 7, false, 'manh-me', 'kich-tinh', 'game', 'vu-khi', 680,
    ['sung no', 'gunshot', 'hanh dong', 'game'],
    'Tiếng nổ súng gọn dứt khoát dùng cho phim hành động ngắn và video highlight game.'],
  ['SFX-183', 62, 'Cửa kẽo kẹt ma mị', 'Creaking Door', 7, false, 'vua-phai', 'rung-ron', 'gia-dinh', 'cua', 760,
    ['cua keo ket', 'creaking door', 'kinh di', 'nha hoang'],
    'Âm thanh bản lề cửa cũ kẽo kẹt tạo bầu không khí rùng rợn cho truyện ma & kinh dị.'],
  ['SFX-188', 63, 'Chuông nhà thờ u ám', 'Dark Bell Toll', 7, false, 'manh-me', 'rung-ron', 'kinh-di', 'chuong', 670,
    ['chuong u am', 'dark bell', 'kinh di', 'nua dem'],
    'Hồi chuông trầm vang dài rợn người mở đầu video kể chuyện tâm linh hoặc kỳ bí.'],
  ['SFX-190', 64, 'Giật mình Jumpscare', 'Horror Stinger', 7, false, 'manh-me', 'rung-ron', 'kinh-di', 'va-cham', 700,
    ['jumpscare', 'horror stinger', 'giat minh', 'hu doa'],
    'Cú đập kim loại rùng rợn gây giật mình tức thì ở khoảnh khắc cao trào kinh dị.'],

  // === NHÓM 8: THIÊN NHIÊN, ĐỜI SỐNG & BẤT ĐỘNG SẢN (10 ÂM FOLEY THỰC TẾ) ===
  ['SFX-063', 65, 'Sấm rền bão tố', 'Thunder Clap', 8, false, 'manh-me', 'kich-tinh', 'thien-nhien', 'gio', 730,
    ['sam set', 'thunder', 'mua bao', 'kich tinh'],
    'Tiếng sét đánh kèm sấm rền vang dội tạo kịch tính cho cảnh ngoài trời hoặc biến cố lớn.'],
  ['SFX-067', 66, 'Sóng biển rì rào', 'Ocean Waves Loop', 8, true, 'vua-phai', 'thu-gian', 'thien-nhien', 'nuoc', 710,
    ['song bien', 'ocean waves', 'du lich', 'healing', 'loop'],
    'Tiếng sóng biển vỗ bờ nhịp nhàng lý tưởng cho video du lịch, nghỉ dưỡng và bất động sản biển.'],
  ['SFX-076', 67, 'Chim hót buổi sáng', 'Morning Birds', 8, false, 'nhe-nhang', 'thu-gian', 'thien-nhien', 'dong-vat', 750,
    ['chim hot', 'birds singing', 'buoi sang', 'bat dong san', 'sinh thai'],
    'Tiếng chim hót trong trẻo dùng mở đầu vlog buổi sáng hoặc giới thiệu khu đô thị xanh.'],
  ['SFX-086', 68, 'Tiếng dế đêm yên tĩnh', 'Night Crickets Loop', 8, true, 'nhe-nhang', 'thu-gian', 'thien-nhien', 'dong-vat', 680,
    ['de keu', 'crickets', 'ban dem', 'nua dem', 'yen tinh', 'loop'],
    'Không gian đêm khuya yên ắng với tiếng dế kêu râm ran, tạo chiều sâu cho cảnh đêm.'],
  ['SFX-106', 69, 'Mở cửa bước vào phòng', 'Door Opening', 8, false, 'nhe-nhang', 'tu-nhien', 'gia-dinh', 'cua', 800,
    ['mo cua', 'door opening', 'can phong', 'home tour', 'bat dong san'],
    'Tiếng vặn tay nắm mở cửa vào căn phòng quen thuộc trong storytelling & review nhà.'],
  ['SFX-020', 70, 'Đóng sầm cửa mạnh', 'Door Slam', 8, false, 'manh-me', 'kich-tinh', 'gia-dinh', 'cua', 720,
    ['dong cua', 'door slam', 'dap cua', 'gian du'],
    'Tiếng đóng cửa dứt khoát biểu thị sự tức giận, kết thúc tranh cãi hoặc rời đi đột ngột.'],
  ['SFX-118', 71, 'Chuông cửa Ding Dong', 'Doorbell Ding Dong', 8, false, 'vua-phai', 'tu-nhien', 'gia-dinh', 'chuong', 740,
    ['chuong cua', 'doorbell', 'ding dong', 'khach den'],
    'Âm thanh chuông cửa hai nốt ấm áp báo hiệu có khách hoặc giao hàng tới nhà.'],
  ['SFX-108', 72, 'Tiếng bước chân', 'Footsteps', 8, true, 'nhe-nhang', 'tu-nhien', 'gia-dinh', 'buoc-chan', 690,
    ['buoc chan', 'footsteps', 'di bo', 'trong nha', 'loop'],
    'Nhịp bước chân rõ ràng dùng lồng tiếng cảnh nhân vật tiến lại gần hoặc tham quan căn hộ.'],
  ['SFX-094', 73, 'Còi xe ô tô', 'Car Horn', 8, false, 'manh-me', 'tu-nhien', 'thanh-pho', 'xe', 650,
    ['coi xe', 'car horn', 'o to', 'duong pho', 'giao thong'],
    'Tiếng bấm còi ô tô đặc trưng cho cảnh giao thông đường phố và tình huống vội vã.'],
  ['SFX-267', 74, 'Phanh xe gấp kít lốp', 'Emergency Brake', 8, false, 'manh-me', 'kich-tinh', 'thanh-pho', 'xe', 670,
    ['phanh gap', 'tire skid', 'dung dot ngot', 'quay xe'],
    'Tiếng rít bánh xe thắng gấp rất hay dùng làm hiệu ứng dừng đột ngột hoặc bất ngờ.'],

  // === NHÓM 9: NHẠC NỀN LẶP LIỀN MẠCH LOOP (6 BÀI NỀN PHỔ BIẾN NHẤT) ===
  ['SFX-274', 75, 'Nhạc nền Lo-fi Thư giãn', 'Relaxing Lo-fi Loop', 9, true, 'nhe-nhang', 'thu-gian', 'studio', 'nhac-nen', 880,
    ['lofi', 'thu gian', 'chill', 'vlog', 'hoc tap', 'nhac nen', 'loop'],
    'Hợp âm Lo-fi êm dịu lặp vô tận dành cho video tâm sự, vlog đời thường và giáo dục.'],
  ['SFX-273', 76, 'Nhạc nền Vui tươi Vlog', 'Happy Vlog Loop', 9, true, 'vua-phai', 'vui-nhon', 'studio', 'nhac-nen', 840,
    ['nhac nen vui', 'happy loop', 'vlog', 'du lich', 'tiktok', 'loop'],
    'Giai điệu tươi sáng tích cực giúp giữ nhịp vui vẻ cho video review, mẹ và bé, du lịch.'],
  ['SFX-272', 77, 'Nhạc nền Công nghệ AI', 'Technology AI Loop', 9, true, 'vua-phai', 'chuyen-nghiep', 'studio', 'nhac-nen', 810,
    ['cong nghe', 'tech loop', 'ai', 'hien dai', 'huong dan', 'loop'],
    'Nhạc nền điện tử sạch sẽ chuyên biệt cho video AI, phần mềm, hướng dẫn kỹ thuật số.'],
  ['SFX-278', 78, 'Nhạc nền Quảng cáo & Doanh nghiệp', 'Corporate Ads Loop', 9, true, 'vua-phai', 'chuyen-nghiep', 'van-phong', 'nhac-nen', 790,
    ['doanh nghiep', 'quang cao', 'corporate', 'bat dong san', 'tvc', 'loop'],
    'Nhịp điệu chuyên nghiệp, đáng tin cậy cho TVC bán hàng, giới thiệu doanh nghiệp & dự án.'],
  ['SFX-275', 79, 'Nhạc nền Hồi hộp Trinh thám', 'Suspense Thriller Loop', 9, true, 'vua-phai', 'hoi-hop', 'kinh-di', 'nhac-nen', 770,
    ['hoi hop', 'kinh di', 'suspense', 'trinh tham', 'ke chuyen', 'loop'],
    'Âm trầm căng thẳng lặp liên tục giữ chân người xem ở những đoạn phân tích bí ẩn, kinh dị.'],
  ['SFX-271', 80, 'Nhạc nền Game 8-Bit', '8-Bit Retro Loop', 9, true, 'vua-phai', 'vui-nhon', 'game', 'nhac-nen', 730,
    ['8-bit', 'game', 'retro', 'chiptune', 'hoat hinh', 'loop'],
    'Nhạc nền Arcade 8-bit vui nhộn cho clip gaming, thử thách và hoạt hình hài hước.'],
];

function inferVideoStyles(cat: Exclude<SoundCategorySlug, 'all'>, isLoop: boolean): string[] {
  const s = new Set<string>(['youtube', 'tiktok']);
  if (cat === 'thinh-hanh' || cat === 'luot-chuyen-canh' || cat === 'kinh-doanh') s.add('quang-cao');
  if (cat === 'asmr') s.add('tiktok');
  if (cat === 'cong-nghe-ui' || cat === 'luot-chuyen-canh' || cat === 'nhac-nen-loop') s.add('ai');
  if (cat === 'dien-anh-kinh-di') s.add('phim-ngan');
  if (cat === 'hai-huoc-meme') s.add('hoat-hinh');
  if (cat === 'thien-nhien-doi-song') s.add('bat-dong-san');
  if (cat === 'cong-nghe-ui' || cat === 'nhac-nen-loop' || isLoop) s.add('giao-duc');
  return Array.from(s);
}

export function buildInitial300Catalog(): SoundEffectItem[] {
  const groupMap = new Map(SOUND_GROUPS.map((g) => [g.groupNumber, g]));
  const baseDate = '2026-10-15T08:00:00.000Z';

  return CURATED_HIGH_USAGE_SFX.map((entry) => {
    const [
      id,
      orderIndex,
      name,
      englishName,
      groupNumber,
      isLoop,
      intensity,
      mood,
      contextSetting,
      soundObject,
      downloads,
      extraTags,
      description,
    ] = entry;

    const group = groupMap.get(groupNumber)!;
    const catTab = CATEGORY_TABS.find((c) => c.slug === group.category)!;
    const manifest = SAMPLE_MANIFEST[id];
    const hasAudio = Boolean(manifest);

    const favorites = Math.max(12, Math.round(downloads * 0.28));
    const plays = downloads * 4 + favorites * 2;

    const tags = Array.from(
      new Set([
        name.toLowerCase(),
        englishName.toLowerCase(),
        group.name.toLowerCase(),
        group.englishName.toLowerCase(),
        ...extraTags.map((t) => t.toLowerCase()),
      ])
    );

    const createdDate = new Date(Date.parse(baseDate) + orderIndex * 3600_000).toISOString();

    return {
      id,
      orderIndex,
      name,
      englishName,
      category: group.category,
      categoryLabel: catTab.label,
      subcategory: group.name,
      groupNumber,
      description,
      tags,
      durationSeconds: hasAudio ? manifest.durationSeconds : null,
      audioUrl: hasAudio ? `/api/sfx/stream/${id}` : null,
      storagePath: hasAudio ? manifest.filename : null,
      format: hasAudio ? manifest.format : 'MP3',
      fileSize: hasAudio ? manifest.fileSize : 0,
      mimeType: hasAudio ? manifest.mimeType : 'audio/mpeg',
      isLoop,
      license: 'CC0 - Miễn phí thương mại (Học Làm Online Original)',
      sourceName: 'CapCut-Style Curated Pack • HocLamOnline Original CC0',
      downloads,
      favorites,
      plays,
      status: hasAudio ? 'public' : 'hidden',
      mood,
      contextSetting,
      soundObject,
      intensity,
      videoStyles: inferVideoStyles(group.category, isLoop),
      waveformPeaks: hasAudio ? manifest.waveformPeaks : Array.from({ length: 48 }, () => 35),
      createdAt: createdDate,
      updatedAt: createdDate,
    };
  });
}
