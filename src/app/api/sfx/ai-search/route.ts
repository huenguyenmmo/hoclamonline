import { NextRequest, NextResponse } from 'next/server';
import { aiSearchSounds } from '@/lib/sfx/ai-matcher';
import { getAllSoundEffects } from '@/lib/sfx/sfx-store';
import type { AISearchFilters } from '@/lib/sfx/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const query = typeof body?.query === 'string' ? body.query : '';
    const filters = (body?.filters || {}) as AISearchFilters;
    const limit = typeof body?.limit === 'number' ? Math.min(36, Math.max(1, body.limit)) : 18;

    const catalog = await getAllSoundEffects(false);
    const result = aiSearchSounds(query, catalog, filters, limit);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (err: any) {
    console.error('POST /api/sfx/ai-search error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi khi tìm kiếm AI.' }, { status: 500 });
  }
}
