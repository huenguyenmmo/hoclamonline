import fs from 'fs';
import path from 'path';
import { createClient } from '@supabase/supabase-js';
import { buildInitial300Catalog, CATEGORY_TABS, SOUND_GROUPS } from './catalog-300';
import type { SoundCategorySlug, SoundEffectItem, SoundFormat, SoundStatus } from './types';

const STORAGE_ROOT = path.join(process.cwd(), 'storage');
export const SFX_AUDIO_DIR = path.join(STORAGE_ROOT, 'sfx-audio');
const SFX_META_DIR = path.join(STORAGE_ROOT, 'sfx-metadata');
const CATALOG_FILE = path.join(SFX_META_DIR, 'catalog.json');
const FAVORITES_FILE = path.join(SFX_META_DIR, 'favorites.json');
const HISTORY_FILE = path.join(SFX_META_DIR, 'history.json');

export function isLiveSupabaseConfigured(): boolean {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return false;
  if (url.includes('your-supabase-project') || url.includes('example.supabase.co')) return false;
  return url.startsWith('https://') || url.startsWith('http://');
}

export function getLiveSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function ensureStorageDirs() {
  if (!fs.existsSync(SFX_AUDIO_DIR)) fs.mkdirSync(SFX_AUDIO_DIR, { recursive: true });
  if (!fs.existsSync(SFX_META_DIR)) fs.mkdirSync(SFX_META_DIR, { recursive: true });
}

function readLocalCatalogSync(): SoundEffectItem[] {
  ensureStorageDirs();
  if (!fs.existsSync(CATALOG_FILE)) {
    const initial = buildInitial300Catalog();
    fs.writeFileSync(CATALOG_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(CATALOG_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as SoundEffectItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = buildInitial300Catalog();
      fs.writeFileSync(CATALOG_FILE, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    return parsed;
  } catch {
    const initial = buildInitial300Catalog();
    fs.writeFileSync(CATALOG_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function writeLocalCatalogSync(items: SoundEffectItem[]) {
  ensureStorageDirs();
  fs.writeFileSync(CATALOG_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

function mapSupabaseRowToItem(row: Record<string, any>): SoundEffectItem {
  return {
    id: row.id,
    orderIndex: Number(row.order_index || 0),
    name: row.name,
    englishName: row.english_name,
    category: row.category,
    categoryLabel: row.category_label,
    subcategory: row.subcategory,
    groupNumber: Number(row.group_number || 1),
    description: row.description || '',
    tags: Array.isArray(row.tags) ? row.tags : [],
    durationSeconds: row.duration_seconds !== null && row.duration_seconds !== undefined ? Number(row.duration_seconds) : null,
    audioUrl: row.audio_url || null,
    storagePath: row.storage_path || null,
    format: (row.format || 'MP3') as SoundFormat,
    fileSize: Number(row.file_size || 0),
    mimeType: row.mime_type || 'audio/mpeg',
    isLoop: Boolean(row.is_loop),
    license: row.license || 'CC0 - Miễn phí thương mại',
    sourceName: row.source_name || '',
    downloads: Number(row.downloads_count || 0),
    favorites: Number(row.favorites_count || 0),
    plays: Number(row.plays_count || 0),
    status: (row.status || 'public') as SoundStatus,
    mood: row.mood || 'tu-nhien',
    contextSetting: row.context_setting || 'studio',
    soundObject: row.sound_object || 'sfx',
    intensity: row.intensity || 'vua-phai',
    videoStyles: Array.isArray(row.video_styles) ? row.video_styles : [],
    waveformPeaks: Array.isArray(row.waveform_peaks) && row.waveform_peaks.length > 0
      ? row.waveform_peaks
      : Array.from({ length: 48 }, () => 35),
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export async function getAllSoundEffects(includeHidden = false): Promise<SoundEffectItem[]> {
  if (isLiveSupabaseConfigured()) {
    try {
      const db = getLiveSupabaseAdmin();
      let query = db.from('sound_effects').select('*').order('order_index', { ascending: true });
      if (!includeHidden) query = query.eq('status', 'public');
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map(mapSupabaseRowToItem);
      }
    } catch (err) {
      console.warn('Supabase fallback to local SFX catalog:', err);
    }
  }

  const all = readLocalCatalogSync();
  return includeHidden ? all : all.filter((item) => item.status === 'public');
}

export async function getSoundEffectById(id: string): Promise<SoundEffectItem | null> {
  const all = await getAllSoundEffects(true);
  return all.find((s) => s.id.toLowerCase() === id.toLowerCase()) || null;
}

export function resolveLocalAudioFile(item: SoundEffectItem): { fullPath: string; size: number; mimeType: string; ext: string } | null {
  if (!item.storagePath) return null;
  // Prevent directory traversal
  const safeName = path.basename(item.storagePath);
  const fullPath = path.join(SFX_AUDIO_DIR, safeName);
  if (!fs.existsSync(fullPath)) return null;
  const stat = fs.statSync(fullPath);
  if (!stat.isFile() || stat.size === 0) return null;
  const ext = path.extname(safeName).replace('.', '').toLowerCase() || item.format.toLowerCase();
  const mimeType = ext === 'wav' ? 'audio/wav' : 'audio/mpeg';
  return { fullPath, size: stat.size, mimeType, ext };
}

export async function upsertSoundEffect(payload: Partial<SoundEffectItem> & { id?: string }): Promise<SoundEffectItem> {
  const all = readLocalCatalogSync();
  const now = new Date().toISOString();
  const existingIdx = payload.id ? all.findIndex((x) => x.id === payload.id) : -1;

  const groupNum = Number(payload.groupNumber || (existingIdx >= 0 ? all[existingIdx].groupNumber : 1));
  const groupInfo = SOUND_GROUPS.find((g) => g.groupNumber === groupNum) || SOUND_GROUPS[0];
  const categorySlug = (payload.category || groupInfo.category) as Exclude<SoundCategorySlug, 'all'>;
  const categoryInfo = CATEGORY_TABS.find((c) => c.slug === categorySlug) || CATEGORY_TABS[1];

  let updatedItem: SoundEffectItem;
  if (existingIdx >= 0) {
    updatedItem = {
      ...all[existingIdx],
      ...payload,
      groupNumber: groupNum,
      subcategory: payload.subcategory || groupInfo.name,
      category: categorySlug,
      categoryLabel: categoryInfo.label,
      updatedAt: now,
    };
    all[existingIdx] = updatedItem;
  } else {
    const nextNum = all.reduce((max, s) => Math.max(max, s.orderIndex || 0), 0) + 1;
    const newId = payload.id || `SFX-${String(nextNum).padStart(3, '0')}`;
    updatedItem = {
      id: newId,
      orderIndex: nextNum,
      name: payload.name?.trim() || 'Hiệu ứng mới',
      englishName: payload.englishName?.trim() || 'New Effect',
      category: categorySlug,
      categoryLabel: categoryInfo.label,
      subcategory: payload.subcategory || groupInfo.name,
      groupNumber: groupNum,
      description: payload.description?.trim() || '',
      tags: payload.tags || [],
      durationSeconds: payload.durationSeconds ?? null,
      audioUrl: payload.audioUrl ?? null,
      storagePath: payload.storagePath ?? null,
      format: (payload.format || 'MP3') as SoundFormat,
      fileSize: payload.fileSize || 0,
      mimeType: payload.mimeType || 'audio/mpeg',
      isLoop: Boolean(payload.isLoop),
      license: payload.license || 'CC0 - Miễn phí thương mại',
      sourceName: payload.sourceName || 'Admin Upload',
      downloads: 0,
      favorites: 0,
      plays: 0,
      status: (payload.status || 'public') as SoundStatus,
      mood: payload.mood || 'tu-nhien',
      contextSetting: payload.contextSetting || 'studio',
      soundObject: payload.soundObject || 'sfx',
      intensity: payload.intensity || 'vua-phai',
      videoStyles: payload.videoStyles || ['tiktok', 'youtube'],
      waveformPeaks: payload.waveformPeaks && payload.waveformPeaks.length > 0
        ? payload.waveformPeaks
        : Array.from({ length: 48 }, (_, i) => 24 + Math.round(45 * Math.sin(Math.PI * (i / 47)))),
      createdAt: now,
      updatedAt: now,
    };
    all.unshift(updatedItem);
  }

  writeLocalCatalogSync(all);

  if (isLiveSupabaseConfigured()) {
    try {
      const db = getLiveSupabaseAdmin();
      await db.from('sound_effects').upsert({
        id: updatedItem.id,
        order_index: updatedItem.orderIndex,
        name: updatedItem.name,
        english_name: updatedItem.englishName,
        category: updatedItem.category,
        category_label: updatedItem.categoryLabel,
        subcategory: updatedItem.subcategory,
        group_number: updatedItem.groupNumber,
        description: updatedItem.description,
        tags: updatedItem.tags,
        duration_seconds: updatedItem.durationSeconds,
        audio_url: updatedItem.audioUrl,
        storage_path: updatedItem.storagePath,
        format: updatedItem.format,
        file_size: updatedItem.fileSize || 0,
        mime_type: updatedItem.mimeType,
        is_loop: updatedItem.isLoop,
        license: updatedItem.license,
        source_name: updatedItem.sourceName,
        downloads_count: updatedItem.downloads,
        favorites_count: updatedItem.favorites,
        plays_count: updatedItem.plays,
        status: updatedItem.status,
        mood: updatedItem.mood,
        context_setting: updatedItem.contextSetting,
        sound_object: updatedItem.soundObject,
        intensity: updatedItem.intensity,
        video_styles: updatedItem.videoStyles,
        waveform_peaks: updatedItem.waveformPeaks,
        updated_at: now,
      });
    } catch (err) {
      console.warn('Supabase sound_effects upsert skipped/failed:', err);
    }
  }

  return updatedItem;
}

export async function deleteSoundEffect(id: string): Promise<boolean> {
  const all = readLocalCatalogSync();
  const idx = all.findIndex((s) => s.id === id);
  if (idx === -1) return false;

  const target = all[idx];
  // Remove local audio binary if present
  if (target.storagePath) {
    const safeName = path.basename(target.storagePath);
    const fullPath = path.join(SFX_AUDIO_DIR, safeName);
    if (fs.existsSync(fullPath)) {
      try {
        fs.unlinkSync(fullPath);
      } catch {}
    }
  }

  all.splice(idx, 1);
  writeLocalCatalogSync(all);

  if (isLiveSupabaseConfigured()) {
    try {
      const db = getLiveSupabaseAdmin();
      await db.from('sound_effects').delete().eq('id', id);
    } catch {}
  }
  return true;
}

export async function incrementSoundStat(id: string, field: 'downloads' | 'plays' | 'favorites', delta = 1): Promise<number> {
  const all = readLocalCatalogSync();
  const item = all.find((s) => s.id === id);
  if (!item) return 0;

  item[field] = Math.max(0, (item[field] || 0) + delta);
  item.updatedAt = new Date().toISOString();
  writeLocalCatalogSync(all);

  if (isLiveSupabaseConfigured()) {
    try {
      const db = getLiveSupabaseAdmin();
      const col = field === 'downloads' ? 'downloads_count' : field === 'plays' ? 'plays_count' : 'favorites_count';
      await db.from('sound_effects').update({ [col]: item[field] }).eq('id', id);
    } catch {}
  }

  return item[field];
}

// ---------------- FAVORITES & HISTORY PERSISTENCE ----------------
interface UserFavoritesStore {
  [userKey: string]: string[];
}

interface HistoryRecord {
  soundId: string;
  playedAt: string;
}

interface UserHistoryStore {
  [userKey: string]: HistoryRecord[];
}

export function getUserFavorites(userKey: string): string[] {
  ensureStorageDirs();
  if (!fs.existsSync(FAVORITES_FILE)) return [];
  try {
    const store = JSON.parse(fs.readFileSync(FAVORITES_FILE, 'utf-8')) as UserFavoritesStore;
    return Array.isArray(store[userKey]) ? store[userKey] : [];
  } catch {
    return [];
  }
}

export async function toggleUserFavorite(userKey: string, soundId: string): Promise<{ favorited: boolean; favoritesList: string[]; newCount: number }> {
  ensureStorageDirs();
  let store: UserFavoritesStore = {};
  if (fs.existsSync(FAVORITES_FILE)) {
    try {
      store = JSON.parse(fs.readFileSync(FAVORITES_FILE, 'utf-8')) as UserFavoritesStore;
    } catch {}
  }

  const current = new Set(Array.isArray(store[userKey]) ? store[userKey] : []);
  let favorited: boolean;
  if (current.has(soundId)) {
    current.delete(soundId);
    favorited = false;
  } else {
    current.add(soundId);
    favorited = true;
  }

  store[userKey] = Array.from(current);
  fs.writeFileSync(FAVORITES_FILE, JSON.stringify(store, null, 2), 'utf-8');
  const newCount = await incrementSoundStat(soundId, 'favorites', favorited ? 1 : -1);

  return { favorited, favoritesList: store[userKey], newCount };
}

export function getUserHistory(userKey: string): HistoryRecord[] {
  ensureStorageDirs();
  if (!fs.existsSync(HISTORY_FILE)) return [];
  try {
    const store = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8')) as UserHistoryStore;
    return Array.isArray(store[userKey]) ? store[userKey] : [];
  } catch {
    return [];
  }
}

export async function recordUserPlayHistory(userKey: string, soundId: string): Promise<{ history: HistoryRecord[]; newPlayCount: number }> {
  ensureStorageDirs();
  let store: UserHistoryStore = {};
  if (fs.existsSync(HISTORY_FILE)) {
    try {
      store = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf-8')) as UserHistoryStore;
    } catch {}
  }

  const prev = Array.isArray(store[userKey]) ? store[userKey] : [];
  const filtered = prev.filter((r) => r.soundId !== soundId);
  const updated = [{ soundId, playedAt: new Date().toISOString() }, ...filtered].slice(0, 50);
  store[userKey] = updated;
  fs.writeFileSync(HISTORY_FILE, JSON.stringify(store, null, 2), 'utf-8');

  const newPlayCount = await incrementSoundStat(soundId, 'plays', 1);
  return { history: updated, newPlayCount };
}

export async function saveUploadedAudioBinary(
  soundId: string,
  buffer: Buffer,
  originalFilename: string,
  mimeType: string
): Promise<{
  audioUrl: string;
  storagePath: string;
  format: SoundFormat;
  fileSize: number;
}> {
  ensureStorageDirs();
  const ext = path.extname(originalFilename).toLowerCase().includes('wav') || mimeType.includes('wav')
    ? 'wav'
    : 'mp3';
  const format: SoundFormat = ext === 'wav' ? 'WAV' : 'MP3';
  const cleanSlug = originalFilename
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40) || 'audio';

  const fileName = `${soundId.toLowerCase()}-${Date.now()}-${cleanSlug}.${ext}`;

  // Nếu có Supabase Live Storage, tải lên bucket sfx-assets
  if (isLiveSupabaseConfigured()) {
    try {
      const db = getLiveSupabaseAdmin();
      const { data: buckets } = await db.storage.listBuckets();
      if (!buckets?.some((b) => b.name === 'sfx-assets')) {
        await db.storage.createBucket('sfx-assets', { public: true, fileSizeLimit: 20971520 });
      }
      const { data, error } = await db.storage.from('sfx-assets').upload(fileName, buffer, {
        contentType: mimeType || (ext === 'wav' ? 'audio/wav' : 'audio/mpeg'),
        upsert: true,
      });
      if (!error && data) {
        const { data: urlData } = db.storage.from('sfx-assets').getPublicUrl(data.path);
        return {
          audioUrl: urlData.publicUrl,
          storagePath: data.path,
          format,
          fileSize: buffer.length,
        };
      }
    } catch (err) {
      console.warn('Supabase Storage upload error, falling back to local disk storage:', err);
    }
  }

  // Lưu file âm thanh nhị phân ra thư mục storage/sfx-audio (tuyệt đối không lưu trong database JSON)
  const fullPath = path.join(SFX_AUDIO_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);

  return {
    audioUrl: `/api/sfx/stream/${soundId}`,
    storagePath: fileName,
    format,
    fileSize: buffer.length,
  };
}
