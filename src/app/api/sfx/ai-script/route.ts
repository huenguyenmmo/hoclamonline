import { NextRequest, NextResponse } from 'next/server';
import { analyzeScriptForSfx } from '@/lib/sfx/ai-matcher';
import { getAllSoundEffects } from '@/lib/sfx/sfx-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const scriptText = typeof body?.scriptText === 'string' ? body.scriptText : '';

    if (!scriptText.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng dán nội dung kịch bản video vào ô phân tích.' },
        { status: 400 }
      );
    }

    const catalog = await getAllSoundEffects(false);
    const analysis = analyzeScriptForSfx(scriptText, catalog);

    return NextResponse.json({
      success: true,
      ...analysis,
    });
  } catch (err: any) {
    console.error('POST /api/sfx/ai-script error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi phân tích kịch bản.' }, { status: 500 });
  }
}
