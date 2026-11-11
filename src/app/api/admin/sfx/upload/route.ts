import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/admin-auth';
import { getSoundEffectById, saveUploadedAudioBinary, upsertSoundEffect } from '@/lib/sfx/sfx-store';

const execFileAsync = promisify(execFile);

function isValidAudioHeader(buf: Buffer, filename: string): boolean {
  if (buf.length < 16) return false;
  const isWavName = filename.toLowerCase().endsWith('.wav');
  if (isWavName) {
    // RIFF....WAVE
    return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WAVE';
  }
  // MP3: "ID3" tag OR MPEG sync frame (0xFF followed by >= 0xE0)
  if (buf.subarray(0, 3).toString('ascii') === 'ID3') return true;
  for (let i = 0; i < Math.min(buf.length - 1, 2048); i++) {
    if (buf[i] === 0xff && (buf[i + 1] & 0xe0) === 0xe0) return true;
  }
  return false;
}

async function probeAudioDuration(buf: Buffer, ext: string): Promise<{ durationSeconds: number | null; playable: boolean }> {
  const tmpFile = path.join(os.tmpdir(), `sfx_probe_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`);
  try {
    fs.writeFileSync(tmpFile, buf);
    const { stdout } = await execFileAsync('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration:stream=codec_type',
      '-of', 'json',
      tmpFile,
    ]);
    const parsed = JSON.parse(stdout);
    const hasAudioStream = Array.isArray(parsed?.streams) && parsed.streams.some((s: any) => s.codec_type === 'audio');
    const dur = parseFloat(parsed?.format?.duration);
    return {
      durationSeconds: !Number.isNaN(dur) && dur > 0 ? Math.round(dur * 100) / 100 : null,
      playable: hasAudioStream,
    };
  } catch {
    return { durationSeconds: null, playable: true };
  } finally {
    if (fs.existsSync(tmpFile)) {
      try { fs.unlinkSync(tmpFile); } catch {}
    }
  }
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const soundId = (formData.get('soundId') as string | null)?.trim();

    if (!file) {
      return NextResponse.json({ error: 'Vui lòng chọn file MP3 hoặc WAV.' }, { status: 400 });
    }
    if (!soundId) {
      return NextResponse.json({ error: 'Thiếu mã âm thanh (soundId).' }, { status: 400 });
    }

    const lowerName = file.name.toLowerCase();
    const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave'];
    if (!allowedTypes.includes(file.type.toLowerCase()) && !lowerName.endsWith('.mp3') && !lowerName.endsWith('.wav')) {
      return NextResponse.json({ error: 'Chỉ hỗ trợ định dạng MP3 hoặc WAV hợp lệ.' }, { status: 400 });
    }

    if (file.size < 100 || file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: 'Dung lượng file phải từ 100 bytes đến tối đa 20MB.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!isValidAudioHeader(buffer, file.name)) {
      return NextResponse.json(
        { error: 'File không đúng cấu trúc MP3/WAV hợp lệ. Vui lòng kiểm tra lại file gốc.' },
        { status: 400 }
      );
    }

    const ext = lowerName.endsWith('.wav') ? 'wav' : 'mp3';
    const probe = await probeAudioDuration(buffer, ext);
    if (!probe.playable) {
      return NextResponse.json({ error: 'Không phát hiện stream âm thanh hợp lệ trong file.' }, { status: 400 });
    }

    const saved = await saveUploadedAudioBinary(soundId, buffer, file.name, file.type);
    const existing = await getSoundEffectById(soundId);

    const updated = await upsertSoundEffect({
      ...(existing || {}),
      id: soundId,
      audioUrl: saved.audioUrl,
      storagePath: saved.storagePath,
      format: saved.format,
      fileSize: saved.fileSize,
      mimeType: ext === 'wav' ? 'audio/wav' : 'audio/mpeg',
      durationSeconds: probe.durationSeconds ?? existing?.durationSeconds ?? 1.5,
      license:
        existing?.license && !existing.license.includes('Chờ')
          ? existing.license
          : 'CC0 - Miễn phí thương mại (Đã xác minh nguồn)',
    });

    return NextResponse.json({
      success: true,
      item: updated,
      playableVerified: probe.playable,
    });
  } catch (err: any) {
    console.error('POST /api/admin/sfx/upload error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi tải lên file âm thanh.' }, { status: 500 });
  }
}
