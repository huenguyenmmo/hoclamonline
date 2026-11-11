import fs from 'fs';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/admin-auth';
import { getSoundEffectById, resolveLocalAudioFile } from '@/lib/sfx/sfx-store';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const item = await getSoundEffectById(id);

    if (!item) {
      return NextResponse.json({ error: 'Không tìm thấy hiệu ứng âm thanh.' }, { status: 404 });
    }

    if (item.status !== 'public') {
      const auth = await verifyAdminAuth();
      if (!auth.authorized) {
        return NextResponse.json({ error: 'Hiệu ứng âm thanh này đang tạm ẩn.' }, { status: 403 });
      }
    }

    if (!item.audioUrl) {
      return NextResponse.json(
        { error: 'Âm thanh này chưa có file MP3/WAV được tải lên.' },
        { status: 404 }
      );
    }

    // Nếu lưu ở Supabase Storage URL bên ngoài
    if (item.audioUrl.startsWith('http://') || item.audioUrl.startsWith('https://')) {
      return NextResponse.redirect(item.audioUrl);
    }

    const fileInfo = resolveLocalAudioFile(item);
    if (!fileInfo) {
      return NextResponse.json(
        { error: 'File âm thanh không tồn tại hoặc bị lỗi trên máy chủ.' },
        { status: 404 }
      );
    }

    const { fullPath, size, mimeType } = fileInfo;
    const rangeHeader = request.headers.get('range');

    if (rangeHeader) {
      const parts = rangeHeader.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : size - 1;

      if (Number.isNaN(start) || start >= size || end >= size || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${size}` },
        });
      }

      const chunkSize = end - start + 1;
      const fd = fs.openSync(fullPath, 'r');
      const buffer = Buffer.alloc(chunkSize);
      fs.readSync(fd, buffer, 0, chunkSize, start);
      fs.closeSync(fd);

      return new NextResponse(buffer, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': mimeType,
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    const fileBuffer = fs.readFileSync(fullPath);
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Accept-Ranges': 'bytes',
        'Content-Length': String(size),
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (err: any) {
    console.error('GET /api/sfx/stream/[id] error:', err);
    return NextResponse.json({ error: 'Không thể phát file âm thanh.' }, { status: 500 });
  }
}
