-- ==============================================================================
-- HOCLAMONLINE.COM - SOUND EFFECTS STUDIO DATABASE & STORAGE SCHEMA
-- Migration: 20261110_sound_effects_studio.sql
-- Store metadata, file URLs, categories, tags, licenses & usage analytics.
-- Audio binary files live strictly in Storage bucket `sfx-assets` (NOT in DB).
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. MAIN SOUND EFFECTS CATALOG TABLE
CREATE TABLE IF NOT EXISTS public.sound_effects (
  id TEXT PRIMARY KEY,                           -- e.g. 'SFX-001' .. 'SFX-300' or custom slug/uuid
  order_index INT NOT NULL DEFAULT 0,
  name TEXT NOT NULL,                            -- Tên tiếng Việt
  english_name TEXT NOT NULL,                    -- English name
  category TEXT NOT NULL,                        -- Primary UI tab: chuyen-canh | va-cham | thien-nhien | doi-song | cong-nghe | cong-viec | hoat-hinh | dien-anh | game | kinh-di | con-nguoi
  category_label TEXT NOT NULL,
  subcategory TEXT NOT NULL,                     -- Group 01..20 name
  group_number INT NOT NULL CHECK (group_number BETWEEN 1 AND 20),
  description TEXT NOT NULL,
  tags TEXT[] NOT NULL DEFAULT '{}',             -- Bilingual Vietnamese + English tags
  duration_seconds NUMERIC(6, 2) DEFAULT NULL,   -- Null when audio file not yet uploaded
  audio_url TEXT DEFAULT NULL,                   -- Public URL in Storage bucket `sfx-assets` (or null)
  storage_path TEXT DEFAULT NULL,                -- Object key inside Storage bucket
  format TEXT NOT NULL DEFAULT 'MP3' CHECK (format IN ('MP3', 'WAV')),
  file_size BIGINT DEFAULT 0,
  mime_type TEXT DEFAULT 'audio/mpeg',
  is_loop BOOLEAN NOT NULL DEFAULT false,
  license TEXT NOT NULL DEFAULT 'CC0 - Miễn phí thương mại (Học Làm Online)',
  source_name TEXT DEFAULT 'HocLamOnline Original / Verified CC0',
  downloads_count INT NOT NULL DEFAULT 0,
  favorites_count INT NOT NULL DEFAULT 0,
  plays_count INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'public' CHECK (status IN ('public', 'hidden')),
  -- AI search metadata
  mood TEXT DEFAULT 'trung-tinh',                -- hào hứng, hồi hộp, vui nhộn, thư giãn, kịch tính, rùng rợn, tự nhiên
  context_setting TEXT DEFAULT 'studio',         -- studio, gia đình, văn phòng, thiên nhiên, thành phố, công trường, game
  sound_object TEXT DEFAULT 'sfx',               -- cửa, nước, tiền, máy móc, bàn phím, kim loại, gió, giọng/biểu cảm...
  intensity TEXT DEFAULT 'vua-phai' CHECK (intensity IN ('nhe-nhang', 'vua-phai', 'manh-me')),
  video_styles TEXT[] NOT NULL DEFAULT '{}',     -- tiktok, youtube, quang-cao, bat-dong-san, ai, phim-ngan, hoat-hinh, giao-duc
  waveform_peaks INT[] NOT NULL DEFAULT '{}',    -- Precomputed 48-bar normalized peaks
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_sfx_category ON public.sound_effects(category);
CREATE INDEX IF NOT EXISTS idx_sfx_group_number ON public.sound_effects(group_number);
CREATE INDEX IF NOT EXISTS idx_sfx_status ON public.sound_effects(status);
CREATE INDEX IF NOT EXISTS idx_sfx_tags ON public.sound_effects USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_sfx_video_styles ON public.sound_effects USING GIN(video_styles);

-- 2. FAVORITES TABLE (Logged-in users)
CREATE TABLE IF NOT EXISTS public.sound_effect_favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sound_id TEXT NOT NULL REFERENCES public.sound_effects(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(user_id, sound_id)
);

-- 3. PLAY HISTORY TABLE (Logged-in users)
CREATE TABLE IF NOT EXISTS public.sound_effect_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sound_id TEXT NOT NULL REFERENCES public.sound_effects(id) ON DELETE CASCADE,
  played_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_sfx_history_user_time ON public.sound_effect_history(user_id, played_at DESC);

-- 4. ROW LEVEL SECURITY
ALTER TABLE public.sound_effects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sound_effect_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sound_effect_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public sound effects readable by everyone" ON public.sound_effects;
CREATE POLICY "Public sound effects readable by everyone"
  ON public.sound_effects FOR SELECT
  USING (
    status = 'public' OR EXISTS (
      SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'super_admin')
    )
  );

DROP POLICY IF EXISTS "Admin manage sound effects" ON public.sound_effects;
CREATE POLICY "Admin manage sound effects"
  ON public.sound_effects FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'super_admin'))
  );

DROP POLICY IF EXISTS "Users manage own favorites" ON public.sound_effect_favorites;
CREATE POLICY "Users manage own favorites"
  ON public.sound_effect_favorites FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own history" ON public.sound_effect_history;
CREATE POLICY "Users manage own history"
  ON public.sound_effect_history FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 5. SUPABASE STORAGE BUCKET `sfx-assets`
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'sfx-assets',
  'sfx-assets',
  true,
  20971520, -- 20MB max per audio file
  ARRAY['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave']
)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read sfx-assets" ON storage.objects;
CREATE POLICY "Public read sfx-assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'sfx-assets');

DROP POLICY IF EXISTS "Admin write sfx-assets" ON storage.objects;
CREATE POLICY "Admin write sfx-assets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'sfx-assets' AND EXISTS (
      SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role IN ('admin', 'super_admin')
    )
  );
