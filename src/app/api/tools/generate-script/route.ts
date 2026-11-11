import { NextRequest, NextResponse } from 'next/server';
import { generateAiShortVideoScript, type ScriptContext } from '@/lib/ai-script-engine';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const prompt = body?.prompt || body?.topic || '';
    const previousContext = body?.previousContext as ScriptContext | undefined;

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      return NextResponse.json(
        { error: 'Vui lòng cung cấp nội dung hoặc yêu cầu kịch bản.' },
        { status: 400 }
      );
    }

    const result = generateAiShortVideoScript(prompt.trim(), previousContext);

    return NextResponse.json({
      success: true,
      data: {
        script: result.script,
        context: result.context,
      },
    });
  } catch (err: any) {
    console.error('API Error /api/tools/generate-script:', err);
    return NextResponse.json(
      { error: err?.message || 'Lỗi khi tạo kịch bản video.' },
      { status: 500 }
    );
  }
}
