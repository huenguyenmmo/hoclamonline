import fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/admin-auth';
import { createClient as createServerSupabase } from '@/lib/supabase/server';
import { getSoundEffectById, incrementSoundStat, resolveLocalAudioFile } from '@/lib/sfx/sfx-store';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const sp = request.nextUrl.searchParams;
    const termsAccepted =
      sp.get('termsAccepted') === '1' ||
      request.cookies.get('sfx_terms_accepted')?.value === '1';

    const item = await getSoundEffectById(id);
    if (!item) {
      return NextResponse.json({ error: 'Không tìm thấy hiệu ứng âm thanh.' }, { status: 404 });
    }

    if (item.status !== 'public') {
      const auth = await verifyAdminAuth();
      if (!auth.authorized) {
        return NextResponse.json(
          { error: 'Hiệu ứng âm thanh này đang tạm ẩn hoặc không có quyền tải xuống.' },
          { status: 403 }
        );
      }
    }

    // Kiểm tra điều kiện sử dụng bản quyền
    if (!termsAccepted) {
      return NextResponse.json(
        {
          error: 'Vui lòng đồng ý điều khoản bản quyền sử dụng trước khi tải xuống.',
          requiresTerms: true,
        },
        { status: 403 }
      );
    }

    // Kiểm tra quyền truy cập nếu âm thanh yêu cầu thành viên
    if (item.license.toLowerCase().includes('thành viên') || item.license.toLowerCase().includes('vip')) {
      try {
        const supabase = await createServerSupabase();
        const { data: userData } = await supabase.auth.getUser();
        if (!userData?.user) {
          return NextResponse.json(
            { error: 'Hiệu ứng này yêu cầu đăng nhập tài khoản Học Làm Online để tải xuống.' },
            { status: 401 }
          );
        }
      } catch {
        return NextResponse.json(
          { error: 'Vui lòng đăng nhập để tải hiệu ứng dành riêng cho thành viên.' },
          { status: 401 }
        );
      }
    }

    if (!item.audioUrl) {
      return NextResponse.json(
        { error: 'Âm thanh này chưa có file MP3/WAV được tải lên để tải về.' },
        { status: 404 }
      );
    }

    const safeSlug = item.englishName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'sound';

    let fileBuffer: Buffer;
    let ext = item.format.toLowerCase() || 'mp3';
    let mimeType = item.mimeType || (ext === 'wav' ? 'audio/wav' : 'audio/mpeg');

    if (item.audioUrl.startsWith('http://') || item.audioUrl.startsWith('https://')) {
      const upstream = await fetch(item.audioUrl);
      if (!upstream.ok) {
        return NextResponse.json({ error: 'Không thể tải tệp âm thanh từ máy chủ lưu trữ.' }, { status: 502 });
      }
      const arr = await upstream.arrayBuffer();
      fileBuffer = Buffer.from(arr);
    } else {
      const localFile = resolveLocalAudioFile(item);
      if (!localFile) {
        return NextResponse.json(
          { error: 'Tệp âm thanh không tồn tại hoặc bị hỏng trên hệ thống.' },
          { status: 404 }
        );
      }
      fileBuffer = fs.readFileSync(localFile.fullPath);
      ext = localFile.ext;
      mimeType = localFile.mimeType;
    }

    // Tuyệt đối không trả file rỗng
    if (!fileBuffer || fileBuffer.length === 0) {
      return NextResponse.json({ error: 'File âm thanh rỗng, hủy tải xuống.' }, { status: 500 });
    }

    const updatedDownloads = await incrementSoundStat(item.id, 'downloads', 1);
    const downloadFilename = `hoclamonline-${item.id.toLowerCase()}-${safeSlug}.${ext}`;

    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Length': String(fileBuffer.length),
        'Content-Disposition': `attachment; filename="${downloadFilename}"`,
        'X-Downloads-Count': String(updatedDownloads),
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.error('GET /api/sfx/download/[id] error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi tải xuống file âm thanh.' }, { status: 500 });
  }
}
