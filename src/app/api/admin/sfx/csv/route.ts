import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminAuth } from '@/lib/admin-auth';
import { getAllSoundEffects, upsertSoundEffect } from '@/lib/sfx/sfx-store';
import type { SoundFormat, SoundIntensity, SoundStatus } from '@/lib/sfx/types';

function escapeCsvCell(val: string | number | boolean | null | undefined): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function parseCsvLines(csvText: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const clean = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n' || (ch === '\r' && clean[i + 1] === '\n')) {
        if (ch === '\r') i++;
        row.push(cell.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = [];
        cell = '';
      } else if (ch !== '\r') {
        cell += ch;
      }
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  return rows;
}

export async function GET() {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  const all = await getAllSoundEffects(true);
  const header = [
    'id', 'name', 'englishName', 'groupNumber', 'description', 'tags',
    'format', 'isLoop', 'license', 'sourceName', 'status',
    'mood', 'contextSetting', 'soundObject', 'intensity', 'audioUrl'
  ];

  const lines = [header.join(',')];
  for (const s of all) {
    lines.push([
      escapeCsvCell(s.id),
      escapeCsvCell(s.name),
      escapeCsvCell(s.englishName),
      escapeCsvCell(s.groupNumber),
      escapeCsvCell(s.description),
      escapeCsvCell(s.tags.join(';')),
      escapeCsvCell(s.format),
      escapeCsvCell(s.isLoop ? '1' : '0'),
      escapeCsvCell(s.license),
      escapeCsvCell(s.sourceName || ''),
      escapeCsvCell(s.status),
      escapeCsvCell(s.mood),
      escapeCsvCell(s.contextSetting),
      escapeCsvCell(s.soundObject),
      escapeCsvCell(s.intensity),
      escapeCsvCell(s.audioUrl || ''),
    ].join(','));
  }

  const csvBody = '\uFEFF' + lines.join('\r\n');
  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="hoclamonline-sound-effects-catalog.csv"',
    },
  });
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) return auth.errorResponse;

  try {
    const body = await request.json();
    const csvText = typeof body?.csvText === 'string' ? body.csvText : '';
    if (!csvText.trim()) {
      return NextResponse.json({ error: 'Nội dung CSV trống.' }, { status: 400 });
    }

    const rows = parseCsvLines(csvText);
    if (rows.length < 2) {
      return NextResponse.json({ error: 'CSV cần có dòng tiêu đề và ít nhất 1 dòng dữ liệu.' }, { status: 400 });
    }

    const headers = rows[0].map((h) => h.toLowerCase());
    const idx = (key: string) => headers.indexOf(key.toLowerCase());

    const iId = idx('id');
    const iName = idx('name');
    const iEn = idx('englishname');
    const iGrp = idx('groupnumber');
    const iDesc = idx('description');
    const iTags = idx('tags');
    const iFmt = idx('format');
    const iLoop = idx('isloop');
    const iLic = idx('license');
    const iSrc = idx('sourcename');
    const iStatus = idx('status');
    const iMood = idx('mood');
    const iCtx = idx('contextsetting');
    const iObj = idx('soundobject');
    const iInt = idx('intensity');

    if (iName === -1) {
      return NextResponse.json({ error: 'CSV thiếu cột bắt buộc `name`.' }, { status: 400 });
    }

    let imported = 0;
    for (let r = 1; r < rows.length; r++) {
      const cols = rows[r];
      const name = cols[iName];
      if (!name) continue;

      const rawId = iId !== -1 ? cols[iId] : undefined;
      const groupNum = iGrp !== -1 && cols[iGrp] ? Math.min(20, Math.max(1, parseInt(cols[iGrp], 10) || 1)) : 1;
      const tagsRaw = iTags !== -1 && cols[iTags] ? cols[iTags] : '';
      const loopVal = iLoop !== -1 ? ['1', 'true', 'yes', 'co', 'có'].includes((cols[iLoop] || '').toLowerCase()) : false;
      const fmtVal = (iFmt !== -1 && cols[iFmt]?.toUpperCase() === 'WAV' ? 'WAV' : 'MP3') as SoundFormat;
      const stVal = (iStatus !== -1 && cols[iStatus]?.toLowerCase() === 'hidden' ? 'hidden' : 'public') as SoundStatus;
      const intVal = (iInt !== -1 && ['nhe-nhang', 'vua-phai', 'manh-me'].includes(cols[iInt])
        ? cols[iInt]
        : 'vua-phai') as SoundIntensity;

      await upsertSoundEffect({
        id: rawId || undefined,
        name,
        englishName: iEn !== -1 && cols[iEn] ? cols[iEn] : name,
        groupNumber: groupNum,
        description: iDesc !== -1 ? cols[iDesc] : undefined,
        tags: tagsRaw ? tagsRaw.split(/[;|]/).map((t) => t.trim()).filter(Boolean) : undefined,
        format: fmtVal,
        isLoop: loopVal,
        license: iLic !== -1 && cols[iLic] ? cols[iLic] : undefined,
        sourceName: iSrc !== -1 && cols[iSrc] ? cols[iSrc] : 'CSV Import',
        status: stVal,
        mood: iMood !== -1 && cols[iMood] ? cols[iMood] : undefined,
        contextSetting: iCtx !== -1 && cols[iCtx] ? cols[iCtx] : undefined,
        soundObject: iObj !== -1 && cols[iObj] ? cols[iObj] : undefined,
        intensity: intVal,
      });
      imported++;
    }

    return NextResponse.json({
      success: true,
      importedCount: imported,
      message: `Đã nhập thành công ${imported} hiệu ứng từ CSV.`,
    });
  } catch (err: any) {
    console.error('POST /api/admin/sfx/csv error:', err);
    return NextResponse.json({ error: err?.message || 'Lỗi khi nhập CSV.' }, { status: 500 });
  }
}
