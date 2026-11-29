"use client";

import React from 'react';
import {
  Play,
  Pause,
  Download,
  Heart,
  Repeat,
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { SoundEffectItem } from '@/lib/sfx/types';

interface SoundCardProps {
  sound: SoundEffectItem;
  isSelected: boolean;
  isPlaying: boolean;
  progressPercent: number;
  isFavorite: boolean;
  isLoopingSelected: boolean;
  onSelectAndPlay: (sound: SoundEffectItem, forceLoop?: boolean) => void;
  onSelectOnly: (sound: SoundEffectItem) => void;
  onDownload: (sound: SoundEffectItem) => void;
  onToggleFavorite: (soundId: string) => void;
  onToggleCardLoop: (sound: SoundEffectItem) => void;
}

export function SoundCard({
  sound,
  isSelected,
  isPlaying,
  progressPercent,
  isFavorite,
  isLoopingSelected,
  onSelectAndPlay,
  onSelectOnly,
  onDownload,
  onToggleFavorite,
  onToggleCardLoop,
}: SoundCardProps) {
  const hasAudio = Boolean(sound.audioUrl);
  const peaks = sound.waveformPeaks?.length
    ? sound.waveformPeaks
    : Array.from({ length: 48 }, (_, i) => 24 + Math.round(35 * Math.sin(i * 0.4)));

  return (
    <article
      onClick={() => onSelectOnly(sound)}
      className={`group rounded-2xl p-4 sm:p-5 border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3.5 min-w-0 overflow-hidden ${
        isSelected
          ? 'bg-orange-50/40 border-[#FF914D] shadow-md shadow-orange-500/10 ring-1 ring-[#FF914D]/30'
          : 'bg-white border-[#F2D9D3] shadow-xs hover:shadow-md hover:border-slate-300'
      }`}
    >
      {/* Row 1: Play Button + Name & Category + Loop/Format Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          {/* 1. Nút nghe thử */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectAndPlay(sound);
            }}
            title={hasAudio ? (isPlaying ? 'Tạm dừng' : 'Nghe thử') : 'Chưa có file âm thanh'}
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer ${
              !hasAudio
                ? 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                : isPlaying
                  ? 'bg-[#FF914D] text-white shadow-md shadow-orange-500/30 scale-105'
                  : 'bg-[#C45050]/10 text-[#C45050] hover:bg-[#FF914D] hover:text-white'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0">
            {/* 2. Tên hiệu ứng + ID */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <h4 className="font-bold text-sm sm:text-[15px] text-slate-900 group-hover:text-[#C45050] transition-colors truncate">
                {sound.name}
              </h4>
              <span className="text-[10px] font-mono text-slate-400">#{sound.id.replace('SFX-', '')}</span>
            </div>

            {/* English name & 3. Danh mục */}
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {sound.englishName} <span className="text-slate-300">•</span>{' '}
              <span className="text-[#C45050] font-medium">{sound.categoryLabel}</span>
            </p>
            <p className="text-[11px] text-slate-400 truncate mt-0.5">{sound.description}</p>
          </div>
        </div>

        {/* 10. Nhãn Xu hướng + Loop + Trạng thái file */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
          {sound.category === 'thinh-hanh' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
              🔥 Thịnh hành
            </span>
          )}
          {sound.category === 'asmr' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-700 border border-teal-200">
              🎧 ASMR
            </span>
          )}
          {sound.category === 'luot-chuyen-canh' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
              💨 Âm lướt
            </span>
          )}
          {sound.isLoop && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Repeat className="w-2.5 h-2.5" />
              Loop
            </span>
          )}
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              hasAudio
                ? 'bg-slate-100 text-slate-700'
                : 'bg-amber-50 text-amber-700 border border-amber-200'
            }`}
          >
            {hasAudio ? sound.format : 'Chờ file'}
          </span>
        </div>
      </div>

      {/* Row 2: 4. Sóng âm trực quan */}
      <div
        className={`h-10 px-2.5 rounded-xl flex items-center gap-[2px] border ${
          isSelected ? 'bg-white border-orange-200/80' : 'bg-slate-50/80 border-slate-100'
        }`}
      >
        {peaks.slice(0, 40).map((val, idx) => {
          const pct = ((idx + 0.5) / 40) * 100;
          const active = isPlaying && pct <= progressPercent;
          return (
            <span
              key={idx}
              style={{ height: `${Math.max(16, Math.min(92, val))}%` }}
              className={`flex-1 rounded-full transition-colors duration-150 ${
                active
                  ? 'bg-[#FF914D]'
                  : hasAudio
                    ? isSelected
                      ? 'bg-orange-200'
                      : 'bg-slate-300 group-hover:bg-slate-400'
                    : 'bg-slate-200/80'
              }`}
            />
          );
        })}
      </div>

      {/* Row 3: 5. Thời lượng, 6. Số lượt tải, 7. Tải xuống, 8. Yêu thích, 9. Nút phát lặp */}
      <div className="flex items-center justify-between gap-2 pt-1 text-xs">
        <div className="flex items-center gap-3 text-slate-500">
          {/* 5. Thời lượng */}
          <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {sound.durationSeconds !== null ? `${sound.durationSeconds.toFixed(1)}s` : 'Chờ file'}
          </span>

          {/* 6. Số lượt tải */}
          <span className="inline-flex items-center gap-1 font-medium" title="Số lượt tải">
            <Download className="w-3.5 h-3.5 text-slate-400" />
            {sound.downloads}
          </span>

          {hasAudio ? (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Sẵn sàng
            </span>
          ) : (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-amber-600 font-medium">
              <AlertCircle className="w-3 h-3" /> Chưa có MP3
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          {/* 9. Nút phát lặp */}
          <button
            type="button"
            onClick={() => onToggleCardLoop(sound)}
            disabled={!hasAudio}
            title="Phát lặp âm thanh này"
            className={`p-1.5 rounded-lg border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              isLoopingSelected
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>

          {/* 8. Nút yêu thích */}
          <button
            type="button"
            onClick={() => onToggleFavorite(sound.id)}
            title={isFavorite ? 'Bỏ yêu thích' : 'Yêu thích'}
            className={`px-2 py-1.5 rounded-lg border inline-flex items-center gap-1 text-[11px] font-bold transition-all cursor-pointer ${
              isFavorite
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'bg-white border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-200'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{sound.favorites}</span>
          </button>

          {/* 7. Nút tải xuống */}
          <button
            type="button"
            onClick={() => onDownload(sound)}
            disabled={!hasAudio}
            className={`px-3 py-1.5 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer ${
              hasAudio
                ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white shadow-xs'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Tải</span>
          </button>
        </div>
      </div>
    </article>
  );
}
