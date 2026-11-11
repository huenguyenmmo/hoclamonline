"use client";

import React, { useState } from 'react';
import {
  Sparkles,
  Search,
  FileText,
  Play,
  Pause,
  Download,
  SlidersHorizontal,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';
import type {
  AISearchFilters,
  AISearchResponse,
  ScriptSceneMatch,
  SoundEffectItem,
} from '@/lib/sfx/types';

interface AiSfxWorkspaceProps {
  currentSoundId: string | null;
  isPlaying: boolean;
  onPlaySound: (sound: SoundEffectItem) => void;
  onDownload: (sound: SoundEffectItem) => void;
  sectionRef?: React.RefObject<HTMLDivElement | null>;
}

const EXAMPLE_PROMPTS = [
  'Tiếng lướt chuyển cảnh nhanh, mạnh và hiện đại.',
  'Âm thanh ASMR gõ hộp, rót nước và gõ phím cơ.',
  'Tiếng mở cửa bước vào căn phòng.',
  'Tiếng mưa rơi trên mái nhà.',
  'Tiếng tiền xu rơi khi giới thiệu sản phẩm.',
  'Nhạc nền hồi hộp cho video kinh dị.',
];

const DEMO_SCRIPT = `[CẢNH SỐ 1]
Thời gian: 00:00 – 00:03
Hình ảnh: Chuyển cảnh nhanh mở đầu gian bếp lúc nửa đêm, mở cửa bước vào tìm đồ ăn.
Âm thanh / hiệu ứng: Whoosh nhanh + mở cửa

[CẢNH SỐ 2]
Thời gian: 00:03 – 00:12
Hình ảnh: Tiếng nước sôi chế mì, trời bên ngoài mưa nhẹ rơi trên mái nhà.
Âm thanh / hiệu ứng: Mưa nhẹ + nước sôi

[CẢNH SỐ 3]
Thời gian: 00:12 – 00:25
Hình ảnh: Thử nghiệm sản phẩm, xuất hiện icon lấp lánh và màn hình gõ thông báo.
Âm thanh / hiệu ứng: Lấp lánh + pop up

[CẢNH KẾT]
Thời gian: 00:25 – 00:30
Hành động: Màn hình chốt đơn giảm giá, tiếng tiền xu rơi và thông báo thanh toán.
CTA: Bấm vào giỏ hàng ngay!`;

export function AiSfxWorkspace({
  currentSoundId,
  isPlaying,
  onPlaySound,
  onDownload,
  sectionRef,
}: AiSfxWorkspaceProps) {
  const [activeAiTab, setActiveAiTab] = useState<'finder' | 'script'>('finder');

  // AI Sound Finder State
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<AISearchFilters>({
    mood: 'all',
    contextSetting: 'all',
    soundObject: 'all',
    durationRange: 'all',
    intensity: 'all',
    videoStyle: 'all',
  });
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<AISearchResponse | null>(null);

  // AI Script Analyzer State
  const [scriptText, setScriptText] = useState('');
  const [isAnalyzingScript, setIsAnalyzingScript] = useState(false);
  const [scriptScenes, setScriptScenes] = useState<ScriptSceneMatch[]>([]);
  const [scriptDisclaimer, setScriptDisclaimer] = useState('');

  const runAiSearch = async (overrideQuery?: string, overrideFilters?: AISearchFilters) => {
    const q = overrideQuery !== undefined ? overrideQuery : query;
    const flt = overrideFilters !== undefined ? overrideFilters : filters;
    setIsSearching(true);
    try {
      const res = await fetch('/api/sfx/ai-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, filters: flt, limit: 12 }),
      });
      const data = await res.json();
      if (data.success) {
        setSearchResult(data);
      }
    } catch (err) {
      console.error('AI Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  const runScriptAnalysis = async (overrideText?: string) => {
    const textToUse = overrideText !== undefined ? overrideText : scriptText;
    if (!textToUse.trim()) return;
    setIsAnalyzingScript(true);
    try {
      const res = await fetch('/api/sfx/ai-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scriptText: textToUse }),
      });
      const data = await res.json();
      if (data.success) {
        setScriptScenes(data.scenes || []);
        setScriptDisclaimer(data.disclaimer || '');
      }
    } catch (err) {
      console.error('AI Script error:', err);
    } finally {
      setIsAnalyzingScript(false);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="ai-sound-workspace"
      className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden"
    >
      {/* Top Dual-Mode Tabs Bar */}
      <div className="bg-slate-50/90 border-b border-slate-200/80 px-4 sm:px-6 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveAiTab('finder')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeAiTab === 'finder'
                ? 'border-[#F28A24] text-[#0C4E80] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#F28A24]" />
            <span>AI Tìm Âm Thanh Thông Minh</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveAiTab('script')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 transition-all flex items-center gap-2 cursor-pointer ${
              activeAiTab === 'script'
                ? 'border-[#F28A24] text-[#0C4E80] bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4 text-[#0C4E80]" />
            <span>AI Gợi Ý Theo Kịch Bản</span>
          </button>
        </div>

        <span className="text-[11px] font-medium text-slate-500 pb-2 sm:pb-0">
          100% file sẵn sàng nghe &amp; tải • Không tạo kết quả giả
        </span>
      </div>

      {/* PANEL 1: AI TÌM ÂM THANH */}
      {activeAiTab === 'finder' && (
        <div className="p-5 sm:p-7 space-y-5">
          {/* Prompt Input Row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    runAiSearch();
                  }
                }}
                placeholder="Bạn đang cần âm thanh như thế nào?"
                className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]/30 focus:border-[#F28A24] transition-all"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`px-3.5 py-3.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  showAdvancedFilters
                    ? 'bg-slate-100 border-slate-300 text-slate-800'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden md:inline">Bộ lọc AI</span>
              </button>

              <button
                type="button"
                onClick={() => runAiSearch()}
                disabled={isSearching}
                className="bg-[#F28A24] hover:bg-[#d9771a] disabled:opacity-60 text-white font-bold px-6 py-3.5 rounded-2xl text-sm shadow-md shadow-orange-500/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSearching ? 'Đang tìm...' : 'Tìm Bằng AI'}</span>
              </button>
            </div>
          </div>

          {/* 6 Example Suggestions */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Gợi ý mô tả nhanh (Nhấn để tìm ngay):
            </p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setQuery(ex);
                    runAiSearch(ex);
                  }}
                  className="text-xs bg-slate-50 hover:bg-orange-50 text-slate-700 hover:text-[#F28A24] border border-slate-200 hover:border-orange-200 px-3 py-1.5 rounded-full transition-colors cursor-pointer text-left"
                >
                  ✨ {ex}
                </button>
              ))}
            </div>
          </div>

          {/* 6 AI Attribute Filters */}
          {showAdvancedFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 bg-slate-50/90 p-3.5 rounded-2xl border border-slate-200/70">
              {/* Cảm xúc */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Cảm xúc</label>
                <select
                  value={filters.mood || 'all'}
                  onChange={(e) => {
                    const next = { ...filters, mood: e.target.value };
                    setFilters(next);
                    runAiSearch(query, next);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <option value="all">Tất cả</option>
                  <option value="hao-hung">Hào hứng</option>
                  <option value="hoi-hop">Hồi hộp</option>
                  <option value="vui-nhon">Vui nhộn</option>
                  <option value="thu-gian">Thư giãn</option>
                  <option value="kich-tinh">Kịch tính</option>
                  <option value="rung-ron">Rùng rợn</option>
                  <option value="chuyen-nghiep">Chuyên nghiệp</option>
                  <option value="tu-nhien">Tự nhiên</option>
                </select>
              </div>

              {/* Bối cảnh */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Bối cảnh</label>
                <select
                  value={filters.contextSetting || 'all'}
                  onChange={(e) => {
                    const next = { ...filters, contextSetting: e.target.value };
                    setFilters(next);
                    runAiSearch(query, next);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <option value="all">Tất cả</option>
                  <option value="studio">Studio / Mạng XH</option>
                  <option value="gia-dinh">Gia đình / Nhà ở</option>
                  <option value="van-phong">Văn phòng</option>
                  <option value="thien-nhien">Thiên nhiên</option>
                  <option value="thanh-pho">Thành phố / Đường phố</option>
                  <option value="cong-truong">Công trường / Xưởng</option>
                  <option value="kinh-doanh">Kinh doanh / Bán hàng</option>
                  <option value="game">Game / Arcade</option>
                  <option value="kinh-di">Kinh dị</option>
                </select>
              </div>

              {/* Vật thể */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Vật thể</label>
                <select
                  value={filters.soundObject || 'all'}
                  onChange={(e) => {
                    const next = { ...filters, soundObject: e.target.value };
                    setFilters(next);
                    runAiSearch(query, next);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <option value="all">Tất cả</option>
                  <option value="gio">Gió / Whoosh</option>
                  <option value="cua">Cửa / Khóa</option>
                  <option value="nuoc">Nước / Mưa</option>
                  <option value="tien">Tiền xu / Thu ngân</option>
                  <option value="may-moc">Máy móc / Động cơ</option>
                  <option value="chuong">Chuông / Thông báo</option>
                  <option value="ban-phim">Bàn phím / Chuột</option>
                  <option value="kim-loai">Kim loại / Kiếm</option>
                  <option value="nhac-nen">Nhạc nền Loop</option>
                  <option value="giong-noi">Giọng / Biểu cảm</option>
                </select>
              </div>

              {/* Thời lượng */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Thời lượng</label>
                <select
                  value={filters.durationRange || 'all'}
                  onChange={(e) => {
                    const next = { ...filters, durationRange: e.target.value as any };
                    setFilters(next);
                    runAiSearch(query, next);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <option value="all">Mọi thời lượng</option>
                  <option value="under1">Dưới 1 giây</option>
                  <option value="1to3">1 – 3 giây</option>
                  <option value="3to5">3 – 5 giây</option>
                  <option value="over5">Trên 5 giây</option>
                </select>
              </div>

              {/* Cường độ */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Cường độ</label>
                <select
                  value={filters.intensity || 'all'}
                  onChange={(e) => {
                    const next = { ...filters, intensity: e.target.value };
                    setFilters(next);
                    runAiSearch(query, next);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <option value="all">Tất cả</option>
                  <option value="nhe-nhang">Nhẹ nhàng / Êm</option>
                  <option value="vua-phai">Vừa phải</option>
                  <option value="manh-me">Mạnh mẽ / Bùng nổ</option>
                </select>
              </div>

              {/* Phong cách video */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Phong cách video</label>
                <select
                  value={filters.videoStyle || 'all'}
                  onChange={(e) => {
                    const next = { ...filters, videoStyle: e.target.value };
                    setFilters(next);
                    runAiSearch(query, next);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700"
                >
                  <option value="all">Tất cả</option>
                  <option value="tiktok">TikTok / Reels</option>
                  <option value="quang-cao">Quảng cáo sản phẩm</option>
                  <option value="bat-dong-san">Bất động sản</option>
                  <option value="ai">Video AI / Tech</option>
                  <option value="youtube">YouTube / Vlog</option>
                  <option value="phim-ngan">Phim ngắn</option>
                  <option value="hoat-hinh">Hoạt hình</option>
                  <option value="giao-duc">Giáo dục</option>
                </select>
              </div>
            </div>
          )}

          {/* AI Search Output Results */}
          {searchResult && (
            <div className="space-y-3 pt-2 border-t border-slate-100 animate-in fade-in">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    {searchResult.hasExactMatch
                      ? `Tìm thấy ${searchResult.matches.length} hiệu ứng phù hợp nhất trong thư viện:`
                      : 'Không tìm thấy âm thanh tương ứng chính xác trong thư viện'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSearchResult(null);
                    setFilters({
                      mood: 'all',
                      contextSetting: 'all',
                      soundObject: 'all',
                      durationRange: 'all',
                      intensity: 'all',
                      videoStyle: 'all',
                    });
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Xóa kết quả AI
                </button>
              </div>

              {searchResult.hasExactMatch ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {searchResult.matches.map(({ sound, reasons }) => {
                    const hasAudio = Boolean(sound.audioUrl);
                    const playingThis = currentSoundId === sound.id && isPlaying;
                    return (
                      <div
                        key={sound.id}
                        className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-[#F28A24]/50 transition-all flex flex-col justify-between gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-slate-900 truncate">{sound.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {sound.englishName} • {sound.subcategory}
                            </p>
                          </div>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              hasAudio
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {hasAudio ? `${sound.durationSeconds?.toFixed(1)}s • ${sound.format}` : 'Chờ file'}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1">
                          {reasons.map((r, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600"
                            >
                              {r}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-200/60">
                          <button
                            type="button"
                            onClick={() => onPlaySound(sound)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                              playingThis
                                ? 'bg-[#F28A24] text-white'
                                : 'bg-white border border-slate-200 text-slate-700 hover:border-[#F28A24] hover:text-[#F28A24]'
                            }`}
                          >
                            {playingThis ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                            <span>{playingThis ? 'Dừng' : 'Nghe thử'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={!hasAudio}
                            onClick={() => onDownload(sound)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 bg-[#0C4E80] hover:bg-[#093b63] disabled:bg-slate-200 disabled:text-slate-400 text-white cursor-pointer disabled:cursor-not-allowed transition-colors"
                          >
                            <Download className="w-3 h-3" />
                            <span>Tải</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                  <div className="flex items-start gap-2.5 text-sm text-amber-900">
                    <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Chưa tìm thấy hiệu ứng phù hợp trong thư viện hiện có.</p>
                      <p className="text-xs text-amber-800 mt-1">
                        Hệ thống không tự tạo kết quả giả. Hãy thử một trong các từ khóa gần nghĩa có sẵn bên dưới hoặc điều chỉnh bộ lọc:
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pl-7">
                    {searchResult.suggestedKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => {
                          setQuery(kw);
                          runAiSearch(kw);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-xs font-bold text-amber-900 hover:bg-amber-100 transition-colors cursor-pointer"
                      >
                        Thử tìm: &quot;{kw}&quot;
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* PANEL 2: AI GỢI Ý ÂM THANH THEO KỊCH BẢN (Tính năng 5) */}
      {activeAiTab === 'script' && (
        <div className="p-5 sm:p-7 space-y-5">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs sm:text-sm font-bold text-slate-800">
                Dán kịch bản video của bạn vào đây (hỗ trợ phân cảnh Cảnh 1, Cảnh 2, Cảnh 3, Cảnh kết):
              </label>
              <button
                type="button"
                onClick={() => {
                  setScriptText(DEMO_SCRIPT);
                  runScriptAnalysis(DEMO_SCRIPT);
                }}
                className="text-xs font-bold text-[#F28A24] hover:text-orange-700 underline cursor-pointer"
              >
                Dán kịch bản mẫu &amp; phân tích thử
              </button>
            </div>

            <textarea
              rows={5}
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              placeholder={`Ví dụ:\nCảnh 1: Mở cửa bước vào căn phòng tối.\nCảnh 2: Ngoài trời mưa rơi, nhân vật gõ bàn phím máy tính.\nCảnh kết: Chốt đơn thành công với tiếng tiền xu rơi và thông báo ting!`}
              className="w-full p-4 rounded-2xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs sm:text-sm text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-[#0C4E80]/30 focus:border-[#0C4E80] transition-all"
            />

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">
                AI sẽ tách từng phân cảnh, xác định âm thanh cần dùng và gợi ý file có sẵn trong thư viện để bạn nghe thử và tải về.
              </p>
              <button
                type="button"
                onClick={() => runScriptAnalysis()}
                disabled={isAnalyzingScript || !scriptText.trim()}
                className="bg-[#0C4E80] hover:bg-[#093b63] disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-sm transition-all flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>{isAnalyzingScript ? 'Đang phân tích...' : 'Phân Tích Kịch Bản'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {scriptScenes.length > 0 && (
            <div className="space-y-4 pt-3 border-t border-slate-200/80 animate-in fade-in">
              {scriptDisclaimer && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                  ℹ️ {scriptDisclaimer}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scriptScenes.map((sc, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                  >
                    <div>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#0C4E80] text-white">
                        {sc.sceneLabel}
                      </span>
                      <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{sc.sceneContent}</p>
                      <p className="text-xs font-bold text-[#F28A24] mt-1">
                        🎯 Cần âm thanh: <span className="font-semibold text-slate-800">{sc.neededSoundsSummary}</span>
                      </p>
                    </div>

                    <div className="space-y-2">
                      {sc.suggestedSounds.map(({ sound, reason }) => {
                        const playingThis = currentSoundId === sound.id && isPlaying;
                        const hasAudio = Boolean(sound.audioUrl);
                        return (
                          <div
                            key={sound.id}
                            className="bg-white rounded-xl p-2.5 border border-slate-200/90 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-bold text-xs text-slate-900 truncate">
                                {sound.name} <span className="text-slate-400 font-normal">({sound.durationSeconds?.toFixed(1)}s)</span>
                              </p>
                              <p className="text-[10px] text-slate-500 truncate">{reason}</p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => onPlaySound(sound)}
                                className={`p-1.5 rounded-lg text-xs cursor-pointer ${
                                  playingThis
                                    ? 'bg-[#F28A24] text-white'
                                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                }`}
                                title="Nghe thử"
                              >
                                {playingThis ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                disabled={!hasAudio}
                                onClick={() => onDownload(sound)}
                                className="px-2.5 py-1.5 rounded-lg bg-[#0C4E80] hover:bg-[#093b63] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                                title="Tải xuống"
                              >
                                <Download className="w-3 h-3" />
                                <span>Tải</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
