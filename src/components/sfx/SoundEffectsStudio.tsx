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
  User,
  Mail,
  Phone,
  Globe,
  ShoppingCart,
  ChevronDown,
  Menu,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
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
  const { cartCount, items: cartItems } = useCart();
  const effectiveCartCount = cartCount || (cartItems ? cartItems.length : 0);

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; avatar?: string } | null>(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hoclamonline_user');
      if (saved) setCurrentUser(JSON.parse(saved));
    } catch {}
  }, []);

  const isAdminUser = Boolean(
    currentUser?.email && currentUser.email.trim().toLowerCase() === 'huenguyenvideoai@gmail.com'
  );

  const handleLogout = () => {
    setCurrentUser(null);
    setUserMenuOpen(false);
    try {
      localStorage.removeItem('hoclamonline_user');
    } catch {}
  };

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
    <div className="min-h-screen bg-[#FFF8F6] text-[#0A0317] font-sans flex flex-col overflow-x-hidden">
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

      {/* A. HEADER CHUẨN ĐỒNG NHẤT WEBSITE (MIDNIGHT NAVY #0A0317) */}
      <header className="sticky top-0 z-40 bg-[#0A0317]/95 backdrop-blur-md text-white border-b border-white/10 shadow-[0_10px_30px_-10px_rgba(10,3,23,0.65)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] lg:h-[76px] flex items-center justify-between gap-2 xl:gap-6">
          {/* Logo & Brand */}
          <Link
            href="/"
            className="flex items-center cursor-pointer group py-1 shrink-0"
            title="Về trang chủ Học Làm Online"
          >
            <img
              src="/logo-v3.png"
              alt="HoclamOnline.com - Tự học - Tự làm - Tự chủ"
              className="h-8 sm:h-9 lg:h-9 xl:h-10 w-auto object-contain transition-transform group-hover:scale-102"
            />
          </Link>

          {/* Desktop Nav Links (chuẩn đồng nhất giống tất cả các trang) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5">
            {[
              { id: 'home', label: 'TRANG CHỦ', href: '/' },
              { id: 'tools', label: 'CÔNG CỤ', href: '/#cong-cu', isActive: true },
              { id: 'skills', label: 'SKILL', href: '/#skills' },
              { id: 'courses', label: 'KHÓA HỌC', href: '/#khoa-hoc' },
              { id: 'ebook', label: 'EBOOK', href: '/#ebook' },
              { id: 'blog', label: 'BLOG', href: '/#blog' },
              { id: 'community', label: 'ĐỒNG HÀNH', href: '/#dong-hanh' },
            ].map((nav) => (
              <Link
                key={nav.id}
                href={nav.href}
                className={`relative px-2 xl:px-2.5 py-1.5 rounded-full text-[12px] xl:text-[14px] font-bold uppercase tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                  nav.isActive
                    ? 'text-[#FF914D] bg-white/10'
                    : 'text-slate-100 hover:text-white hover:bg-white/5'
                }`}
              >
                {nav.label}
                {nav.isActive && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right: Giỏ Hàng & Tài Khoản Học Viên */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Nút Giỏ Hàng Desktop */}
            <Link
              href="/#gio-hang"
              className="relative p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer border border-white/10 mr-1"
              title="Xem giỏ hàng & thanh toán"
            >
              <ShoppingCart className="w-5 h-5 text-amber-300" />
              {effectiveCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#E11D48] text-white text-[11px] font-black flex items-center justify-center shadow-lg border border-[#0A0317] animate-pulse">
                  {effectiveCartCount}
                </span>
              )}
            </Link>

            {/* Tài Khoản Học Viên trên desktop (>= lg) */}
            <div className="hidden lg:flex items-center shrink-0 relative">
              {currentUser ? (
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-full font-bold text-[14px] border border-white/20 transition-all cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] flex items-center justify-center text-white text-xs font-black overflow-hidden shadow-xs">
                      {currentUser.avatar ? (
                        <img src={currentUser.avatar} alt={currentUser.name} className="w-full h-full object-cover" />
                      ) : (
                        currentUser.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <span>{currentUser.name}</span>
                    <ChevronDown className="w-4 h-4 text-slate-300" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <span className="text-[11px] font-bold text-slate-400">Tài khoản</span>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              isAdminUser
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-blue-50 text-blue-700 border border-blue-200'
                            }`}
                          >
                            {isAdminUser ? 'QUẢN TRỊ VIÊN' : 'THÀNH VIÊN'}
                          </span>
                        </div>
                        <div className="text-sm font-bold truncate text-[#111827]">{currentUser.email}</div>
                      </div>
                      <Link
                        href="/#khoa-hoc-cua-toi"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full text-left px-4 py-2.5 text-sm font-bold text-[#1261FF] hover:bg-blue-50 flex items-center gap-2 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4 text-[#1261FF]" />
                        <span>Khóa học của tôi</span>
                      </Link>

                      {isAdminUser && (
                        <Link
                          href="/admin/sound-effects"
                          onClick={() => setUserMenuOpen(false)}
                          className="w-full text-left px-4 py-2.5 text-sm font-bold text-amber-600 hover:bg-amber-50 flex items-center gap-2 cursor-pointer border-t border-slate-100 mt-1"
                        >
                          <Settings className="w-4 h-4 text-amber-500" />
                          <span>⚙️ Quản Trị Hệ Thống (CMS)</span>
                        </Link>
                      )}
                      <div className="my-1 border-t border-slate-100" />
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-2 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/dang-nhap"
                  className="flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-90 text-white px-4 xl:px-6 py-2.5 rounded-full font-bold uppercase text-[13px] xl:text-[15px] shadow-[0_0_24px_rgba(255,145,77,0.35)] transition-all hover:scale-[1.02] cursor-pointer whitespace-nowrap"
                >
                  <User className="w-4 h-4" />
                  <span>Đăng Nhập</span>
                </Link>
              )}
            </div>

            {/* Mobile Actions */}
            <div className="flex lg:hidden items-center gap-2">
              <Link
                href="/dang-nhap"
                className="px-3.5 py-1.5 text-xs font-bold uppercase bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white rounded-full flex items-center gap-1 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" />
                <span>{currentUser ? currentUser.name : 'Đăng Nhập'}</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileNavOpen(!mobileNavOpen)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
                aria-label="Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0A0317] px-4 py-4 space-y-2 animate-in slide-in-from-top-2">
            {[
              { id: 'home', label: 'TRANG CHỦ', href: '/' },
              { id: 'tools', label: 'CÔNG CỤ', href: '/#cong-cu', isActive: true },
              { id: 'skills', label: 'SKILL', href: '/#skills' },
              { id: 'courses', label: 'KHÓA HỌC', href: '/#khoa-hoc' },
              { id: 'ebook', label: 'EBOOK', href: '/#ebook' },
              { id: 'blog', label: 'BLOG', href: '/#blog' },
              { id: 'community', label: 'ĐỒNG HÀNH', href: '/#dong-hanh' },
            ].map((nav) => (
              <Link
                key={nav.id}
                href={nav.href}
                onClick={() => setMobileNavOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-bold uppercase ${
                  nav.isActive ? 'text-[#FF914D] bg-white/10' : 'text-slate-200 hover:bg-white/5'
                }`}
              >
                {nav.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* MAIN STUDIO CONTENT */}
      <main className="flex-1 max-w-7xl w-full min-w-0 mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
        {/* B. KHU VỰC GIỚI THIỆU (ĐỒNG NHẤT TONE MÀU & TIÊU ĐỀ MỚI THEO YÊU CẦU) */}
        <section className="rounded-3xl bg-white border border-[#F2D9D3] shadow-[0_12px_34px_-16px_rgba(17,24,39,0.08)] p-5 sm:p-8 lg:p-10 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-orange-100/50 blur-3xl pointer-events-none" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center relative z-10 min-w-0">
            <div className="lg:col-span-7 min-w-0 space-y-4 sm:space-y-5">
              <div className="inline-flex flex-wrap items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#FF914D] text-[10px] sm:text-xs font-extrabold tracking-wide max-w-full">
                <Headphones className="w-3.5 h-3.5 shrink-0 text-[#FF914D]" />
                <span>DÀNH CHO NHÀ SÁNG TẠO VIDEO • TIKTOK • YOUTUBE • ADS</span>
              </div>

              {/* Tiêu đề chuẩn theo yêu cầu: Kho hiệu ứng âm thanh FREE - Nâng tầm đẳng cấp video */}
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.15]">
                Kho hiệu ứng âm thanh FREE —{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF914D] to-[#C45050]">
                  Nâng tầm đẳng cấp video
                </span>
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl font-normal">
                Tuyển chọn các hiệu ứng âm thanh có lượt sử dụng cao nhất trên CapCut &amp; TikTok: <strong>Đang thịnh hành</strong>, <strong>ASMR</strong>, <strong>Âm lướt chuyển cảnh</strong> — Không trùng lặp, nghe thử và tải MP3/WAV ngay.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveNavTab('explore');
                    setTimeout(() => libraryRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
                  }}
                  className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-3 sm:px-7 sm:py-3.5 rounded-full text-xs sm:text-sm shadow-[0_10px_24px_-6px_rgba(196,80,80,0.4)] transition-all flex items-center gap-2 cursor-pointer"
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
                  className="bg-white hover:bg-orange-50/60 text-[#111827] border border-[#F2D9D3] font-bold px-5 py-3 sm:px-6 sm:py-3.5 rounded-full text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Sparkles className="w-4 h-4 text-[#FF914D]" />
                  <span>AI tìm âm thanh</span>
                </button>
              </div>
            </div>

            {/* Right Studio Summary Panel */}
            <div className="lg:col-span-5 min-w-0 grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-white border border-[#F2D9D3] space-y-1 shadow-xs">
                <span className="text-2xl font-black text-[#C45050]">{totalCatalogCount}</span>
                <p className="text-xs font-bold text-[#111827]">Âm thanh hay dùng nhất</p>
                <p className="text-[11px] text-slate-500">9 thể loại chuẩn CapCut • 0 trùng lặp</p>
              </div>
              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-1 shadow-xs">
                <span className="text-2xl font-black text-[#FF914D]">100%</span>
                <p className="text-xs font-bold text-[#111827]">Mở &amp; tải MP3/WAV</p>
                <p className="text-[11px] text-slate-500">{readyCount}/{totalCatalogCount} sẵn sàng phát ngay</p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-1 shadow-xs">
                <div className="flex items-center gap-1.5 text-emerald-700 font-black text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Bản quyền sạch</span>
                </div>
                <p className="text-[11px] text-slate-600">Kiểm chứng giấy phép thương mại CC0 rõ ràng</p>
              </div>
              <div className="p-4 rounded-2xl bg-[#0A0317] text-white space-y-1 shadow-xs">
                <div className="flex items-center gap-1.5 text-[#FF914D] font-black text-sm">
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
            {/* D. KHU VỰC AI TÌM ÂM THANH & AI GỢI Ý THEO KỊCH BẢN & YÊU THÍCH */}
            <AiSfxWorkspace
              sectionRef={aiSectionRef}
              currentSoundId={currentSound?.id || null}
              isPlaying={isPlaying}
              onPlaySound={(s) => handleSelectAndPlay(s)}
              onDownload={handleRequestDownload}
              favoriteItems={favoriteItems}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              currentTime={currentTime}
              duration={duration}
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
                    className="text-xs font-bold text-[#FF914D] hover:underline cursor-pointer"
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
                          ? 'bg-orange-50/80 border-[#FF914D] shadow-md ring-1 ring-[#FF914D]/30'
                          : 'bg-white border-[#F2D9D3] hover:border-[#FF914D]/60 hover:shadow-sm'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${col.accentColor} text-white flex items-center justify-center shrink-0 shadow-xs`}
                      >
                        {getCollectionIcon(col.iconName)}
                      </div>
                      <div className="min-w-0">
                        <span className="text-[9px] font-black uppercase tracking-wider text-[#FF914D]">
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
              <div className="bg-white p-3 sm:p-4 rounded-2xl border border-[#F2D9D3] shadow-xs space-y-3">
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
                            ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-xs'
                            : tab.highlight
                              ? 'bg-orange-50 text-[#FF914D] border border-orange-200 hover:bg-orange-100'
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
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#FF914D]/30 focus:border-[#FF914D]"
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
                          ? 'bg-orange-50 border-[#FF914D] text-[#FF914D]'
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
                      className="text-[#FF914D] font-bold hover:underline flex items-center gap-1 cursor-pointer"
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
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-xs font-bold cursor-pointer shadow-xs"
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
                              ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-xs'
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
            <div className="bg-white p-6 rounded-3xl border border-[#F2D9D3] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-xs font-bold shrink-0 cursor-pointer shadow-xs"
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
                    className="text-left bg-white p-5 rounded-2xl border border-[#F2D9D3] hover:border-[#FF914D] hover:shadow-md transition-all space-y-2.5 cursor-pointer group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-orange-50 text-[#FF914D] border border-orange-200">
                        {g.code}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        ✓ {stats.ready} hiệu ứng sẵn sàng
                      </span>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm sm:text-base text-slate-900 group-hover:text-[#FF914D]">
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
            <div className="bg-white p-6 rounded-3xl border border-[#F2D9D3] flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <History className="w-5 h-5 text-[#FF914D]" />
                  <span>Lịch Sử Nghe Gần Đây ({historyItems.length})</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Danh sách các hiệu ứng bạn vừa nghe thử để dễ dàng tìm lại và tải về.
                </p>
              </div>
            </div>

            {historyItems.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-[#F2D9D3] text-center space-y-3">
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
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#F2D9D3] space-y-4">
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

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#F2D9D3] space-y-4">
              <div className="w-11 h-11 rounded-2xl bg-orange-50 text-[#FF914D] flex items-center justify-center">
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

      {/* FOOTER ĐỒNG BỘ CHUẨN DARK NAVY #0A0317 VỚI CÁC TRANG CÒN LẠI */}
      <footer className="bg-[#0A0317] text-white border-t border-white/10 pt-12 pb-16 sm:pb-24 relative overflow-hidden mt-12 sm:mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* CỘT 1: HỌC LÀM ONLINE MỖI NGÀY */}
            <div className="md:col-span-5 space-y-4">
              <h3 className="text-[20px] font-black text-white uppercase tracking-tight">
                HỌC LÀM ONLINE MỖI NGÀY
              </h3>

              {/* Vạch gradient Coral-Orange */}
              <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />

              <p className="text-[15px] sm:text-[16px] text-slate-200 leading-relaxed font-normal max-w-sm pt-0.5">
                Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số. Tự học - Tự làm - Tự chủ.
              </p>

              <div className="space-y-3 text-[15px] sm:text-[16px] text-slate-200 pt-1">
                {/* Email */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-[#FF914D] shrink-0 border border-white/10">
                    <Mail className="w-4 h-4" />
                  </div>
                  <a
                    href="mailto:huenguyenvideoai@gmail.com"
                    className="text-white hover:text-[#FF914D] transition-colors font-medium"
                  >
                    huenguyenvideoai@gmail.com
                  </a>
                </div>

                {/* Liên hệ */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-[#FF914D] shrink-0 border border-white/10">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-300 font-medium">Liên hệ:</span>
                    <a
                      href="tel:0975949538"
                      className="text-[#FF914D] font-bold hover:underline"
                    >
                      0975949538
                    </a>
                  </div>
                </div>

                {/* Website */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-[#FF914D] shrink-0 border border-white/10">
                    <Globe className="w-4 h-4" />
                  </div>
                  <Link
                    href="/"
                    className="text-white hover:text-[#FF914D] transition-colors font-medium"
                  >
                    https://hoclamonline.com/
                  </Link>
                </div>

                {/* Hàng icon mạng xã hội: Facebook, Zalo, YouTube, TikTok */}
                <div className="pt-3 flex items-center gap-5 text-slate-400">
                  {/* Facebook */}
                  <a
                    href="https://www.facebook.com/coach.hue.nguyen/"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="Facebook: Coach Huệ Nguyễn"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                    </svg>
                  </a>

                  {/* Zalo */}
                  <a
                    href="https://zalo.me/0975949538"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="Zalo: 0975949538"
                  >
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 32 32">
                      <path d="M16 3C8.82 3 3 8.15 3 14.5c0 3.73 1.99 7.04 5.09 9.17l-1.32 4.67a.75.75 0 0 0 .93.92l5.44-1.87c.92.21 1.88.32 2.86.32 7.18 0 13-5.15 13-11.5S23.18 3 16 3zm-5.25 15.25a.75.75 0 0 1-.75-.75c0-.25.1-.47.28-.63l3.22-3.62H10.5a.75.75 0 0 1 0-1.5h4a.75.75 0 0 1 .75.75c0 .25-.1.47-.28.63l-3.22 3.62h3.25a.75.75 0 1 1 0 1.5h-4.25zm6.5 0a.75.75 0 0 1-.75-.75v-5a.75.75 0 0 1 1.5 0v4.25h2a.75.75 0 0 1 0 1.5h-2.75zm5.75 0a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5zm0-1.5a1.25 1.25 0 1 0 0-2.5 1.25 1.25 0 0 0 0 2.5z"/>
                    </svg>
                  </a>

                  {/* YouTube */}
                  <a
                    href="https://www.youtube.com/@xaykenhcunghue"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="YouTube: @xaykenhcunghue"
                  >
                    <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                    </svg>
                  </a>

                  {/* TikTok */}
                  <a
                    href="https://www.tiktok.com/@xaykenhcunghue"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-[#FF914D] transition-colors cursor-pointer"
                    title="TikTok: @xaykenhcunghue"
                  >
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298-.002.595.042.88.13V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 3 15.66a6.34 6.34 0 0 0 10.82 4.49 6.27 6.27 0 0 0 1.87-4.48V8.69a8.18 8.18 0 0 0 4.79 1.54V6.78a4.85 4.85 0 0 1-.89-.09z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* CỘT 2: THÔNG TIN */}
            <div className="md:col-span-3 space-y-3.5">
              <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Thông tin</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li><Link href="/?tab=ebook" className="hover:text-[#FF914D] transition-colors cursor-pointer">Ebook</Link></li>
                <li><Link href="/blog" className="hover:text-[#FF914D] transition-colors cursor-pointer">Blog</Link></li>
                <li><Link href="/?tab=community" className="hover:text-[#FF914D] transition-colors cursor-pointer">Đồng Hành</Link></li>
                <li><a href="#tuyendung" onClick={(e) => { e.preventDefault(); alert('Thông tin tuyển dụng cộng tác viên & AI Creator.'); }} className="hover:text-[#FF914D] transition-colors">Tuyển dụng</a></li>
                <li><a href="#hoptac" onClick={(e) => { e.preventDefault(); alert('Liên hệ hợp tác đào tạo & giải pháp doanh nghiệp.'); }} className="hover:text-[#FF914D] transition-colors">Hợp tác</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#FF914D] transition-colors">Liên hệ</a></li>
                <li><a href="#thanhtoan" onClick={(e) => { e.preventDefault(); alert('Hỗ trợ chuyển khoản ngân hàng VietQR tự động 24/7.'); }} className="hover:text-[#FF914D] transition-colors">Thông tin thanh toán</a></li>
              </ul>
            </div>

            {/* CỘT 3: BLOGS */}
            <div className="md:col-span-4 space-y-3.5">
              <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Blogs</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2.5 font-medium">
                <li><Link href="/blog" className="hover:text-[#FF914D] transition-colors cursor-pointer">Kinh doanh online</Link></li>
                <li><Link href="/blog" className="hover:text-[#FF914D] transition-colors cursor-pointer">Marketing - Bán hàng</Link></li>
                <li><Link href="/blog" className="hover:text-[#FF914D] transition-colors cursor-pointer">Quản lý &amp; Tự động hóa</Link></li>
                <li><Link href="/blog" className="hover:text-[#FF914D] transition-colors cursor-pointer">Xây dựng nhân hiệu</Link></li>
                <li><Link href="/khoa-hoc" className="hover:text-[#FF914D] transition-colors cursor-pointer">Khóa học trực tuyến</Link></li>
                <li><Link href="/cong-cu-ai" className="hover:text-[#FF914D] transition-colors cursor-pointer">AI &amp; Công cụ số</Link></li>
                <li><Link href="/?tab=skills" className="hover:text-[#FF914D] transition-colors cursor-pointer">Bộ SKILL AI Agent</Link></li>
              </ul>
            </div>

          </div>

          {/* ĐƯỜNG KẺ NGANG + PHẦN CHÂN TRANG CUỐI CÙNG (BẢN QUYỀN & CHÍNH SÁCH) */}
          <div className="border-t border-white/10 mt-10 sm:mt-12 pt-6 sm:pt-7">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-center text-xs sm:text-sm text-slate-300 font-medium">
              {/* Bản quyền bên trái - căn lề thẳng hàng Cột 1 */}
              <div className="md:col-span-5 flex items-center">
                <span>Bản quyền thuộc về © Học Làm Online</span>
              </div>

              {/* Chính sách bảo mật & Điều khoản sử dụng - dịch sang trái căn lề thẳng hàng Cột 2 */}
              <div className="md:col-span-7 flex flex-wrap items-center gap-3 sm:gap-5 text-slate-400">
                <Link
                  href="/chinh-sach-bao-mat"
                  className="hover:text-[#FF914D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Chính sách bảo mật
                </Link>
                <span className="text-white/20 hidden sm:inline">•</span>
                <Link
                  href="/chinh-sach-bao-mat"
                  className="hover:text-[#FF914D] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Điều khoản sử dụng
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* TERMS ACCEPTANCE DIALOG ON FIRST DOWNLOAD */}
      {pendingDownloadSound && (
        <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2 text-[#111827]">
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
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-xs font-bold shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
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
