import { NextRequest, NextResponse } from 'next/server';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import {
  getAllSoundEffects,
  getUserFavorites,
  getUserHistory,
  recordUserPlayHistory,
  toggleUserFavorite,
} from '@/lib/sfx/sfx-store';

async function resolveUserKey(request: NextRequest): Promise<string> {
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase.auth.getUser();
    if (data?.user?.id) {
      return `user:${data.user.id}`;
    }
  } catch {}
  const visitorHeader = request.headers.get('x-sfx-visitor-id') || request.cookies.get('sfx_visitor_id')?.value;
  if (visitorHeader && /^[a-zA-Z0-9_-]{6,64}$/.test(visitorHeader)) {
    return `guest:${visitorHeader}`;
  }
  return 'guest:default';
}

export async function GET(request: NextRequest) {
  try {
    const userKey = await resolveUserKey(request);
    const favoriteIds = getUserFavorites(userKey);
    const historyRecords = getUserHistory(userKey);
    const allPublic = await getAllSoundEffects(false);
    const byId = new Map(allPublic.map((s) => [s.id, s]));

    const favorites = favoriteIds.map((id) => byId.get(id)).filter(Boolean);
    const history = historyRecords
      .map((h) => {
        const sound = byId.get(h.soundId);
        return sound ? { ...sound, playedAt: h.playedAt } : null;
      })
      .filter(Boolean);

    return NextResponse.json({
      success: true,
      favoriteIds,
      favorites,
      history,
    });
  } catch (err: any) {
    console.error('GET /api/sfx/interact error:', err);
    return NextResponse.json({ error: 'Không tải được dữ liệu yêu thích / lịch sử.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const userKey = await resolveUserKey(request);
    const body = await request.json();
    const action = body?.action as 'favorite' | 'play';
    const soundId = body?.soundId as string;

    if (!soundId || !action) {
      return NextResponse.json({ error: 'Thiếu action hoặc soundId.' }, { status: 400 });
    }

    if (action === 'favorite') {
      const res = await toggleUserFavorite(userKey, soundId);
      return NextResponse.json({
        success: true,
        action: 'favorite',
        favorited: res.favorited,
        favoriteIds: res.favoritesList,
        favoritesCount: res.newCount,
      });
    }

    if (action === 'play') {
      const res = await recordUserPlayHistory(userKey, soundId);
      return NextResponse.json({
        success: true,
        action: 'play',
        historyCount: res.history.length,
        playsCount: res.newPlayCount,
      });
    }

    return NextResponse.json({ error: 'Hành động không hợp lệ.' }, { status: 400 });
  } catch (err: any) {
    console.error('POST /api/sfx/interact error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi xử lý tương tác.' }, { status: 500 });
  }
}
