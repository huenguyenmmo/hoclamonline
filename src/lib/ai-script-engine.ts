export interface ScriptContext {
  product: string;
  duration: number;
  isDefaultDuration: boolean;
  style: string;
  openingStyle: 'curious_question' | 'funny_situation' | 'shocking_fact' | 'default';
  characters: string;
  setting: string;
  goal: string;
  sellingPoints: string[];
  hasCta: boolean;
  ctaType: 'order' | 'buy' | 'engage' | 'default';
  softSell: boolean;
  extraRequests: string[];
  rawHistory: string[];
}

export function parseUserInput(rawInput: string, previousContext?: ScriptContext | null): ScriptContext {
  const ctx: ScriptContext = previousContext
    ? {
        ...previousContext,
        sellingPoints: [...previousContext.sellingPoints],
        extraRequests: [...previousContext.extraRequests],
        rawHistory: [...previousContext.rawHistory, rawInput.trim()],
      }
    : {
        product: '',
        duration: 30,
        isDefaultDuration: true,
        style: '',
        openingStyle: 'default',
        characters: '',
        setting: '',
        goal: '',
        sellingPoints: [],
        hasCta: false,
        ctaType: 'default',
        softSell: false,
        extraRequests: [],
        rawHistory: [rawInput.trim()],
      };

  const text = rawInput.trim();

  // 1. Trích xuất thời lượng chính xác (Ưu tiên cao nhất)
  const durMatch = text.match(/(\d+)\s*(?:s\b|giây|sec|second)/i);
  if (durMatch) {
    const parsedDur = parseInt(durMatch[1], 10);
    if (parsedDur > 0) {
      ctx.duration = parsedDur;
      ctx.isDefaultDuration = false;
    }
  }

  // 2. Trích xuất kiểu mở đầu (Hook) & phong cách nội dung
  if (/câu hỏi gây tò mò|câu hỏi tò mò|hỏi gây tò mò/i.test(text)) {
    ctx.openingStyle = 'curious_question';
    ctx.extraRequests.push('Mở đầu bằng câu hỏi gây tò mò');
  } else if (/mở đầu bằng tình huống hài hước|tình huống hài hước/i.test(text)) {
    ctx.openingStyle = 'funny_situation';
    ctx.extraRequests.push('Mở đầu bằng tình huống hài hước');
  }

  if (/hài hước|vui nhộn|dí dỏm|hài\b/i.test(text)) {
    ctx.style = 'Hài hước, vui nhộn, lôi cuốn';
    if (ctx.openingStyle === 'default') ctx.openingStyle = 'funny_situation';
  }
  if (/gần gũi|đời thường|chân thật|chân thực|không quảng cáo quá lộ liễu/i.test(text)) {
    const isSoft = /không quảng cáo quá lộ liễu/i.test(text);
    if (isSoft) ctx.softSell = true;
    ctx.style = isSoft
      ? 'Giọng kể gần gũi, chân thực, chia sẻ tự nhiên (không quảng cáo lộ liễu)'
      : 'Gần gũi, đời thường, chân thực';
  } else if (/chuyên gia|uy tín|khoa học|chuyên sâu/i.test(text)) {
    ctx.style = 'Chuyên gia, phân tích chuyên sâu đáng tin cậy';
  } else if (/tò mò|bí ẩn|kịch tính/i.test(text) && !ctx.style) {
    ctx.style = 'Gây tò mò, kịch tính, giữ chân người xem';
  } else if (!ctx.style) {
    ctx.style = 'Sinh động, tự nhiên, thu hút người xem';
  }

  // 3. Trích xuất nhân vật
  const charMatch = text.match(/nhân vật\s*(?:là|:)?\s*(?:một\s*)?([^,\.;]+)/i);
  if (charMatch) {
    ctx.characters = charMatch[1].trim();
  } else if (/người mẹ|mẹ đang nấu|mẹ con|bà mẹ/i.test(text)) {
    ctx.characters = 'Người mẹ chu đáo và con nhỏ / gia đình';
  } else if (/con đòi ăn/i.test(text)) {
    ctx.characters = ctx.characters && /mẹ/i.test(ctx.characters)
      ? ctx.characters
      : 'Người mẹ và con nhỏ đòi ăn khuya';
  } else if (/sinh viên|học sinh/i.test(text)) {
    ctx.characters = 'Bạn sinh viên trẻ trung, năng động';
  } else if (/dân văn phòng|công sở/i.test(text)) {
    ctx.characters = 'Nhân viên văn phòng bận rộn';
  } else if (!ctx.characters) {
    ctx.characters = 'Người kể chuyện / Người trải nghiệm thực tế';
  }

  // 4. Trích xuất bối cảnh & tình huống bổ sung
  if (/nửa đêm|đêm khuya|ăn khuya/i.test(text)) {
    ctx.setting = 'Gian bếp gia đình ấm cúng vào lúc nửa đêm';
    if (!ctx.extraRequests.some(r => r.includes('nửa đêm'))) {
      ctx.extraRequests.push('Tình huống con đòi ăn / đói bụng lúc nửa đêm');
    }
  } else if (/con đòi ăn/i.test(text)) {
    if (!ctx.setting) ctx.setting = 'Không gian bếp gia đình ấm cúng';
    if (!ctx.extraRequests.some(r => r.includes('con đòi ăn'))) {
      ctx.extraRequests.push('Tình huống con đòi ăn');
    }
  } else if (/nấu ăn cho gia đình|nấu ăn cho con|gian bếp|đang nấu ăn/i.test(text)) {
    ctx.setting = 'Gian bếp gia đình ấm cúng, gần gũi';
    if (!ctx.extraRequests.some(r => r.includes('nấu ăn'))) {
      ctx.extraRequests.push('Nhân vật đang nấu ăn cho gia đình / con');
    }
  } else {
    const settingMatch = text.match(/bối cảnh\s*(?:là|tại|ở)?\s*([^,\.;]+)/i);
    if (settingMatch) {
      ctx.setting = settingMatch[1].trim();
    }
  }

  // 5. Trích xuất mục tiêu & CTA
  if (/cta|kêu gọi|đặt hàng|mua hàng|chốt đơn|giỏ hàng/i.test(text)) {
    ctx.hasCta = true;
    if (/đặt hàng/i.test(text)) ctx.ctaType = 'order';
    else if (/mua hàng/i.test(text)) ctx.ctaType = 'buy';
    ctx.goal = 'Bán hàng chuyển đổi cao, kết thúc bằng lời kêu gọi đặt/mua hàng rõ ràng';
  } else if (/bán hàng/i.test(text)) {
    ctx.hasCta = true;
    ctx.goal = 'Video bán hàng thu hút khách hàng và thúc đẩy chuyển đổi';
  } else if (ctx.softSell) {
    ctx.goal = 'Kể chuyện tự nhiên, tạo thiện cảm và tin tưởng mà không quảng cáo phô trương';
  } else if (/giới thiệu sản phẩm/i.test(text)) {
    ctx.goal = 'Giới thiệu sản phẩm nổi bật, khơi gợi nhu cầu tự nhiên';
  } else if (!ctx.goal) {
    ctx.goal = 'Thu hút sự chú ý, truyền tải giá trị và giữ chân người xem trọn vẹn';
  }

  // 6. Trích xuất điểm nổi bật sản phẩm (Selling points)
  const highlightMatch = text.match(/(?:nhấn mạnh|nổi bật|ưu điểm|lợi ích)\s+([^,\.;]+)/i);
  if (highlightMatch) {
    const point = highlightMatch[1].trim();
    if (point && !ctx.sellingPoints.includes(point)) {
      ctx.sellingPoints.push(point);
    }
  }

  // 7. Trích xuất sạch tên sản phẩm / chủ đề (loại bỏ thời lượng và từ khóa lệnh)
  const isModificationTurn = Boolean(
    previousContext &&
      previousContext.product &&
      /^(?:thêm|bổ sung|đổi|chỉnh|sửa|cập nhật|thay|bỏ|giữ|kết thúc|mở đầu|nhấn mạnh|cho thêm)/i.test(text)
  );

  if (!isModificationTurn) {
    let cleanText = text;
    // Loại bỏ cụm thời lượng
    cleanText = cleanText.replace(/(?:với\s+)?thời lượng\s*(?:là|:)?\s*\d+\s*(?:s\b|giây|sec|second)?/gi, '');
    cleanText = cleanText.replace(/\b\d+\s*(?:s\b|giây|sec|second)/gi, '');
    // Loại bỏ động từ mệnh lệnh mở đầu
    cleanText = cleanText.replace(
      /^(?:hãy\s+)?(?:tạo|viết|làm|lên)\s+(?:giúp\s+tôi\s+)?(?:một\s+)?(?:video|kịch bản(?:\s+video)?(?:\s+ngắn)?)\s*(?:bán hàng|giới thiệu|quảng cáo|viral)?\s*(?:về|cho|sản phẩm)?\s*/gi,
      ''
    );

    const segments = cleanText.split(/[,;.]/).map(s => s.trim()).filter(Boolean);
    for (const seg of segments) {
      // Bỏ qua các mệnh đề mô tả thuộc tính phụ
      if (
        /^(?:phong cách|nhân vật|bối cảnh|mục tiêu|giọng|mở đầu|kết thúc|nhấn mạnh|có cta|thêm|bổ sung|không quảng cáo)/i.test(seg)
      ) {
        continue;
      }
      const stripped = seg
        .replace(/^(?:giới thiệu|bán hàng|về|cho)\s+/i, '')
        .replace(/\s*(?:thời lượng|phong cách|nhân vật|bối cảnh|mở đầu|kết thúc|nhấn mạnh|có cta).*$/i, '')
        .trim();

      if (stripped && stripped.toLowerCase() !== 'sản phẩm') {
        // Viết hoa chữ cái đầu cho đẹp nếu toàn bộ là chữ thường
        ctx.product = stripped.charAt(0).toUpperCase() + stripped.slice(1);
        break;
      } else if (stripped.toLowerCase() === 'sản phẩm' && !ctx.product) {
        ctx.product = 'Sản phẩm nổi bật';
      }
    }

    if (!ctx.product) {
      if (/nấu ăn cho gia đình|nấu ăn cho con/i.test(text)) {
        ctx.product = 'Món ngon gia đình / Bữa ăn ấm cúng';
      } else {
        ctx.product = 'Sản phẩm / Chủ đề theo yêu cầu';
      }
    }
  }

  return ctx;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function computeSceneLayout(totalSec: number, hasCta: boolean): { durations: number[]; roles: string[] } {
  if (totalSec <= 10) {
    const h = Math.min(2, Math.max(1, Math.floor(totalSec * 0.25)));
    const c = Math.min(3, Math.max(1, Math.floor(totalSec * 0.3)));
    const b = totalSec - h - c;
    return { durations: [h, b, c], roles: ['hook', 'solution', 'cta'] };
  }

  if (totalSec <= 20) {
    // Ví dụ: 15s -> 3s (Hook) + 4s (Tình huống) + 5s (Giải pháp/Trải nghiệm) + 3s (CTA)
    const h = 3;
    const c = hasCta ? 4 : 3;
    const rem = totalSec - h - c;
    const s1 = Math.floor(rem * 0.45);
    const s2 = rem - s1;
    return { durations: [h, s1, s2, c], roles: ['hook', 'situation', 'solution', 'cta'] };
  }

  if (totalSec <= 35) {
    // Ví dụ: 30s -> [3, 6, 7, 9, 5] = 30s
    const h = 3;
    const c = hasCta ? 5 : 4;
    const rem = totalSec - h - c;
    const s1 = Math.max(4, Math.floor(rem * 0.27));
    const s2 = Math.max(5, Math.floor(rem * 0.32));
    const s3 = rem - s1 - s2;
    return { durations: [h, s1, s2, s3, c], roles: ['hook', 'situation', 'solution', 'highlight', 'cta'] };
  }

  if (totalSec <= 50) {
    // Ví dụ: 45s -> [3, 8, 11, 10, 7, 6] = 45s
    const h = 3;
    const c = hasCta ? 6 : 5;
    const rem = totalSec - h - c;
    const s1 = Math.floor(rem * 0.22);
    const s2 = Math.floor(rem * 0.28);
    const s3 = Math.floor(rem * 0.28);
    const s4 = rem - s1 - s2 - s3;
    return { durations: [h, s1, s2, s3, s4, c], roles: ['hook', 'situation', 'twist', 'solution', 'highlight', 'cta'] };
  }

  if (totalSec <= 75) {
    // Ví dụ: 60s -> [3, 9, 12, 15, 14, 7] = 60s
    const h = 3;
    const c = hasCta ? 7 : 6;
    const rem = totalSec - h - c;
    const s1 = Math.floor(rem * 0.18);
    const s2 = Math.floor(rem * 0.24);
    const s3 = Math.floor(rem * 0.30);
    const s4 = rem - s1 - s2 - s3;
    return { durations: [h, s1, s2, s3, s4, c], roles: ['hook', 'situation', 'twist', 'solution', 'highlight', 'cta'] };
  }

  // > 75s (90s, 120s...)
  const h = 4;
  const c = 8;
  const rem = totalSec - h - c;
  const s1 = Math.floor(rem * 0.15);
  const s2 = Math.floor(rem * 0.18);
  const s3 = Math.floor(rem * 0.24);
  const s4 = Math.floor(rem * 0.23);
  const s5 = rem - s1 - s2 - s3 - s4;
  return {
    durations: [h, s1, s2, s3, s4, s5, c],
    roles: ['hook', 'situation', 'twist', 'solution', 'demonstration', 'highlight', 'cta'],
  };
}

export function generateAiShortVideoScript(
  rawInput: string,
  previousContext?: ScriptContext | null
): {
  script: string;
  context: ScriptContext;
} {
  const ctx = parseUserInput(rawInput, previousContext);

  const product = ctx.product || 'Sản phẩm theo yêu cầu';
  const totalSec = ctx.duration || 30;
  const style = ctx.style;
  const characters = ctx.characters;
  const setting = ctx.setting || 'Không gian đời thường chân thực, ánh sáng tự nhiên';
  const goal = ctx.goal;
  const hasCta = ctx.hasCta;
  const isDefault = ctx.isDefaultDuration;
  const sellingPointsText = ctx.sellingPoints.join(', ');

  // Nhận diện nhóm chủ đề thông minh để sinh lời thoại tự nhiên
  const isNoodleOrOmachi = /mì|omachi|hảo hảo|phở|bún/i.test(product);
  const isFood = isNoodleOrOmachi || /bánh|ăn|uống|cà phê|trà|nấu|đồ ăn|món/i.test(product) || /nấu ăn|đòi ăn/i.test(ctx.rawHistory.join(' '));
  const isMomOrChild = /mẹ|con/i.test(characters) || ctx.extraRequests.some(r => /mẹ|con/i.test(r));
  const isMidnight = /nửa đêm|khuya/i.test(setting) || ctx.extraRequests.some(r => /nửa đêm/i.test(r));
  const isHumor = ctx.openingStyle === 'funny_situation' || /hài|vui/i.test(style);
  const isCurious = ctx.openingStyle === 'curious_question';

  // Đối tượng người xem phù hợp ngữ cảnh
  let targetAudience = 'Người dùng trẻ, người bận rộn yêu thích sự tiện lợi và chất lượng';
  if (isMomOrChild) {
    targetAudience = 'Các bậc phụ huynh, người nội trợ và gia đình có con nhỏ';
  } else if (/sinh viên/i.test(characters)) {
    targetAudience = 'Học sinh, sinh viên và giới trẻ năng động';
  } else if (/văn phòng/i.test(characters)) {
    targetAudience = 'Nhân viên văn phòng bận rộn, ít thời gian chuẩn bị';
  }

  // Tạo Hook 3s đầu bám sát 100% mô tả
  let hookDialogue = '';
  let hookImg = '';
  let hookAction = '';
  let hookText = '';

  if (isMidnight && isMomOrChild) {
    hookImg = `Đồng hồ chỉ 00:00 tối, ${characters} đứng trong gian bếp ánh đèn vàng ấm`;
    hookAction = `Con nhỏ ôm bụng phụng phịu chạy lại lay tay mẹ, người mẹ giật mình nhìn gói ${product} trên kệ`;
    hookDialogue = `12 giờ đêm rồi mà con vẫn mè nheo đòi ăn ngon, giải cứu mẹ thế nào với ${product} đây?!`;
    hookText = '12H ĐÊM CON ĐÒI ĂN NGON THÌ SAO?!';
  } else if (isCurious) {
    hookImg = `Cận cảnh ${product} trong khung hình đời thường gần gũi, góc quay tự nhiên`;
    hookAction = `${characters} nhìn thẳng vào ống kính với ánh mắt tò mò, nhẹ nhàng cầm sản phẩm lên`;
    hookDialogue = `Bạn có bao giờ thắc mắc vì sao mọi người lại âm thầm chọn ${product} thay vì hàng loạt lựa chọn khác không?`;
    hookText = `VÌ SAO ${product.toUpperCase()} ĐƯỢC TIN DÙNG?`;
  } else if (isHumor && isMomOrChild) {
    hookImg = `Biểu cảm hốt hoảng hài hước của ${characters} giữa căn bếp`;
    hookAction = `Người mẹ giả vờ vò đầu bứt tai vì bí ý tưởng nấu ăn, bất ngờ quay sang nháy mắt giới thiệu ${product}`;
    hookDialogue = `Cảnh báo: Đừng để cả nhà thử ${product} nếu bạn không muốn ngày nào cũng bị réo tên nấu thêm!`;
    hookText = 'NẤU 1 LẦN LÀ GHIỀN CẢ NHÀ!';
  } else if (isHumor && isFood) {
    hookImg = `Cận cảnh mở gói/thưởng thức ${product}, khói thơm bốc nghi ngút, mắt nhân vật trợn tròn hài hước`;
    hookAction = `${characters} lén lút định ăn một mình nhưng bị phát hiện ngay từ giây đầu tiên`;
    hookDialogue = `Đừng bao giờ ăn ${product} lúc vắng người nếu bạn không muốn mùi thơm làm cả nhà thức giấc!`;
    hookText = `MÙI THƠM KHÓ CƯỠNG TỪ ${product.toUpperCase()}!`;
  } else if (isHumor) {
    hookImg = `Biểu cảm "đứng hình mất 5 giây" hài hước của nhân vật khi nhìn thấy ${product}`;
    hookAction = `Nhân vật che màn hình giả vờ bất ngờ rồi bật cười chỉ vào ${product}`;
    hookDialogue = `Khoan đã! Đừng lướt qua nếu bạn chưa thử ${product}, coi chừng mê luôn không lối thoát đấy!`;
    hookText = `KHOAN LƯỚT! XEM NGAY ${product.toUpperCase()}`;
  } else {
    hookImg = `Góc máy cận cảnh sắc nét làm nổi bật ${product}`;
    hookAction = `${characters} cầm ${product} đưa về phía camera với thái độ tự tin, chân thành`;
    hookDialogue = `Nếu bạn đang tìm kiếm giải pháp chất lượng với ${product}, đừng bỏ lỡ 3 giây quan trọng ngay sau đây!`;
    hookText = `KHÁM PHÁ NGAY: ${product.toUpperCase()}`;
  }

  // Tính phân bổ cảnh chuẩn xác 100% theo totalSec
  const { durations, roles } = computeSceneLayout(totalSec, hasCta);

  let currentTime = 0;
  const scenesText: string[] = [];

  for (let idx = 0; idx < durations.length; idx++) {
    const dur = durations[idx];
    const role = roles[idx];
    const startT = formatTime(currentTime);
    const endT = formatTime(currentTime + dur);
    currentTime += dur;

    let sImg = '';
    let sContext = setting;
    let sAction = '';
    let sDialogue = '';
    let sScreenText = '';
    let sSound = '';

    if (role === 'hook') {
      sImg = hookImg;
      sContext = setting;
      sAction = hookAction;
      sDialogue = `"${hookDialogue}"`;
      sScreenText = hookText;
      sSound = isHumor
        ? 'Âm thanh Pop/Whoosh bất ngờ + hiệu ứng giật gân hài hước'
        : 'Tiếng Ting nhẹ nhàng + nhạc nền tự nhiên thu hút';
    } else if (role === 'situation') {
      if (isMidnight && isMomOrChild) {
        sImg = `Mẹ mở tủ thấy không còn đồ ăn vặt nào khác, con nhỏ xoa bụng nũng nịu bên cạnh`;
        sContext = 'Gian bếp gia đình lúc nửa đêm yên tĩnh';
        sAction = `Mẹ phát hiện hộp/gói ${product} trên kệ bếp, hai mẹ con nhìn nhau cười tít mắt`;
        sDialogue = `"Đêm hôm khuya khoắt, nấu nướng lỉnh kỉnh thì mất thời gian mà nhịn đói lại thương con. May mà lúc nào trong bếp cũng thủ sẵn ${product}!"`;
        sScreenText = 'CỨU TINH ĐÊM KHUYA CỰC NHANH';
        sSound = 'Tiếng bụng réo hoạt hình vui nhộn + nhạc nền ấm áp';
      } else if (isMomOrChild) {
        sImg = `${characters} đang chuẩn bị bữa ăn ấm cúng cho gia đình`;
        sContext = 'Gian bếp gia đình ngập tràn ánh sáng tự nhiên';
        sAction = `Mẹ tất bật kiểm tra nguyên liệu, muốn nấu món gì vừa nhanh vừa hợp khẩu vị cả nhà`;
        sDialogue = `"Làm sao để vừa nấu nhanh cho gia đình, vừa đảm bảo thơm ngon chuẩn vị để con tấm tắc khen ngon?"`;
        sScreenText = 'BỮA NGON CHUẨN VỊ CHO CẢ NHÀ';
        sSound = 'Tiếng dụng cụ bếp nhẹ nhàng + giai điệu gia đình tươi vui';
      } else if (ctx.softSell) {
        sImg = `${characters} sử dụng ${product} trong sinh hoạt đời thường hàng ngày`;
        sContext = setting;
        sAction = `Nhân vật chia sẻ nhẹ nhàng về trải nghiệm thực tế trước đây khi tìm một giải pháp phù hợp`;
        sDialogue = `"Trước đây mình cũng đắn đo nhiều vì sợ tốn thời gian hay không đúng ý, cho đến khi vô tình trải nghiệm ${product}..."`;
        sScreenText = 'CHIA SẺ THẬT TỪ TRẢI NGHIỆM';
        sSound = 'Nhạc Acoustic dịu nhẹ, giọng kể thủ thỉ gần gũi';
      } else if (isHumor) {
        sImg = `${characters} gặp tình huống dở khóc dở cười khi loay hoay tìm giải pháp`;
        sContext = setting;
        sAction = `Vò đầu bứt tai biểu cảm "bó tay chấm com", bỗng nhiên lóe sáng ý tưởng với ${product}`;
        sDialogue = `"Cơn thèm ập tới bất thình lình, đứng đợi cả tiếng thì chịu sao thấu, phải có tuyệt chiêu riêng mới được!"`;
        sScreenText = 'TÌNH HUỐNG DỞ KHÓC DỞ CƯỜI';
        sSound = 'Hiệu ứng vỗ trán vui nhộn + nhạc tiết tấu nhộn nhịp';
      } else {
        sImg = `Phản ánh chân thực vấn đề hoặc nhu cầu thực tế của người xem liên quan đến ${product}`;
        sContext = setting;
        sAction = `${characters} chỉ ra những bất tiện thường gặp khi chưa dùng đúng sản phẩm`;
        sDialogue = `"Rất nhiều người bỏ ra không ít chi phí nhưng vẫn chưa ưng ý vì chưa tìm được sản phẩm thực sự chất lượng."`;
        sScreenText = 'VẤN ĐỀ BẠN THƯỜNG GẶP PHẢI?';
        sSound = 'Nhạc nền hiện đại, tiết tấu vừa phải tạo sự đồng cảm';
      }
    } else if (role === 'twist') {
      sImg = `Cú chuyển cảnh bất ngờ hé lộ điểm khác biệt rõ rệt của ${product}`;
      sContext = setting;
      sAction = `${characters} mở hộp/thử nghiệm trực tiếp trước ống kính để kiểm chứng chất lượng`;
      sDialogue = sellingPointsText
        ? `"Điểm ăn tiền nhất khiến mình ấn tượng chính là ${sellingPointsText} — nhìn qua là thấy sự khác biệt ngay!"`
        : `"Đừng nhìn vẻ ngoài đơn giản mà đánh giá thấp, trải nghiệm bên trong của ${product} mới thực sự bất ngờ!"`;
      sScreenText = 'BẤT NGỜ NGAY LẦN ĐẦU TRẢI NGHIỆM';
      sSound = 'Tiếng Whoosh chuyển cảnh mượt mà + hiệu ứng Sparkle';
    } else if (role === 'solution') {
      if (isNoodleOrOmachi) {
        const highlight = sellingPointsText || 'sợi mì dai mướt và nước súp đậm đà';
        sImg = `Cận cảnh chế nước sôi vào tô ${product}, từng sợi mì nở đều quyện cùng ${highlight}`;
        sContext = isMomOrChild ? 'Gian bếp gia đình ấm áp' : setting;
        sAction = `${isMomOrChild ? 'Người mẹ' : 'Nhân vật'} thoăn thoắt gắp đũa nâng sợi mì nóng hổi bốc khói thơm lừng`;
        sDialogue = `"Chỉ 3 phút chờ đợi! Nhìn xem: ${highlight}, thơm nức mũi khiến ai đi ngang cũng phải nuốt nước miếng!"`;
        sScreenText = highlight.toUpperCase();
        sSound = 'Tiếng nước sôi sùng sục + âm thanh húp mì sảng khoái (SFX Slurp)';
      } else if (isFood) {
        const highlight = sellingPointsText || 'hương vị thơm ngon đậm đà khó cưỡng';
        sImg = `Cận cảnh món ${product} được hoàn thiện hấp dẫn, nóng hổi`;
        sContext = setting;
        sAction = `${characters} thưởng thức từng miếng đầy thỏa mãn, gương mặt rạng rỡ`;
        sDialogue = `"Vừa nhanh gọn lại cực kỳ chất lượng, giữ trọn ${highlight}, ăn một lần là nhớ mãi!"`;
        sScreenText = sellingPointsText ? sellingPointsText.toUpperCase() : 'HƯƠNG VỊ TUYỆT HẢO';
        sSound = 'Âm thanh chế biến lách tách vui tai + nhạc nền phấn khích';
      } else {
        const highlight = sellingPointsText || 'hiệu quả vượt trội và tính tiện lợi tối đa';
        sImg = `Quay cận cảnh chi tiết thiết kế và công năng thực tế của ${product}`;
        sContext = setting;
        sAction = `${characters} thao tác sử dụng ${product} một cách nhẹ nhàng, nhanh chóng`;
        sDialogue = `"Đây chính là giải pháp giúp bạn giải quyết gọn gàng vấn đề nhờ ${highlight} ngay từ lần đầu!"`;
        sScreenText = sellingPointsText ? sellingPointsText.toUpperCase() : `GIẢI PHÁP TỪ ${product.toUpperCase()}`;
        sSound = 'Âm thanh Magic lấp lánh + giai điệu chuyên nghiệp';
      }
    } else if (role === 'demonstration') {
      sImg = `Kiểm chứng độ bền / độ chân thực của ${product} trong điều kiện thực tế`;
      sContext = setting;
      sAction = `${characters} sử dụng và đưa ra góc nhìn cận cảnh so sánh trước - sau`;
      sDialogue = `"Trải nghiệm thực tế mới thấy hết giá trị: mượt mà, chuẩn chỉnh, không hề gây thất vọng chút nào."`;
      sScreenText = 'KIỂM CHỨNG THỰC TẾ 100%';
      sSound = 'Tiếng Ting xác nhận chất lượng + nhịp trống nhẹ';
    } else if (role === 'highlight') {
      if (isMomOrChild) {
        sImg = `Con nhỏ ăn ngon lành giơ ngón tay cái khen ngợi, mẹ mỉm cười hạnh phúc nhìn con`;
        sContext = isMidnight ? 'Bàn ăn nhỏ ấm áp ánh đèn vàng đêm khuya' : 'Bàn ăn gia đình rộn rã tiếng cười';
        sAction = `Mẹ âu yếm xoa đầu con, con gật gù thưởng thức trọn vẹn món ${product}`;
        sDialogue = `"Con ăn ngon lành không sót giọt nào, còn mẹ thì thảnh thơi, nhẹ tênh chẳng phải dọn dẹp cực nhọc!"`;
        sScreenText = 'CẢ NHÀ ĐỀU MÊ • MẸ AN TÂM';
        sSound = 'Tiếng cười trẻ thơ vui vẻ + nhạc nền ấm áp';
      } else if (ctx.softSell) {
        sImg = `${characters} hài lòng sử dụng ${product} như một thói quen quen thuộc`;
        sContext = setting;
        sAction = `Nhân vật mỉm cười tự nhiên, đặt ${product} gọn gàng bên cạnh`;
        sDialogue = `"Đôi khi chọn đúng một món đồ phù hợp lại giúp cuộc sống mỗi ngày trở nên nhẹ nhàng và thú vị hơn rất nhiều."`;
        sScreenText = 'NHẸ NHÀNG MÀ CHẤT LƯỢNG';
        sSound = 'Nhạc nền êm dịu, giữ nhịp cảm xúc tốt';
      } else {
        sImg = `Tổng hợp các điểm mạnh ấn tượng nhất của ${product} bằng text nổi bật trên khung hình`;
        sContext = setting;
        sAction = `${characters} giơ sản phẩm ngang tầm mắt, gật đầu tự tin giới thiệu với người xem`;
        sDialogue = sellingPointsText
          ? `"Chắc chắn ${sellingPointsText} sẽ khiến bạn hài lòng ngay lập tức, xứng đáng có mặt trong nhà bạn!"`
          : `"Vừa tiết kiệm thời gian, vừa đảm bảo trải nghiệm tốt nhất — quá xứng đáng để bạn thử ngay hôm nay!"`;
        sScreenText = 'CHẤT LƯỢNG XỨNG ĐÁNG 10/10';
        sSound = 'Nhạc nền đẩy cao trào nhẹ nhàng trước khi chốt';
      }
    } else if (role === 'cta') {
      if (hasCta) {
        const actionVerb = ctx.ctaType === 'order' ? 'đặt hàng' : ctx.ctaType === 'buy' ? 'mua hàng' : 'đặt mua';
        sImg = `Cận cảnh ${product} rõ nét kèm mũi tên / icon giỏ hàng nổi bật góc trái màn hình`;
        sContext = setting;
        sAction = `${characters} vẫy tay thân thiện, ngón tay chỉ thẳng xuống nút giỏ hàng / đường dẫn đặt mua`;
        sDialogue = `"Đừng chần chừ nữa! Bấm ngay vào giỏ hàng bên dưới để ${actionVerb} ${product} kèm ưu đãi cực tốt hôm nay nhé!"`;
        sScreenText = `🛒 BẤM GIỎ HÀNG ${actionVerb.toUpperCase()} NGAY!`;
        sSound = 'Tiếng Ting chốt đơn đanh giòn + âm thanh thúc giục sôi động';
      } else if (ctx.softSell) {
        sImg = `Khung hình nhẹ nhàng với ${product} và nụ cười thân thiện của nhân vật`;
        sContext = setting;
        sAction = `${characters} khẽ gật đầu chào và trò chuyện cùng khán giả`;
        sDialogue = `"Còn bạn thì sao, bạn đã thử trải nghiệm theo cách này chưa? Chia sẻ cảm nhận dưới bình luận nhé!"`;
        sScreenText = 'CHIA SẺ Ý KIẾN CỦA BẠN NHÉ!';
        sSound = 'Tiếng Ting nhẹ nhàng + nhạc Acoustic fade out mượt mà';
      } else {
        sImg = `Cận cảnh hoàn chỉnh ${product} đầy thu hút`;
        sContext = setting;
        sAction = `${characters} mỉm cười tươi tắn, ra dấu lưu video và theo dõi kênh`;
        sDialogue = `"Lưu ngay video này lại để áp dụng và đừng quên trải nghiệm ngay ${product} nhé!"`;
        sScreenText = 'LƯU VIDEO & TRẢI NGHIỆM NGAY!';
        sSound = 'Tiếng Ting kết thúc nhẹ nhàng, dễ nhớ';
      }
    }

    const sceneBlock = `[CẢNH SỐ ${idx + 1}]
Thời gian: ${startT} – ${endT}
Thời lượng: ${dur} giây
- Hình ảnh: ${sImg}
- Bối cảnh: ${sContext}
- Hành động: ${sAction}
- Lời thoại: ${sDialogue}
- Text trên màn hình: ${sScreenText}
- Âm thanh / hiệu ứng: ${sSound}`;

    scenesText.push(sceneBlock);
  }

  // Phần kết & CTA cuối kịch bản
  let finalCta = '';
  if (hasCta) {
    const verb = ctx.ctaType === 'order' ? 'đặt hàng' : ctx.ctaType === 'buy' ? 'mua hàng' : 'đặt mua';
    finalCta = `Bấm ngay vào giỏ hàng góc trái bên dưới để ${verb} ${product} ngay hôm nay với ưu đãi tốt nhất!`;
  } else if (ctx.softSell) {
    finalCta = `(Giữ đúng tinh thần không quảng cáo lộ liễu): Khuyến khích người xem để lại bình luận chia sẻ cảm nhận về ${product}.`;
  } else {
    finalCta = `Lưu video, chia sẻ cho người thân và trải nghiệm ngay ${product} nhé!`;
  }

  const script = `🎬 [KỊCH BẢN VIDEO NGẮN: ${product.toUpperCase()}]

📌 THÔNG TIN CHUNG:
- Chủ đề / Sản phẩm: ${product}
- Thời lượng: ${totalSec} giây ${isDefault ? '(Thời lượng mặc định do chưa chỉ định)' : '(Chính xác 100% theo yêu cầu)'}
- Mục tiêu: ${goal}
- Đối tượng: ${targetAudience}
- Phong cách: ${style}
- Nhân vật chính: ${characters}${sellingPointsText ? `\n- Điểm nhấn sản phẩm: ${sellingPointsText}` : ''}

==================================================
CHI TIẾT PHÂN CẢNH (TIMELINE LIÊN TỤC 00:00 – ${formatTime(totalSec)})
==================================================

${scenesText.join('\n\n')}

==================================================
PHẦN KẾT & KÊU GỌI HÀNH ĐỘNG (CTA)
==================================================
📢 CTA: "${finalCta}"`;

  return {
    script,
    context: ctx,
  };
}
