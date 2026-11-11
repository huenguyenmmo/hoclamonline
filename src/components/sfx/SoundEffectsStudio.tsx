"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Search,
  Headphones,
  Layers,
  Heart,
  History,
  BookOpen,
  Compass,
  FolderOpen,
  ShieldCheck,
  Download,
  Zap,
  ShoppingBag,
  Building2,
  Cpu,
  Video,
  Film,
  GraduationCap,
  Repeat,
  CheckCircle2,
  X,
  ArrowLeft,
  Settings,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  FileAudio,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { CATEGORY_TABS, SOUND_GROUPS } from '@/lib/sfx/catalog-300';
import type {
  SoundCategorySlug,
  SoundCollection,
  SoundEffectItem,
} from '@/lib/sfx/types';
import { AudioPlayerConsole } from './AudioPlayerConsole';
import { SoundCard } from './SoundCard';
import { AiSfxWorkspace } from './AiSfxWorkspace';

type StudioTab = 'explore' | 'categories' | 'favorites' | 'history' | 'guide';

function getOrCreateVisitorId(): string {
  if (typeof window === 'undefined') return 'default';
  const key = 'hlo_sfx_visitor_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = 'v_' + Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    localStorage.setItem(key, id);
  }
  return id;
}

function getCollectionIcon(iconName: string) {
  switch (iconName) {
    case 'Zap':
      return <Zap className="w-5 h-5" />;
    case 'ShoppingBag':
      return <ShoppingBag className="w-5 h-5" />;
    case 'Building2':
      return <Building2 className="w-5 h-5" />;
    case 'Cpu':
      return <Cpu className="w-5 h-5" />;
    case 'Youtube':
      return <Video className="w-5 h-5" />;
    case 'Film':
      return <Film className="w-5 h-5" />;
    case 'Sparkles':
      return <Sparkles className="w-5 h-5" />;
    case 'GraduationCap':
      return <GraduationCap className="w-5 h-5" />;
    default:
      return <FolderOpen className="w-5 h-5" />;
  }
}

export function SoundEffectsStudio({ initialReadySample }: { initialReadySample?: SoundEffectItem | null }) {
  const { canAccessAdmin, isSuperAdmin } = useAuth();

  const [activeNavTab, setActiveNavTab] = useState<StudioTab>('explore');
  const libraryRef = useRef<HTMLDivElement | null>(null);
  const aiSectionRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Library Data & Filters
  const [items, setItems] = useState<SoundEffectItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [readyCount, setReadyCount] = useState(0);
  const [totalCatalogCount, setTotalCatalogCount] = useState(80);
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [groupCounts, setGroupCounts] = useState<Record<number, { total: number; ready: number }>>({});
  const [collections, setCollections] = useState<SoundCollection[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<SoundCategorySlug>('all');
  const [selectedGroup, setSelectedGroup] = useState<number | null>(null);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [durationFilter, setDurationFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [loopOnly, setLoopOnly] = useState(false);
  const [readyOnly, setReadyOnly] = useState(false);

  // Central Audio Player State
  const [currentSound, setCurrentSound] = useState<SoundEffectItem | null>(initialReadySample || null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Favorites & History
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<SoundEffectItem[]>([]);
  const [historyItems, setHistoryItems] = useState<(SoundEffectItem & { playedAt: string })[]>([]);

  // Download Terms & Toast Notifications
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [pendingDownloadSound, setPendingDownloadSound] = useState<SoundEffectItem | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Debounce text search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Load initial Terms acceptance & Favorites/History
  const loadInteractions = useCallback(async () => {
    try {
      const vid = getOrCreateVisitorId();
      if (typeof window !== 'undefined' && localStorage.getItem('hlo_sfx_terms_accepted') === '1') {
        setTermsAccepted(true);
      }
      const res = await fetch('/api/sfx/interact', {
        headers: { 'x-sfx-visitor-id': vid },
      });
      if (res.ok) {
        const data = await res.json();
        setFavoriteIds(data.favoriteIds || []);
        setFavoriteItems(data.favorites || []);
        setHistoryItems(data.history || []);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadInteractions();
  }, [loadInteractions]);

  // Fetch paginated library
  const fetchLibrary = useCallback(async () => {
    setIsLoadingLibrary(true);
    try {
      const params = new URLSearchParams({
        category: selectedCategory,
        q: debouncedQuery,
        duration: durationFilter,
        format: formatFilter,
        sort: sortBy,
        page: String(page),
        limit: '24',
      });
      if (selectedGroup) params.set('group', String(selectedGroup));
      if (selectedCollectionId) params.set('collection', selectedCollectionId);
      if (loopOnly) params.set('loop', '1');
      if (readyOnly) params.set('readyOnly', '1');

      const res = await fetch(`/api/sfx?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setReadyCount(data.readyCount || 0);
        setTotalCatalogCount(data.totalCatalogCount || 300);
        setCategoryCounts(data.categoryCounts || {});
        setGroupCounts(data.groupCounts || {});
        setCollections(data.collections || []);
        if (!currentSound && data.items?.length > 0) {
          const firstReady = data.items.find((i: SoundEffectItem) => Boolean(i.audioUrl)) || data.items[0];
          setCurrentSound(firstReady);
        }
      }
    } catch (err) {
      console.error('Fetch library error:', err);
      showToast('error', 'Không thể tải danh sách âm thanh. Vui lòng thử lại.');
    } finally {
      setIsLoadingLibrary(false);
    }
  }, [
    selectedCategory,
    selectedGroup,
    selectedCollectionId,
    debouncedQuery,
    durationFilter,
    formatFilter,
    sortBy,
    loopOnly,
    readyOnly,
    page,
    showToast,
  ]);

  useEffect(() => {
    fetchLibrary();
  }, [fetchLibrary]);

  // Sync HTML5 <audio> element properties
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
    audio.volume = isMuted ? 0 : volume;
    audio.loop = isLooping;
  }, [playbackRate, volume, isMuted, isLooping]);

  const recordPlayHistory = useCallback(
    async (soundId: string) => {
      try {
        const vid = getOrCreateVisitorId();
        await fetch('/api/sfx/interact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-sfx-visitor-id': vid,
          },
          body: JSON.stringify({ action: 'play', soundId }),
        });
        loadInteractions();
      } catch {}
    },
    [loadInteractions]
  );

  // Select sound & play cleanly
  const handleSelectAndPlay = useCallback(
    async (sound: SoundEffectItem, forceLoop?: boolean) => {
      const audio = audioRef.current;
      setAudioError(null);

      // Clicking the currently playing track toggles play/pause
      if (currentSound?.id === sound.id && forceLoop === undefined) {
        if (!sound.audioUrl) {
          setIsPlaying(false);
          return;
        }
        if (isPlaying) {
          audio?.pause();
          setIsPlaying(false);
        } else {
          try {
            await audio?.play();
            setIsPlaying(true);
          } catch {
            setAudioError('Trình duyệt chặn tự động phát hoặc file âm thanh bị lỗi.');
            setIsPlaying(false);
          }
        }
        return;
      }

      setCurrentSound(sound);
      setCurrentTime(0);
      setDuration(sound.durationSeconds || 0);
      const nextLoop = forceLoop !== undefined ? forceLoop : sound.isLoop;
      setIsLooping(nextLoop);

      if (!sound.audioUrl) {
        if (audio) {
          audio.pause();
          audio.removeAttribute('src');
        }
        setIsPlaying(false);
        return;
      }

      if (audio) {
        audio.src = sound.audioUrl;
        audio.loop = nextLoop;
        audio.playbackRate = playbackRate;
        audio.volume = isMuted ? 0 : volume;
        try {
          await audio.play();
          setIsPlaying(true);
          recordPlayHistory(sound.id);
        } catch {
          setAudioError('Không thể phát file âm thanh này. Vui lòng kiểm tra kết nối hoặc định dạng trình duyệt.');
          setIsPlaying(false);
        }
      }
    },
    [currentSound, isPlaying, playbackRate, isMuted, volume, recordPlayHistory]
  );

  const handleSelectOnly = useCallback(
    (sound: SoundEffectItem) => {
      if (currentSound?.id === sound.id) return;
      const audio = audioRef.current;
      if (audio && isPlaying) {
        audio.pause();
        setIsPlaying(false);
      }
      setAudioError(null);
      setCurrentSound(sound);
      setCurrentTime(0);
      setDuration(sound.durationSeconds || 0);
      setIsLooping(sound.isLoop);
      if (audio) {
        if (sound.audioUrl) {
          audio.src = sound.audioUrl;
        } else {
          audio.removeAttribute('src');
        }
      }
    },
    [currentSound, isPlaying]
  );

  const handleToggleMainPlay = async () => {
    if (!currentSound || !currentSound.audioUrl) return;
    await handleSelectAndPlay(currentSound);
  };

  const handlePrevNext = (dir: -1 | 1) => {
    const pool = items.filter((i) => Boolean(i.audioUrl));
    if (pool.length === 0) return;
    const curIdx = currentSound ? pool.findIndex((i) => i.id === currentSound.id) : -1;
    const nextIdx =
      curIdx === -1 ? 0 : (curIdx + dir + pool.length) % pool.length;
    handleSelectAndPlay(pool[nextIdx]);
  };

  const handleToggleCardLoop = (sound: SoundEffectItem) => {
    if (currentSound?.id === sound.id && isPlaying) {
      setIsLooping(!isLooping);
    } else {
      handleSelectAndPlay(sound, true);
    }
  };

  const handleToggleFavorite = async (soundId: string) => {
    try {
      const vid = getOrCreateVisitorId();
      const res = await fetch('/api/sfx/interact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-sfx-visitor-id': vid,
        },
        body: JSON.stringify({ action: 'favorite', soundId }),
      });
      const data = await res.json();
      if (data.success) {
        setFavoriteIds(data.favoriteIds || []);
        setItems((prev) =>
          prev.map((s) => (s.id === soundId ? { ...s, favorites: data.favoritesCount } : s))
        );
        if (currentSound?.id === soundId) {
          setCurrentSound((prev) => (prev ? { ...prev, favorites: data.favoritesCount } : prev));
        }
        loadInteractions();
        showToast(
          'success',
          data.favorited ? 'Đã thêm hiệu ứng vào danh sách Yêu thích!' : 'Đã xóa khỏi danh sách Yêu thích.'
        );
      }
    } catch {
      showToast('error', 'Không thể cập nhật yêu thích.');
    }
  };

  const executeRealDownload = async (sound: SoundEffectItem) => {
    try {
      const res = await fetch(`/api/sfx/download/${encodeURIComponent(sound.id)}?termsAccepted=1`);
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        showToast('error', errData.error || 'Tải xuống thất bại. File chưa tồn tại hoặc không có quyền.');
        return;
      }

      const blob = await res.blob();
      if (!blob || blob.size === 0) {
        showToast('error', 'File âm thanh rỗng, không thể tải xuống.');
        return;
      }

      const newCountHeader = res.headers.get('X-Downloads-Count');
      const updatedCount = newCountHeader ? parseInt(newCountHeader, 10) : sound.downloads + 1;

      const disposition = res.headers.get('Content-Disposition') || '';
      const fnMatch = disposition.match(/filename="([^"]+)"/);
      const filename = fnMatch
        ? fnMatch[1]
        : `hoclamonline-${sound.id.toLowerCase()}.${sound.format.toLowerCase()}`;

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(objectUrl);

      setItems((prev) =>
        prev.map((s) => (s.id === sound.id ? { ...s, downloads: updatedCount } : s))
      );
      if (currentSound?.id === sound.id) {
        setCurrentSound((prev) => (prev ? { ...prev, downloads: updatedCount } : prev));
      }

      showToast('success', `Đã tải xuống "${sound.name}" (${(blob.size / 1024).toFixed(1)} KB) thành công!`);
    } catch {
      showToast('error', 'Có lỗi kết nối khi tải xuống file âm thanh.');
    }
  };

  const handleRequestDownload = (sound: SoundEffectItem) => {
    if (!sound.audioUrl) {
      showToast('error', 'Âm thanh này đang chờ Admin bổ sung file MP3/WAV.');
      return;
    }
    if (!termsAccepted) {
      setPendingDownloadSound(sound);
      return;
    }
    executeRealDownload(sound);
  };

  const handleAcceptTermsAndDownload = () => {
    setTermsAccepted(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hlo_sfx_terms_accepted', '1');
      document.cookie = 'sfx_terms_accepted=1; path=/; max-age=31536000';
    }
    const target = pendingDownloadSound;
    setPendingDownloadSound(null);
    if (target) {
      executeRealDownload(target);
    }
  };

  const resetAllLibraryFilters = () => {
    setSelectedCategory('all');
    setSelectedGroup(null);
    setSelectedCollectionId('');
    setSearchQuery('');
    setDebouncedQuery('');
    setDurationFilter('all');
    setFormatFilter('all');
    setLoopOnly(false);
    setReadyOnly(false);
    setSortBy('popular');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans flex flex-col overflow-x-hidden">
      {/* Hidden Real Audio Element (`preload="none"` so we NEVER preload all 300 tracks) */}
      <audio
        ref={audioRef}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => {
          if (!isLooping) setIsPlaying(false);
        }}
        onError={() => {
          if (currentSound?.audioUrl) {
            setIsPlaying(false);
            setAudioError('Không thể tải luồng âm thanh. Vui lòng thử lại hoặc báo Quản trị viên kiểm tra file.');
          }
        }}
      />

      {/* A. HEADER STUDIO */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: Logo Học Làm Online + Title + Mô tả */}
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
            <Link
              href="/"
              className="bg-[#0C4E80] px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xl shadow-xs hover:bg-[#093b63] transition-colors shrink-0 flex items-center"
              title="Về trang chủ Học Làm Online"
            >
              <img
                src="/logo-v3.png"
                alt="Học Làm Online"
                className="h-6 sm:h-8 w-auto object-contain"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="font-black text-xs sm:text-base tracking-tight text-slate-900 truncate">
                  SOUND EFFECTS STUDIO
                </h1>
                <span className="hidden md:inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-50 text-[#F28A24] border border-orange-200">
                  HOCLAMONLINE.COM
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-slate-500 truncate">
                Thư viện âm thanh dành cho nhà sáng tạo nội dung.
              </p>
            </div>
          </div>

          {/* Center: Menu: Khám phá | Danh mục | Yêu thích | Lịch sử | Hướng dẫn */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-2xl border border-slate-200/70">
            {[
              { id: 'explore', label: 'Khám phá', icon: Compass },
              { id: 'categories', label: 'Danh mục', icon: Layers },
              { id: 'favorites', label: 'Yêu thích', icon: Heart, badge: favoriteIds.length },
              { id: 'history', label: 'Lịch sử', icon: History, badge: historyItems.length },
              { id: 'guide', label: 'Hướng dẫn', icon: BookOpen },
            ].map((nav) => {
              const Icon = nav.icon;
              const active = activeNavTab === nav.id;
              return (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setActiveNavTab(nav.id as StudioTab)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#F28A24] shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{nav.label}</span>
                  {typeof nav.badge === 'number' && nav.badge > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-orange-100 text-[#F28A24]">
                      {nav.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Admin Shortcut + Back to Site */}
          <div className="flex items-center gap-2 shrink-0">
            {(canAccessAdmin || isSuperAdmin) && (
              <Link
                href="/admin/sound-effects"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-amber-400" />
                <span>Quản trị</span>
              </Link>
            )}
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Trang chủ</span>
            </Link>
          </div>
        </div>

        {/* Mobile/Tablet Secondary Nav */}
        <div className="lg:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none bg-white">
          {[
            { id: 'explore', label: 'Khám phá' },
            { id: 'categories', label: 'Thể loại (9)' },
            { id: 'favorites', label: `Yêu thích (${favoriteIds.length})` },
            { id: 'history', label: `Lịch sử (${historyItems.length})` },
            { id: 'guide', label: 'Hướng dẫn' },
          ].map((nav) => (
            <button
              key={nav.id}
              type="button"
              onClick={() => setActiveNavTab(nav.id as StudioTab)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer ${
                activeNavTab === nav.id
                  ? 'bg-[#F28A24] text-white'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>
      </header>

      {/* MAIN STUDIO CONTENT */}
      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
        {/* B. KHU VỰC GIỚI THIỆU (Modern SaaS Asymmetric Layout — Distinct from reference hardware pads) */}
        <section className="rounded-3xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-orange-100/50 blur-3xl pointer-events-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10 min-w-0">
            <div className="lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <div className="inline-flex flex-wrap items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F28A24] text-[10px] sm:text-xs font-extrabold tracking-wide max-w-full">
                <Headphones className="w-3.5 h-3.5 shrink-0" />
                <span>DÀNH CHO NHÀ SÁNG TẠO VIDEO • TIKTOK • YOUTUBE • ADS</span>
              </div>

              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-[1.15]">
                Chạm đúng âm thanh – <span className="text-[#F28A24]">Nâng tầm video</span>
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Tuyển chọn các hiệu ứng âm thanh có lượt sử dụng cao nhất trên CapCut &amp; TikTok: <strong>Đang thịnh hành</strong>, <strong>ASMR</strong>, <strong>Âm lướt chuyển cảnh</strong> — Không trùng lặp, nghe thử và tải MP3/WAV ngay.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveNavTab('explore');
                    setTimeout(() => libraryRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
                  }}
                  className="bg-[#F28A24] hover:bg-[#d9771a] text-white font-bold px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl text-xs sm:text-sm shadow-md shadow-orange-500/20 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Compass className="w-4 h-4" />
                  <span>Khám phá thư viện</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveNavTab('explore');
                    setTimeout(() => aiSectionRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
                  }}
                  className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#F28A24]" />
                  <span>AI tìm âm thanh</span>
                </button>
              </div>
            </div>

            {/* Right Studio Summary Panel (Completely distinct from reference's 3x3 drum pad grid) */}
            <div className="lg:col-span-5 min-w-0 grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <span className="text-2xl font-black text-[#0C4E80]">{totalCatalogCount}</span>
                <p className="text-xs font-bold text-slate-800">Âm thanh hay dùng nhất</p>
                <p className="text-[11px] text-slate-500">9 thể loại chuẩn CapCut • 0 trùng lặp</p>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-1">
                <span className="text-2xl font-black text-[#F28A24]">100%</span>
                <p className="text-xs font-bold text-slate-800">Mở &amp; tải MP3/WAV</p>
                <p className="text-[11px] text-slate-500">{readyCount}/{totalCatalogCount} sẵn sàng phát ngay</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                <div className="flex items-center gap-1.5 text-emerald-700 font-black text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Bản quyền sạch</span>
                </div>
                <p className="text-[11px] text-slate-600">Kiểm chứng giấy phép thương mại CC0 rõ ràng</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-1">
                <div className="flex items-center gap-1.5 text-amber-400 font-black text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Script Matcher</span>
                </div>
                <p className="text-[11px] text-slate-300">Gợi ý hiệu ứng cho từng phân cảnh kịch bản</p>
              </div>
            </div>
          </div>
        </section>

        {/* C. TRÌNH PHÁT ÂM THANH TRUNG TÂM */}
        <AudioPlayerConsole
          currentSound={currentSound}
          isPlaying={isPlaying}
          currentTime={currentTime}
          duration={duration}
          playbackRate={playbackRate}
          volume={volume}
          isMuted={isMuted}
          isLooping={isLooping}
          audioError={audioError}
          isFavorite={currentSound ? favoriteIds.includes(currentSound.id) : false}
          onTogglePlay={handleToggleMainPlay}
          onPrev={() => handlePrevNext(-1)}
          onNext={() => handlePrevNext(1)}
          onSeek={(t) => {
            if (audioRef.current) {
              audioRef.current.currentTime = t;
              setCurrentTime(t);
            }
          }}
          onChangeRate={(r) => setPlaybackRate(r)}
          onChangeVolume={(v) => {
            setVolume(v);
            if (v > 0 && isMuted) setIsMuted(false);
          }}
          onToggleMute={() => setIsMuted(!isMuted)}
          onToggleLoop={() => setIsLooping(!isLooping)}
          onDownload={handleRequestDownload}
          onToggleFavorite={handleToggleFavorite}
        />

        {/* CONDITIONAL NAVIGATION VIEWS */}
        {activeNavTab === 'explore' && (
          <>
            {/* D. KHU VỰC AI TÌM ÂM THANH & AI GỢI Ý THEO KỊCH BẢN */}
            <AiSfxWorkspace
              sectionRef={aiSectionRef}
              currentSoundId={currentSound?.id || null}
              isPlaying={isPlaying}
              onPlaySound={(s) => handleSelectAndPlay(s)}
              onDownload={handleRequestDownload}
            />

            {/* TÍNH NĂNG 4: BỘ SƯU TẬP THEO CHỦ ĐỀ (8 BỘ) */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900">
                    Bộ Sưu Tập Âm Thanh Theo Chủ Đề
                  </h3>
                  <p className="text-xs text-slate-500">
                    Chọn nhanh các gói hiệu ứng được tuyển chọn sẵn cho từng loại video của bạn
                  </p>
                </div>
                {selectedCollectionId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCollectionId('');
                      setPage(1);
                    }}
                    className="text-xs font-bold text-[#F28A24] hover:underline cursor-pointer"
                  >
                    Bỏ chọn bộ sưu tập
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {collections.map((col) => {
                  const active = selectedCollectionId === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      onClick={() => {
                        setSelectedCollectionId(active ? '' : col.id);
                        setSelectedCategory('all');
                        setSelectedGroup(null);
                        setPage(1);
                        libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                        active
                          ? 'bg-orange-50 border-[#F28A24] shadow-md'
                          : 'bg-white border-slate-200/90 hover:border-slate-300 hover:shadow-sm'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${col.accentColor} text-white flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        {getCollectionIcon(col.iconName)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] font-black uppercase tracking-wider text-[#F28A24]">
                          {col.badge}
                        </span>
                        <h4 className="font-bold text-xs sm:text-sm text-slate-900 leading-snug">
                          {col.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{col.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* E. BỘ LỌC THƯ VIỆN & DANH SÁCH ÂM THANH (F. CARD ÂM THANH) */}
            <section ref={libraryRef} id="sfx-library" className="space-y-4 scroll-mt-24">
              {/* Category Tabs */}
              <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/90 shadow-xs space-y-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {CATEGORY_TABS.map((tab) => {
                    const active = selectedCategory === tab.slug && !selectedGroup && !selectedCollectionId;
                    const count = categoryCounts[tab.slug];
                    return (
                      <button
                        key={tab.slug}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(tab.slug);
                          setSelectedGroup(null);
                          setSelectedCollectionId('');
                          setPage(1);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                          active
                            ? 'bg-[#0C4E80] text-white shadow-xs'
                            : tab.highlight
                              ? 'bg-orange-50 text-[#F28A24] border border-orange-200 hover:bg-orange-100'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {count !== undefined && (
                          <span
                            className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                              active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Advanced Filter Row */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100 items-center">
                  {/* Text Search (Việt + Anh) */}
                  <div className="md:col-span-4 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm theo tên Việt, English, từ khóa..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]/30 focus:border-[#F28A24]"
                    />
                  </div>

                  {/* Thời lượng */}
                  <div className="md:col-span-2">
                    <select
                      value={durationFilter}
                      onChange={(e) => {
                        setDurationFilter(e.target.value);
                        setPage(1);
                      }}
                      aria-label="Lọc theo thời lượng"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      <option value="all">Thời lượng: Tất cả</option>
                      <option value="under1">Dưới 1 giây</option>
                      <option value="1to3">1 – 3 giây</option>
                      <option value="3to5">3 – 5 giây</option>
                      <option value="over5">Trên 5 giây</option>
                    </select>
                  </div>

                  {/* Định dạng */}
                  <div className="md:col-span-2">
                    <select
                      value={formatFilter}
                      onChange={(e) => {
                        setFormatFilter(e.target.value);
                        setPage(1);
                      }}
                      aria-label="Lọc theo định dạng"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      <option value="all">Định dạng: MP3 &amp; WAV</option>
                      <option value="MP3">Chỉ MP3</option>
                      <option value="WAV">Chỉ WAV</option>
                    </select>
                  </div>

                  {/* Sắp xếp */}
                  <div className="md:col-span-2">
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setPage(1);
                      }}
                      aria-label="Sắp xếp thư viện"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700"
                    >
                      <option value="popular">Phổ biến nhất</option>
                      <option value="newest">Mới nhất</option>
                      <option value="downloads">Lượt tải nhiều</option>
                      <option value="favorites">Yêu thích nhiều</option>
                      <option value="order">Thứ tự ưu tiên dùng nhiều</option>
                    </select>
                  </div>

                  {/* Loop & Ready File toggles */}
                  <div className="md:col-span-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setLoopOnly(!loopOnly);
                        setPage(1);
                      }}
                      className={`flex-1 py-2.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        loopOnly
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Repeat className="w-3.5 h-3.5" />
                      <span>Loop</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setReadyOnly(!readyOnly);
                        setPage(1);
                      }}
                      title="Chỉ hiển thị hiệu ứng đã có file MP3/WAV nghe & tải ngay"
                      className={`flex-1 py-2.5 px-2 rounded-xl border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                        readyOnly
                          ? 'bg-orange-50 border-[#F28A24] text-[#F28A24]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <FileAudio className="w-3.5 h-3.5" />
                      <span>Có file</span>
                    </button>
                  </div>
                </div>

                {/* Active Context Banner (if filtered by 1 of 20 groups or collection) */}
                {(selectedGroup || selectedCollectionId) && (
                  <div className="flex items-center justify-between bg-orange-50 border border-orange-200 rounded-xl px-3.5 py-2 text-xs">
                    <span className="font-bold text-slate-800">
                      {selectedGroup
                        ? `Đang lọc theo Nhóm ${String(selectedGroup).padStart(2, '0')}: ${
                            SOUND_GROUPS.find((g) => g.groupNumber === selectedGroup)?.name
                          }`
                        : `Đang lọc theo Bộ sưu tập: ${
                            collections.find((c) => c.id === selectedCollectionId)?.title
                          }`}
                    </span>
                    <button
                      type="button"
                      onClick={resetAllLibraryFilters}
                      className="text-[#F28A24] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Xem tất cả {totalCatalogCount} mục
                    </button>
                  </div>
                )}
              </div>

              {/* Count Bar */}
              <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                <span>
                  Hiển thị <strong className="text-slate-900">{items.length}</strong> /{' '}
                  <strong className="text-slate-900">{total}</strong> hiệu ứng phù hợp
                </span>
                <span>
                  Trang <strong className="text-slate-900">{page}</strong> / {totalPages}
                </span>
              </div>

              {/* F. SOUND CARDS GRID (2-column Modern SaaS wide cards) */}
              {isLoadingLibrary ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-40 rounded-2xl bg-white border border-slate-200 animate-pulse p-5"
                    />
                  ))}
                </div>
              ) : items.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
                  <p className="font-bold text-base text-slate-800">
                    Không tìm thấy hiệu ứng âm thanh khớp bộ lọc hiện tại
                  </p>
                  <p className="text-xs text-slate-500">
                    Thử đổi từ khóa tiếng Việt / tiếng Anh hoặc đặt lại bộ lọc thư viện.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllLibraryFilters}
                    className="px-4 py-2 rounded-xl bg-[#F28A24] text-white text-xs font-bold cursor-pointer"
                  >
                    Đặt lại bộ lọc
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map((sound) => {
                    const isSelected = currentSound?.id === sound.id;
                    const playingThis = isSelected && isPlaying;
                    const dur = duration > 0 && isSelected ? duration : sound.durationSeconds || 0;
                    const progPct = isSelected && dur > 0 ? Math.min(100, (currentTime / dur) * 100) : 0;

                    return (
                      <SoundCard
                        key={sound.id}
                        sound={sound}
                        isSelected={isSelected}
                        isPlaying={playingThis}
                        progressPercent={progPct}
                        isFavorite={favoriteIds.includes(sound.id)}
                        isLoopingSelected={isSelected && isLooping}
                        onSelectAndPlay={handleSelectAndPlay}
                        onSelectOnly={handleSelectOnly}
                        onDownload={handleRequestDownload}
                        onToggleFavorite={handleToggleFavorite}
                        onToggleCardLoop={handleToggleCardLoop}
                      />
                    );
                  })}
                </div>
              )}

              {/* PAGINATION CONTROLS */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Trước
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                    .map((p, idx, arr) => (
                      <React.Fragment key={p}>
                        {idx > 0 && arr[idx - 1] !== p - 1 && (
                          <span className="text-slate-400 text-xs px-1">...</span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setPage(p);
                            libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className={`w-9 h-9 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                            p === page
                              ? 'bg-[#F28A24] text-white shadow-xs'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {p}
                        </button>
                      </React.Fragment>
                    ))}

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      libraryRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
                  >
                    Sau <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </section>
          </>
        )}

        {/* VIEW: DANH MỤC 9 THỂ LOẠI CHỌN LỌC CHUẨN CAPCUT */}
        {activeNavTab === 'categories' && (
          <section className="space-y-5">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  9 Thể Loại Âm Thanh Chọn Lọc Chuẩn CapCut ({totalCatalogCount} Hiệu Ứng Hay Dùng)
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  Mỗi thể loại chỉ giữ lại những âm thanh có lượt dùng cao nhất (Đang thịnh hành, ASMR, Âm lướt...), loại bỏ các file trùng lặp.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetAllLibraryFilters();
                  setActiveNavTab('explore');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#0C4E80] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Xem toàn bộ thư viện
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {SOUND_GROUPS.map((g) => {
                const stats = groupCounts[g.groupNumber] || { total: 8, ready: 8 };
                return (
                  <button
                    key={g.groupNumber}
                    type="button"
                    onClick={() => {
                      setSelectedGroup(g.groupNumber);
                      setSelectedCategory('all');
                      setSelectedCollectionId('');
                      setPage(1);
                      setActiveNavTab('explore');
                    }}
                    className="text-left bg-white p-5 rounded-2xl border border-slate-200/90 hover:border-[#F28A24] hover:shadow-md transition-all space-y-2.5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-orange-50 text-[#F28A24] border border-orange-200">
                        {g.code}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ✓ {stats.ready} hiệu ứng sẵn sàng
                      </span>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm sm:text-base text-slate-900 group-hover:text-[#0C4E80]">
                        {g.name}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-400">{g.englishName}</p>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{g.description}</p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* VIEW: YÊU THÍCH (Tính năng 1) */}
        {activeNavTab === 'favorites' && (
          <section className="space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500 fill-current" />
                  <span>Âm Thanh Yêu Thích ({favoriteItems.length})</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Các hiệu ứng bạn đã đánh dấu sao để sử dụng nhanh cho các dự án dựng video thường xuyên.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveNavTab('explore')}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Khám phá thêm
              </button>
            </div>

            {favoriteItems.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                <Heart className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-700">Bạn chưa lưu hiệu ứng yêu thích nào</p>
                <p className="text-xs text-slate-500">
                  Nhấn biểu tượng trái tim trên bất kỳ card âm thanh nào để lưu vào danh sách này.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {favoriteItems.map((sound) => (
                  <SoundCard
                    key={sound.id}
                    sound={sound}
                    isSelected={currentSound?.id === sound.id}
                    isPlaying={currentSound?.id === sound.id && isPlaying}
                    progressPercent={
                      currentSound?.id === sound.id && duration > 0 ? (currentTime / duration) * 100 : 0
                    }
                    isFavorite={true}
                    isLoopingSelected={currentSound?.id === sound.id && isLooping}
                    onSelectAndPlay={handleSelectAndPlay}
                    onSelectOnly={handleSelectOnly}
                    onDownload={handleRequestDownload}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleCardLoop={handleToggleCardLoop}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* VIEW: LỊCH SỬ NGHE (Tính năng 2) */}
        {activeNavTab === 'history' && (
          <section className="space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/90 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-[#0C4E80]" />
                  <span>Lịch Sử Nghe Gần Đây ({historyItems.length})</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Danh sách các hiệu ứng bạn vừa nghe thử để dễ dàng tìm lại và tải về.
                </p>
              </div>
            </div>

            {historyItems.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                <History className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="font-bold text-slate-700">Chưa có lịch sử nghe thử</p>
                <p className="text-xs text-slate-500">
                  Các âm thanh bạn nhấn phát trong thư viện sẽ tự động được ghi lại tại đây.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {historyItems.map((sound) => (
                  <SoundCard
                    key={`${sound.id}-${sound.playedAt}`}
                    sound={sound}
                    isSelected={currentSound?.id === sound.id}
                    isPlaying={currentSound?.id === sound.id && isPlaying}
                    progressPercent={
                      currentSound?.id === sound.id && duration > 0 ? (currentTime / duration) * 100 : 0
                    }
                    isFavorite={favoriteIds.includes(sound.id)}
                    isLoopingSelected={currentSound?.id === sound.id && isLooping}
                    onSelectAndPlay={handleSelectAndPlay}
                    onSelectOnly={handleSelectOnly}
                    onDownload={handleRequestDownload}
                    onToggleFavorite={handleToggleFavorite}
                    onToggleCardLoop={handleToggleCardLoop}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {/* VIEW: HƯỚNG DẪN & BẢN QUYỀN */}
        {activeNavTab === 'guide' && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Quy Định Bản Quyền &amp; Phạm Vi Sử Dụng
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-disc pl-5">
                <li>
                  <strong>Âm thanh CC0 / Học Làm Online Original:</strong> Được phép tải về và sử dụng miễn phí cho video cá nhân, YouTube, TikTok, Reels, quảng cáo sản phẩm và dự án khách hàng thương mại.
                </li>
                <li>
                  <strong>Minh bạch nguồn file:</strong> Mỗi file trong thư viện đều ghi rõ nguồn cung cấp và giấy phép đính kèm. Hệ thống không tự ý sao chép hay phân phối lại âm thanh có bản quyền thương mại từ bên thứ ba (như thư viện độc quyền của CapCut/ứng dụng khác).
                </li>
                <li>
                  <strong>Không phân phối lại file gốc:</strong> Người dùng không được đóng gói bán lại bộ file gốc dưới dạng thư viện cạnh tranh.
                </li>
              </ul>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#F28A24] flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Hướng Dẫn Dựng Video Chuyên Nghiệp Với SFX
              </h3>
              <ol className="space-y-2.5 text-sm text-slate-600 leading-relaxed list-decimal pl-5">
                <li>
                  <strong>Sử dụng AI Gợi Ý Theo Kịch Bản:</strong> Dán kịch bản phân cảnh vào tab AI để nhận danh sách âm thanh chuẩn xác cho Cảnh 1 (Hook 3s), thân bài và CTA kết thúc.
                </li>
                <li>
                  <strong>Phối âm lượng chuẩn:</strong> Giữ giọng đọc chính ở mức <code>-6dB</code>, hiệu ứng chuyển cảnh Whoosh ở mức <code>-14dB</code> và nhạc nền Loop ở <code>-22dB</code>.
                </li>
                <li>
                  <strong>Tìm kiếm song ngữ:</strong> Bạn có thể gõ tiếng Việt (ví dụ: <em>Mở cửa</em>) hoặc tên tiếng Anh (<em>Door Opening</em>) để đồng bộ dễ dàng khi làm việc trên CapCut / Premiere.
                </li>
              </ol>
            </div>
          </section>
        )}
      </main>

      {/* TERMS ACCEPTANCE DIALOG ON FIRST DOWNLOAD */}
      {pendingDownloadSound && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-[#0C4E80]">
                <ShieldCheck className="w-6 h-6 text-emerald-600" />
                <h3 className="font-black text-lg text-slate-900">Điều khoản tải âm thanh</h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingDownloadSound(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
              <p className="font-bold text-slate-900">
                Tệp chuẩn bị tải: {pendingDownloadSound.name} ({pendingDownloadSound.format})
              </p>
              <p className="text-slate-600">Giấy phép: {pendingDownloadSound.license}</p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn được phép dùng hiệu ứng âm thanh này miễn phí cho video cá nhân và thương mại (TikTok, YouTube, Ads). Vui lòng không phân phối lại dưới dạng kho dữ liệu bán lẻ.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDownloadSound(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleAcceptTermsAndDownload}
                className="px-5 py-2.5 rounded-xl bg-[#F28A24] hover:bg-[#d9771a] text-white text-xs font-bold shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Đồng ý &amp; Tải xuống ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-in slide-in-from-bottom-4">
          <div
            className={`px-4 py-3 rounded-2xl shadow-lg border flex items-center gap-2.5 text-xs font-bold ${
              toast.type === 'success'
                ? 'bg-emerald-900 text-white border-emerald-700'
                : 'bg-rose-900 text-white border-rose-700'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <X className="w-4 h-4 text-rose-300 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
