"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AiBackgroundRemoverModal } from './AiBackgroundRemoverModal';
import { generateAiShortVideoScript, type ScriptContext } from '../lib/ai-script-engine';
import {
  Sparkles,
  Plus,
  Download,
  ArrowRight,
  CheckCircle2,
  Clock,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Bot,
  Workflow,
  Cpu,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  XCircle,
  Flame,
  Building2,
  QrCode,
  Copy,
  Check,
  Award,
  Zap,
  Mic,
  DollarSign,
  FileEdit,
  TrendingUp,
  User,
  Users,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  MessageCircle,
  Video,
  Share2,
  Volume2,
  Palette,
  Crop,
  RotateCw,
  Type,
  ImageIcon,
  Layers,
  Search,
  Sliders,
  Eye,
  Camera,
  Play,
  Scissors,
  VolumeX,
  Pipette,
  Link2
} from 'lucide-react';

// --- DỮ LIỆU CÔNG CỤ DÙNG MIỄN PHÍ TRÊN TRANG CHỦ (THEO ẢNH THAM CHIẾU SỐ 4) ---
export interface FreeToolCard {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  previewImage: string;
  customVisual?: string;
}

export const HOMEPAGE_FREE_TOOLS: FreeToolCard[] = [
  {
    id: 'remove-bg',
    title: 'Xóa nền ảnh',
    subtitle: 'Tách chủ thể, tải PNG nền trong suốt',
    category: 'image',
    previewImage: '/images/tool-cutout-product.jpg',
    customVisual: 'cutout-girl'
  },
  {
    id: 'color-wheel',
    title: 'Bánh xe màu',
    subtitle: 'Tạo bảng màu hài hoà như Adobe Color',
    category: 'color',
    previewImage: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80',
    customVisual: 'color-wheel-badges'
  },
  {
    id: 'photobooth',
    title: 'Photobooth online',
    subtitle: 'Chụp dải ảnh 4 kiểu, bộ lọc, sticker bằng webcam',
    category: 'image',
    previewImage: '/images/pain-2-vn.jpg',
    customVisual: 'photobooth-strip'
  },
  {
    id: 'personal-color',
    title: 'Màu cá nhân',
    subtitle: 'Kiểm tra Personal Color của bạn',
    category: 'color',
    previewImage: '/images/tool-personal-color.jpg',
    customVisual: 'personal-color-portrait'
  }
];

// --- DỮ LIỆU TẤT CẢ CÔNG CỤ (TAB "CÔNG CỤ" - THEO ẢNH THAM CHIẾU COLORME SỐ 1) ---
export interface CatalogTool {
  id: string;
  title: string;
  subtitle: string;
  category: 'image' | 'video-audio' | 'typography' | 'color' | 'work' | 'ai';
  categoryLabel: string;
  profession: 'design' | 'video' | 'content' | 'photo' | 'art' | 'genz';
  professionLabel: string;
  badge?: string;
  bgClass: string;
  visualType: string;
  previewImage?: string;
}

export const ALL_TOOLS_CATALOG: CatalogTool[] = [
  {
    id: 'remove-bg',
    title: 'Xoá nền ảnh',
    subtitle: 'Tách chủ thể, xuất PNG nền trong suốt',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f4f1fb]',
    visualType: 'perfume-cutout'
  },
  {
    id: 'sfx-ai',
    title: 'Sound Effects Studio',
    subtitle: 'Âm thanh hot CapCut • ASMR • Âm lướt',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#fdf2f2]',
    visualType: 'sfx-pads'
  },
  {
    id: 'upscale-img',
    title: 'Tăng độ phân giải',
    subtitle: 'Phóng to ảnh 2x - 4x mà vẫn nét',
    category: 'image',
    categoryLabel: 'Hình ảnh',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f0f7ff]',
    visualType: 'upscale-compare'
  },
  {
    id: 'font-pairing',
    title: 'Gợi ý ghép font',
    subtitle: 'Cặp font tiêu đề & nội dung hợp nhau',
    category: 'typography',
    categoryLabel: 'Thiết kế & chữ',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f4f1fd]',
    visualType: 'font-summer'
  },
  {
    id: 'qr-code',
    title: 'Tạo mã QR',
    subtitle: 'QR có logo, màu theo thương hiệu',
    category: 'work',
    categoryLabel: 'Học tập & công việc',
    profession: 'content',
    professionLabel: 'Làm content',
    bgClass: 'bg-[#fff1f2]',
    visualType: 'qr-logo'
  },
  {
    id: 'color-palette',
    title: 'Trích xuất bảng màu',
    subtitle: 'Lấy mã HEX từ ảnh bất kỳ',
    category: 'color',
    categoryLabel: 'Màu sắc & bố cục',
    profession: 'design',
    professionLabel: 'Thiết kế đồ hoạ',
    bgClass: 'bg-[#f0faf4]',
    visualType: 'palette-deck'
  },
  {
    id: 'upscale-video',
    title: 'Tăng độ phân giải video',
    subtitle: 'Làm nét, phóng to video ngay trên máy bạn',
    category: 'video-audio',
    categoryLabel: 'Video & âm thanh',
    profession: 'video',
    professionLabel: 'Dựng video',
    bgClass: 'bg-[#f0f8ff]',
    visualType: 'video-4k'
  }
];

/** Single source of truth for matching tools against category filter tabs (including 'ai'). */
function matchesToolCategory(tool: CatalogTool, categoryId: string): boolean {
  if (categoryId === 'all') return true;
  if (categoryId === 'ai') {
    return (
      tool.category === 'ai' ||
      /\bai\b/i.test(tool.title) ||
      /\bai\b/i.test(tool.subtitle) ||
      /\bai\b/i.test(tool.badge || '')
    );
  }
  return tool.category === categoryId;
}

const TOOL_CATEGORY_FILTERS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'image', label: 'Hình ảnh' },
  { id: 'video-audio', label: 'Video & âm thanh' },
  { id: 'typography', label: 'Thiết kế & chữ' },
  { id: 'color', label: 'Màu sắc & bố cục' },
  { id: 'work', label: 'Học tập & công việc' },
  { id: 'ai', label: 'AI' },
] as const;

const TOOL_PROFESSION_FILTERS = [
  { id: 'all', label: 'Tất cả nghề' },
  { id: 'design', label: 'Thiết kế đồ hoạ' },
  { id: 'video', label: 'Dựng video' },
  { id: 'content', label: 'Làm content' },
  { id: 'photo', label: 'Nhiếp ảnh' },
  { id: 'art', label: 'Vẽ & Digital art' },
  { id: 'genz', label: 'Gen Z / hằng ngày' },
] as const;

const CHECKERBOARD_PREVIEW_STYLE: React.CSSProperties = {
  backgroundImage:
    'linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)',
  backgroundSize: '12px 12px',
  backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0px',
  backgroundColor: '#f8fafc',
};

/** Shared tilted dual-frame showcase matching the signature Before/After cutout visual language. */
function ToolBeforeAfterPair({
  before,
  after,
  beforeLabel = 'TRƯỚC',
  afterLabel = 'SAU',
}: {
  before: React.ReactNode;
  after: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
}) {
  return (
    <div className="flex items-center justify-center relative select-none py-1">
      <div className="relative -rotate-6 group-hover:-rotate-2 transition-transform duration-300 bg-white p-1.5 rounded-2xl shadow-md border border-slate-200/80 w-[96px] sm:w-[104px] h-[112px] sm:h-[120px] flex flex-col">
        <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100">
          {before}
          <span className="absolute bottom-1.5 left-1.5 z-20 bg-slate-900/85 text-white text-[8px] font-bold tracking-wide px-1.5 py-0.5 rounded-sm">
            {beforeLabel}
          </span>
        </div>
      </div>

      <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg border-2 border-white z-20 -mx-2.5 shrink-0 group-hover:scale-110 transition-transform">
        <ArrowRight className="w-3.5 h-3.5" />
      </div>

      <div className="relative rotate-4 group-hover:rotate-1 transition-transform duration-300 bg-white p-1.5 rounded-2xl shadow-md border border-slate-200/80 w-[96px] sm:w-[104px] h-[112px] sm:h-[120px] flex flex-col">
        <div className="relative w-full h-full rounded-xl overflow-hidden bg-white">
          {after}
          <span className="absolute bottom-1.5 left-1.5 z-20 bg-slate-900/85 text-white text-[8px] font-bold tracking-wide px-1.5 py-0.5 rounded-sm">
            {afterLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Tailored Before/After mini illustration for each free tool card. */
function ToolBeforeAfterVisual({ tool }: { tool: CatalogTool }) {
  switch (tool.visualType) {
    case 'perfume-cutout':
      return (
        <ToolBeforeAfterPair
          before={
            <img
              src="/images/sample-product-before.png"
              alt="Ảnh gốc trước khi xóa nền"
              className="w-full h-full object-cover"
            />
          }
          after={
            <>
              <div className="absolute inset-0 opacity-65" style={CHECKERBOARD_PREVIEW_STYLE} />
              <img
                src="/images/sample-product-after.png"
                alt="Ảnh đã tách nền trong suốt"
                className="relative z-10 w-full h-full object-contain p-1 drop-shadow-sm"
              />
            </>
          }
        />
      );

    case 'script-ai':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-[8px] font-bold text-slate-400">
                <FileEdit className="w-2.5 h-2.5 shrink-0" />
                <span>Ý tưởng thô</span>
              </div>
              <div className="rounded-md border border-dashed border-slate-300 bg-white p-1.5">
                <p className="text-[8px] text-slate-500 leading-tight">&quot;Bán mì Omachi 30s...&quot;</p>
              </div>
              <div className="space-y-1">
                <div className="h-1.5 w-full rounded bg-slate-200" />
                <div className="h-1.5 w-2/3 rounded bg-slate-200" />
              </div>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-amber-50 to-white p-2 pb-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[7.5px] font-extrabold text-orange-600">
                <span>🎬 30s • 3 Cảnh</span>
                <Sparkles className="w-2.5 h-2.5" />
              </div>
              <div className="space-y-1">
                <div className="px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 text-[7.5px] font-bold truncate">
                  0-3s 🔥 Hook
                </div>
                <div className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 text-[7.5px] font-bold truncate">
                  3-18s 💡 Nỗi đau
                </div>
                <div className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[7.5px] font-bold truncate">
                  18-30s 🎯 CTA
                </div>
              </div>
            </div>
          }
        />
      );

    case 'headline-ai':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-between">
              <span className="inline-block self-start bg-slate-200 text-slate-500 text-[7px] font-bold px-1.5 py-0.5 rounded">
                CTR 0.4%
              </span>
              <div className="bg-white rounded-md p-1.5 border border-slate-200">
                <p className="text-[8px] font-medium text-slate-400 leading-tight">
                  Giới thiệu sản phẩm mới...
                </p>
              </div>
              <div className="h-1.5 w-3/4 rounded bg-slate-200" />
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-rose-50 to-white p-2 pb-6 flex flex-col justify-between">
              <span className="inline-flex items-center gap-0.5 self-start bg-emerald-500 text-white text-[7px] font-black px-1.5 py-0.5 rounded">
                <TrendingUp className="w-2.5 h-2.5" /> CTR +320%
              </span>
              <div className="bg-white rounded-md p-1.5 border border-rose-200 shadow-2xs">
                <p className="text-[8.5px] font-extrabold text-slate-900 leading-tight">
                  🔥 90% Mắc Sai Lầm Này!
                </p>
              </div>
              <div className="text-[7px] font-bold text-rose-600 truncate">⚡ Hút click ngay</div>
            </div>
          }
        />
      );

    case 'sfx-pads':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-100 p-2 pb-6 flex flex-col items-center justify-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center">
                <VolumeX className="w-3.5 h-3.5" />
              </div>
              <div className="w-full border-t border-dashed border-slate-300" />
              <span className="text-[7.5px] font-bold text-slate-400">0 dB Im lặng</span>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-rose-50/70 to-white p-1.5 pb-6 flex flex-col justify-between">
              <div className="grid grid-cols-2 gap-1">
                <div className="h-5 rounded bg-rose-100 flex items-center justify-center text-[10px]">🔔</div>
                <div className="h-5 rounded bg-sky-100 flex items-center justify-center text-[10px]">💨</div>
                <div className="h-5 rounded bg-amber-100 flex items-center justify-center text-[10px]">⚡</div>
                <div className="h-5 rounded bg-emerald-100 flex items-center justify-center text-[10px]">🔊</div>
              </div>
              <div className="flex items-end justify-center gap-0.5 h-4 px-1">
                <span className="w-1 h-2 bg-rose-400 rounded-full" />
                <span className="w-1 h-4 bg-orange-400 rounded-full" />
                <span className="w-1 h-2.5 bg-amber-400 rounded-full" />
                <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                <span className="w-1 h-3 bg-sky-500 rounded-full" />
                <span className="w-1 h-3.5 bg-indigo-500 rounded-full" />
                <span className="w-1 h-2 bg-purple-400 rounded-full" />
              </div>
            </div>
          }
        />
      );

    case 'upscale-compare':
      return (
        <ToolBeforeAfterPair
          before={
            <>
              <img
                src="/images/tool-personal-color.jpg"
                alt="Ảnh gốc độ phân giải thấp"
                className="w-full h-full object-cover blur-[2.3px] contrast-75 scale-105"
              />
              <span className="absolute top-1.5 left-1.5 z-10 bg-amber-900/85 text-amber-100 text-[7px] font-black px-1.5 py-0.5 rounded">
                360p Mờ
              </span>
            </>
          }
          after={
            <>
              <img
                src="/images/tool-personal-color.jpg"
                alt="Ảnh sau khi tăng độ phân giải 4K"
                className="w-full h-full object-cover contrast-110 saturate-110"
              />
              <span className="absolute top-1.5 right-1.5 z-10 bg-sky-600 text-white text-[7px] font-black px-1.5 py-0.5 rounded shadow-xs">
                4K Nét
              </span>
            </>
          }
        />
      );

    case 'font-summer':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-center text-center">
              <span className="text-[7px] font-mono text-slate-400 mb-1">Chưa phối</span>
              <div className="font-mono text-[10px] text-slate-500 leading-tight">Mua he ruc ro</div>
              <div className="font-mono text-[8px] text-slate-400 mt-1">Aa Bb Cc 123</div>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-purple-50 to-white p-2 pb-6 flex flex-col justify-center text-center">
              <span className="mx-auto bg-purple-100 text-purple-700 text-[6.5px] font-bold px-1.5 py-0.5 rounded-full mb-1">
                Playfair + Inter
              </span>
              <div className="font-serif font-bold text-[11px] text-slate-900 leading-tight">
                Mùa hè rực rỡ
              </div>
              <div className="font-sans text-[8px] text-indigo-600 font-semibold mt-0.5">
                Aa Bb Cc 123
              </div>
            </div>
          }
        />
      );

    case 'qr-logo':
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-between">
              <div className="flex items-center gap-1 text-[7.5px] font-bold text-slate-400">
                <Link2 className="w-2.5 h-2.5 shrink-0" />
                <span>Link dài</span>
              </div>
              <div className="bg-white border border-slate-200 rounded p-1.5 break-all text-[7px] text-slate-500 font-mono leading-tight">
                https://hoclamonline.com/uu-dai-2026...
              </div>
              <div className="text-[7px] text-slate-400">Khó nhập tay</div>
            </div>
          }
          after={
            <div className="w-full h-full bg-rose-50/50 p-2 pb-6 flex flex-col items-center justify-center">
              <div className="relative bg-white p-1.5 rounded-lg border border-rose-200 shadow-2xs">
                <svg viewBox="0 0 25 25" className="w-12 h-12 text-rose-600" aria-label="Mã QR thương hiệu">
                  <rect x="1" y="1" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="3.2" y="3.2" width="2.6" height="2.6" rx="0.5" fill="currentColor" />
                  <rect x="17" y="1" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="19.2" y="3.2" width="2.6" height="2.6" rx="0.5" fill="currentColor" />
                  <rect x="1" y="17" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="3.2" y="19.2" width="2.6" height="2.6" rx="0.5" fill="currentColor" />
                  <path
                    d="M10 2h2v2h-2zm4 0h1v4h-1zm-4 4h2v2h-2zm-8 4h3v2h-3zm5 0h2v2h-2zm10 0h4v2h-4zm-4 3h2v2h-2zm5 3h3v3h-3zm-8 2h2v2h-2zm3 3h2v2h-2zm4-1h2v3h-2zM2 13h4v2H2zm13 0h2v2h-2z"
                    fill="currentColor"
                  />
                </svg>
                <span className="absolute inset-0 m-auto w-4 h-4 rounded bg-[#0C4E80] text-white text-[6px] font-black flex items-center justify-center border border-white">
                  HL
                </span>
              </div>
            </div>
          }
        />
      );

    case 'palette-deck':
      return (
        <ToolBeforeAfterPair
          before={
            <>
              <img
                src="/images/tool-personal-color.jpg"
                alt="Ảnh gốc để lấy bảng màu"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-white/95 text-slate-900 shadow-md flex items-center justify-center border border-slate-200">
                  <Pipette className="w-3.5 h-3.5 text-emerald-600" />
                </div>
              </div>
            </>
          }
          after={
            <div className="w-full h-full p-1.5 pb-6 flex flex-col gap-1 bg-white">
              {[
                { hex: '#EC4899', bg: '#ec4899' },
                { hex: '#F28A24', bg: '#f28a24' },
                { hex: '#0C4E80', bg: '#0c4e80' },
                { hex: '#10B981', bg: '#10b981' },
              ].map((swatch) => (
                <div
                  key={swatch.hex}
                  style={{ backgroundColor: swatch.bg }}
                  className="flex-1 rounded-md px-1.5 flex items-center justify-between text-white text-[7px] font-bold tracking-tight shadow-2xs"
                >
                  <span>{swatch.hex}</span>
                </div>
              ))}
            </div>
          }
        />
      );

    case 'video-4k':
      return (
        <ToolBeforeAfterPair
          before={
            <>
              <img
                src="/images/blog-video-automation.jpg"
                alt="Video gốc 480p bị mờ"
                className="w-full h-full object-cover blur-[2.2px] brightness-75 scale-105"
              />
              <span className="absolute top-1.5 left-1.5 z-10 bg-slate-900/80 text-slate-200 text-[7px] font-bold px-1.5 py-0.5 rounded">
                480p
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-6 h-6 rounded-full bg-white/50 text-white flex items-center justify-center">
                  <Play className="w-3 h-3 fill-current" />
                </div>
              </div>
            </>
          }
          after={
            <>
              <img
                src="/images/blog-video-automation.jpg"
                alt="Video sau khi nâng cấp 4K sắc nét"
                className="w-full h-full object-cover contrast-115 saturate-125"
              />
              <span className="absolute top-1.5 left-1.5 z-10 bg-gradient-to-r from-indigo-600 to-sky-500 text-white text-[7px] font-black px-1.5 py-0.5 rounded shadow-xs">
                4K UHD
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-7 h-7 rounded-full bg-white/95 text-[#0C4E80] shadow-md flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
              </div>
            </>
          }
        />
      );

    default:
      return (
        <ToolBeforeAfterPair
          before={
            <div className="w-full h-full bg-slate-50 p-2 pb-6 flex flex-col justify-center items-center text-center gap-1">
              <FileEdit className="w-4 h-4 text-slate-400" />
              <span className="text-[8px] font-medium text-slate-500">Yêu cầu thô</span>
            </div>
          }
          after={
            <div className="w-full h-full bg-gradient-to-b from-indigo-50 to-white p-2 pb-6 flex flex-col justify-center items-center text-center gap-1">
              <Sparkles className="w-4 h-4 text-[#F28A24]" />
              <span className="text-[8px] font-bold text-[#0C4E80]">Kết quả AI</span>
            </div>
          }
        />
      );
  }
}

// --- DỮ LIỆU KHÓA HỌC THỰC CHIẾN (CHUẨN 100% THEO ẢNH THAM CHIẾU SỐ 3) ---
export interface Course {
  id: string;
  title: string;
  category: 'course' | 'starter-kit' | 'coaching';
  categoryLabel: string;
  badge?: string;
  price: number;
  originalPrice: number;
  duration: string;
  shortDesc: string;
  thumbnail: string;
  highlights: string[];
  curriculum: { title: string; desc: string }[];
}

export const COURSES_DATA: Course[] = [
  {
    id: 'quy-trinh-xay-kenh-seo',
    title: 'Quy trình xây kênh chuẩn SEO',
    category: 'course',
    categoryLabel: 'Khoá học thực chiến',
    badge: 'Nổi bật nhất',
    price: 890000,
    originalPrice: 1890000,
    duration: '8 Buổi (16 Giờ học thực chiến)',
    shortDesc: 'Từng bước làm chủ quy trình xây dựng kênh video ngắn chuẩn SEO từ nghiên cứu từ khóa, lên kịch bản AI, sản xuất hàng loạt video chất lượng cao và giữ chân người xem 3 giây đầu tiên để bứt phá view tự nhiên.',
    thumbnail: '/images/course-seo-youtube.jpg',
    highlights: [
      'Bí quyết tìm từ khóa ngách và chủ đề triệu view trên TikTok & Reels',
      'Công thức kịch bản AI giữ chân khán giả ngay từ 3 giây đầu tiên',
      'Tối ưu hóa hashtag, âm thanh và metadata chuẩn thuật toán phân phối SEO',
      'Quy trình chuyển đổi người xem thành khách hàng tiềm năng mua hàng'
    ],
    curriculum: [
      { title: 'Chương 1: Nghiên cứu từ khóa & Định vị kênh chuẩn SEO', desc: 'Phương pháp phân tích tệp khán giả và chủ đề ngách có sức mua cao.' },
      { title: 'Chương 2: Sáng tạo kịch bản AI giữ chân 3 giây đầu', desc: 'Bộ công thức hook giật tít và dẫn dắt chuyển đổi đơn hàng.' },
      { title: 'Chương 3: Quy trình quay dựng video ngắn chuẩn thuật toán', desc: 'Kỹ thuật ánh sáng, góc máy và dựng hàng loạt bằng CapCut.' },
      { title: 'Chương 4: Tối ưu SEO kênh & Chuyển đổi doanh số', desc: 'Đẩy video lên đề xuất tìm kiếm và gắn link giỏ hàng tỷ lệ click cao.' }
    ]
  },
  {
    id: 'affiliate-marketing-az',
    title: 'Tiếp Thị Liên Kết (Affiliate Marketing) Từ A -Z',
    category: 'course',
    categoryLabel: 'Khoá học thực chiến',
    price: 690000,
    originalPrice: 1490000,
    duration: '6 Buổi đào tạo',
    shortDesc: 'Bí mật giúp tạo nguồn thu nhập bằng cách bán sản phẩm qua phương pháp tiếp thị liên kết (Affiliate Marketing).',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
    highlights: [
      'Cách chọn sản phẩm hoa hồng cao, dễ bán',
      'Lên kịch bản video gắn link giỏ hàng tỷ lệ click cao',
      'Xây dựng hệ thống traffic tự nhiên không phụ thuộc ads'
    ],
    curriculum: [
      { title: 'Phần 1: Lựa chọn nền tảng & mặt hàng tiềm năng', desc: 'Quy trình thẩm định sản phẩm và chính sách hoa hồng.' },
      { title: 'Phần 2: Sản xuất video review thu hút chuyển đổi', desc: 'Cách dựng video ngắn tăng tỷ lệ mua hàng.' }
    ]
  },
  {
    id: 'xay-dung-doi-ngu-tro-ly-ai-agent',
    title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent',
    category: 'course',
    categoryLabel: 'Khóa học thực chiến',
    badge: 'Xu hướng 2026',
    price: 0,
    originalPrice: 990000,
    duration: 'Khóa học online thực hành',
    shortDesc: 'Hướng dẫn cầm tay chỉ việc thiết lập 4 trợ lý AI Agent tự động: từ quét từ khóa, viết kịch bản, dựng video CapCut đến vận hành phễu chốt đơn 24/7 với chi phí 0đ.',
    thumbnail: '/images/course-ai-agent-team.jpg',
    highlights: [
      'Cách kích hoạt 4 Agent: Researcher, Copywriter, Producer và Sales Funnel',
      'Tự động hóa quy trình sản xuất nội dung đa kênh không cần biết code',
      'Thiết lập phễu bán hàng khép kín và nhận đơn tự động qua VietQR'
    ],
    curriculum: [
      { title: 'Buổi 1: Thiết lập cỗ máy 4 AI Agent tự động hóa', desc: 'Cấu hình và liên kết các Agent thực thi công việc theo chuỗi quy trình.' },
      { title: 'Buổi 2: Vận hành cỗ máy tạo doanh số bền vững', desc: 'Quy trình kiểm soát chất lượng và mở rộng quy mô kinh doanh đa kênh.' }
    ]
  },
  {
    id: 'set-forget-digital-product',
    title: 'Set & Forget - Kinh Doanh Sản Phẩm Số',
    category: 'starter-kit',
    categoryLabel: 'Bộ công cụ số',
    price: 490000,
    originalPrice: 990000,
    duration: 'Tải về dùng ngay',
    shortDesc: 'Biến mọi kiến thức, kỹ năng, đam mê thành sản phẩm số & bán nó đến... N lần ngay cả trong lúc ngủ.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
    highlights: [
      'Công thức đóng gói Ebook, Template, Khóa học tự động',
      'Hệ thống thanh toán VietQR tự động kích hoạt khóa học 24/7',
      'Kênh email marketing chăm sóc khách hàng tự động không tốn nhân sự'
    ],
    curriculum: [
      { title: 'Mô-đun 1: Tìm ý tưởng & Đóng gói sản phẩm số đắt giá', desc: 'Khảo sát nhu cầu thị trường và quy trình đóng gói trong 3 ngày.' },
      { title: 'Mô-đun 2: Tự động hóa bán hàng & Thu tiền tự động', desc: 'Thiết lập cổng thanh toán và luồng kích hoạt tự động qua email/Zalo.' }
    ]
  }
];

// --- DỮ LIỆU TIN TỨC ---
export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
  summary: string;
  image: string;
  views: number;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent Tự Động Hóa Kinh Doanh Online Từ A-Z',
    category: 'Hệ Thống AI Agent',
    readTime: '6 phút đọc',
    date: '01/11/2026',
    author: 'Huệ Nguyễn AI',
    summary: 'Hướng dẫn chi tiết cách thiết lập 4 trợ lý AI Agent phối hợp nhịp nhàng: từ quét từ khóa ngách, viết kịch bản, sản xuất video ngắn hàng loạt đến vận hành phễu bán hàng tự động 24/7 với chi phí quỹ lương 0đ.',
    image: '/images/blog-ai-agent-system.jpg',
    views: 4850
  },
  {
    id: '2',
    title: 'Case Study: Vận Hành Đội Ngũ AI Agent Sản Xuất 30 Video/Tháng Chi Phí 0đ',
    category: 'Case Study Thực Chiến',
    readTime: '8 phút đọc',
    date: '28/10/2026',
    author: 'Huệ Nguyễn AI',
    summary: 'Thực tế ứng dụng Copywriter Agent và Producer Agent để tự động hóa toàn bộ quy trình làm video ngắn CapCut, thu hút hơn 500.000 lượt xem tự nhiên mỗi tuần mà không cần thuê đội ngũ media đắt đỏ.',
    image: '/images/blog-video-automation.jpg',
    views: 6350
  },
  {
    id: '3',
    title: 'Tích Hợp Sales Funnel Agent: Cỗ Máy Chăm Sóc & Chốt Đơn 24/7 Qua VietQR',
    category: 'Tự Động Hóa Bán Hàng',
    readTime: '5 phút đọc',
    date: '25/10/2026',
    author: 'Huệ Nguyễn AI',
    summary: 'Quy trình từng bước kích hoạt trợ lý Sales Funnel Agent tự động phản hồi khách hàng đa kênh, dẫn dắt vào phễu, tạo mã QR ngân hàng thanh toán tự động và kích hoạt đơn hàng ngay lập tức.',
    image: '/images/blog-sales-funnel-vietqr.jpg',
    views: 5190
  }
];


// DỮ LIỆU SLIDE CHO MÔ HÌNH HERO TƯƠNG TÁC LAI (HYBRID HERO) - CẢM HỨNG VINBUS

// --- DỮ LIỆU CÂU HỎI THƯỜNG GẶP (HỌC TỪ GITIHO CLAUDE AGENTIC) ---
const FAQ_DATA = [
  {
    q: 'Tôi không biết lập trình / không biết code có tự xây được AI Agent không?',
    a: 'Hoàn toàn làm được! Khóa học được thiết kế theo phương pháp "Cầm tay chỉ việc 100%" dành riêng cho người kinh doanh và văn phòng. Toàn bộ hệ thống AI Agent được thiết lập qua giao diện kéo thả trực quan tiếng Việt và bộ kịch bản Template nạp sẵn 1-click. Bạn chỉ cần biết dùng máy tính cơ bản là đã có thể vận hành trơn tru.'
  },
  {
    q: 'Tôi có cần cài đặt Chat GPT hay Claude AI không?',
    a: 'Không bắt buộc, bạn hoàn toàn có thể tạo ra các Agent trợ lý mà không cần nâng cấp tài khoản Chat GPT hoặc Claude AI. Khóa học hướng dẫn bạn tận dụng các nền tảng và tài nguyên miễn phí sẵn có để vận hành đội ngũ Agent hiệu quả nhất.'
  },
  {
    q: 'Máy tính cấu hình yếu hoặc laptop văn phòng có làm việc được không?',
    a: 'Hoàn toàn được! Toàn bộ quá trình xử lý kịch bản, tạo ảnh và render video được vận hành trên nền tảng đám mây (Cloud AI). Máy tính của bạn không cần card đồ họa rời đắt tiền, chỉ cần kết nối Internet ổn định là có thể quản lý cả đội ngũ Agent.'
  },
  {
    q: 'Sau khi học bao lâu thì tôi có thể áp dụng ra kết quả thực tế?',
    a: 'Ngay trong tuần đầu tiên! Bạn sẽ tự tay kích hoạt được 2 Agent đầu tiên: Agent quét từ khóa xu hướng và Agent viết kịch bản video viral. Nhiều học viên đã sản xuất được 10-20 video ngắn đầu tiên và nhận đơn hàng tự nhiên ngay trong quá trình thực hành.'
  }
];

const HERO_SLIDES = [
  {
    id: 0,
    tag: '⚡ AI AUTOMATION',
    tagBadge: 'HOT TRENDING',
    title: 'Quy Trình Xây Kênh Chuẩn SEO & AI Agent Triệu View',
    desc: 'Làm chủ công nghệ AI biến kịch bản thành video ngắn viral trên TikTok, Shorts & Reels. Tối ưu thuật toán tìm kiếm và tăng trưởng tệp khách hàng tự nhiên.',
    image: '/images/slide-ai-agent-workflow.png',
    metricBadge: { icon: '📈', text: '+300% Doanh Số', sub: 'Tăng trưởng tự động' },
    highlightPill: { icon: '🔥', text: '12.500+ Học viên thực chiến' },
    ctaTarget: 'courses-section',
    ctaText: 'Xem Khóa Học Xây Kênh',
  },
  {
    id: 1,
    tag: '🤖 100% AI TECH',
    tagBadge: 'FREE 100%',
    title: 'AI Biến Ảnh & Kịch Bản Thành Video Tự Động',
    desc: 'Tự động hóa hoàn toàn từ ảnh tĩnh sang video nói mượt mà, gõ lệnh typewriter, ghép nhạc chuẩn xác, không cần lộ mặt hay thiết bị quay đắt đỏ.',
    image: '/images/slide-ai-video-creator.jpg',
    metricBadge: { icon: '⚡', text: 'Xuất Video 60s', sub: 'Tiết kiệm 90% thời gian' },
    highlightPill: { icon: '✨', text: 'Trọn bộ công cụ AI miễn phí' },
    ctaTarget: 'tools-section',
    ctaText: 'Trải Nghiệm Công Cụ AI',
  },
  {
    id: 2,
    tag: '💰 KIẾM TIỀN ONLINE',
    tagBadge: 'PASSIVE INCOME',
    title: 'Đội Ngũ AI Agent Bán Hàng Tự Động 24/7 Chi Phí 0đ',
    desc: 'Xây dựng phễu bán hàng khép kín từ nội dung AI đến trang thanh toán VietQR tự động, biến đam mê công nghệ thành nguồn thu nhập thụ động bền vững.',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=85',
    metricBadge: { icon: '💰', text: 'Cỗ Máy Tự Động 24/7', sub: 'Chốt đơn không ngưng nghỉ' },
    highlightPill: { icon: '🎯', text: 'Tối ưu quy trình X3 kết quả' },
    ctaTarget: 'lead-magnet-section',
    ctaText: 'Nhận Ebook Bán Hàng',
  },
];

const NAV_ITEMS: Array<{
  id: 'home' | 'tools' | 'skills' | 'courses' | 'blog' | 'community';
  label: string;
}> = [
  { id: 'home', label: 'Trang Chủ' },
  { id: 'tools', label: 'Công Cụ' },
  { id: 'skills', label: 'SKILL' },
  { id: 'courses', label: 'Khóa Học' },
  { id: 'blog', label: 'Tin Tức' },
  { id: 'community', label: 'Cộng Đồng' },
];

interface AiSkillItem {
  id: string;
  num: string;
  title: string;
  category: 'Video & Kịch bản' | 'Thiết kế & Ảnh' | 'Bán hàng 24/7';
  badge: string;
  toolId: string;
  summary: string;
  outputs: string[];
  markdownContent: string;
}

const AI_SKILLS_DATA: AiSkillItem[] = [
  {
    id: 'skill-viral-script',
    num: '01',
    title: 'Skill Tạo Kịch Bản Viral Triệu View',
    category: 'Video & Kịch bản',
    badge: 'HOT • 3s HOOK',
    toolId: 'script-generator-pro',
    summary:
      'Đóng gói sẵn tư duy viết kịch bản video ngắn theo đúng thời lượng yêu cầu (15s/30s/45s/60s), tự chia từng cảnh giây và chèn CTA bán hàng tự nhiên.',
    outputs: ['Kịch bản chia giây chuẩn xác', 'Hook 3s giữ chân người xem', 'Gợi ý góc quay & B-roll'],
    markdownContent: `---
name: viral-short-video-script
description: Tạo kịch bản video ngắn TikTok/Reels/Shorts bám sát chủ đề, thời lượng và mục tiêu bán hàng.
---

# SKILL: TẠO KỊCH BẢN VIDEO NGẮN CHUYỂN ĐỔI CAO

## Quy trình thực thi bắt buộc
1. Trích xuất chính xác chủ đề/sản phẩm, thời lượng mong muốn (15s, 30s, 45s, 60s), nhân vật và CTA từ người dùng.
2. Chia bố cục thời gian khớp 100% tổng thời lượng:
   - Cảnh 1 (00:00 - 00:03): Hook gây tò mò / đánh thẳng nỗi đau.
   - Cảnh 2-3: Triển khai giá trị, minh họa sản phẩm, bằng chứng thực tế.
   - Cảnh cuối: CTA kêu gọi hành động tự nhiên.
3. Xuất kèm cột Lời thoại + Gợi ý cảnh quay + Text hiển thị trên màn hình.`,
  },
  {
    id: 'skill-design-cutout',
    num: '02',
    title: 'Skill Thiết Kế & Xóa Nền Ảnh Studio',
    category: 'Thiết kế & Ảnh',
    badge: 'STUDIO AI • PNG',
    toolId: 'remove-bg',
    summary:
      'Tách chủ thể sản phẩm và chân dung sắc nét, khử hoàn toàn viền lem màu nền cũ, giữ nguyên 100% chi tiết tóc/vật thể và tỷ lệ khung ảnh gốc.',
    outputs: ['Ảnh PNG nền trong suốt', 'Khử sạch viền xanh/nền cũ', 'Giữ nguyên 100% khổ ảnh gốc'],
    markdownContent: `---
name: studio-background-remover
description: Xóa nền ảnh tự động độ nét cao, khử viền màu lem và xuất PNG kênh Alpha.
---

# SKILL: TÁCH NỀN ẢNH CHUẨN STUDIO

## Tiêu chuẩn đầu ra
1. Nhận diện chủ thể (người, tóc con, sản phẩm, chai lọ) không cắt phạm vật thể.
2. Làm sạch viền halo/lem màu nền cũ xung quanh mép chủ thể.
3. Giữ nguyên tỷ lệ dài x rộng gốc của ảnh đầu vào và xuất định dạng PNG không watermark.`,
  },
  {
    id: 'skill-auto-video',
    num: '03',
    title: 'Skill Dựng Video AI Tự Động Hàng Loạt',
    category: 'Video & Kịch bản',
    badge: 'PRODUCER AGENT',
    toolId: 'sfx-ai',
    summary:
      'Quy trình dựng video ngắn nhanh chóng kết hợp lồng giọng AI, phụ đề nổi bật và kho hiệu ứng âm thanh CapCut thịnh hành (ASMR, Whoosh, Ting chốt đơn).',
    outputs: ['Kho âm thanh hot CapCut', 'Hiệu ứng chuyển cảnh mượt', 'Cấu trúc nhịp dựng giữ chân'],
    markdownContent: `---
name: auto-short-video-producer
description: Tự động phối hợp voice AI, phụ đề karaoke và hiệu ứng âm thanh chuẩn TikTok/CapCut.
---

# SKILL: DỰNG VIDEO AI TỰ ĐỘNG

## Checklist sản xuất
1. Cắt khoảng lặng lời thoại dưới 0.2s để nhịp video dồn dập.
2. Chèn hiệu ứng Whoosh / Pop tại điểm chuyển cảnh và Ting khi nhấn mạnh lợi ích.
3. Xuất chuẩn khung dọc 1080x1920, cân bằng âm lượng thoại -14 LUFS.`,
  },
  {
    id: 'skill-sales-funnel',
    num: '04',
    title: 'Skill Bán Hàng & Chốt Đơn Phễu 24/7',
    category: 'Bán hàng 24/7',
    badge: 'SALES FUNNEL',
    toolId: 'qr-code',
    summary:
      'Đóng gói kịch bản dẫn dắt khách hàng từ video ngắn sang quà tặng Ebook mồi câu, chăm sóc tự động và tạo mã QR thanh toán VietQR tức thì.',
    outputs: ['Kịch bản phễu chốt đơn 24/7', 'Tạo mã QR thương hiệu có logo', 'Quy trình tặng Ebook Lead Magnet'],
    markdownContent: `---
name: automated-sales-funnel-247
description: Tự động dẫn dắt khách hàng từ nội dung ngắn vào phễu tư vấn và tạo QR thanh toán.
---

# SKILL: VẬN HÀNH PHỄU BÁN HÀNG TỰ ĐỘNG 24/7

## Các bước vận hành
1. Thu hút bằng nội dung giá trị + CTA nhận tài liệu miễn phí.
2. Gửi quà tặng tự động kèm giải pháp phù hợp nhu cầu khách hàng.
3. Tạo mã QR chuyển khoản tức thì với nội dung đơn hàng rõ ràng.`,
  },
];

/** Unified section heading block modeled after modern editorial SaaS rhythm. */
function SectionHeader({
  eyebrow,
  title,
  highlight,
  subtitle,
  align = 'center',
  action,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: 'center' | 'left';
  action?: React.ReactNode;
}) {
  return (
    <div
      className={`${
        align === 'center'
          ? 'text-center max-w-4xl mx-auto'
          : 'flex flex-col md:flex-row md:items-end justify-between gap-6'
      } mb-10 sm:mb-12`}
    >
      <div className={align === 'center' ? 'space-y-3' : 'max-w-3xl space-y-3'}>
        <div
          className={`inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-black uppercase tracking-[1.4px] text-[#C45050] ${
            align === 'center' ? 'justify-center' : ''
          }`}
        >
          <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-[#0A0317] tracking-tight leading-[1.22]">
          {title}
          {highlight && (
            <>
              {' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                {highlight}
              </span>
            </>
          )}
        </h2>
        {subtitle && (
          <p
            className={`text-sm sm:text-base text-[#5E4E56] leading-relaxed font-normal ${
              align === 'center' ? 'max-w-2xl mx-auto' : ''
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}

export function AiAcademyWeb() {
  // Navigation: home | tools | skills | courses | blog | community
  const [currentTab, setCurrentTab] = useState<'home' | 'tools' | 'skills' | 'courses' | 'blog' | 'community'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Skill tab state
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<string>('all');
  const [activeSkillDetail, setActiveSkillDetail] = useState<AiSkillItem | null>(null);
  const [copiedSkillId, setCopiedSkillId] = useState<string | null>(null);

  const handleCopySkill = (skill: AiSkillItem) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(skill.markdownContent);
      setCopiedSkillId(skill.id);
      setTimeout(() => setCopiedSkillId(null), 2000);
    }
  };

  const handleDownloadSkillFile = (skill: AiSkillItem) => {
    const blob = new Blob([skill.markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${skill.id}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleRunSkill = (skill: AiSkillItem) => {
    const matchedTool = [...customTools, ...ALL_TOOLS_CATALOG].find((t) => t.id === skill.toolId);
    if (matchedTool) {
      setActiveInteractiveTool(matchedTool);
    } else {
      setCurrentTab('tools');
    }
  };

  // Search input state
  const [searchKeyword, setSearchKeyword] = useState('');
  // State cho Mô hình Hero Tương Tác Lai (Hybrid Hero)
  const [heroSlide, setHeroSlide] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHeroHovered]);


  // Login Modal state
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginPhone, setLoginPhone] = useState('');

  // State cho trắc nghiệm Màu cá nhân & Tính cách
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [quizResult, setQuizResult] = useState<string | null>(null);

  // Âm thanh Web Audio thực tế cho công cụ SFX
  const playSyntheticSfx = (idx: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (idx === 1) { // Ting chốt đơn
        osc.type = 'sine';
        osc.frequency.setValueAtTime(987.77, now); // B5
        osc.frequency.setValueAtTime(1318.51, now + 0.1); // E6
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (idx === 0) { // Whoosh
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (idx === 2) { // Pop-up
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.08);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else { // Tiếng chuông / cash
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now);
        osc.stop(now + 0.5);
      }
    } catch (e) {
      console.log('Audio playback error', e);
    }
  };

  // Interactive Tools state (Hỗ trợ Tab Công Cụ colorME, Tạo Tool Mới & Modal tương tác)
  const [customTools, setCustomTools] = useState<CatalogTool[]>([
    {
      id: 'script-generator-pro',
      title: 'Tạo Kịch Bản Video Ngắn',
      subtitle: 'Hook 3s giữ chân + Thân bài bán hàng chuyển đổi cao',
      category: 'ai',
      categoryLabel: 'AI & Kịch bản',
      profession: 'content',
      professionLabel: 'Làm content',
      bgClass: 'bg-[#fff5ec]',
      visualType: 'script-ai',
      badge: 'HOT AI'
    },
    {
      id: 'viral-headline-ai',
      title: 'Viết Tiêu Đề Viral Giật Tít',
      subtitle: 'Bộ 5 tiêu đề kích thích click chuẩn tâm lý khách hàng',
      category: 'ai',
      categoryLabel: 'Marketing & SEO',
      profession: 'content',
      professionLabel: 'Làm content',
      bgClass: 'bg-[#f0f7ff]',
      visualType: 'headline-ai',
      badge: 'VIRAL'
    }
  ]);
  const [isCreateToolModalOpen, setIsCreateToolModalOpen] = useState(false);
  const [newToolName, setNewToolName] = useState('');
  const [newToolDesc, setNewToolDesc] = useState('');
  const [newToolCategory, setNewToolCategory] = useState('ai');
  const [newToolPrompt, setNewToolPrompt] = useState('');

  // Runner state trong modal
  const [toolInputTopic, setToolInputTopic] = useState('');
  const [toolInputGoal, setToolInputGoal] = useState('hook3s');
  const [isToolGenerating, setIsToolGenerating] = useState(false);
  const [toolGeneratedResult, setToolGeneratedResult] = useState<string | null>(null);
  const [isResultCopied, setIsResultCopied] = useState(false);
  const [activeScriptContext, setActiveScriptContext] = useState<ScriptContext | null>(null);

  const handleRunTool = () => {
    if (!toolInputTopic.trim()) {
      alert('Vui lòng nhập chủ đề, sản phẩm hoặc từ khóa của bạn!');
      return;
    }
    setIsToolGenerating(true);
    setToolGeneratedResult(null);
    setTimeout(() => {
      setIsToolGenerating(false);
      const topic = toolInputTopic.trim();
      if (activeInteractiveTool?.id.includes('script') || ((activeInteractiveTool as any)?.visualType === 'script-ai') || activeInteractiveTool?.title.toLowerCase().includes('kịch bản')) {
        const { script, context } = generateAiShortVideoScript(topic, activeScriptContext);
        setActiveScriptContext(context);
        setToolGeneratedResult(script);
      } else if (activeInteractiveTool?.id.includes('headline') || ((activeInteractiveTool as any)?.visualType === 'headline-ai') || activeInteractiveTool?.title.toLowerCase().includes('tiêu đề')) {
        setToolGeneratedResult(`🔥 [TOP 5 TIÊU ĐỀ VIRAL GIẬT TÍT 3S DÀNH CHO: "${topic}"]

1. ⚡ "90% Người Làm ${topic} Đều Mắc Phải Sai Lầm Này Mà Không Hề Hay Biết!"
2. ⚡ "Bí Quyết Tự Động Hóa ${topic} Giúp X3 Hiệu Suất Chỉ Với Chi Phí 0Đ!"
3. ⚡ "Cách Đột Phá Doanh Số Với ${topic} Chuẩn SEO 2026 Dành Cho Người Mới Bắt Đầu!"
4. ⚡ "Nếu Bạn Đang Bế Tắc Với ${topic}, Hãy Xem Ngay Video Này Trước Khi Quá Muộn!"
5. ⚡ "Quy Trình 3 Bước Tự Động Làm Chủ ${topic} Từ Con Số 0 Thành Công!"`);
      } else {
        setToolGeneratedResult(`✨ [KẾT QUẢ AI TẠO TỰ ĐỘNG CHO CÔNG CỤ: "${activeInteractiveTool?.title}"]
🎯 Đầu vào xử lý: ${topic}
⚡ Trạng thái: Đã tối ưu hóa thuật toán 2026 thành công 100%

Hệ thống AI Agent đã phân tích dữ liệu và khởi tạo kết quả chuẩn:
• Từ khóa ngách trọng tâm: ${topic}
• Đề xuất triển khai: Kết hợp video ngắn 9:16 + phễu chuyển đổi tự động
• Tỷ lệ tương tác dự kiến: Tăng 240% so với phương pháp thủ công

👉 Bạn có thể sao chép kết quả bên dưới để áp dụng ngay vào công việc!`);
      }
    }, 600);
  };

  const handleCreateNewTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToolName.trim()) {
      alert('Vui lòng nhập tên công cụ!');
      return;
    }
    const created: CatalogTool = {
      id: `custom-tool-${Date.now()}`,
      title: newToolName.trim(),
      subtitle: newToolDesc.trim() || 'Công cụ tùy biến thông minh do bạn tạo lập',
      category: newToolCategory as any,
      categoryLabel: newToolCategory === 'ai' ? 'AI Thông Minh' : newToolCategory === 'image' ? 'Hình ảnh' : 'Nội dung',
      profession: 'content',
      professionLabel: 'Tự tạo',
      bgClass: 'bg-[#fff5ec]',
      visualType: 'script-ai',
      badge: 'MỚI TẠO'
    };
    setCustomTools(prev => [created, ...prev]);
    setIsCreateToolModalOpen(false);
    setActiveInteractiveTool(created);
    setNewToolName('');
    setNewToolDesc('');
    setNewToolPrompt('');
  };

  const [activeInteractiveTool, setActiveInteractiveTool] = useState<CatalogTool | FreeToolCard | null>(null);
  const [toolFilterCategory, setToolFilterCategory] = useState<string>('all');
  const [toolFilterProfession, setToolFilterProfession] = useState<string>('all');

  const allAvailableTools = [...customTools, ...ALL_TOOLS_CATALOG];
  const filteredTools = allAvailableTools.filter((tool) => {
    if (!matchesToolCategory(tool, toolFilterCategory)) return false;
    if (toolFilterProfession !== 'all' && tool.profession !== toolFilterProfession) return false;
    return true;
  });
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [sampleFontText, setSampleFontText] = useState('Học Làm Online - Tự do tài chính & nhân hiệu');
  const [bgRemoveState, setBgRemoveState] = useState<'original' | 'processing' | 'done'>('original');
  const [videoCropRatio, setVideoCropRatio] = useState<'9:16' | '1:1' | '16:9'>('9:16');
  const [selectedSfxIndex, setSelectedSfxIndex] = useState<number | null>(null);
  const [scriptTopic, setScriptTopic] = useState('thời trang');
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [qrText, setQrText] = useState('https://hoclamonline.com');

  // Checkout modal
  const [selectedCourseForDetail, setSelectedCourseForDetail] = useState<Course | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<Course | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'form' | 'qr' | 'success'>('form');
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [copiedSTK, setCopiedSTK] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);
  const [orderCode, setOrderCode] = useState('');

  // Lead magnet state
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadDownloaded, setLeadDownloaded] = useState(false);

  const handleOpenCheckout = (course: Course) => {
    setSelectedCourseForDetail(null);
    setCheckoutCourse(course);
    setCheckoutStep('form');
    setOrderCode(`HLO${Math.floor(1000 + Math.random() * 9000)}`);
  };

  const handleGenerateQR = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName || !buyerPhone) {
      alert('Vui lòng điền họ tên và số điện thoại để kích hoạt khóa học!');
      return;
    }
    setCheckoutStep('qr');
  };

  const handleGenerateScript = () => {
    const templates: Record<string, string> = {
      'thời trang': `[0-3s HOOK GIẬT TÍT]: Đừng bao giờ mặc chiếc váy này nếu bạn không muốn bị mọi người hỏi xin link mua cả ngày!\n[4-15s THÂN BÀI]: Form dáng che khuyết điểm bụng cực đỉnh, chất vải lụa tơ tằm mềm mát chuẩn hè...\n[16-25s KÊU GỌI CTA]: Hôm nay shop sale chỉ còn 199k cho 20 bạn bấm vào giỏ hàng góc trái bên dưới!`,
      'mỹ phẩm': `[0-3s HOOK GIẬT TÍT]: 90% chị em đang bôi kem chống nắng sai cách khiến mặt đen sạm mà không hề hay biết!\n[4-15s THÂN BÀI]: Lớp finish mỏng nhẹ, nâng tông tự nhiên và không gây bết rít suốt 8 tiếng...\n[16-25s KÊU GỌI CTA]: Ấn ngay vào link dưới bio để nhận mẫu thử miễn phí hôm nay!`,
      'gia dụng': `[0-3s HOOK GIẬT TÍT]: Món đồ gia dụng thông minh mà mọi bà nội trợ ước gì mình biết đến sớm hơn 5 năm!\n[4-15s THÂN BÀI]: Tự động làm sạch, tiết kiệm 80% thời gian dọn dẹp mỗi tối...\n[16-25s KÊU GỌI CTA]: Đang có mã freeship toàn quốc, bấm đặt ngay hôm nay kẻo hết!`,
      'nhân hiệu': `[0-3s HOOK GIẬT TÍT]: Tôi đã kiếm được 30 triệu/tháng đầu tiên bằng AI như thế nào dù xuất phát điểm từ con số 0?\n[4-15s THÂN BÀI]: Không cần lộ mặt, không cần máy quay đắt tiền, chỉ cần 3 công cụ AI miễn phí này...\n[16-25s KÊU GỌI CTA]: Xem hết video và bình luận "AI" để nhận trọn bộ tài liệu nhé!`
    };
    setGeneratedScript(templates[scriptTopic] || templates['thời trang']);
  };

  const copyToClipboard = (text: string, type: 'stk' | 'content') => {
    navigator.clipboard.writeText(text);
    if (type === 'stk') {
      setCopiedSTK(true);
      setTimeout(() => setCopiedSTK(false), 2000);
    } else {
      setCopiedContent(true);
      setTimeout(() => setCopiedContent(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF0ED] font-sans text-[#0A0317]">
      
      {/* 2. STICKY HEADER - LOGO & MENU TO HƠN, THÊM SKILL, ĐĂNG NHẬP CĂN PHẢI THẲNG MÉP NỘI DUNG DƯỚI */}
      <header className="sticky top-0 z-40 bg-[#0A0317]/95 backdrop-blur-md text-white border-b border-white/10 shadow-[0_10px_30px_-10px_rgba(10,3,23,0.65)] transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 sm:h-[88px] flex items-center justify-between gap-3 lg:gap-6">
          
          {/* Logo & Brand to rõ hơn */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center cursor-pointer group py-1 shrink-0"
          >
            <img
              src="/logo-v3.png"
              alt="HoclamOnline.com - Tự học - Tự làm - Tự chủ"
              className="h-12 sm:h-14 md:h-[58px] w-auto object-contain transition-transform group-hover:scale-102"
            />
          </div>

          {/* Desktop Nav Links (to hơn + thêm SKILL) */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1.5">
            {NAV_ITEMS.map((nav) => {
              const isActive = currentTab === nav.id;
              return (
                <button
                  key={nav.id}
                  onClick={() => setCurrentTab(nav.id)}
                  className={`relative px-2.5 lg:px-4 py-2 rounded-full text-sm lg:text-[17px] font-bold tracking-tight transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'text-[#FF914D] bg-white/10'
                      : 'text-slate-100 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {nav.label}
                  {isActive && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Nút Đăng Nhập luôn hiện trên desktop/tablet (>= md) và căn phải thẳng mép max-w-7xl */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              onClick={() => setLoginModalOpen(true)}
              className="flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-90 text-white px-5 lg:px-6 py-2.5 rounded-full font-bold text-xs sm:text-sm lg:text-[15px] shadow-[0_0_24px_rgba(255,145,77,0.35)] transition-all hover:scale-[1.02] cursor-pointer whitespace-nowrap"
            >
              <User className="w-4 h-4" />
              <span>Đăng Nhập</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setLoginModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-bold bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white rounded-full flex items-center gap-1 shadow-sm cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Đăng Nhập</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white/90 hover:bg-white/10 rounded-full cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0A0317] px-4 pt-3 pb-5 space-y-1.5 shadow-xl">
            {NAV_ITEMS.map((nav) => (
              <button
                key={nav.id}
                onClick={() => {
                  setCurrentTab(nav.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  currentTab === nav.id ? 'text-[#FF914D] bg-white/10' : 'text-white/90 hover:bg-white/10'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 3. TRANG CHỦ                                                              */}
      {/* ========================================================================= */}
      {currentTab === 'home' && (
        <>
          {/* SECTION 1: DARK AMBIENT HERO (#0A0317) + GLASS HYBRID CAROUSEL STAGE + SINGLE GENTLE WAVE */}
          <section className="relative overflow-hidden bg-[#0A0317] text-white pt-10 pb-20 sm:pb-24 lg:pt-14 lg:pb-28">
            {/* Ambient warm coral-orange & subtle violet bokeh auras */}
            <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[780px] h-[340px] bg-gradient-to-r from-[#FF914D]/25 via-[#C45050]/20 to-violet-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-20 -right-24 w-96 h-96 bg-[#FF914D]/15 rounded-full blur-3xl pointer-events-none" />
            <div
              className="absolute inset-0 opacity-[0.04] pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
                backgroundSize: '42px 42px',
              }}
            />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* HERO COPY STACK (CĂN GIỮA NỔI BẬT PHONG CÁCH CLAUDE.GITIHO) */}
              <div className="max-w-4xl mx-auto text-center space-y-5 mb-10 sm:mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/15 backdrop-blur-md text-[#FF914D] text-xs sm:text-sm font-bold tracking-wide shadow-sm">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF914D] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF914D]"></span>
                  </span>
                  <span>🤖 AGENTIC AI 2026 • ĐỘI NGŨ NHÂN SỰ SỐ CHI PHÍ 0Đ</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-white tracking-tight leading-[1.16]">
                  Tự Động Hóa Quy Trình &amp;{' '}
                  <span className="whitespace-nowrap bg-gradient-to-r from-[#FF914D] via-[#FF7A59] to-[#D97777] bg-clip-text text-transparent underline decoration-[#D97777]/80 decoration-4 underline-offset-8">
                    X3 Doanh Số
                  </span>{' '}
                  Với Đội Ngũ AI Agent
                </h1>

                <p className="text-sm sm:text-lg text-slate-300 leading-relaxed font-normal max-w-2xl mx-auto">
                  Biến AI thành đội ngũ nhân sự số tự động: Từ quét từ khóa, sản xuất video ngắn triệu view đến vận hành phễu bán hàng 24/7 — hoàn toàn không cần biết code.
                </p>

                {/* 2 Pill CTAs */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
                  <button
                    onClick={() => {
                      const el = document.getElementById('lead-magnet-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white px-7 py-3.5 rounded-full font-bold text-sm sm:text-base shadow-[0_12px_32px_-6px_rgba(255,145,77,0.45)] transition-all hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Download className="w-5 h-5" />
                    <span>Nhận Ebook Quy Trình</span>
                  </button>

                  <button
                    onClick={() => {
                      const el = document.getElementById('ai-agent-team-section');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white/[0.08] hover:bg-white/[0.15] text-white border border-white/20 px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base backdrop-blur-md transition-all cursor-pointer"
                  >
                    <span>Khám Phá Đội Ngũ AI Agent</span>
                    <ArrowRight className="w-5 h-5 text-[#FF914D]" />
                  </button>
                </div>

                {/* Cam kết thực tế */}
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs text-slate-300 font-medium">
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Tự học - Tự làm - Tự chủ</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Cầm tay chỉ việc 100%</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Ra kết quả ngay tuần đầu</span>
                </div>
              </div>

              {/* HYBRID GLASSMORPHIC SHOWCASE STAGE (CHỌN SLIDE HOẶC AUTO CHẠY) */}
              <div
                className="rounded-3xl bg-white/[0.04] border border-white/15 p-3 sm:p-4 backdrop-blur-xl shadow-[0_30px_80px_-20px_rgba(255,145,77,0.22)] mb-4"
                onMouseEnter={() => setIsHeroHovered(true)}
                onMouseLeave={() => setIsHeroHovered(false)}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                  
                  {/* Cột trái 7 cột: Visual Stage 3 Slide */}
                  <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#140928] min-h-[290px] sm:min-h-[340px] lg:aspect-16/10 border border-white/10">
                    {HERO_SLIDES.map((slide, idx) => {
                      const isActive = heroSlide === idx;
                      return (
                        <div
                          key={slide.id}
                          className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                            isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
                          }`}
                        >
                          <img
                            src={slide.image}
                            alt={slide.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317] via-[#0A0317]/55 to-black/25" />

                          {/* Top-left tag */}
                          <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider bg-[#0A0317]/85 backdrop-blur-md text-[#FF914D] border border-[#FF914D]/40 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FF914D] animate-pulse" />
                              {slide.tag}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white uppercase">
                              {slide.tagBadge}
                            </span>
                          </div>

                          {/* Top-right glass metric pill */}
                          <div className="hidden sm:flex absolute top-3.5 right-3.5 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl items-center gap-2.5 text-[#0A0317]">
                            <span className="text-lg">{slide.metricBadge.icon}</span>
                            <div>
                              <div className="text-xs font-black leading-tight">{slide.metricBadge.text}</div>
                              <div className="text-[10px] text-[#5E4E56] font-medium">{slide.metricBadge.sub}</div>
                            </div>
                          </div>

                          {/* Bottom slide summary */}
                          <div className="absolute bottom-14 left-4 right-4 z-20 space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold text-[#FF914D] border border-white/15">
                              <span>{slide.highlightPill.icon}</span>
                              <span>{slide.highlightPill.text}</span>
                            </div>
                            <h3 className="text-base sm:text-xl font-extrabold text-white leading-snug">
                              {slide.title}
                            </h3>
                            <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed">
                              {slide.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {/* Slide controls */}
                    <div className="absolute bottom-3 left-4 right-4 z-30 flex items-center justify-between pt-2 border-t border-white/15">
                      <div className="flex items-center gap-2">
                        {HERO_SLIDES.map((slide, idx) => {
                          const isActive = heroSlide === idx;
                          return (
                            <button
                              key={slide.id}
                              onClick={() => setHeroSlide(idx)}
                              className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                isActive
                                  ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                                  : 'bg-white/15 hover:bg-white/25 text-white/85'
                              }`}
                            >
                              0{idx + 1}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                          className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
                          title="Slide trước"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                          className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer"
                          title="Slide kế tiếp"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Cột phải 5 cột: Danh sách tính năng / Slide Tabs tương tác hiện đại */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-2.5">
                    {HERO_SLIDES.map((slide, idx) => {
                      const isActive = heroSlide === idx;
                      return (
                        <div
                          key={slide.id}
                          onClick={() => setHeroSlide(idx)}
                          className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                            isActive
                              ? 'bg-white/[0.10] border-[#FF914D]/60 shadow-[0_10px_30px_-10px_rgba(255,145,77,0.35)]'
                              : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                          }`}
                        >
                          <span
                            className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-gradient-to-br from-[#FF914D] to-[#C45050] text-white'
                                : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            0{idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF914D]">
                                {slide.tag}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-300">
                                {slide.metricBadge.text}
                              </span>
                            </div>
                            <h4 className="text-sm font-bold text-white leading-snug mt-0.5 line-clamp-1">
                              {slide.title}
                            </h4>
                            <p className="text-[11px] text-slate-300/90 mt-1 line-clamp-2 leading-relaxed">
                              {slide.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    <button
                      onClick={() => {
                        const target = HERO_SLIDES[heroSlide].ctaTarget;
                        document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full py-3 rounded-full bg-white text-[#0A0317] hover:bg-[#FFF0ED] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer mt-0.5"
                    >
                      <span>{HERO_SLIDES[heroSlide].ctaText}</span>
                      <ArrowRight className="w-4 h-4 text-[#C45050]" />
                    </button>
                  </div>

                </div>
              </div>

            </div>

            {/* Đường kẻ chân tạo thành 1 đường uốn lượn nhẹ chuyển sang #FFF0ED */}
            <div className="absolute -bottom-px left-0 right-0 w-full overflow-hidden leading-none pointer-events-none z-20">
              <svg
                viewBox="0 0 1440 80"
                preserveAspectRatio="none"
                className="relative block w-full h-[38px] sm:h-[52px] lg:h-[64px]"
                aria-hidden="true"
              >
                <path
                  d="M0,42 C360,82 1080,2 1440,46 L1440,80 L0,80 Z"
                  fill="#FFF0ED"
                />
              </svg>
            </div>
          </section>

          {/* THANH TÌM KIẾM NHANH TRÊN NỀN SÁNG #FFF0ED */}
          <section className="bg-[#FFF0ED] pt-4 sm:pt-5 pb-6 border-b border-[#F2D9D3]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="bg-white rounded-3xl border border-[#F2D9D3] shadow-[0_14px_40px_-15px_rgba(124,58,237,0.12)] p-6 sm:p-8 text-center">
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#0A0317] mb-4 tracking-tight">
                  Hôm nay bạn muốn học gì?
                </h2>

                <div className="relative flex items-center bg-[#FFF8F6] rounded-full border border-[#E9C7BF] p-1.5 max-w-lg mx-auto focus-within:border-[#C45050] focus-within:ring-2 focus-within:ring-[#FF914D]/25 transition-all">
                  <Search className="w-4 h-4 text-[#C45050] ml-3 shrink-0" />
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="Nhập từ khoá bạn muốn tìm..."
                    className="flex-1 px-3 py-1.5 text-xs sm:text-sm text-[#0A0317] placeholder-[#8C7B83] focus:outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (searchKeyword.trim()) {
                        setCurrentTab('courses');
                      }
                    }}
                    className="bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-90 text-white font-bold px-5 py-2 rounded-full text-xs sm:text-sm transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Tìm kiếm
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-5 text-xs sm:text-sm font-medium">
                  <span className="font-bold text-[#0A0317] text-xs uppercase tracking-wide mr-1">Tìm nhiều nhất:</span>
                  {[
                    'Quy trình Xây kênh',
                    'Tạo video từ ảnh',
                    'Edit video tự động',
                    'Tạo landing page',
                    'Affiliate marketing',
                  ].map((kw) => (
                    <button
                      key={kw}
                      onClick={() => setCurrentTab('courses')}
                      className="px-3 py-1 rounded-full bg-[#FFF0ED] hover:bg-[#D97777]/15 border border-[#F2D9D3] text-[#C45050] font-semibold text-xs transition-colors cursor-pointer"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 2 (GITIHO STYLE): NỖI ĐAU THỰC TẾ CỦA CHỦ SHOP & DOANH NGHIỆP    */}
          {/* ========================================================================= */}
          <section className="pt-12 pb-16 bg-[#FFF0ED] relative overflow-hidden border-b border-[#F2D9D3]">
            <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D97777]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Thực Trạng Doanh Nghiệp & Chủ Shop 2026"
                title="Bạn Có Đang Gặp"
                highlight="Những Vấn Đề Này?"
                subtitle="Nếu bạn nhận ra chính mình trong bất kỳ tình huống nào dưới đây, giải pháp AI Agent này được thiết kế dành riêng cho bạn."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    num: '01',
                    tag: 'Vấn Đề 01',
                    img: '/images/pain-ref-1.jpg',
                    alt: 'Dùng AI rồi nhưng vẫn phải tự làm',
                    title: 'Dùng AI rồi nhưng vẫn phải tự làm?',
                    desc: 'Hỏi AI → Copy nội dung → Chỉnh sửa → Xuất file → Lặp lại mỗi ngày. Quy trình này tốn thời gian và không tự động.',
                    impact: 'Tốn thời gian gấp đôi',
                  },
                  {
                    num: '02',
                    tag: 'Vấn Đề 02',
                    img: '/images/pain-ref-2.jpg',
                    alt: 'Làm cả ngày vẫn không hết việc',
                    title: 'Làm cả ngày vẫn không hết việc?',
                    desc: 'Email, báo cáo, Excel, PowerPoint, họp hành, tổng hợp dữ liệu. Bạn đuối sức với khối lượng công việc văn phòng.',
                    impact: 'Kiệt sức, không thể mở rộng',
                  },
                  {
                    num: '03',
                    tag: 'Vấn Đề 03',
                    img: '/images/pain-ref-3.jpg',
                    alt: 'Muốn tự động hóa nhưng sợ code phức tạp',
                    title: 'Muốn tự động hóa nhưng sợ code phức tạp?',
                    desc: 'Không biết code, không có IT, không biết bắt đầu từ đâu. Công cụ automation phức tạp không dành cho bạn.',
                    impact: 'Rào cản công nghệ',
                  },
                  {
                    num: '04',
                    tag: 'Vấn Đề 04',
                    img: '/images/pain-ref-4.jpg',
                    alt: 'AI trả lời hay nhưng kết quả không dùng được',
                    title: 'AI trả lời hay nhưng kết quả không dùng được?',
                    desc: 'Sai format, sai quy chuẩn doanh nghiệp, phải làm lại từ đầu. Output của AI chưa đạt tiêu chuẩn công việc thực tế.',
                    impact: 'Lãng phí thời gian sửa lỗi',
                  },
                ].map((pain) => (
                  <div
                    key={pain.num}
                    className="rounded-2xl bg-white border border-[#F2D9D3] shadow-[0_12px_32px_-14px_rgba(124,58,237,0.12)] hover:border-[#D97777] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden group"
                  >
                    <div className="relative h-44 sm:h-48 overflow-hidden">
                      <img
                        src={pain.img}
                        alt={pain.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317]/75 via-[#0A0317]/10 to-transparent" />
                      <span className="absolute bottom-3 left-3 bg-[#0A0317]/85 backdrop-blur-md text-white border border-white/15 text-[11px] font-bold px-3 py-1 rounded-full">
                        {pain.tag}
                      </span>
                    </div>
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="font-extrabold text-[#0A0317] text-base sm:text-lg leading-snug mb-2 group-hover:text-[#C45050] transition-colors">
                          {pain.title}
                        </h3>
                        <p className="text-sm text-[#5E4E56] leading-relaxed font-normal">
                          {pain.desc}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-[#F2D9D3]/70 flex items-center gap-1.5 text-xs font-bold text-[#C45050]">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#FF914D] shrink-0" />
                        <span>{pain.impact}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 3 (GITIHO VS SPLIT): AI CŨ 2025 VS AGENTIC AI 2026                */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Bước Nhảy Vọt Công Nghệ 2026"
                title="Đây Là Sự Khác Biệt Giữa"
                highlight="AI 2025 Và AI 2026"
                subtitle="Agentic AI thay đổi hoàn toàn cách bạn vận hành kinh doanh và sản xuất nội dung trên Internet."
              />

              <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 max-w-5xl mx-auto items-stretch">
                {/* Center VS Pill Badge (Desktop) */}
                <div className="hidden lg:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-[#0A0317] text-white font-black text-xs items-center justify-center border-4 border-[#FFF8F6] shadow-xl">
                  VS
                </div>

                {/* CỘT 1: AI CŨ 2025 (Hỏi - Đáp) */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white/85 border border-slate-200/90 shadow-xs space-y-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                      <div>
                        <span className="text-[11px] font-black tracking-wider text-slate-400 uppercase">Thế Hệ Cũ</span>
                        <h3 className="text-xl font-extrabold text-slate-700 mt-0.5">AI 2025 (Hỏi - Đáp)</h3>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                        Tốn 90% Sức Người
                      </span>
                    </div>

                    <ul className="space-y-4 text-xs sm:text-sm text-slate-600 pt-6">
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <span><strong>Chỉ trả lời văn bản:</strong> Người dùng phải tự nghĩ câu lệnh prompt, tự sửa câu chữ, tự copy qua ứng dụng khác.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <span><strong>Rời rạc từng công đoạn:</strong> Dùng ChatGPT viết chữ, Midjourney làm ảnh, CapCut tự cắt ghép, mọi khâu đều thủ công.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <span><strong>Không có tính kết nối:</strong> Không thể tự động đọc dữ liệu đơn hàng, không tự gửi video đến khách, không tự chốt đơn.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                        <span><strong>Dừng lại khi bạn ngủ:</strong> Khi bạn tắt máy tính đi ngủ, toàn bộ cỗ máy dừng hoạt động, không sinh ra doanh số.</span>
                      </li>
                    </ul>
                  </div>
                </div>

                {/* CỘT 2: AGENTIC AI 2026 (Giao việc - Tự động thực thi) */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white border-2 border-[#D97777] shadow-[0_24px_60px_-22px_rgba(196,80,80,0.35)] space-y-6 relative overflow-hidden flex flex-col justify-between">
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-[10px] font-black uppercase px-4 py-1.5 rounded-bl-2xl tracking-wider shadow-sm">
                    Khuyên Dùng 2026
                  </div>

                  <div>
                    <div className="flex items-center justify-between pb-4 border-b border-[#F2D9D3]">
                      <div>
                        <span className="text-[11px] font-black tracking-wider text-[#C45050] uppercase">Thế Hệ Mới</span>
                        <h3 className="text-xl font-extrabold text-[#0A0317] mt-0.5">AGENTIC AI (Giao - Thực Thi)</h3>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#FFF0ED] text-[#C45050] border border-[#D97777]/40">
                        Tự Động 100%
                      </span>
                    </div>

                    <ul className="space-y-4 text-xs sm:text-sm text-[#0A0317] font-medium pt-6">
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-0.5" />
                        <span><strong>Giao 1 mục tiêu duy nhất:</strong> Chỉ cần giao &quot;Xây kênh chuẩn SEO ngành thời trang&quot;, đội ngũ Agent tự động phân việc và làm.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-0.5" />
                        <span><strong>Tự phối hợp đa nhiệm vụ:</strong> Agent nghiên cứu quét từ khóa ➔ Agent viết kịch bản ➔ Agent render video ➔ Agent lên lịch đăng.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-0.5" />
                        <span><strong>Tự động xuất ra thành phẩm:</strong> Cho ra file MP4 hoàn chỉnh 1080x1920 có phụ đề karaoke, giọng đọc AI và thumbnail chuẩn SEO.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#FF914D] shrink-0 mt-0.5" />
                        <span><strong>Vận hành 24/7 với chi phí 0đ:</strong> Cỗ máy chạy liên tục, tự động phản hồi khách hàng và chốt đơn ngay cả khi bạn đang ngủ!</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 4 (GITIHO WAVE-CORNER CARDS + BENCHMARK TABLE): AI AGENT TEAM     */}
          {/* ========================================================================= */}
          <section id="ai-agent-team-section" className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Điểm Đặc Biệt Duy Nhất Tại Học Làm Online"
                title="Xây Dựng Đội Ngũ AI Agent"
                highlight="Thay Thế Cả Một Phòng Ban"
                subtitle="Sở hữu 4 trợ lý AI Agent chuyên biệt hoạt động nhịp nhàng, giúp bạn X3 doanh số mà không tốn 1 đồng quỹ lương hàng tháng."
              />

              {/* Lưới 4 Agent với badge góc sóng cam/hồng đánh số 01-04 theo phong cách Gitiho */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
                {[
                  {
                    num: '01',
                    img: '/images/agent-1-researcher.jpg',
                    alt: 'Researcher Agent - Nghiên Cứu Xu Hướng',
                    name: 'Researcher Agent',
                    role: 'Nghiên Cứu & Quét Xu Hướng',
                    desc: 'Tự động phân tích xu hướng TikTok, tìm từ khóa ngách và giải mã video triệu view của đối thủ trong 30 giây.',
                    speedLabel: 'Tốc độ:',
                    speedValue: '30s/báo cáo',
                    badge: 'Tự động 100%',
                  },
                  {
                    num: '02',
                    img: '/images/agent-2-copywriter.jpg',
                    alt: 'Copywriter Agent - Biên Kịch Triệu View',
                    name: 'Copywriter Agent',
                    role: 'Biên Kịch Video Triệu View',
                    desc: 'Soạn kịch bản chuẩn hook 3s giữ chân người xem, dẫn dắt cảm xúc và kích hoạt tỷ lệ chốt đơn tự nhiên.',
                    speedLabel: 'Tốc độ:',
                    speedValue: '15s/kịch bản',
                    badge: 'Chuẩn SEO',
                  },
                  {
                    num: '03',
                    img: '/images/agent-3-producer.jpg',
                    alt: 'Producer Agent - Dựng Video Ngắn',
                    name: 'Producer Agent',
                    role: 'Dựng Video Ngắn Tự Động',
                    desc: 'Ghép ảnh, lồng giọng đọc AI tiếng Việt cảm xúc, chèn phụ đề karaoke phát sáng và xuất file MP4 sắc nét.',
                    speedLabel: 'Tốc độ:',
                    speedValue: '60s/video',
                    badge: 'Không cần lộ mặt',
                  },
                  {
                    num: '04',
                    img: '/images/agent-4-sales.jpg',
                    alt: 'Sales Funnel Agent - Chăm Sóc & Chốt Đơn',
                    name: 'Sales Funnel Agent',
                    role: 'Chăm Sóc & Chốt Đơn 24/7',
                    desc: 'Tự động phản hồi tin nhắn 24/7, dẫn dắt khách vào phễu và tạo mã QR ngân hàng thanh toán tức thì.',
                    speedLabel: 'Hoạt động:',
                    speedValue: '24/7/365',
                    badge: 'Tự động thu tiền',
                  },
                ].map((agent) => (
                  <div
                    key={agent.num}
                    className="rounded-2xl bg-white border border-[#F2D9D3] shadow-[0_12px_36px_-14px_rgba(124,58,237,0.12)] hover:border-[#D97777] hover:shadow-[0_22px_50px_-18px_rgba(196,80,80,0.28)] hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative"
                  >
                    <div className="relative h-40 overflow-hidden">
                      <img
                        src={agent.img}
                        alt={agent.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0317]/60 via-transparent to-transparent" />
                      {/* Curved Gitiho-style Corner Number Badge */}
                      <div className="absolute top-0 right-0 bg-gradient-to-bl from-[#FF914D] to-[#C45050] text-white font-black text-sm px-4 py-1.5 rounded-bl-[26px] shadow-md z-10 tracking-wider">
                        {agent.num}
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="text-lg font-extrabold text-[#0A0317] leading-snug group-hover:text-[#C45050] transition-colors">
                          {agent.name}
                        </h3>
                        <p className="text-xs text-[#C45050] font-bold mt-0.5">{agent.role}</p>
                        <p className="text-sm text-[#5E4E56] leading-relaxed font-normal mt-2.5">
                          {agent.desc}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F2D9D3]/80 flex items-center justify-between gap-2 text-xs text-[#5E4E56]">
                        <span>{agent.speedLabel} <strong className="text-[#0A0317]">{agent.speedValue}</strong></span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF0ED] text-[#C45050] font-bold text-[11px]">{agent.badge}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* BẢNG SO SÁNH HIỆU QUẢ (STYLE BẢNG GITIHO BO VIỀN CORAL & VẠCH ĐỨT) */}
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0A0317] tracking-tight">
                    Bảng So Sánh: Nhân Sự Truyền Thống{' '}
                    <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                      vs Đội Ngũ AI Agent
                    </span>
                  </h3>
                  <p className="text-sm sm:text-base text-[#5E4E56] mt-2">
                    Con số thực tế chứng minh lý do bạn nên sở hữu hệ thống AI Agent ngay hôm nay
                  </p>
                </div>

                <div className="rounded-[28px] border-2 border-[#D97777]/65 bg-white shadow-[0_18px_50px_-20px_rgba(196,80,80,0.2)] overflow-x-auto">
                  <table className="w-full text-left text-sm sm:text-base border-collapse">
                    <thead>
                      <tr className="bg-[#FFF8F6] border-b border-[#D97777]/45 font-extrabold">
                        <th className="py-4 px-5 sm:px-6 text-[#0A0317]">Tiêu Chí So Sánh</th>
                        <th className="py-4 px-5 sm:px-6 text-slate-600 border-l border-[#D97777]/35">Thuê Nhân Sự Truyền Thống</th>
                        <th className="py-4 px-5 sm:px-6 border-l border-[#D97777]/35">
                          <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent font-black">
                            Đội Ngũ AI Agent (Học Làm Online)
                          </span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dashed divide-[#E9C7BF] text-sm sm:text-[15px] text-[#0A0317]">
                      {[
                        {
                          criteria: 'Chi phí quỹ lương',
                          oldWay: '15 – 30 triệu / tháng',
                          newWay: '0đ vĩnh viễn',
                          oldHighlight: true,
                        },
                        {
                          criteria: 'Thời gian làm việc',
                          oldWay: '8 tiếng/ngày (nghỉ thứ 7, CN)',
                          newWay: '24/7/365 không mệt mỏi',
                        },
                        {
                          criteria: 'Tốc độ sản xuất video',
                          oldWay: '1 – 2 ngày cho 1 video',
                          newWay: '60 giây / 1 video hoàn chỉnh',
                        },
                        {
                          criteria: 'Khả năng mở rộng (Scale)',
                          oldWay: 'Cần tuyển thêm & đào tạo lại từ đầu',
                          newWay: 'Nhân bản x3, x5 với 1 click',
                        },
                        {
                          criteria: 'Yêu cầu kỹ thuật',
                          oldWay: 'Cần quản lý, chấm công, giám sát',
                          newWay: 'Không cần code, chỉ bấm chạy',
                        },
                      ].map((row) => (
                        <tr key={row.criteria} className="hover:bg-[#FFF8F6]/60 transition-colors">
                          <td className="py-4 px-5 sm:px-6 font-bold text-[#0A0317]">{row.criteria}</td>
                          <td className={`py-4 px-5 sm:px-6 border-l border-[#D97777]/35 ${row.oldHighlight ? 'text-rose-600 font-semibold' : 'text-[#5E4E56]'}`}>
                            {row.oldWay}
                          </td>
                          <td className="py-4 px-5 sm:px-6 border-l border-[#D97777]/35 text-[#0A0317] font-bold">
                            <span className="inline-flex items-center gap-2">
                              <Check className="w-4 h-4 text-[#C45050] shrink-0" />
                              <span>{row.newWay}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 5 (GITIHO TARGET AUDIENCE BENTO): NỀN TẢNG NÀY DÀNH CHO AI?       */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Đối Tượng Phù Hợp"
                title="Nền Tảng Này"
                highlight="Dành Cho Ai?"
                subtitle="Lộ trình thực chiến được thiết kế tinh gọn để bạn áp dụng và ra kết quả ngay."
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {[
                  {
                    num: '01',
                    img: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=700&q=80',
                    alt: 'Người kinh doanh online',
                    title: '1. Người Kinh Doanh Online',
                    desc: (
                      <>
                        Chủ shop Facebook, Shopee, TikTok Shop muốn tự sản xuất video review, livestream và bài viết bán hàng hàng ngày mà không mất chi phí thuê media đắt đỏ.
                      </>
                    ),
                    bullets: ['Tự động hóa nội dung 30 ngày', 'Tăng lượng đơn tự nhiên không phụ thuộc ads'],
                  },
                  {
                    num: '02',
                    img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
                    alt: 'Kiếm thêm thu nhập',
                    title: '2. Muốn Kiếm Thêm Thu Nhập',
                    desc: (
                      <>
                        Nhân viên văn phòng, mẹ bỉm sữa, sinh viên muốn làm nghề <strong>AI Freelancer</strong>: Nhận làm video, viết kịch bản, làm ảnh quảng cáo tại nhà với thu nhập 10-25tr/tháng.
                      </>
                    ),
                    bullets: ['Có thêm nghề tay trái ổn định', 'Chỉ cần máy tính & kết nối internet'],
                  },
                  {
                    num: '03',
                    img: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80',
                    alt: 'Xây dựng nhân hiệu',
                    title: '3. Xây Dựng Nhân Hiệu',
                    desc: (
                      <>
                        Chuyên gia, diễn giả, quản lý muốn biến câu chuyện và năng lực thành thương hiệu cá nhân uy tín đa kênh, thu hút học viên, đối tác và khách hàng chất lượng cao.
                      </>
                    ),
                    bullets: ['Định vị chuyên gia trong ngành', 'Bán sản phẩm giá cao dễ dàng'],
                  },
                ].map((aud) => (
                  <div
                    key={aud.num}
                    className="p-6 rounded-3xl bg-white border border-[#F2D9D3] shadow-[0_12px_34px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] hover:shadow-[0_22px_50px_-18px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative rounded-2xl overflow-hidden aspect-video w-full mb-5 shadow-xs">
                        <img
                          src={aud.img}
                          alt={aud.alt}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 bg-[#0A0317]/85 backdrop-blur-md text-[#FF914D] text-[11px] font-black px-2.5 py-1 rounded-full border border-white/15">
                          NHÓM {aud.num}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-[#0A0317] mb-2 group-hover:text-[#C45050] transition-colors">
                        {aud.title}
                      </h3>
                      <p className="text-sm sm:text-[15px] text-[#5E4E56] leading-relaxed font-normal mb-4">
                        {aud.desc}
                      </p>
                    </div>
                    <ul className="text-xs text-[#0A0317] space-y-2 font-semibold pt-3.5 border-t border-[#F2D9D3]/80">
                      {aud.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#FF914D] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 6 (GITIHO STYLE): KHO CÔNG CỤ AI MIỄN PHÍ                         */}
          {/* ========================================================================= */}
          <section id="tools-section" className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Trải Nghiệm Trực Tiếp Miễn Phí"
                title="Kho Công Cụ"
                highlight="AI Miễn Phí"
                subtitle={`Bộ ${allAvailableTools.length} công cụ chọn lọc giúp bạn tự động hóa công việc mỗi ngày.`}
              />

              <div className="flex flex-wrap items-center justify-center gap-3 -mt-6 mb-10">
                <button
                  onClick={() => {
                    setCurrentTab('tools');
                    setIsCreateToolModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-3 rounded-full text-xs sm:text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all hover:scale-105 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Tạo Công Cụ AI Của Riêng Bạn
                </button>
                <button
                  onClick={() => setCurrentTab('tools')}
                  className="inline-flex items-center gap-2 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-6 py-3 rounded-full text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Khám Phá Tất Cả Công Cụ <ArrowRight className="w-4 h-4 text-[#FF914D]" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {HOMEPAGE_FREE_TOOLS.map((tool) => (
                  <div
                    key={tool.id}
                    onClick={() => {
                      const matchTool = ALL_TOOLS_CATALOG.find(t => t.id === tool.id) || ALL_TOOLS_CATALOG[0];
                      setActiveInteractiveTool(matchTool);
                    }}
                    className="bg-white rounded-3xl p-6 border border-[#F2D9D3] shadow-[0_12px_34px_-14px_rgba(124,58,237,0.12)] hover:border-[#D97777] hover:shadow-[0_22px_50px_-18px_rgba(196,80,80,0.25)] transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-1 relative"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-extrabold text-[#0A0317] leading-snug group-hover:text-[#C45050] transition-colors">
                          {tool.title}
                        </h3>
                        <div className="w-8 h-8 rounded-full bg-[#FFF0ED] group-hover:bg-gradient-to-r group-hover:from-[#FF914D] group-hover:to-[#C45050] text-[#C45050] group-hover:text-white flex items-center justify-center transition-all shrink-0 shadow-2xs">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>

                      <p className="text-xs text-[#5E4E56] font-medium leading-relaxed mt-1">
                        {tool.subtitle}
                      </p>
                    </div>

                    <div className="my-5 rounded-2xl overflow-hidden aspect-square w-full shadow-xs border border-[#F2D9D3]/60 group-hover:scale-[1.02] transition-transform duration-300 relative bg-[#FFF8F6] flex items-center justify-center">
                      {tool.id === 'remove-bg' && (
                        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                          <div className="absolute inset-0 opacity-45" style={CHECKERBOARD_PREVIEW_STYLE} />
                          <img
                            src="/images/tool-cutout-product.jpg"
                            alt="Xóa nền ảnh"
                            className="w-4/5 h-4/5 object-cover rounded-xl shadow-lg relative z-10"
                          />
                        </div>
                      )}

                      {tool.id === 'color-wheel' && (
                        <div className="relative w-full h-full flex items-center justify-center p-3 bg-white">
                          <div 
                            className="w-36 h-36 rounded-full shadow-inner flex items-center justify-center"
                            style={{
                              background: 'conic-gradient(from 0deg, #ff0000, #ff9500, #ffcc00, #34c759, #007aff, #5856d6, #af52de, #ff2d55, #ff0000)'
                            }}
                          >
                            <div className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center" />
                          </div>
                          <div className="absolute left-4 top-4 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs border border-slate-200 text-[10px] font-bold text-slate-800 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#FF9500]"></span>
                            <span>#FF9500</span>
                          </div>
                          <div className="absolute left-4 top-11 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs border border-slate-200 text-[10px] font-bold text-slate-800 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#34C759]"></span>
                            <span>#34C759</span>
                          </div>
                          <div className="absolute left-4 top-18 bg-white/95 backdrop-blur-xs px-2 py-0.5 rounded-md shadow-2xs border border-slate-200 text-[10px] font-bold text-slate-800 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-[#5856D6]"></span>
                            <span>#5856D6</span>
                          </div>
                        </div>
                      )}

                      {tool.id === 'photobooth' && (
                        <div className="relative w-full h-full p-2.5 flex items-center justify-center bg-gradient-to-tr from-amber-200 via-rose-300 to-violet-300 overflow-hidden">
                          <div className="w-24 bg-white p-1 rounded-lg shadow-xl -rotate-6 space-y-1">
                            <img src="/images/tool-personal-color.jpg" alt="Photobooth 1" className="w-full h-9 object-cover rounded-xs" />
                            <img src="/images/pain-ref-2.jpg" alt="Photobooth 2" className="w-full h-9 object-cover rounded-xs" />
                            <img src="/images/pain-ref-4.jpg" alt="Photobooth 3" className="w-full h-9 object-cover rounded-xs" />
                          </div>
                        </div>
                      )}

                      {tool.id === 'personal-color' && (
                        <div className="relative w-full h-full flex items-center justify-center p-2 bg-gradient-to-br from-[#FFF0ED] to-violet-50">
                          <img
                            src="/images/tool-personal-color.jpg"
                            alt="Màu cá nhân"
                            className="w-4/5 h-4/5 object-cover rounded-xl shadow-md rotate-2"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-1 text-right">
                      <span className="text-xs font-bold text-[#C45050] group-hover:underline">
                        Dùng thử ngay →
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <button
                  onClick={() => {
                    setCurrentTab('tools');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-sm font-bold transition-all shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] cursor-pointer"
                >
                  Tất cả công cụ
                </button>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 7 (GITIHO BENTO COURSES): KHÓA HỌC AI THỰC CHIẾN                  */}
          {/* ========================================================================= */}
          <section id="courses-section" className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                align="left"
                eyebrow="Khoá Học Thực Chiến"
                title="Khóa Học AI Thực Chiến"
                highlight="Đột Phá Doanh Số"
                action={
                  <button
                    onClick={() => setCurrentTab('courses')}
                    className="self-start md:self-auto px-5 py-2.5 rounded-full bg-white border border-[#F2D9D3] hover:border-[#D97777] text-sm font-bold text-[#C45050] flex items-center gap-1.5 shadow-2xs transition-all whitespace-nowrap cursor-pointer"
                  >
                    <span>Xem các khoá học</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                }
              />

              {/* Featured Flagship Course Bento */}
              <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-8 shadow-[0_20px_50px_-22px_rgba(196,80,80,0.22)] hover:border-[#D97777] transition-all duration-300 mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5">
                    <div className="rounded-2xl overflow-hidden shadow-md aspect-4/3 relative">
                      <img
                        src={COURSES_DATA[0].thumbnail}
                        alt={COURSES_DATA[0].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                    <span className="inline-block bg-[#FFF0ED] text-[#C45050] font-bold text-xs px-3.5 py-1 rounded-full border border-[#D97777]/40">
                      Khóa học thực chiến nổi bật nhất
                    </span>

                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0A0317] tracking-tight">
                      {COURSES_DATA[0].title}
                    </h3>

                    <p className="text-[#5E4E56] text-sm sm:text-base leading-relaxed font-normal">
                      {COURSES_DATA[0].shortDesc}
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={() => setSelectedCourseForDetail(COURSES_DATA[0])}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white px-7 py-3.5 rounded-full font-bold text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer"
                      >
                        <span>Vào khoá học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid 3 khoá học tiếp theo */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {COURSES_DATA.slice(1, 4).map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-3xl border border-[#F2D9D3] p-6 shadow-[0_10px_30px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="rounded-2xl overflow-hidden aspect-video w-full mb-4 shadow-xs">
                        <img
                          src={course.thumbnail}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <h3 className="text-lg font-extrabold text-[#0A0317] mb-2 leading-snug group-hover:text-[#C45050] transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5E4E56] leading-relaxed font-normal mb-5">
                        {course.shortDesc}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F2D9D3]/70">
                      <button
                        onClick={() => setSelectedCourseForDetail(course)}
                        className="text-sm font-bold text-[#C45050] hover:underline flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Vào khoá học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 8 (GITIHO SPLIT CONVERSION CARD): LEAD MAGNET EBOOK               */}
          {/* ========================================================================= */}
          <section id="lead-magnet-section" className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="bg-white border-2 border-[#D97777]/50 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-[0_24px_65px_-20px_rgba(196,80,80,0.26)] relative overflow-hidden">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
                  
                  {/* CỘT TRÁI 7 CỘT: Quà tặng + Tiêu đề Gradient + Checklist Gitiho */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="flex items-start sm:items-center gap-4 sm:gap-6">
                      <div className="relative shrink-0 w-20 h-20 sm:w-24 sm:h-24 p-2 rounded-2xl bg-[#FFF0ED] border border-[#F2D9D3] shadow-sm flex items-center justify-center group">
                        <img
                          src="/gift-box-clean.png"
                          alt="Hộp Quà May Mắn Ebook Xây Kênh Chuẩn SEO"
                          className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(196,80,80,0.25)] group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute -bottom-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-[9px] font-black px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap">
                          MIỄN PHÍ 100%
                        </span>
                      </div>

                      <div className="flex-1">
                        <span className="inline-block bg-[#FFF0ED] text-[#C45050] font-bold text-xs px-3 py-1 rounded-full border border-[#D97777]/40 mb-2">
                          🎁 QUÀ TẶNG THỰC CHIẾN 2026
                        </span>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-[#0A0317] leading-tight">
                          Ebook Quy Trình Xây Kênh
                          <br />
                          <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                            Thực Chiến Chuẩn SEO
                          </span>
                        </h2>
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-[#5E4E56] leading-relaxed font-normal">
                      Toàn bộ quy trình từng bước làm chủ kênh video ngắn từ con số 0:
                    </p>

                    <div className="bg-[#FFF8F6] border border-[#F2D9D3] rounded-2xl p-5 space-y-3">
                      {[
                        'Cách tạo kênh chuẩn SEO',
                        'Chiến lược tìm kiếm từ khóa ngách',
                        'Công thức câu hook 3s mở đầu ấn tượng',
                        'Kịch bản nội dung chuyển đổi cao',
                        'Kỹ thuật tối ưu hóa thuật toán lên xu hướng',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-[#0A0317] text-sm sm:text-[15px] font-semibold">
                          <div className="w-5 h-5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-1 text-xs sm:text-sm text-[#5E4E56] font-semibold">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C45050]" /> File PDF + Notion
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C45050]" /> Cập nhật 2026
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#C45050]" /> Hơn 1.840 lượt tải
                      </div>
                    </div>
                  </div>

                  {/* CỘT PHẢI 5 CỘT: Form viền coral chuẩn conversion card */}
                  <div className="lg:col-span-5 bg-[#FFF8F6] text-[#0A0317] p-6 sm:p-8 rounded-3xl border border-[#D97777]/50 shadow-sm">
                    {leadDownloaded ? (
                      <div className="text-center py-6 space-y-3">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <Check className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-extrabold text-[#0A0317]">Gửi Ebook Thành Công!</h4>
                        <p className="text-sm text-[#5E4E56] leading-relaxed font-normal">
                          Bộ tài liệu Ebook Quy Trình Xây Kênh Chuẩn SEO đã được gửi vào Zalo/Email của bạn.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setLeadDownloaded(true);
                        }}
                        className="space-y-4"
                      >
                        <h4 className="font-extrabold text-[#0A0317] text-base">Điền thông tin để nhận Ebook tức thì:</h4>
                        <div>
                          <label className="block text-xs font-bold text-[#0A0317] mb-1">Họ và tên của bạn</label>
                          <input
                            type="text"
                            required
                            placeholder="Ví dụ: Huệ Nguyễn"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D97777]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#0A0317] mb-1">Số điện thoại (Nhận qua Zalo)</label>
                          <input
                            type="tel"
                            required
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value)}
                            placeholder="0988xxxxxx"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D97777]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-[#0A0317] mb-1">Email nhận file PDF</label>
                          <input
                            type="email"
                            required
                            value={leadEmail}
                            onChange={(e) => setLeadEmail(e.target.value)}
                            placeholder="email@cuaban.com"
                            className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#D97777]/60 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold py-3.5 rounded-full text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
                        >
                          <Download className="w-4 h-4" />
                          <span>Tải Ngay Ebook Miễn Phí</span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 9 (GITIHO EDITORIAL GRID): TIN TỨC & BÀI VIẾT                     */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Góc Chia Sẻ Thực Chiến"
                title="Tin Tức, Case Study &"
                highlight="Kiến Thức AI"
                subtitle="Cập nhật các mẹo dùng AI, case study tạo doanh số thực tế và tư duy xây dựng nhân hiệu số."
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
                {BLOG_POSTS.map((post) => (
                  <article
                    key={post.id}
                    onClick={() => setCurrentTab('blog')}
                    className="group cursor-pointer rounded-3xl overflow-hidden border border-[#F2D9D3] hover:border-[#D97777] shadow-[0_10px_30px_-14px_rgba(124,58,237,0.1)] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] hover:-translate-y-1 transition-all duration-300 flex flex-col bg-white"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#C45050] border border-[#F2D9D3] text-xs font-bold px-3 py-1 rounded-full shadow-xs">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="font-extrabold text-[#0A0317] text-base group-hover:text-[#C45050] transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-[#5E4E56] mt-2 line-clamp-3 leading-relaxed font-normal">
                          {post.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#F2D9D3]/70 flex items-center justify-between text-xs font-bold text-[#C45050]">
                        <span>Đọc tiếp →</span>
                        <span className="text-[#8C7B83] font-normal">{post.views} lượt xem</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="text-center mt-10">
                <button
                  onClick={() => setCurrentTab('blog')}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-8 py-3.5 rounded-full text-sm shadow-[0_10px_28px_-6px_rgba(196,80,80,0.45)] transition-all cursor-pointer"
                >
                  <span>Xem tất cả bài viết</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 10 (GITIHO LECTURER CARD #SECTION22): VỀ HUỆ NGUYỄN               */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF0ED] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="rounded-3xl bg-white border border-[#F2D9D3] shadow-[0_20px_50px_-22px_rgba(196,80,80,0.28)] overflow-hidden p-6 sm:p-10 lg:p-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                  
                  {/* CỘT TRÁI 5 CỘT: Ảnh Studio + Quote Card (chuẩn bố cục Giảng viên Gitiho) */}
                  <div className="lg:col-span-5 space-y-4">
                    <div className="relative mx-auto max-w-sm rounded-2xl overflow-hidden shadow-xl border-4 border-[#FFF8F6] bg-[#0A0317] group">
                      <img
                        src="/images/hue-nguyen-portrait.jpg"
                        alt="Huệ Nguyễn"
                        className="w-full h-auto max-h-[440px] object-cover object-top transition-transform duration-700 group-hover:scale-102"
                      />
                    </div>

                    <div className="mx-auto max-w-sm rounded-r-2xl bg-[#FFF0ED] border-l-4 border-[#C45050] p-4 text-xs sm:text-sm italic text-[#0A0317] leading-relaxed">
                      &ldquo;Tự học - Tự làm - Tự chủ — xây dựng cỗ máy Marketing Automation giúp bạn vận hành hệ thống kinh doanh bền vững.&rdquo;
                      <div className="mt-1.5 not-italic font-bold text-[#C45050] text-xs">— Huệ Nguyễn</div>
                    </div>
                  </div>

                  {/* CỘT PHẢI 7 CỘT: Tiểu sử + 3 Hộp Điểm Nhấn */}
                  <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2.5 text-[11px] sm:text-xs font-black uppercase tracking-[1.4px] text-[#C45050] justify-center lg:justify-start">
                      <span className="w-6 h-[3px] rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />
                      <span>Người Đồng Hành Cùng Bạn</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0A0317] tracking-tight leading-snug">
                      Tôi là{' '}
                      <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                        Huệ Nguyễn
                      </span>
                      ,
                      <br />
                      tôi là &ldquo;bộ não&rdquo; phía sau website này!
                    </h2>

                    <p className="text-[15px] sm:text-base text-[#5E4E56] leading-relaxed font-normal">
                      Năm 2023 tôi rời môi trường công sở, từ bỏ công việc kĩ sư kiểm thử phần mềm tại tập đoàn hàng đầu Việt Nam, để theo đuổi ước mơ tự chủ, tự do.
                    </p>

                    <p className="text-[15px] sm:text-base text-[#5E4E56] leading-relaxed font-normal">
                      Với mong muốn xây dựng nên cỗ máy Marketing Automation (Tự động hóa tiếp thị), tôi đã không ngừng học hỏi và nghiên cứu, tôi lập nên website{' '}
                      <a
                        href="https://hoclamonline.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0A0317] font-bold underline decoration-[#FF914D] hover:text-[#C45050] transition-colors"
                      >
                        hoclamonline.com
                      </a>{' '}
                      với mong muốn chia sẻ về hành trình này hi vọng sẽ hữu ích với ai đang vận hành hệ thống online và muốn tối ưu quy trình, thì hãy theo dõi hành trình này của tôi!
                    </p>

                    {/* 3 Stat Bento Boxes chuẩn Lecturer Stats Gitiho */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                      {[
                        { title: 'Ý Tưởng Đột Phá', sub: 'dẫn đầu xu hướng' },
                        { title: 'Tự Động Hóa', sub: 'Tiếp thị 24/7' },
                        { title: 'X3 Doanh Số', sub: 'Tự do tài chính' },
                      ].map((stat) => (
                        <div
                          key={stat.title}
                          className="p-4 rounded-2xl bg-[#FFF8F6] border border-[#F2D9D3] shadow-2xs hover:border-[#D97777] transition-all text-center"
                        >
                          <div className="text-base font-extrabold bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent whitespace-nowrap mb-0.5">
                            {stat.title}
                          </div>
                          <p className="text-xs sm:text-sm text-[#5E4E56] whitespace-nowrap font-medium">{stat.sub}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION 11 (GITIHO FAQ ACCORDION): CÂU HỎI THƯỜNG GẶP                     */}
          {/* ========================================================================= */}
          <section className="pt-14 pb-16 bg-[#FFF8F6] relative overflow-hidden">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <SectionHeader
                eyebrow="Giải Đáp Thắc Mắc"
                title="Câu Hỏi Thường Gặp"
                highlight="(FAQ)"
                subtitle="Những băn khoăn phổ biến nhất của học viên."
              />

              <div className="space-y-3.5">
                {FAQ_DATA.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className={`bg-white rounded-2xl border overflow-hidden transition-all ${
                        isOpen
                          ? 'border-[#D97777] shadow-[0_12px_32px_-14px_rgba(196,80,80,0.2)]'
                          : 'border-[#F2D9D3] hover:border-[#D97777]/70 shadow-2xs'
                      }`}
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#0A0317] hover:text-[#C45050] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-[#FFF0ED] text-[#C45050] border border-[#F2D9D3] flex items-center justify-center text-xs font-black shrink-0">
                            Q{idx + 1}
                          </span>
                          <span>{item.q}</span>
                        </span>
                        <div className="w-8 h-8 rounded-full bg-[#FFF8F6] flex items-center justify-center shrink-0 text-[#C45050]">
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-[#5E4E56] leading-relaxed font-normal border-t border-[#F2D9D3]/60 pt-3.5 animate-in fade-in duration-200">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

        </>
      )}

      {/* ========================================================================= */}
      {/* 4. TRANG CÔNG CỤ (TAB "CÔNG CỤ" - CHUẨN 100% THEO ẢNH COLORME SỐ 1)      */}
      {/* ========================================================================= */}
      {currentTab === 'tools' && (
        <div className="py-12 bg-[#FFF8F6] min-h-[85vh]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Header: Tiêu đề lớn + Nút Tạo Công Cụ */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0A0317] tracking-tight">
                  Tất cả công cụ miễn phí
                </h1>
                <p className="text-[#5E4E56] text-xs sm:text-sm mt-1">
                  Trải nghiệm trực tiếp hoặc tự thiết lập công cụ AI riêng biệt cho quy trình của bạn
                </p>
              </div>
              <button
                onClick={() => setIsCreateToolModalOpen(true)}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-2.5 rounded-full text-xs sm:text-sm shadow-[0_10px_24px_-6px_rgba(196,80,80,0.4)] transition-all hover:scale-105 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" /> Tạo Công Cụ Mới
              </button>
            </div>

            {/* Hàng filter 1: Danh mục với số lượng thực tế */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-4 text-xs sm:text-sm text-slate-600 font-medium">
              {TOOL_CATEGORY_FILTERS.map((cat) => {
                const count = allAvailableTools.filter((tool) => matchesToolCategory(tool, cat.id)).length;
                const isActive = toolFilterCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setToolFilterCategory(cat.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${
                      isActive
                        ? 'bg-slate-900 text-white font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {cat.id === 'all' && <span className="text-xs">•</span>}
                    <span>{cat.label}</span>
                    <span className={`text-[11px] ${isActive ? 'text-slate-300' : 'text-slate-400'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Hàng filter 2: Theo nghề với số lượng thực tế */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-10 text-xs sm:text-sm text-slate-500 font-medium pb-4 border-b border-slate-100">
              <span className="text-slate-400 text-xs mr-1">Theo nghề</span>
              {TOOL_PROFESSION_FILTERS.map((prof) => {
                const count =
                  prof.id === 'all'
                    ? allAvailableTools.length
                    : allAvailableTools.filter((tool) => tool.profession === prof.id).length;
                const isActive = toolFilterProfession === prof.id;
                return (
                  <button
                    key={prof.id}
                    onClick={() => setToolFilterProfession(prof.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs transition-all ${
                      isActive
                        ? 'bg-slate-200 text-slate-900 font-bold'
                        : count === 0
                          ? 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <span>{prof.label}</span>
                    <span className="text-[10px] text-slate-400">{count}</span>
                  </button>
                );
              })}
            </div>

            {/* Lưới công cụ thực tế */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
              {filteredTools.map((tool) => (
                  <div
                    key={tool.id}
                    onClick={() => setActiveInteractiveTool(tool)}
                    className={`${tool.bgClass} rounded-3xl p-5 border border-slate-100 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:-translate-y-1 relative min-h-[255px] overflow-hidden`}
                  >
                    {/* Header card: Tên công cụ & Mô tả */}
                    <div className="z-10 relative">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-[15px] sm:text-base font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                          {tool.title}
                        </h3>
                        {tool.badge && (
                          <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md shrink-0">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1">
                        {tool.subtitle}
                      </p>
                    </div>

                    {/* Ảnh minh họa Trước / Sau đặt ngay dưới tên & mô tả */}
                    <div className="mt-4 pt-1 flex justify-center items-center relative">
                      <ToolBeforeAfterVisual tool={tool} />
                    </div>
                  </div>
                ))}
            </div>

            {filteredTools.length === 0 && (
              <div className="text-center py-10 px-4 mb-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70">
                <p className="text-sm font-medium text-slate-500">
                  Hiện chưa có công cụ nào trong mục đã chọn.
                </p>
              </div>
            )}

            {/* Nút xem tất cả dưới cùng */}
            <div className="text-center pt-2 pb-8">
              <button
                onClick={() => {
                  setToolFilterCategory('all');
                  setToolFilterProfession('all');
                }}
                className="px-8 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition-all shadow-xs"
              >
                Xem tất cả {allAvailableTools.length} công cụ
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. TAB SKILL (BỘ AI SKILLS & WORKFLOW ĐÓNG GÓI SẴN)                      */}
      {/* ========================================================================= */}
      {currentTab === 'skills' && (
        <div className="bg-[#FFF8F6] min-h-[85vh] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Agentic AI Skills • Cài Đặt & Dùng Ngay"
              title="Kho Bộ"
              highlight="SKILL Thực Chiến"
              subtitle="Tổng hợp các bộ AI Skill & Workflow đã đóng gói sẵn quy trình chuẩn chuyên gia. Xem hướng dẫn, sao chép cấu hình SKILL.md hoặc chạy công cụ trực tiếp chỉ với 1 click."
            />

            {/* Bộ lọc danh mục Skill động */}
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-10 text-xs sm:text-sm font-semibold">
              {(['all', 'Video & Kịch bản', 'Thiết kế & Ảnh', 'Bán hàng 24/7'] as const).map((cat) => {
                const count =
                  cat === 'all'
                    ? AI_SKILLS_DATA.length
                    : AI_SKILLS_DATA.filter((s) => s.category === cat).length;
                const isActive = skillCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setSkillCategoryFilter(cat)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#0A0317] text-white shadow-md'
                        : 'bg-white border border-[#F2D9D3] text-[#5E4E56] hover:border-[#D97777] hover:text-[#0A0317]'
                    }`}
                  >
                    <span>{cat === 'all' ? 'Tất cả SKILL' : cat}</span>
                    <span className={`text-[11px] ${isActive ? 'text-[#FF914D]' : 'text-[#8C7B83]'}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Lưới 4 AI Skills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
              {AI_SKILLS_DATA.filter(
                (skill) => skillCategoryFilter === 'all' || skill.category === skillCategoryFilter
              ).map((skill) => {
                const isCopied = copiedSkillId === skill.id;
                return (
                  <div
                    key={skill.id}
                    className="relative bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-8 shadow-[0_12px_36px_-14px_rgba(124,58,237,0.12)] hover:border-[#D97777] hover:shadow-[0_22px_50px_-18px_rgba(196,80,80,0.25)] transition-all flex flex-col justify-between overflow-hidden"
                  >
                    {/* Góc số sóng kiểu Gitiho */}
                    <div className="absolute top-0 right-0 bg-gradient-to-bl from-[#FF914D] to-[#C45050] text-white font-black text-sm px-4 py-1.5 rounded-bl-[26px] shadow-sm tracking-wider">
                      {skill.num}
                    </div>

                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center gap-2 pr-12">
                        <span className="px-3 py-1 rounded-full bg-[#FFF0ED] border border-[#D97777]/40 text-[#C45050] text-[11px] font-black tracking-wide">
                          {skill.badge}
                        </span>
                        <span className="text-xs font-semibold text-[#5E4E56]">
                          • {skill.category}
                        </span>
                      </div>

                      <h3 className="text-xl sm:text-2xl font-extrabold text-[#0A0317] leading-snug">
                        {skill.title}
                      </h3>

                      <p className="text-sm text-[#5E4E56] leading-relaxed">
                        {skill.summary}
                      </p>

                      {/* Outputs */}
                      <div className="bg-[#FFF8F6] border border-[#F2D9D3] rounded-2xl p-4 space-y-2">
                        <div className="text-[11px] font-black uppercase tracking-wider text-[#C45050]">
                          Đầu ra chuẩn hóa:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {skill.outputs.map((out) => (
                            <span
                              key={out}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#F2D9D3] text-xs font-semibold text-[#0A0317]"
                            >
                              <Check className="w-3.5 h-3.5 text-[#FF914D]" />
                              <span>{out}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="pt-5 mt-5 border-t border-[#F2D9D3]/70 flex flex-wrap items-center gap-2.5">
                      <button
                        onClick={() => handleRunSkill(skill)}
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-5 py-2.5 rounded-full text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
                      >
                        <Zap className="w-4 h-4" />
                        <span>Chạy Skill Ngay</span>
                      </button>

                      <button
                        onClick={() => setActiveSkillDetail(skill)}
                        className="inline-flex items-center gap-1.5 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-4 py-2.5 rounded-full text-xs sm:text-sm transition-all cursor-pointer"
                      >
                        <Eye className="w-4 h-4 text-[#FF914D]" />
                        <span>Xem cấu hình</span>
                      </button>

                      <button
                        onClick={() => handleCopySkill(skill)}
                        className="inline-flex items-center gap-1.5 bg-[#FFF0ED] hover:bg-[#D97777]/15 border border-[#F2D9D3] text-[#C45050] font-bold px-4 py-2.5 rounded-full text-xs transition-all cursor-pointer ml-auto"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? 'Đã sao chép' : 'Copy SKILL.md'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Modal Xem & Tải cấu hình SKILL.md */}
          {activeSkillDetail && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl border border-[#F2D9D3] space-y-5">
                <button
                  onClick={() => setActiveSkillDetail(null)}
                  className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="pr-10 space-y-2">
                  <span className="inline-block bg-[#FFF0ED] text-[#C45050] border border-[#D97777]/40 text-xs font-black px-3 py-1 rounded-full">
                    {activeSkillDetail.badge} • {activeSkillDetail.category}
                  </span>
                  <h3 className="text-2xl font-black text-[#0A0317]">{activeSkillDetail.title}</h3>
                  <p className="text-sm text-[#5E4E56] leading-relaxed">{activeSkillDetail.summary}</p>
                </div>

                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#C45050] mb-2">
                    Nội dung tệp cấu hình ({activeSkillDetail.id}.md)
                  </div>
                  <pre className="bg-[#0A0317] text-slate-100 rounded-2xl p-4 text-xs leading-relaxed overflow-x-auto max-h-64 whitespace-pre-wrap font-mono border border-white/10">
                    {activeSkillDetail.markdownContent}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F2D9D3]/70">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleCopySkill(activeSkillDetail)}
                      className="inline-flex items-center gap-1.5 bg-[#FFF0ED] hover:bg-[#D97777]/15 border border-[#F2D9D3] text-[#C45050] font-bold px-4 py-2.5 rounded-full text-xs cursor-pointer"
                    >
                      {copiedSkillId === activeSkillDetail.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      <span>{copiedSkillId === activeSkillDetail.id ? 'Đã sao chép ✓' : 'Sao chép SKILL.md'}</span>
                    </button>
                    <button
                      onClick={() => handleDownloadSkillFile(activeSkillDetail)}
                      className="inline-flex items-center gap-1.5 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-4 py-2.5 rounded-full text-xs cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#FF914D]" />
                      <span>Tải file .md</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      const s = activeSkillDetail;
                      setActiveSkillDetail(null);
                      handleRunSkill(s);
                    }}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-2.5 rounded-full text-xs sm:text-sm shadow-md cursor-pointer"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Chạy Skill Ngay</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. CÁC TAB KHÓA HỌC, TIN TỨC, CỘNG ĐỒNG                                   */}
      {/* ========================================================================= */}
      {currentTab === 'courses' && (
        <div className="bg-[#FFF8F6] min-h-[85vh] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Hệ Sinh Thái Đào Tạo"
              title="Danh Sách"
              highlight="Các Khóa Học"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {COURSES_DATA.map((course) => (
                <div key={course.id} className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-7 flex flex-col justify-between shadow-[0_12px_32px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] hover:shadow-[0_20px_44px_-16px_rgba(196,80,80,0.22)] transition-all">
                  <div>
                    <div className="rounded-2xl overflow-hidden aspect-video w-full mb-4 border border-[#F2D9D3]/60">
                      <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover" />
                    </div>
                    <h3 className="text-xl font-extrabold text-[#0A0317] mb-2">{course.title}</h3>
                    <p className="text-[#5E4E56] text-xs sm:text-sm mb-4 leading-relaxed">{course.shortDesc}</p>
                  </div>
                  <div className="pt-4 border-t border-[#F2D9D3]/70 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#C45050]">{course.duration}</span>
                    <button onClick={() => setSelectedCourseForDetail(course)} className="px-6 py-2.5 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white rounded-full text-xs font-bold shadow-sm cursor-pointer">
                      Vào Khóa Học
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {currentTab === 'blog' && (
        <div className="bg-[#FFF8F6] min-h-[85vh] py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeader
              eyebrow="Góc Chia Sẻ Thực Chiến"
              title="Tin Tức, Case Study &"
              highlight="Kiến Thức AI"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {BLOG_POSTS.map((post) => (
                <div key={post.id} className="bg-white rounded-3xl border border-[#F2D9D3] overflow-hidden shadow-[0_12px_32px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] flex flex-col transition-all">
                  <img src={post.image} alt={post.title} className="h-48 w-full object-cover" />
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="inline-block bg-[#FFF0ED] text-[#C45050] text-[11px] font-bold px-2.5 py-0.5 rounded-full mb-2">{post.category}</span>
                      <h3 className="font-extrabold text-[#0A0317] text-lg leading-snug">{post.title}</h3>
                      <p className="text-[#5E4E56] text-xs sm:text-sm mt-2 leading-relaxed">{post.summary}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CỘNG ĐỒNG MỚI */}
      {currentTab === 'community' && (
        <div className="bg-[#FFF8F6] min-h-[85vh] py-16">
          <div className="max-w-5xl mx-auto px-4">
            <SectionHeader
              eyebrow="Kết Nối & Giao Lưu"
              title="Cộng Đồng Học Làm Online &"
              highlight="AI Marketing"
              subtitle="Nơi quy tụ hơn 12.500+ học viên, chủ shop và freelancer cùng nhau chia sẻ case study thực chiến, mẫu prompt mới và giải đáp thắc mắc mỗi ngày."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              <div className="bg-white rounded-3xl border border-[#F2D9D3] p-8 shadow-[0_12px_32px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] hover:shadow-xl transition-all space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF0ED] text-[#C45050] flex items-center justify-center border border-[#F2D9D3]">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0A0317]">Nhóm Zalo Trao Đổi Thực Chiến (Free)</h3>
                <p className="text-[#5E4E56] text-sm leading-relaxed">
                  Nhận thông báo cập nhật công cụ AI mới nhất, được Huệ Nguyễn và các trợ giảng hỗ trợ kỹ thuật trực tiếp khi làm video hoặc kịch bản.
                </p>
                <a
                  href="https://zalo.me"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-bold px-6 py-3 rounded-full text-sm transition-all shadow-md"
                >
                  <span>Tham Gia Nhóm Zalo VIP</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <div className="bg-white rounded-3xl border border-[#F2D9D3] p-8 shadow-[0_12px_32px_-14px_rgba(124,58,237,0.1)] hover:border-[#D97777] hover:shadow-xl transition-all space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF0ED] text-[#C45050] flex items-center justify-center border border-[#F2D9D3]">
                  <Users className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-extrabold text-[#0A0317]">Group Facebook: AI Cho Chủ Shop &amp; Creator</h3>
                <p className="text-[#5E4E56] text-sm leading-relaxed">
                  Nơi đăng tải các bài phân tích sâu, chữa kênh TikTok, nhận xét video của học viên và kho tài liệu Ebook, Template miễn phí.
                </p>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 bg-[#0A0317] hover:bg-[#1a0b36] text-white font-bold px-6 py-3 rounded-full text-sm transition-all shadow-md"
                >
                  <span>Tham Gia Group Facebook</span>
                  <ExternalLink className="w-4 h-4 text-[#FF914D]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ĐĂNG NHẬP (LOGIN MODAL) */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl space-y-5">
            <button
              onClick={() => setLoginModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-2">
                <User className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-black text-slate-900">Đăng Nhập Tài Khoản</h3>
              <p className="text-xs text-slate-500">Truy cập khóa học và kho tài nguyên của bạn</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                alert(`Đăng nhập thành công với SĐT/Email: ${loginPhone}`);
                setLoginModalOpen(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại hoặc Email</label>
                <input
                  type="text"
                  required
                  value={loginPhone}
                  onChange={(e) => setLoginPhone(e.target.value)}
                  placeholder="0988xxxxxx hoặc email@cuaban.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mật khẩu</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-1.5 text-slate-600 cursor-pointer">
                  <input type="checkbox" className="rounded text-indigo-600" defaultChecked />
                  <span>Ghi nhớ đăng nhập</span>
                </label>
                <a href="#forgot" onClick={(e) => { e.preventDefault(); alert('Vui lòng liên hệ Hotline 0975949538 để đặt lại mật khẩu.'); }} className="text-indigo-600 font-semibold hover:underline">
                  Quên mật khẩu?
                </a>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm shadow-md transition-all"
              >
                Đăng Nhập Ngay
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
              Chưa có tài khoản?{' '}
              <button
                onClick={() => {
                  setLoginModalOpen(false);
                  setCurrentTab('courses');
                }}
                className="text-indigo-600 font-bold hover:underline"
              >
                Đăng ký khóa học ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT KHÓA HỌC */}
      {selectedCourseForDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl">
            <button
              onClick={() => setSelectedCourseForDetail(null)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              {selectedCourseForDetail.categoryLabel}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-2 mb-3">
              {selectedCourseForDetail.title}
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-6">
              {selectedCourseForDetail.shortDesc}
            </p>

            <div className="mb-6">
              <h4 className="font-bold text-slate-900 text-sm mb-3">Nội Dung Chương Trình:</h4>
              <div className="space-y-2.5">
                {selectedCourseForDetail.curriculum.map((curr, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <span className="font-bold text-slate-900">{curr.title}</span>
                    <p className="text-slate-500 mt-0.5">{curr.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs text-slate-400">Thời lượng:</span>
                <div className="text-sm font-bold text-slate-800">
                  {selectedCourseForDetail.duration}
                </div>
              </div>
              <button
                onClick={() => handleOpenCheckout(selectedCourseForDetail)}
                className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-md flex items-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                <span>Đăng Ký & Bắt Đầu Học</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHECKOUT VIETQR */}
      {checkoutCourse && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 relative my-8 shadow-2xl">
            <button onClick={() => setCheckoutCourse(null)} className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500">
              <X className="w-5 h-5" />
            </button>

            {checkoutStep === 'form' && (
              <form onSubmit={handleGenerateQR} className="space-y-4">
                <h3 className="text-xl font-black text-slate-900">Xác Nhận Đăng Ký Khóa Học</h3>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">{checkoutCourse.title}</span>
                  <span className="text-sm font-black text-orange-600">
                    {checkoutCourse.price > 0 ? `${checkoutCourse.price.toLocaleString('vi-VN')} đ` : 'Miễn phí'}
                  </span>
                </div>
                <input type="text" required value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="Họ và tên của bạn" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <input type="tel" required value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder="Số điện thoại / Zalo" className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl text-sm shadow-md">
                  {checkoutCourse.price > 0 ? 'Tiếp Tục Quét Mã VietQR' : 'Kích Hoạt Khóa Học Ngay'}
                </button>
              </form>
            )}

            {checkoutStep === 'qr' && (
              <div className="space-y-4 text-center">
                <h3 className="text-xl font-black text-slate-900">Quét Mã VietQR Bằng App Ngân Hàng</h3>
                <div className="mx-auto w-56 p-3 bg-white border-2 border-indigo-500 rounded-2xl shadow-lg">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=vietqr%3A//pay?acc=1903888888&bank=MB&amount=${checkoutCourse.price}&desc=${orderCode}`} alt="VietQR" className="w-full h-auto rounded-lg" />
                  <div className="mt-2 text-xs font-bold text-indigo-700">Số tiền: {checkoutCourse.price.toLocaleString('vi-VN')} đ</div>
                </div>
                <button onClick={() => setCheckoutStep('success')} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl text-sm">
                  Tôi Đã Chuyển Khoản Thành Công
                </button>
              </div>
            )}

            {checkoutStep === 'success' && (
              <div className="text-center py-6 space-y-3">
                <Check className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-2xl font-black text-slate-900">Đăng Ký Thành Công!</h3>
                <p className="text-xs text-slate-600">Thông tin khóa học đã được gửi tới SĐT: {buyerPhone}.</p>
                <button onClick={() => setCheckoutCourse(null)} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl text-sm">
                  Hoàn Tất
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL XÓA NỀN ẢNH CHUYÊN NGHIỆP THEO THIẾT KẾ ẢNH 1                       */}
      {/* ========================================================================= */}
      {activeInteractiveTool && activeInteractiveTool.id.includes('remove-bg') && (
        <AiBackgroundRemoverModal
          isOpen={true}
          onClose={() => setActiveInteractiveTool(null)}
        />
      )}

      {/* ========================================================================= */}
      {/* MODAL TRẢI NGHIỆM CÁC CÔNG CỤ TƯƠNG TÁC KHÁC                              */}
      {/* ========================================================================= */}
      {activeInteractiveTool && !activeInteractiveTool.id.includes('remove-bg') && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 relative my-8 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            {/* Nút đóng */}
            <button
              onClick={() => {
                setActiveInteractiveTool(null);
                setBgRemoveState('original');
                setSelectedSfxIndex(null);
                setActiveScriptContext(null);
                setToolGeneratedResult(null);
                setToolInputTopic('');
              }}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header modal */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Công Cụ Miễn Phí • Trực Tuyến</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {activeInteractiveTool.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {activeInteractiveTool.subtitle}
              </p>
            </div>

            {/* WORKSPACE RIÊNG CHO TỪNG CÔNG CỤ */}
            <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 border border-slate-200/80">

              {/* 2. TẠO HIỆU ỨNG ÂM THANH (SOUND EFFECTS STUDIO) */}
              {activeInteractiveTool.id.includes('sfx') && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-[#0C4E80] to-[#142B49] rounded-2xl p-4 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">MỚI • THƯ VIỆN CHUYÊN NGHIỆP</p>
                      <h4 className="font-bold text-sm sm:text-base mt-0.5">Sound Effects Studio — Bộ SFX Chọn Lọc Chuẩn CapCut (Trending, ASMR, Âm Lướt)</h4>
                    </div>
                    <Link
                      href="/sound-effects"
                      className="px-4 py-2.5 rounded-xl bg-[#F28A24] hover:bg-[#d9771a] text-white text-xs font-extrabold shadow-md shrink-0 inline-flex items-center gap-1.5"
                    >
                      <span>Mở Studio Đầy Đủ</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>

                  <p className="text-xs text-slate-600">Nghe thử nhanh 6 âm thanh lượt dùng cao nhất (hoặc mở Studio để lọc toàn bộ 80 hiệu ứng không trùng lặp):</p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'SFX-046', name: 'Bật lên Pop Up', emoji: '✨', desc: 'Đang thịnh hành #1 (0.3s)', fmt: 'MP3' },
                      { id: 'SFX-001', name: 'Lướt nhanh Whoosh', emoji: '💨', desc: 'Chuyển cảnh CapCut (0.8s)', fmt: 'MP3' },
                      { id: 'SFX-302', name: 'ASMR Gõ hộp', emoji: '🎧', desc: 'Unboxing / Review (2.4s)', fmt: 'MP3' },
                      { id: 'SFX-167', name: 'Vine Boom Trầm', emoji: '💥', desc: 'Nhấn mạnh bất ngờ (3.4s)', fmt: 'WAV' },
                      { id: 'SFX-228', name: 'Máy tính tiền Ka-Ching', emoji: '💵', desc: 'Chốt đơn TikTok Shop (1.2s)', fmt: 'MP3' },
                      { id: 'SFX-301', name: 'Chụp ảnh Flash', emoji: '📸', desc: 'Biến hình outfit (0.3s)', fmt: 'MP3' }
                    ].map((sfx, idx) => (
                      <button
                        key={sfx.id}
                        type="button"
                        onClick={() => {
                          setSelectedSfxIndex(idx);
                          try {
                            const audioEl = new Audio(`/api/sfx/stream/${sfx.id}`);
                            audioEl.play().catch(() => playSyntheticSfx(idx));
                          } catch {
                            playSyntheticSfx(idx);
                          }
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedSfxIndex === idx
                            ? 'bg-[#F28A24] text-white border-orange-600 shadow-md scale-102'
                            : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                        }`}
                      >
                        <div className="text-xl mb-1">{sfx.emoji}</div>
                        <div className="font-bold text-xs">{sfx.name}</div>
                        <div className={`text-[10px] mt-0.5 ${selectedSfxIndex === idx ? 'text-orange-100' : 'text-slate-400'}`}>
                          {sfx.desc}
                        </div>
                      </button>
                    ))}
                  </div>

                  {selectedSfxIndex !== null && (() => {
                    const selectedIds = ['SFX-046', 'SFX-001', 'SFX-302', 'SFX-167', 'SFX-228', 'SFX-301'];
                    const activeId = selectedIds[selectedSfxIndex] || 'SFX-001';
                    return (
                      <div className="p-3 bg-white rounded-xl border border-orange-200 flex items-center justify-between text-xs animate-in fade-in">
                        <div className="flex items-center gap-2 text-[#F28A24] font-bold">
                          <Volume2 className="w-4 h-4 animate-pulse" />
                          <span>Đang phát file thật từ thư viện ({activeId})</span>
                        </div>
                        <a
                          href={`/api/sfx/download/${activeId}?termsAccepted=1`}
                          download
                          className="px-3 py-1.5 bg-[#0C4E80] hover:bg-[#093b63] text-white font-bold rounded-lg text-xs flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Tải MP3 Thật</span>
                        </a>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* 3. BÁNH XE MÀU & TRÍCH XUẤT BẢNG MÀU (COLOR PALETTE) */}
              {(activeInteractiveTool.id.includes('color') || activeInteractiveTool.id.includes('palette')) && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600">Nhấp vào từng ô màu để sao chép mã HEX chuẩn thương hiệu:</p>
                  
                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {[
                      { hex: '#FF9500', name: 'Cam Năng Động' },
                      { hex: '#34C759', name: 'Xanh Tươi Mới' },
                      { hex: '#5856D6', name: 'Tím Hiện Đại' },
                      { hex: '#FF2D55', name: 'Hồng Nổi Bật' },
                      { hex: '#007AFF', name: 'Lam Chuyên Nghiệp' }
                    ].map((col, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          navigator.clipboard.writeText(col.hex);
                          setCopiedHex(col.hex);
                          setTimeout(() => setCopiedHex(null), 2000);
                        }}
                        className="group flex flex-col items-center p-2 rounded-xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all"
                      >
                        <div
                          className="w-full aspect-square rounded-lg shadow-inner group-hover:scale-105 transition-transform"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span className="text-[11px] font-mono font-bold text-slate-800 mt-2">
                          {col.hex}
                        </span>
                        <span className="text-[9px] text-slate-400 text-center line-clamp-1">
                          {col.name}
                        </span>
                      </button>
                    ))}
                  </div>

                  {copiedHex && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs font-bold text-emerald-700 animate-in fade-in">
                      ✓ Đã sao chép mã màu {copiedHex} vào bộ nhớ tạm!
                    </div>
                  )}
                </div>
              )}

              {/* 4. TẠO MÃ QR (QR CODE) */}
              {activeInteractiveTool.id.includes('qr') && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nhập đường link website hoặc số tài khoản:
                    </label>
                    <input
                      type="text"
                      value={qrText}
                      onChange={(e) => setQrText(e.target.value)}
                      placeholder="https://hoclamonline.com hoặc số tài khoản"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-center gap-6">
                    <div className="p-2 bg-white border-2 border-slate-800 rounded-xl shadow-md">
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(qrText || 'https://hoclamonline.com')}&color=000000`}
                        alt="Mã QR"
                        className="w-36 h-36"
                      />
                    </div>
                    <div className="space-y-2 text-center sm:text-left">
                      <div className="text-xs font-bold text-slate-800">Mã QR Độ Phân Giải Cao</div>
                      <p className="text-xs text-slate-500 max-w-xs">
                        Tự động cập nhật theo nội dung bạn nhập. Quét bằng camera điện thoại hoặc Zalo.
                      </p>
                      <button
                        onClick={() => alert('Đã tải mã QR dạng ảnh PNG về máy!')}
                        className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm mx-auto sm:mx-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Tải Mã QR (PNG)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. TÌM FONT TIẾNG VIỆT & GHÉP FONT */}
              {(activeInteractiveTool.id.includes('font') || activeInteractiveTool.id.includes('vn-fonts')) && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Gõ câu bạn muốn xem thử:
                    </label>
                    <input
                      type="text"
                      value={sampleFontText}
                      onChange={(e) => setSampleFontText(e.target.value)}
                      placeholder="Nhập nội dung gõ tiếng Việt..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {[
                      { name: 'Be Vietnam Pro', style: 'font-sans font-bold', desc: 'Hiện đại, tối giản, chuẩn giao diện số' },
                      { name: 'Playfair Display', style: 'font-serif font-black italic', desc: 'Sang trọng, điện ảnh, bìa Ebook' },
                      { name: 'Montserrat', style: 'font-sans font-black uppercase tracking-wider', desc: 'Mạnh mẽ, giật tít thumbnail YouTube' }
                    ].map((font, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                          <span className="font-bold text-slate-700">{font.name}</span>
                          <span>{font.desc}</span>
                        </div>
                        <div className={`text-base sm:text-lg text-slate-900 ${font.style}`}>
                          {sampleFontText || 'Học Làm Online Mỗi Ngày'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 6. CẮT & CROP VIDEO / NÉN VIDEO */}
              {(activeInteractiveTool.id.includes('crop') || activeInteractiveTool.id.includes('video')) && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Chọn tỉ lệ khung hình xuất video:</span>
                    <div className="flex gap-2">
                      {(['9:16', '1:1', '16:9'] as const).map((ratio) => (
                        <button
                          key={ratio}
                          onClick={() => setVideoCropRatio(ratio)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                            videoCropRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-200'
                          }`}
                        >
                          {ratio}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-56 bg-slate-900 rounded-2xl flex items-center justify-center p-3 relative overflow-hidden">
                    <div className={`border-2 border-dashed border-indigo-400 rounded-xl overflow-hidden shadow-2xl relative flex items-center justify-center bg-slate-800 transition-all ${
                      videoCropRatio === '9:16' ? 'w-32 h-52' : videoCropRatio === '1:1' ? 'w-48 h-48' : 'w-72 h-40'
                    }`}>
                      <img
                        src="https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=400&q=80"
                        alt="Khung hình"
                        className="w-full h-full object-cover opacity-80"
                      />
                      <span className="absolute bg-indigo-600/90 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
                        {videoCropRatio === '9:16' ? 'TikTok / Reels' : videoCropRatio === '1:1' ? 'Facebook / Square' : 'YouTube ngang'}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-800">Dung lượng ước tính sau nén:</span>
                      <span className="text-emerald-600 font-bold ml-1.5">14.8 MB (-72%)</span>
                    </div>
                    <button
                      onClick={() => alert('Đã xử lý video thành công và sẵn sàng tải về!')}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
                    >
                      Xuất Video Ngay
                    </button>
                  </div>
                </div>
              )}

                            {/* 7. KIỂM TRA MÀU CÁ NHÂN & TRẮC NGHIỆM */}
              {(activeInteractiveTool.id.includes('personal-color') || activeInteractiveTool.id.includes('cat-quiz')) && (
                <div className="space-y-4 text-left">
                  <div className="bg-white p-5 rounded-2xl border border-orange-200 shadow-xs space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>Trắc nghiệm cá nhân 3 câu hỏi nhanh</span>
                      <span className="text-[#F28A24]">Khám phá bảng màu định vị thương hiệu</span>
                    </div>

                    {!quizResult ? (
                      <div className="space-y-3">
                        <div className="font-bold text-sm text-[#0C4E80]">
                          {quizStep === 0 && 'Câu 1: Tone da tự nhiên của bạn thường nghiêng về sắc độ nào?'}
                          {quizStep === 1 && 'Câu 2: Bạn thấy mình nổi bật và tự tin nhất khi đeo trang sức nào?'}
                          {quizStep === 2 && 'Câu 3: Màu trang phục nào khiến khuôn mặt bạn sáng và có sức sống nhất?'}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {quizStep === 0 && (
                            <>
                              <button onClick={() => { setQuizStep(1); setQuizAnswers(p => [...p, 'warm']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">✨ Trắng vàng hoặc ngăm ấm (Warm tone)</button>
                              <button onClick={() => { setQuizStep(1); setQuizAnswers(p => [...p, 'cool']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">❄️ Trắng hồng hoặc trắng xanh (Cool tone)</button>
                            </>
                          )}
                          {quizStep === 1 && (
                            <>
                              <button onClick={() => { setQuizStep(2); setQuizAnswers(p => [...p, 'gold']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">🪙 Vàng kim (Gold) hoặc Rose Gold</button>
                              <button onClick={() => { setQuizStep(2); setQuizAnswers(p => [...p, 'silver']); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">💍 Bạc trắng (Silver) hoặc Bạch kim</button>
                            </>
                          )}
                          {quizStep === 2 && (
                            <>
                              <button onClick={() => { setQuizResult('Warm Autumn - Năng lượng & Sang trọng'); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">🍂 Màu đất, be, cam đất, navy (#0C4E80, #F28A24)</button>
                              <button onClick={() => { setQuizResult('Cool Winter - Chuyên nghiệp & Sắc sảo'); }} className="p-3 rounded-xl border border-slate-200 hover:border-orange-500 text-left text-xs font-semibold hover:bg-orange-50 transition-all cursor-pointer">💎 Xanh cô ban, đen tuyền, đỏ ruby</button>
                            </>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 pt-2 text-center animate-in fade-in">
                        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl">🎨</div>
                        <h4 className="font-bold text-[#0C4E80] text-base">Bảng màu định vị của bạn: {quizResult}</h4>
                        <div className="flex justify-center gap-2 pt-2">
                          {['#0C4E80', '#F28A24', '#D97706', '#059669', '#1E293B'].map((c, i) => (
                            <div key={i} className="w-10 h-10 rounded-lg shadow-sm border border-white" style={{ backgroundColor: c }} title={c} />
                          ))}
                        </div>
                        <button onClick={() => { setQuizStep(0); setQuizAnswers([]); setQuizResult(null); }} className="text-xs text-[#F28A24] font-bold underline cursor-pointer mt-2 inline-block">Làm lại trắc nghiệm</button>
                      </div>
                    )}
                  </div>
                </div>
              )}

{/* 7. PHOTOBOOTH / PERSONAL COLOR / CÁC CÔNG CỤ KHÁC */}
              {!(
                activeInteractiveTool.id.includes('remove-bg') ||
                activeInteractiveTool.id.includes('sfx') ||
                activeInteractiveTool.id.includes('color') ||
                activeInteractiveTool.id.includes('palette') ||
                activeInteractiveTool.id.includes('qr') ||
                activeInteractiveTool.id.includes('font') ||
                activeInteractiveTool.id.includes('crop') ||
                activeInteractiveTool.id.includes('video') ||
                activeInteractiveTool.id.includes('personal-color') ||
                activeInteractiveTool.id.includes('cat-quiz')
              ) && (
                <div className="space-y-4 text-left">
                  <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="block text-xs font-bold text-slate-700">
                        {(activeInteractiveTool?.id.includes('script') || ((activeInteractiveTool as any)?.visualType === 'script-ai') || activeInteractiveTool?.title.toLowerCase().includes('kịch bản'))
                          ? 'Nhập yêu cầu kịch bản (sản phẩm, thời lượng, nhân vật, bối cảnh, CTA...):'
                          : 'Nhập chủ đề / Sản phẩm / Từ khóa bạn muốn tạo:'}
                      </label>
                      {activeScriptContext && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveScriptContext(null);
                            setToolInputTopic('');
                            setToolGeneratedResult(null);
                          }}
                          className="text-[11px] text-[#F28A24] hover:text-orange-700 font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <RotateCw className="w-3 h-3" /> Tạo chủ đề mới
                        </button>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={toolInputTopic}
                        onChange={(e) => setToolInputTopic(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleRunTool();
                          }
                        }}
                        placeholder={
                          (activeInteractiveTool?.id.includes('script') || ((activeInteractiveTool as any)?.visualType === 'script-ai') || activeInteractiveTool?.title.toLowerCase().includes('kịch bản'))
                            ? (activeScriptContext
                                ? 'Nhập thêm yêu cầu (VD: Thêm tình huống con đòi ăn lúc nửa đêm, kết thúc bằng CTA mua hàng...)'
                                : 'Ví dụ: Mì gói Omachi 30s, hài hước, nhân vật mẹ nấu ăn cho con...')
                            : 'Ví dụ: Khóa học xây kênh, Mỹ phẩm organic, Quán cà phê...'
                        }
                        className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                      />
                      <button
                        onClick={handleRunTool}
                        disabled={isToolGenerating}
                        className="bg-[#F28A24] hover:bg-orange-600 disabled:opacity-60 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {isToolGenerating ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Đang xử lý...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            {activeScriptContext ? 'Cập Nhật Kịch Bản' : 'Chạy Công Cụ Ngay'}
                          </>
                        )}
                      </button>
                    </div>
                    {activeScriptContext && (
                      <p className="text-[11px] text-slate-500 leading-snug">
                        💡 Đang giữ ngữ cảnh: <strong className="text-slate-700">{activeScriptContext.product}</strong> ({activeScriptContext.duration}s). Gõ thêm yêu cầu phía trên để AI cập nhật kịch bản liên tục!
                      </p>
                    )}
                  </div>

                  {/* KẾT QUẢ TẠO THỰC TẾ */}
                  {toolGeneratedResult && (
                    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-200 shadow-md space-y-3 animate-in fade-in">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                          <Check className="w-4 h-4" /> Kết quả AI tạo thành công:
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(toolGeneratedResult);
                            setIsResultCopied(true);
                            setTimeout(() => setIsResultCopied(false), 2000);
                          }}
                          className="inline-flex items-center gap-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {isResultCopied ? '✓ Đã sao chép!' : '📋 Sao chép kết quả'}
                        </button>
                      </div>
                      <pre className="text-xs sm:text-sm text-slate-800 font-sans whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                        {toolGeneratedResult}
                      </pre>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Footer modal */}
            <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3">
              <span>Chạy 100% trên trình duyệt • Không cần tải ứng dụng</span>
              <button
                onClick={() => {
                  setActiveInteractiveTool(null);
                  setBgRemoveState('original');
                  setSelectedSfxIndex(null);
                  setActiveScriptContext(null);
                  setToolGeneratedResult(null);
                  setToolInputTopic('');
                }}
                className="text-slate-600 hover:text-slate-900 font-bold"
              >
                Đóng cửa sổ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* ========================================================================= */}
      {/* FOOTER: NỀN XANH NAVY ĐẲNG CẤP #142B49 - BỎ ĐƯỜNG CONG LƯỢN SÓNG THEO YÊU CẦU */}
      {/* ========================================================================= */}
      
      {/* MODAL TẠO CÔNG CỤ AI TÙY BIẾN CỦA NGƯỜI DÙNG */}
      {isCreateToolModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 relative my-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsCreateToolModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#F28A24] text-xs font-bold mb-2 border border-orange-200">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Trình Tạo Công Cụ Tự Động</span>
              </div>
              <h2 className="text-2xl font-black text-[#0C4E80]">
                Tạo Công Cụ AI Của Riêng Bạn
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Thiết lập công cụ theo quy trình kinh doanh của riêng bạn và dùng thử ngay lập tức.
              </p>
            </div>

            <form onSubmit={handleCreateNewTool} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tên công cụ:</label>
                <input
                  type="text"
                  required
                  value={newToolName}
                  onChange={(e) => setNewToolName(e.target.value)}
                  placeholder="Ví dụ: Tạo kịch bản Livestream chốt đơn, Viết bài SEO..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mô tả ngắn gọn chức năng:</label>
                <input
                  type="text"
                  value={newToolDesc}
                  onChange={(e) => setNewToolDesc(e.target.value)}
                  placeholder="Ví dụ: Tự động hóa kịch bản bán hàng giữ chân 3s..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Danh mục:</label>
                <select
                  value={newToolCategory}
                  onChange={(e) => setNewToolCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                >
                  <option value="ai">AI & Kịch Bản Tự Động</option>
                  <option value="image">Hình Ảnh & Thiết Kế</option>
                  <option value="video-audio">Video & Âm Thanh</option>
                  <option value="work">Công Việc & Bán Hàng</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Câu lệnh hướng dẫn AI (Prompt Template):</label>
                <textarea
                  rows={3}
                  value={newToolPrompt}
                  onChange={(e) => setNewToolPrompt(e.target.value)}
                  placeholder="Hãy đóng vai chuyên gia content, phân tích chủ đề {input} và tạo kịch bản..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-[#F28A24]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateToolModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="bg-[#F28A24] hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                >
                  Lưu &amp; Dùng Công Cụ Ngay
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <footer className="bg-[#0A0317] text-white border-t border-white/10 pt-10 pb-6 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            
            {/* CỘT 1: THÔNG TIN CÔNG TY + LOGO */}
            <div className="md:col-span-5 flex flex-col justify-between">
              <div className="space-y-3">
                <div 
                  onClick={() => { setCurrentTab('home'); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                  className="cursor-pointer inline-block group"
                >
                  <img
                    src="/logo-v3.png"
                    alt="HoclamOnline.com - Tự học - Tự làm - Tự chủ"
                    className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-102"
                  />
                </div>

                <h3 className="text-lg font-black text-white uppercase tracking-tight">
                  HỌC LÀM ONLINE MỖI NGÀY
                </h3>

                {/* Vạch gradient Coral-Orange */}
                <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050]" />

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal max-w-sm">
                  Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số. Tự học - Tự làm - Tự chủ.
                </p>

                <div className="space-y-2.5 text-sm text-slate-300 pt-1">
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
                </div>
              </div>

              {/* Website - Nằm ở đáy cột 1 */}
              <div className="flex items-center gap-3 pt-4">
                <div className="w-8 h-8 rounded-full bg-white/[0.08] flex items-center justify-center text-[#FF914D] shrink-0 border border-white/10">
                  <Globe className="w-4 h-4" />
                </div>
                <a
                  href="https://hoclamonline.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white hover:text-[#FF914D] transition-colors font-medium"
                >
                  https://hoclamonline.com/
                </a>
              </div>
            </div>

            {/* CỘT 2: THÔNG TIN */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Thông tin</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2 font-medium">
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Tin tức</button></li>
                <li><a href="#tuyendung" onClick={(e) => { e.preventDefault(); alert('Chương trình tuyển dụng cộng tác viên & AI Creator.'); }} className="hover:text-[#FF914D] transition-colors">Tuyển dụng</a></li>
                <li><a href="#hoptac" onClick={(e) => { e.preventDefault(); alert('Liên hệ hợp tác đào tạo & giải pháp doanh nghiệp.'); }} className="hover:text-[#FF914D] transition-colors">Hợp tác</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#FF914D] transition-colors">Liên hệ</a></li>
                <li><a href="#chinhsach" onClick={(e) => { e.preventDefault(); alert('Chính sách bảo vệ quyền riêng tư & dữ liệu người dùng.'); }} className="hover:text-[#FF914D] transition-colors">Bảo vệ dữ liệu</a></li>
                <li><a href="#thanhtoan" onClick={(e) => { e.preventDefault(); alert('Hỗ trợ chuyển khoản ngân hàng VietQR tự động 24/7.'); }} className="hover:text-[#FF914D] transition-colors">Thông tin thanh toán</a></li>
                <li><a href="#dieukhoan" onClick={(e) => { e.preventDefault(); alert('Điều khoản sử dụng dịch vụ hoclamonline.com'); }} className="hover:text-[#FF914D] transition-colors">Điều khoản sử dụng</a></li>
                <li><a href="#baomat" onClick={(e) => { e.preventDefault(); alert('Chính sách bảo mật thông tin hoclamonline.com'); }} className="hover:text-[#FF914D] transition-colors">Chính sách bảo mật</a></li>
              </ul>
            </div>

            {/* CỘT 3: LIÊN KẾT */}
            <div className="md:col-span-2 space-y-3">
              <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Liên kết</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2 font-medium">
                <li><a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-[#FF914D] transition-colors">Facebook</a></li>
                <li><a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-[#FF914D] transition-colors">Youtube</a></li>
                <li><a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-[#FF914D] transition-colors">LinkedIn</a></li>
                <li><a href="https://zalo.me/0975949538" target="_blank" rel="noreferrer" className="hover:text-[#FF914D] transition-colors">Zalo</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#FF914D] transition-colors">Liên hệ</a></li>
                <li><a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-[#FF914D] transition-colors">Tiktok</a></li>
              </ul>
            </div>

            {/* CỘT 4: BLOGS + BẢN QUYỀN NGANG HÀNG DÒNG WEBSITE */}
            <div className="md:col-span-3 flex flex-col justify-between">
              <div className="space-y-3">
                <h4 className="font-bold text-[#FF914D] text-xs uppercase tracking-[1.2px]">Blogs</h4>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-2 font-medium">
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Kinh doanh online</button></li>
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Marketing - Bán hàng</button></li>
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Quản lý &amp; Tự động hóa</button></li>
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Xây dựng nhân hiệu</button></li>
                  <li><button onClick={() => setCurrentTab('courses')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Khóa học trực tuyến</button></li>
                  <li><button onClick={() => setCurrentTab('tools')} className="hover:text-[#FF914D] transition-colors cursor-pointer">AI &amp; Công cụ số</button></li>
                  <li><button onClick={() => setCurrentTab('skills')} className="hover:text-[#FF914D] transition-colors cursor-pointer">Bộ SKILL AI Agent</button></li>
                </ul>
              </div>

              <div className="pt-4 flex items-center justify-start md:justify-end h-8 text-xs sm:text-sm text-slate-300 font-medium whitespace-nowrap">
                <span>© 2026 Học Làm Online Mỗi Ngày</span>
              </div>
            </div>

          </div>
        </div>
      </footer>

    </div>
  );
}
export default AiAcademyWeb;
