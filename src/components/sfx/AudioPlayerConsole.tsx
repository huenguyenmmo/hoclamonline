"use client";

import React from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Download,
  Heart,
  AlertCircle,
  Music2,
  CheckCircle2,
} from 'lucide-react';
import type { SoundEffectItem } from '@/lib/sfx/types';

interface AudioPlayerConsoleProps {
  currentSound: SoundEffectItem | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  volume: number;
  isMuted: boolean;
  isLooping: boolean;
  audioError: string | null;
  isFavorite: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (time: number) => void;
  onChangeRate: (rate: number) => void;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onToggleLoop: () => void;
  onDownload: (sound: SoundEffectItem) => void;
  onToggleFavorite: (soundId: string) => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const tenths = Math.floor((sec % 1) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
}

export function AudioPlayerConsole({
  currentSound,
  isPlaying,
  currentTime,
  duration,
  playbackRate,
  volume,
  isMuted,
  isLooping,
  audioError,
  isFavorite,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onChangeRate,
  onChangeVolume,
  onToggleMute,
  onToggleLoop,
  onDownload,
  onToggleFavorite,
}: AudioPlayerConsoleProps) {
  const effectiveDuration = duration > 0 ? duration : currentSound?.durationSeconds || 0;
  const progressPct = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const hasAudio = Boolean(currentSound?.audioUrl);
  const peaks = currentSound?.waveformPeaks?.length
    ? currentSound.waveformPeaks
    : Array.from({ length: 48 }, (_, i) => 25 + Math.round(35 * Math.sin(i * 0.4)));

  return (
    <section
      aria-label="Trình phát âm thanh trung tâm"
      className="bg-white rounded-3xl border border-[#F2D9D3] shadow-[0_12px_34px_-16px_rgba(17,24,39,0.12)] overflow-hidden"
    >
      {/* Top thin brand stripe */}
      <div className="h-1 bg-gradient-to-r from-[#FF914D] via-[#C45050] to-[#FF914D]" />

      <div className="p-4 sm:p-6 space-y-4 min-w-0">
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-5 min-w-0">
          {/* Left: Track identity + Primary transport controls */}
          <div className="flex items-center gap-3 w-full lg:w-[320px] min-w-0 shrink-0">
            <button
              type="button"
              onClick={onPrev}
              disabled={!currentSound}
              title="Âm thanh trước"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              disabled={!currentSound || !hasAudio}
              title={isPlaying ? 'Tạm dừng' : 'Phát âm thanh'}
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md transition-all cursor-pointer shrink-0 ${
                hasAudio
                  ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 hover:scale-105 shadow-[0_10px_24px_-6px_rgba(196,80,80,0.5)]'
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={!currentSound}
              title="Âm thanh tiếp theo"
              className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <div className="min-w-0 flex-1 pl-1">
              {currentSound ? (
                <>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-orange-50 text-[#FF914D] border border-orange-200">
                      {currentSound.id}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {currentSound.format}
                    </span>
                    {currentSound.isLoop && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                        LOOP ∞
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 truncate mt-0.5">
                    {currentSound.name}
                  </h3>
                  <p className="text-xs text-slate-500 truncate">
                    {currentSound.englishName} • {currentSound.subcategory}
                  </p>
                </>
              ) : (
                <div className="flex items-center gap-2 text-slate-500">
                  <Music2 className="w-5 h-5 text-[#FF914D]" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">Chưa chọn hiệu ứng</p>
                    <p className="text-xs text-slate-400">Nhấn vào âm thanh bất kỳ để phát thử</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Center: Interactive Waveform + Timeline Scrubbing */}
          <div className="flex-1 min-w-0 w-full space-y-2 bg-slate-50/90 rounded-2xl p-3 sm:p-3.5 border border-slate-200/70 overflow-hidden">
            <div className="flex items-center gap-[2px] sm:gap-1 h-12 select-none w-full overflow-hidden" role="group" aria-label="Sóng âm tương tác">
              {peaks.map((heightPct, idx) => {
                const barPct = ((idx + 0.5) / peaks.length) * 100;
                const isActive = barPct <= progressPct;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!hasAudio || effectiveDuration <= 0}
                    onClick={() => {
                      if (effectiveDuration > 0) {
                        onSeek(((idx + 0.5) / peaks.length) * effectiveDuration);
                      }
                    }}
                    title={hasAudio ? `Tua tới ${Math.round((idx / peaks.length) * 100)}%` : undefined}
                    className="flex-1 min-w-0 h-full flex items-center justify-center group cursor-pointer disabled:cursor-default"
                  >
                    <span
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[6px] rounded-full transition-colors duration-150 ${
                        isActive
                          ? 'bg-[#FF914D]'
                          : hasAudio
                            ? 'bg-slate-300 group-hover:bg-orange-300'
                            : 'bg-slate-200'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-mono font-semibold text-slate-600 w-12 shrink-0">
                {formatClock(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={effectiveDuration > 0 ? effectiveDuration : 1}
                step={0.05}
                value={Math.min(currentTime, effectiveDuration || 1)}
                disabled={!hasAudio || effectiveDuration <= 0}
                onChange={(e) => onSeek(parseFloat(e.target.value))}
                aria-label="Thanh tiến trình âm thanh"
                className="flex-1 h-1.5 accent-[#FF914D] cursor-pointer disabled:opacity-40"
              />
              <span className="text-[11px] font-mono font-semibold text-slate-500 w-12 text-right shrink-0">
                {effectiveDuration > 0 ? formatClock(effectiveDuration) : '--:--'}
              </span>
            </div>
          </div>

          {/* Right: Speed, Loop, Volume, Favorite, Download */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2 shrink-0">
            {/* Speed pills */}
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200/70" role="group" aria-label="Tốc độ phát">
              {[0.5, 1, 1.5, 2].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => onChangeRate(rate)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    playbackRate === rate
                      ? 'bg-white text-[#FF914D] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>

            {/* Loop */}
            <button
              type="button"
              onClick={onToggleLoop}
              title="Bật/tắt phát lặp"
              className={`px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                isLooping
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lặp</span>
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-label="Tắt/Bật tiếng"
                className="text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={(e) => onChangeVolume(parseFloat(e.target.value))}
                aria-label="Điều chỉnh âm lượng"
                className="w-16 sm:w-20 h-1.5 accent-[#FF914D] cursor-pointer"
              />
            </div>

            {/* Favorite */}
            {currentSound && (
              <button
                type="button"
                onClick={() => onToggleFavorite(currentSound.id)}
                title={isFavorite ? 'Bỏ khỏi yêu thích' : 'Thêm vào yêu thích'}
                className={`p-2 rounded-xl border transition-all cursor-pointer ${
                  isFavorite
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-200'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
              </button>
            )}

            {/* Download */}
            {currentSound && (
              <button
                type="button"
                onClick={() => onDownload(currentSound)}
                disabled={!hasAudio}
                className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ${
                  hasAudio
                    ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white'
                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải {currentSound.format}</span>
              </button>
            )}
          </div>
        </div>

        {/* Status / Honest Error / License Info Strip */}
        {audioError ? (
          <div className="flex items-center gap-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{audioError}</span>
          </div>
        ) : currentSound && !hasAudio ? (
          <div className="flex items-center justify-between gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                Hiệu ứng <strong>{currentSound.name}</strong> đang ở trạng thái <strong>Chờ Admin tải lên file âm thanh hợp pháp</strong>. Vui lòng chọn các hiệu ứng có nhãn &quot;Sẵn sàng&quot; để nghe &amp; tải ngay.
              </span>
            </div>
          </div>
        ) : currentSound ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Giấy phép: {currentSound.license}</span>
            </div>
            <div className="flex items-center gap-4">
              <span>Lượt nghe: <strong className="text-slate-700">{currentSound.plays}</strong></span>
              <span>Lượt tải: <strong className="text-slate-700">{currentSound.downloads}</strong></span>
              <span>Yêu thích: <strong className="text-slate-700">{currentSound.favorites}</strong></span>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
