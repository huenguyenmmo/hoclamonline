import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/admin-auth';
import {
  deleteSoundEffect,
  getAllSoundEffects,
  upsertSoundEffect,
} from '@/lib/sfx/sfx-store';

export async function GET(request: NextRequest) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  try {
    const sp = request.nextUrl.searchParams;
    const statusFilter = sp.get('status') || 'all'; // all | public | hidden
    const fileFilter = sp.get('fileStatus') || 'all'; // all | ready | pending
    const q = (sp.get('q') || '').toLowerCase().trim();
    const group = sp.get('group') ? parseInt(sp.get('group')!, 10) : null;

    const all = await getAllSoundEffects(true);

    let list = [...all];
    if (statusFilter !== 'all') {
      list = list.filter((s) => s.status === statusFilter);
    }
    if (fileFilter === 'ready') {
      list = list.filter((s) => Boolean(s.audioUrl));
    } else if (fileFilter === 'pending') {
      list = list.filter((s) => !s.audioUrl);
    }
    if (group && !Number.isNaN(group)) {
      list = list.filter((s) => s.groupNumber === group);
    }
    if (q) {
      list = list.filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.englishName.toLowerCase().includes(q) ||
          s.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    const totalDownloads = all.reduce((sum, s) => sum + (s.downloads || 0), 0);
    const totalPlays = all.reduce((sum, s) => sum + (s.plays || 0), 0);
    const readyFilesCount = all.filter((s) => Boolean(s.audioUrl)).length;

    return NextResponse.json({
      success: true,
      items: list,
      stats: {
        total: all.length,
        publicCount: all.filter((s) => s.status === 'public').length,
        hiddenCount: all.filter((s) => s.status === 'hidden').length,
        readyFilesCount,
        pendingFilesCount: all.length - readyFilesCount,
        totalDownloads,
        totalPlays,
      },
    });
  } catch (err: any) {
    console.error('GET /api/admin/sfx error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi tải danh sách Admin SFX.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  try {
    const body = await request.json();
    if (!body?.name?.trim()) {
      return NextResponse.json({ error: 'Vui lòng nhập tên hiệu ứng âm thanh.' }, { status: 400 });
    }
    const created = await upsertSoundEffect({
      ...body,
      id: body.id || undefined,
    });
    return NextResponse.json({ success: true, item: created });
  } catch (err: any) {
    console.error('POST /api/admin/sfx error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi tạo hiệu ứng mới.' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  try {
    const body = await request.json();
    if (!body?.id) {
      return NextResponse.json({ error: 'Thiếu ID hiệu ứng cần cập nhật.' }, { status: 400 });
    }
    const updated = await upsertSoundEffect(body);
    return NextResponse.json({ success: true, item: updated });
  } catch (err: any) {
    console.error('PATCH /api/admin/sfx error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi cập nhật hiệu ứng.' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Thiếu ID hiệu ứng cần xóa.' }, { status: 400 });
    }
    const ok = await deleteSoundEffect(id);
    if (!ok) {
      return NextResponse.json({ error: 'Không tìm thấy hiệu ứng để xóa.' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('DELETE /api/admin/sfx error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi xóa hiệu ứng.' }, { status: 500 });
  }
}
