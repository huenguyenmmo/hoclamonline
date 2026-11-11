import { NextRequest, NextResponse } from 'next/server';
import { CATEGORY_TABS, SOUND_GROUPS } from '@/lib/sfx/catalog-300';
import { TOPIC_COLLECTIONS } from '@/lib/sfx/collections';
import { normalizeVi } from '@/lib/sfx/ai-matcher';
import { getAllSoundEffects } from '@/lib/sfx/sfx-store';

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const category = sp.get('category') || 'all';
    const groupNumber = sp.get('group') ? parseInt(sp.get('group')!, 10) : null;
    const q = (sp.get('q') || '').trim();
    const duration = sp.get('duration') || 'all'; // all | under1 | 1to3 | 3to5 | over5
    const format = sp.get('format') || 'all';     // all | MP3 | WAV
    const loopOnly = sp.get('loop') === '1' || sp.get('loop') === 'true';
    const readyOnly = sp.get('readyOnly') === '1' || sp.get('readyOnly') === 'true';
    const sort = sp.get('sort') || 'popular';     // popular | newest | downloads | favorites | order
    const collectionId = sp.get('collection') || '';
    const page = Math.max(1, parseInt(sp.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(sp.get('limit') || '24', 10)));

    const allPublic = await getAllSoundEffects(false);

    // Đếm thống kê cho toàn bộ danh mục công khai
    const categoryCounts: Record<string, number> = { all: allPublic.length };
    for (const tab of CATEGORY_TABS) {
      if (tab.slug !== 'all') {
        categoryCounts[tab.slug] = allPublic.filter((s) => s.category === tab.slug).length;
      }
    }
    const groupCounts: Record<number, { total: number; ready: number }> = {};
    for (const g of SOUND_GROUPS) {
      const grpItems = allPublic.filter((s) => s.groupNumber === g.groupNumber);
      groupCounts[g.groupNumber] = {
        total: grpItems.length,
        ready: grpItems.filter((s) => Boolean(s.audioUrl)).length,
      };
    }

    let list = [...allPublic];

    // Bộ lọc theo bộ sưu tập chủ đề
    if (collectionId) {
      const col = TOPIC_COLLECTIONS.find((c) => c.id === collectionId);
      if (col) {
        const idSet = new Set(col.soundIds);
        list = list.filter((s) => idSet.has(s.id));
      }
    }

    // Lọc danh mục
    if (category && category !== 'all') {
      list = list.filter((s) => s.category === category);
    }

    // Lọc theo 20 nhóm chi tiết
    if (groupNumber && !Number.isNaN(groupNumber)) {
      list = list.filter((s) => s.groupNumber === groupNumber);
    }

    // Lọc từ khóa (tiếng Việt + tiếng Anh + tags)
    if (q) {
      const normQ = normalizeVi(q);
      const qTokens = normQ.split(' ').filter(Boolean);
      list = list.filter((s) => {
        const hay = normalizeVi(
          `${s.id} ${s.name} ${s.englishName} ${s.subcategory} ${s.description} ${s.tags.join(' ')}`
        );
        return qTokens.every((t) => hay.includes(t));
      });
    }

    // Lọc Loop
    if (loopOnly) {
      list = list.filter((s) => s.isLoop);
    }

    // Lọc đã có file sẵn sàng
    if (readyOnly) {
      list = list.filter((s) => Boolean(s.audioUrl));
    }

    // Lọc định dạng
    if (format === 'MP3' || format === 'WAV') {
      list = list.filter((s) => s.format === format);
    }

    // Lọc thời lượng
    if (duration !== 'all') {
      list = list.filter((s) => {
        if (s.durationSeconds === null) return false;
        const d = s.durationSeconds;
        if (duration === 'under1') return d < 1;
        if (duration === '1to3') return d >= 1 && d <= 3;
        if (duration === '3to5') return d > 3 && d <= 5;
        if (duration === 'over5') return d > 5;
        return true;
      });
    }

    // Sắp xếp (luôn ưu tiên âm thanh có file sẵn nếu cùng tiêu chí phổ biến)
    list.sort((a, b) => {
      if (sort === 'downloads') {
        return b.downloads - a.downloads || (b.audioUrl ? 1 : 0) - (a.audioUrl ? 1 : 0);
      }
      if (sort === 'favorites') {
        return b.favorites - a.favorites || (b.audioUrl ? 1 : 0) - (a.audioUrl ? 1 : 0);
      }
      if (sort === 'newest') {
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      }
      if (sort === 'order') {
        return a.orderIndex - b.orderIndex;
      }
      // popular (default): ready sounds + downloads + favorites
      const popA = (a.audioUrl ? 10000 : 0) + a.downloads * 2 + a.favorites * 3 + a.plays;
      const popB = (b.audioUrl ? 10000 : 0) + b.downloads * 2 + b.favorites * 3 + b.plays;
      return popB - popA || a.orderIndex - b.orderIndex;
    });

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * limit;
    const items = list.slice(startIdx, startIdx + limit);

    return NextResponse.json({
      success: true,
      items,
      total,
      page: safePage,
      limit,
      totalPages,
      readyCount: allPublic.filter((s) => Boolean(s.audioUrl)).length,
      totalCatalogCount: allPublic.length,
      categoryCounts,
      groupCounts,
      collections: TOPIC_COLLECTIONS,
    });
  } catch (err: any) {
    console.error('GET /api/sfx error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi tải thư viện âm thanh.' }, { status: 500 });
  }
}
