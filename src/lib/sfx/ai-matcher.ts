import type {
  AISearchFilters,
  AISearchMatch,
  AISearchResponse,
  ScriptSceneMatch,
  SoundEffectItem,
} from './types';

export function normalizeVi(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set([
  'tieng', 'am', 'thanh', 'hieu', 'ung', 'cua', 'cho', 'video', 'va', 'khi',
  'trong', 'tren', 'nhu', 'the', 'nao', 'ban', 'dang', 'can', 'mot', 'nhung',
  'voi', 've', 'lam', 'de', 'co', 'khong', 'nhac', 'la', 'o', 'tai', 'tu',
  'the', 'sound', 'effect', 'sfx', 'for', 'and', 'with', 'in', 'on', 'a',
]);

// Bảng từ đồng nghĩa / ngữ nghĩa phục vụ AI tìm âm thanh thông minh
const SEMANTIC_CLUSTERS: { triggers: string[]; boostTags: string[]; conceptLabel: string }[] = [
  {
    conceptLabel: 'ASMR / Unboxing / Thư giãn',
    triggers: ['asmr', 'tapping', 'go hop', 'unboxing', 'lat sach', 'ban phim co', 'aesthetic', 'thu gian'],
    boostTags: ['asmr', 'tapping', 'ban phim co', 'rot nuoc', 'can gion', 'lat sach', 'mo lon', 'mua roi'],
  },
  {
    conceptLabel: 'Thịnh hành CapCut / Trend TikTok',
    triggers: ['thinh hanh', 'trending', 'viral', 'chup anh', 'flash', 'bip', 'censor', 'vine boom', 'dia than', 'dung hinh'],
    boostTags: ['capcut trend', 'vine boom', 'dia than', 'chup anh', 'bip', 'pop', 'ka ching'],
  },
  {
    conceptLabel: 'Chuyển cảnh / Âm Lướt',
    triggers: ['chuyen canh', 'whoosh', 'swoosh', 'vut', 'luot', 'swipe', 'slide', 'zoom', 'transition', 'hien dai', 'nhanh', 'manh'],
    boostTags: ['whoosh', 'luot', 'chuyen canh', 'transition', 'swipe', 'zoom', 'glitch'],
  },
  {
    conceptLabel: 'Cửa / Không gian phòng / Nhà ở',
    triggers: ['mo cua', 'dong cua', 'can phong', 'vao phong', 'buoc vao', 'can ho', 'nha', 'khoa cua', 'bat dong san'],
    boostTags: ['mo cua', 'dong cua', 'buoc chan', 'cua', 'can ho', 'khoa', 'chuong cua'],
  },
  {
    conceptLabel: 'Mưa / Thời tiết / Nước',
    triggers: ['mua', 'mai nha', 'mai ton', 'mua roi', 'giong bao', 'sam', 'set', 'nuoc', 'song bien', 'suoi'],
    boostTags: ['mua', 'sam', 'nuoc', 'giot nuoc', 'rain', 'song bien'],
  },
  {
    conceptLabel: 'Tiền / Bán hàng / Sản phẩm',
    triggers: ['tien xu', 'tien', 'gioi thieu san pham', 'ban hang', 'chot don', 'thanh toan', 'may tinh tien', 'coin', 'gia'],
    boostTags: ['tien xu', 'tien', 'may tinh tien', 'thanh toan', 'san pham', 'chot don', 'coin'],
  },
  {
    conceptLabel: 'Hồi hộp / Kinh dị / Nhạc nền',
    triggers: ['hoi hop', 'kinh di', 'rung ron', 'ma', 'cang thang', 'nhac nen', 'loop', 'so hai', 'bi an'],
    boostTags: ['hoi hop', 'kinh di', 'cang thang', 'nhac nen', 'suspense', 'horror', 'keo ket', 'nhac nen hoi hop'],
  },
  {
    conceptLabel: 'Máy móc / Nhà xưởng / Công nghiệp',
    triggers: ['may moc', 'nha xuong', 'cong nghiep', 'dong co', 'khoan', 'cat', 'bua', 'xay dung', 'co khi', 'hoat dong'],
    boostTags: ['may cong nghiep', 'dong co', 'may', 'khoan', 'cat', 'bua', 'nha xuong'],
  },
  {
    conceptLabel: 'Công nghệ / AI / Máy tính',
    triggers: ['ai', 'cong nghe', 'thong bao', 'ting', 'ban phim', 'go phim', 'click', 'chuot', 'laser', 'du lieu', 'robot'],
    boostTags: ['thong bao', 'ban phim', 'chuot', 'cong nghe', 'laser', 'may quet', 'ai'],
  },
  {
    conceptLabel: 'Vui nhộn / Hoạt hình / Phép thuật',
    triggers: ['hoat hinh', 'vui nhon', 'hai huoc', 'bat len', 'pop up', 'lap lanh', 'phep thuat', 'bong bong', 'de thuong'],
    boostTags: ['bat len', 'bong bong', 'lap lanh', 'phep thuat', 'hai huoc', 'hoat hinh'],
  },
  {
    conceptLabel: 'Xe cộ / Giao thông',
    triggers: ['o to', 'xe', 'xe may', 'coi', 'phanh', 'tau hoa', 'may bay', 'duong pho'],
    boostTags: ['o to', 'xe', 'coi', 'phanh', 'tau', 'giao thong'],
  },
  {
    conceptLabel: 'Nhà bếp / Ẩm thực',
    triggers: ['bep', 'rot nuoc', 'lon nuoc', 'co ga', 'nau an', 'an', 'gion', 'nuoc soi', 'ca phe'],
    boostTags: ['rot nuoc', 'mo lon', 'nuoc co ga', 'chien', 'nuoc soi', 'can gion'],
  },
  {
    conceptLabel: 'Con người / Cảm xúc / Vỗ tay',
    triggers: ['cuoi', 'khoc', 'vo tay', 'reo ho', 'ngac nhien', 'buoc chan', 'dam dong', 'huyt sao'],
    boostTags: ['vo tay', 'cuoi', 'ngac nhien', 'huyt sao', 'dam dong'],
  },
];

function passesFilters(item: SoundEffectItem, filters?: AISearchFilters): boolean {
  if (!filters) return true;
  if (filters.readyOnly && !item.audioUrl) return false;
  if (filters.mood && filters.mood !== 'all' && item.mood !== filters.mood) return false;
  if (filters.contextSetting && filters.contextSetting !== 'all' && item.contextSetting !== filters.contextSetting) {
    return false;
  }
  if (filters.soundObject && filters.soundObject !== 'all' && item.soundObject !== filters.soundObject) {
    return false;
  }
  if (filters.intensity && filters.intensity !== 'all' && item.intensity !== filters.intensity) {
    return false;
  }
  if (filters.videoStyle && filters.videoStyle !== 'all' && !item.videoStyles.includes(filters.videoStyle)) {
    return false;
  }
  if (filters.durationRange && filters.durationRange !== 'all') {
    if (item.durationSeconds === null) return false;
    const d = item.durationSeconds;
    if (filters.durationRange === 'under1' && d >= 1) return false;
    if (filters.durationRange === '1to3' && (d < 1 || d > 3)) return false;
    if (filters.durationRange === '3to5' && (d < 3 || d > 5)) return false;
    if (filters.durationRange === 'over5' && d <= 5) return false;
  }
  return true;
}

export function aiSearchSounds(
  rawQuery: string,
  catalog: SoundEffectItem[],
  filters?: AISearchFilters,
  limit: number = 18
): AISearchResponse {
  const publicCatalog = catalog.filter((s) => s.status === 'public');
  const filteredPool = publicCatalog.filter((s) => passesFilters(s, filters));

  const query = rawQuery.trim();
  const normQuery = normalizeVi(query);
  const tokens = normQuery.split(' ').filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const paddedQuery = ` ${normQuery} `;
  const hasPhrase = (haystack: string, phrase: string) =>
    ` ${haystack} `.includes(` ${phrase} `);

  // Trích xuất cụm khái niệm ngữ nghĩa theo ranh giới từ
  const matchedClusters = SEMANTIC_CLUSTERS.filter((c) =>
    c.triggers.some((trig) => paddedQuery.includes(` ${trig} `))
  );
  const extractedConcepts = matchedClusters.map((c) => c.conceptLabel);

  // Nếu người dùng chỉ dùng bộ lọc thuộc tính mà không nhập chữ
  if (!query) {
    const scored = filteredPool
      .map((sound) => ({
        sound,
        score: (sound.audioUrl ? 10 : 1) + Math.min(5, sound.downloads / 40),
        reasons: [
          filters?.mood && filters.mood !== 'all' ? `Cảm xúc: ${filters.mood}` : '',
          filters?.contextSetting && filters.contextSetting !== 'all' ? `Bối cảnh: ${filters.contextSetting}` : '',
          filters?.videoStyle && filters.videoStyle !== 'all' ? `Phong cách: ${filters.videoStyle}` : '',
          sound.audioUrl ? 'Có sẵn file nghe & tải ngay' : 'Trong danh mục thư viện',
        ].filter(Boolean),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);

    return {
      query,
      matches: scored,
      suggestedKeywords: [],
      extractedConcepts,
      hasExactMatch: scored.length > 0,
    };
  }

  const results: AISearchMatch[] = [];

  for (const item of filteredPool) {
    const normName = normalizeVi(item.name);
    const normEn = normalizeVi(item.englishName);
    const normSub = normalizeVi(item.subcategory);
    const normDesc = normalizeVi(item.description);
    const normTags = item.tags.map(normalizeVi);

    let score = 0;
    const reasons: string[] = [];

    // 1. Khớp cụm chính xác trong tên Việt hoặc Anh
    if (normName.includes(normQuery) || (tokens.length > 0 && normName === tokens.join(' '))) {
      score += 45;
      reasons.push('Khớp trực tiếp tên hiệu ứng');
    } else if (normEn.includes(normQuery)) {
      score += 40;
      reasons.push('Khớp tên tiếng Anh');
    }

    // 2. Khớp từng từ khóa & cụm 2 từ liên tiếp (bigram) theo ranh giới từ
    const bigrams: string[] = [];
    for (let i = 0; i < tokens.length - 1; i++) {
      bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
    }

    let matchedTokenCount = 0;
    let bigramHits = 0;
    for (const bg of bigrams) {
      if (hasPhrase(normName, bg) || hasPhrase(normEn, bg) || normTags.some((tg) => hasPhrase(tg, bg))) {
        score += 24;
        bigramHits++;
      }
    }

    let exactLongWordHits = 0;
    for (const tk of tokens) {
      if (hasPhrase(normName, tk)) {
        score += 14;
        matchedTokenCount++;
        if (tk.length >= 6) exactLongWordHits++;
      } else if (hasPhrase(normEn, tk)) {
        score += 14;
        matchedTokenCount++;
        if (tk.length >= 5) exactLongWordHits++;
      } else if (normTags.some((tg) => hasPhrase(tg, tk))) {
        score += 10;
        matchedTokenCount++;
        if (tk.length >= 6) exactLongWordHits++;
      } else if (hasPhrase(normSub, tk)) {
        score += 4;
        matchedTokenCount++;
      }
    }

    if (matchedTokenCount >= 2) {
      score += matchedTokenCount * 5;
      reasons.push(`Khớp ${matchedTokenCount} từ khóa mô tả`);
    }

    // 3. Khớp cụm ngữ nghĩa mở rộng
    let semanticHitCount = 0;
    for (const cl of matchedClusters) {
      const hitTag = cl.boostTags.some(
        (bt) => hasPhrase(normName, bt) || normTags.some((tg) => hasPhrase(tg, bt))
      );
      if (hitTag) {
        score += 24;
        semanticHitCount++;
        reasons.push(`Đúng ngữ cảnh: ${cl.conceptLabel}`);
      }
    }

    // 4. Kiểm tra cường độ & tốc độ mô tả trong câu hỏi tự nhiên
    if ((paddedQuery.includes(' nhanh ') || paddedQuery.includes(' manh ')) && item.intensity === 'manh-me') {
      score += 8;
      reasons.push('Cường độ mạnh mẽ');
    } else if ((paddedQuery.includes(' nhe ') || paddedQuery.includes(' thu gian ')) && item.intensity === 'nhe-nhang') {
      score += 8;
      reasons.push('Âm lượng êm dịu, nhẹ nhàng');
    }

    if (paddedQuery.includes(' nhac nen ') && item.isLoop) {
      score += 15;
      reasons.push('Hỗ trợ phát lặp (Loop)');
    }

    // Yêu cầu ngưỡng điểm tối thiểu + độ phủ ngữ nghĩa thật để KHÔNG tạo kết quả giả
    const isLongQuery = tokens.length >= 3;
    const isGenuineMatch = isLongQuery
      ? score >= 22 && (semanticHitCount > 0 || bigramHits > 0 || exactLongWordHits >= 2)
      : score >= 14 && (matchedTokenCount >= 1 || semanticHitCount > 0);

    if (isGenuineMatch) {
      // Ưu tiên âm thanh đã có file thực tế sẵn sàng phát & tải ngay
      const readinessBonus = item.audioUrl ? 35 : 0;
      results.push({
        sound: item,
        score: score + readinessBonus,
        reasons: Array.from(new Set(reasons)).slice(0, 3),
      });
    }
  }

  results.sort((a, b) => b.score - a.score);
  const topMatches = results.slice(0, limit);

  // Nếu không có kết quả khớp thực tế -> đề xuất từ khóa gần nghĩa thật có trong thư viện
  const suggestedKeywords: string[] = [];
  if (topMatches.length === 0) {
    if (matchedClusters.length > 0) {
      matchedClusters.forEach((c) => {
        suggestedKeywords.push(...c.boostTags.slice(0, 3));
      });
    } else {
      suggestedKeywords.push(
        'Whoosh nhanh',
        'Tiếng mở cửa',
        'Tiếng mưa nhẹ',
        'Tiếng tiền xu rơi',
        'Nhạc nền hồi hộp',
        'Tiếng máy công nghiệp',
        'Tiếng thông báo'
      );
    }
  }

  return {
    query,
    matches: topMatches,
    suggestedKeywords: Array.from(new Set(suggestedKeywords)).slice(0, 6),
    extractedConcepts,
    hasExactMatch: topMatches.length > 0,
  };
}

export function analyzeScriptForSfx(
  scriptText: string,
  catalog: SoundEffectItem[]
): {
  scenes: ScriptSceneMatch[];
  disclaimer: string;
} {
  const cleaned = scriptText.trim();
  if (!cleaned) {
    return {
      scenes: [],
      disclaimer: 'Vui lòng dán nội dung kịch bản video để AI phân tích từng phân cảnh.',
    };
  }

  // Tách kịch bản theo tiêu đề [CẢNH SỐ X], Cảnh 1:, Scene 1:, hoặc theo đoạn
  const lines = cleaned.split(/\r?\n/);
  const rawScenes: { label: string; body: string }[] = [];
  let currentLabel = '';
  let currentLines: string[] = [];

  const sceneHeaderRegex = /^(?:\[?\s*(?:CẢNH(?:\s+SỐ)?|SCENE)\s*(\d+|KẾT(?: THÚC)?|MỞ ĐẦU)\s*\]?[:\.\-\s]*)(.*)$/i;

  for (const line of lines) {
    const trim = line.trim();
    const match = trim.match(sceneHeaderRegex);
    if (match) {
      if (currentLabel || currentLines.length > 0) {
        rawScenes.push({
          label: currentLabel || `Cảnh ${rawScenes.length + 1}`,
          body: currentLines.join(' ').trim(),
        });
      }
      const numOrTag = match[1].trim();
      const isEnd = /kết/i.test(numOrTag);
      currentLabel = isEnd ? 'Cảnh kết' : `Cảnh ${numOrTag}`;
      currentLines = match[2] ? [match[2]] : [];
    } else if (/^(?:PHẦN KẾT|KẾT THÚC|CTA)[:\s]/i.test(trim)) {
      if (currentLabel || currentLines.length > 0) {
        rawScenes.push({
          label: currentLabel || `Cảnh ${rawScenes.length + 1}`,
          body: currentLines.join(' ').trim(),
        });
      }
      currentLabel = 'Cảnh kết';
      currentLines = [trim];
    } else if (trim) {
      currentLines.push(trim);
    }
  }

  if (currentLabel || currentLines.length > 0) {
    rawScenes.push({
      label: currentLabel || `Cảnh ${rawScenes.length + 1}`,
      body: currentLines.join(' ').trim(),
    });
  }

  // Nếu kịch bản không chia rõ "Cảnh 1/2/3", chia theo các đoạn văn
  let effectiveScenes = rawScenes.filter((s) => s.body.length > 0);
  if (effectiveScenes.length <= 1) {
    const paragraphs = cleaned.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (paragraphs.length > 1) {
      effectiveScenes = paragraphs.map((p, idx) => ({
        label: idx === paragraphs.length - 1 ? 'Cảnh kết' : `Cảnh ${idx + 1}`,
        body: p,
      }));
    } else {
      // Chia câu thành 3-4 cảnh logic
      const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length >= 3) {
        effectiveScenes = [
          { label: 'Cảnh 1 (Mở đầu / Hook)', body: sentences[0] },
          { label: 'Cảnh 2 (Diễn biến)', body: sentences.slice(1, sentences.length - 1).join(' ') },
          { label: 'Cảnh kết (CTA / Tổng kết)', body: sentences[sentences.length - 1] },
        ];
      } else {
        effectiveScenes = [{ label: 'Cảnh 1', body: cleaned }];
      }
    }
  }

  const publicCatalog = catalog.filter((s) => s.status === 'public');

  const sceneMatches: ScriptSceneMatch[] = effectiveScenes.map((sc, idx) => {
    const norm = normalizeVi(sc.body);
    let aiPrompt = sc.body;
    let summary = '';

    // Rút trích gợi ý âm thanh cụ thể theo ngữ cảnh cảnh quay
    if (/hook|bat ngo|giat minh|mo dau|chuyen canh|vut|luot/i.test(norm) || idx === 0) {
      if (/cua|phong|nha|bep|nua dem/i.test(norm)) {
        aiPrompt = 'mo cua buoc chan dong ho tick tock bat ngo';
        summary = 'Âm thanh mở đầu không gian (mở cửa, đồng hồ đêm) kết hợp hiệu ứng thu hút sự chú ý 3 giây đầu.';
      } else {
        aiPrompt = 'whoosh chuyen canh nhanh pop up bat ngo thong bao ting';
        summary = 'Hiệu ứng chuyển cảnh Whoosh + Pop-up/Ting để giữ chân người xem ở 3 giây đầu tiên.';
      }
    }

    if (/mua|gio|sam|thien nhien|ngoai troi|rung|bien/i.test(norm)) {
      aiPrompt += ' mua nhe sam song bien gio';
      summary = summary || 'Âm thanh môi trường thiên nhiên tạo chiều sâu chân thực cho bối cảnh.';
    }
    if (/nau|an|mi|nuoc soi|rot nuoc|do uong|bep|gioi thieu|san pham/i.test(norm)) {
      aiPrompt += ' nuoc soi rot nuoc pop up lap lanh san pham';
      summary = summary || 'Hiệu ứng ẩm thực / chế biến thực tế và tiếng nhấn làm nổi bật sản phẩm.';
    }
    if (/ban phim|ai|cong nghe|man hinh|dien thoai|tin nhan|click/i.test(norm)) {
      aiPrompt += ' go ban phim nhan chuot thong bao cong nghe';
      summary = summary || 'Âm thanh công nghệ, thao tác màn hình và giao diện số.';
    }
    if (/hoi hop|lo lang|kinh di|cang thang|so|ma|rung/i.test(norm)) {
      aiPrompt += ' nhac nen hoi hop cang thang nhip tim cua keo ket';
      summary = summary || 'Nhạc nền tạo kịch tính / hồi hộp hoặc nhịp tim tăng dần.';
    }
    if (/cuoi|vui|hai|khen|vo tay|tre em/i.test(norm)) {
      aiPrompt += ' vo tay hai huoc bong bong huyt sao';
      summary = summary || 'Hiệu ứng vui nhộn, hoạt hình hoặc tiếng vỗ tay tán thưởng.';
    }
    if (/cta|dat hang|mua|gio hang|chot don|thanh toan|ket|thuc|tien/i.test(norm) || /kết/i.test(sc.label)) {
      aiPrompt += ' tien xu roi may tinh tien thanh toan thong bao ting chuong ket thuc';
      summary = summary || 'Âm thanh chốt đơn (Tiền xu, Máy tính tiền, Ting thanh toán) hoặc chuông kết thúc CTA.';
    }

    if (!summary) {
      summary = 'Phân tích từ mô tả cảnh để đề xuất hiệu ứng chuyển cảnh và không gian phù hợp nhất trong thư viện.';
    }

    const searchRes = aiSearchSounds(aiPrompt, publicCatalog, { readyOnly: true }, 4);
    const fallbackRes =
      searchRes.matches.length >= 2
        ? searchRes
        : aiSearchSounds('whoosh thong bao pop up', publicCatalog, { readyOnly: true }, 3);

    return {
      sceneLabel: sc.label,
      sceneContent: sc.body,
      neededSoundsSummary: summary,
      suggestedSounds: fallbackRes.matches.slice(0, 3).map((m) => ({
        sound: m.sound,
        reason: m.reasons[0] || 'Phù hợp ngữ cảnh phân cảnh',
      })),
    };
  });

  return {
    scenes: sceneMatches,
    disclaimer:
      'Gợi ý được trích xuất trực tiếp từ các âm thanh hiện có trong thư viện. Bạn có thể nghe thử và tải từng file để tự dựng trong CapCut / Premiere.',
  };
}
