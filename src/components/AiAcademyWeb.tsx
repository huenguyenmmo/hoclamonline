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

export function AiAcademyWeb() {
  // Navigation: home | tools | courses | blog | community
  const [currentTab, setCurrentTab] = useState<'home' | 'tools' | 'courses' | 'blog' | 'community'>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* 2. HEADER NAVIGATION - MÀU XANH NAVY #142B49, CHỮ TRẮNG, LOGO CHUẨN MỚI */}
      <header className="sticky top-0 z-40 bg-[#0C4E80] text-white border-b border-white/15 shadow-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Brand theo ảnh tham chiếu: Không v0.2, Không nền trắng, Kích thước to rõ */}
          <div 
            onClick={() => setCurrentTab('home')}
            className="flex items-center cursor-pointer group py-1"
          >
            <img
              src="/logo-v3.png"
              alt="HoclamOnline.com - Tự học - Tự làm - Tự chủ"
              className="h-10 sm:h-12 md:h-13 w-auto object-contain transition-transform group-hover:scale-102"
            />
          </div>

          {/* Desktop Nav Links: Bỏ khung viền xung quanh & background, chỉ để text to hơn, màu trắng nổi bật, bấm vào tab nào chuyển màu vàng */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8">
            <button
              onClick={() => setCurrentTab('home')}
              className={`text-[15px] lg:text-base font-bold transition-colors cursor-pointer ${
                currentTab === 'home'
                  ? 'text-amber-400'
                  : 'text-white hover:text-amber-300'
              }`}
            >
              Trang Chủ
            </button>
            <button
              onClick={() => setCurrentTab('tools')}
              className={`text-[15px] lg:text-base font-bold transition-colors cursor-pointer ${
                currentTab === 'tools'
                  ? 'text-amber-400'
                  : 'text-white hover:text-amber-300'
              }`}
            >
              Công Cụ
            </button>
            <button
              onClick={() => setCurrentTab('courses')}
              className={`text-[15px] lg:text-base font-bold transition-colors cursor-pointer ${
                currentTab === 'courses'
                  ? 'text-amber-400'
                  : 'text-white hover:text-amber-300'
              }`}
            >
              Khóa Học
            </button>
            <button
              onClick={() => setCurrentTab('blog')}
              className={`text-[15px] lg:text-base font-bold transition-colors cursor-pointer ${
                currentTab === 'blog'
                  ? 'text-amber-400'
                  : 'text-white hover:text-amber-300'
              }`}
            >
              Tin Tức
            </button>
            <button
              onClick={() => setCurrentTab('community')}
              className={`text-[15px] lg:text-base font-bold transition-colors cursor-pointer ${
                currentTab === 'community'
                  ? 'text-amber-400'
                  : 'text-white hover:text-amber-300'
              }`}
            >
              Cộng Đồng
            </button>
          </nav>

          {/* NÚT ĐĂNG NHẬP CO NGẮN LẠI VỪA VỚI PHẦN CHỮ */}
          <div className="hidden lg:flex items-center">
            <button
              onClick={() => setLoginModalOpen(true)}
              className="flex items-center gap-1.5 bg-[#F28A24] hover:bg-[#d9771a] text-white px-3.5 py-1.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all hover:shadow-md cursor-pointer"
            >
              <User className="w-4 h-4" />
              <span>Đăng Nhập</span>
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setLoginModalOpen(true)}
              className="px-3 py-1.5 text-xs font-bold bg-[#F28A24] text-white rounded-xl flex items-center gap-1 shadow-sm cursor-pointer"
            >
              <User className="w-3.5 h-3.5" />
              <span>Đăng Nhập</span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-white/90 hover:bg-white/10 rounded-xl cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0C4E80] px-4 pt-3 pb-5 space-y-2 shadow-xl">
            <button
              onClick={() => { setCurrentTab('home'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                currentTab === 'home' ? 'text-amber-400 bg-white/10' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Trang Chủ
            </button>
            <button
              onClick={() => { setCurrentTab('tools'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                currentTab === 'tools' ? 'text-amber-400 bg-white/10' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Công Cụ
            </button>
            <button
              onClick={() => { setCurrentTab('courses'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                currentTab === 'courses' ? 'text-amber-400 bg-white/10' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Khóa Học
            </button>
            <button
              onClick={() => { setCurrentTab('blog'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                currentTab === 'blog' ? 'text-amber-400 bg-white/10' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Tin Tức
            </button>
            <button
              onClick={() => { setCurrentTab('community'); setMobileMenuOpen(false); }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm font-bold transition-colors ${
                currentTab === 'community' ? 'text-amber-400 bg-white/10' : 'text-white/90 hover:bg-white/10'
              }`}
            >
              Cộng Đồng
            </button>
          </div>
        )}
      </header>

      {/* ========================================================================= */}
      {/* 3. TRANG CHỦ                                                              */}
      {/* ========================================================================= */}
      {currentTab === 'home' && (
        <>
          {/* SECTION 1: HERO SECTION TƯƠNG TÁC LAI (HYBRID HERO) + MỤC TÌM KIẾM - NỀN TRẮNG KEM #FFF9F0 */}
          <section className="relative overflow-hidden pt-6 pb-12 lg:pt-8 lg:pb-14 bg-[#FFF9F0]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              {/* MÔ HÌNH HERO TƯƠNG TÁC LAI (HYBRID HERO): CỘT TRÁI TĨNH + CỘT PHẢI 3 SLIDE ĐỘNG */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center mb-16">
                
                {/* Left Column: Text + Nhãn Công Nghệ VinBus + 2 Nút Bấm Cam #F28A24 */}
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  
                  {/* Nhãn tag công nghệ nhỏ Xanh Neon / Mint (#00D26A) học từ VinBus */}
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-[#00D26A]/40 text-[#059669] text-xs sm:text-sm font-bold tracking-wide shadow-2xs">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D26A] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00D26A]"></span>
                    </span>
                    <span>🤖 AGENTIC AI 2026 • ĐỘI NGŨ NHÂN SỰ SỐ CHI PHÍ 0Đ</span>
                  </div>

                  {/* Tiêu đề chính */}
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0C4E80] tracking-tight leading-[1.24]">
                    Tự Động Hóa Quy Trình & <span className="text-[#F28A24]">X3 Doanh Số</span> Với Đội Ngũ AI Agent
                  </h1>

                  {/* Vạch gạch gradient trang trí dưới tiêu đề (giống phong cách vạch xanh VinBus) */}
                  <div className="flex items-center gap-2 pt-0.5 justify-center lg:justify-start">
                    <div className="w-16 sm:w-24 h-1.5 rounded-full bg-gradient-to-r from-[#00D26A] via-[#10B981] to-[#F28A24]" />
                    <div className="w-3.5 h-1.5 rounded-full bg-[#F28A24]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-[#142B49]" />
                  </div>

                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
                    Biến AI thành đội ngũ nhân sự số tự động: Từ quét từ khóa, sản xuất video ngắn triệu view đến vận hành phễu bán hàng 24/7 — hoàn toàn không cần biết code.
                  </p>

                  {/* 2 Nút Bấm: Nhận ebook quy trình xây kênh & Xem Khóa Học */}
                  <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                    <button
                      onClick={() => {
                        const el = document.getElementById('lead-magnet-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white px-7 py-3.5 rounded-xl font-semibold text-base shadow-md transition-all hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Download className="w-5 h-5" />
                      <span>Nhận Ebook Quy Trình</span>
                    </button>

                    <button
                      onClick={() => {
                        const el = document.getElementById('ai-agent-team-section');
                        el?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 bg-transparent hover:bg-[#F28A24] text-[#F28A24] hover:text-white border-2 border-[#F28A24] px-7 py-3.5 rounded-xl font-semibold text-base transition-all hover:shadow-md cursor-pointer"
                    >
                      <span>Khám Phá Đội Ngũ AI Agent</span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Cam kết thực tế */}
                  <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 pt-2 text-xs text-slate-600 font-medium">
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Tự học - Tự làm - Tự chủ</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Cầm tay chỉ việc 100%</span>
                    <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> Ra kết quả ngay tuần đầu</span>
                  </div>
                </div>

                {/* Right Column: CỤM SLIDER TƯƠNG TÁC 3 SLIDE VỚI BADGE CÔNG NGHỆ (HYBRID CAROUSEL) */}
                <div className="lg:col-span-5 relative">
                  <div 
                    className="relative mx-auto max-w-lg lg:max-w-none group"
                    onMouseEnter={() => setIsHeroHovered(true)}
                    onMouseLeave={() => setIsHeroHovered(false)}
                  >
                    {/* Khung ảnh công nghệ bo góc 24px với bóng đổ sâu */}
                    <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#142B49] aspect-4/3 sm:aspect-16/11 lg:aspect-4/3">
                      
                      {/* Render các slide với hiệu ứng chuyển đổi mượt mà */}
                      {HERO_SLIDES.map((slide, idx) => {
                        const isActive = heroSlide === idx;
                        return (
                          <div
                            key={slide.id}
                            className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                              isActive ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-105 pointer-events-none z-0'
                            }`}
                          >
                            {/* Ảnh nền slide thực tế */}
                            <img
                              src={slide.image}
                              alt={slide.title}
                              className="w-full h-full object-cover"
                            />

                            {/* Lớp phủ gradient chuyển mượt từ đen/navy ở đáy */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#142B49] via-[#142B49]/60 to-black/25" />

                            {/* Badge Top-Left: Tag AI & Badge nổi bật */}
                            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                              <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider bg-slate-950/80 backdrop-blur-md text-[#00D26A] border border-[#00D26A]/50 flex items-center gap-1.5 shadow-md">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#00D26A] animate-pulse" />
                                {slide.tag}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-[#00D26A] text-slate-950 uppercase shadow-sm">
                                {slide.tagBadge}
                              </span>
                            </div>

                            {/* Badge Top-Right: Metric nổi bật (Glassmorphism) */}
                            <div className="absolute top-4 right-4 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-xl border border-white/60 flex items-center gap-2.5 animate-in fade-in zoom-in-95">
                              <span className="text-xl">{slide.metricBadge.icon}</span>
                              <div>
                                <div className="text-xs font-black text-[#0C4E80] leading-tight">{slide.metricBadge.text}</div>
                                <div className="text-[10px] text-slate-500 font-medium">{slide.metricBadge.sub}</div>
                              </div>
                            </div>

                            {/* Nội dung Text chính ở chân Slide */}
                            <div className="absolute bottom-16 left-4 right-4 z-20 space-y-1.5 text-white">
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/15 backdrop-blur-md text-[11px] font-bold text-amber-300 border border-white/20">
                                <span>{slide.highlightPill.icon}</span>
                                <span>{slide.highlightPill.text}</span>
                              </div>

                              <h3 className="text-lg sm:text-xl font-black text-white leading-snug drop-shadow-md">
                                {slide.title}
                              </h3>

                              <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed font-normal">
                                {slide.desc}
                              </p>
                            </div>
                          </div>
                        );
                      })}

                      {/* BỘ ĐIỀU KHIỂN CHUYỂN SLIDE (STYLE TAB SỐ 01 02 03 VINBUS + MŨI TÊN) */}
                      <div className="absolute bottom-3 left-4 right-4 z-30 flex items-center justify-between pt-2.5 border-t border-white/15">
                        
                        {/* 3 Tab số: 01, 02, 03 */}
                        <div className="flex items-center gap-2">
                          {HERO_SLIDES.map((slide, idx) => {
                            const isActive = heroSlide === idx;
                            return (
                              <button
                                key={slide.id}
                                onClick={() => setHeroSlide(idx)}
                                className={`group flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                  isActive
                                    ? 'bg-[#00D26A] text-slate-950 shadow-md scale-105'
                                    : 'bg-white/20 hover:bg-white/30 text-white/90 backdrop-blur-xs'
                                }`}
                              >
                                <span>0{idx + 1}</span>
                                {isActive && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* 2 Nút Prev / Next mũi tên */}
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setHeroSlide((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                            title="Slide trước"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setHeroSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                            className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center backdrop-blur-md transition-all active:scale-95 cursor-pointer"
                            title="Slide kế tiếp"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>

                      </div>

                    </div>
                  </div>
                </div>

              </div>

              {/* MỤC TÌM KIẾM THEO ĐÚNG YÊU CẦU MỚI */}
              <div className="pt-10 border-t border-orange-200/60 text-center max-w-4xl mx-auto">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] mb-2 tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Hôm nay bạn muốn học gì?
                </h2>
                
                {/* Vạch gradient trang trí dưới tiêu đề */}
                <div className="w-12 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24] mx-auto mb-6" />

                <div className="relative flex items-center bg-white rounded-xl shadow-sm border border-[#0C4E80]/30 overflow-hidden p-1 max-w-md mx-auto focus-within:border-[#0C4E80] transition-all">
                  <input
                    type="text"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    placeholder="Nhập từ khoá bạn muốn tìm..."
                    className="flex-1 px-3.5 py-1.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (searchKeyword.trim()) {
                        setCurrentTab('courses');
                      }
                    }}
                    className="bg-[#0C4E80] hover:bg-[#093d65] text-white font-medium px-3.5 py-1.5 rounded-lg text-xs sm:text-sm border border-[#0C4E80] transition-all shadow-xs cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Tìm kiếm
                  </button>
                </div>

                {/* Danh sách từ khóa tìm nhiều nhất: Đã đổi sang 4 từ khóa mới & Chữ màu cam + Badge HOT TRENDING */}
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-5 text-xs sm:text-sm text-slate-600 font-medium">
                  <span className="font-bold text-[#0C4E80]">Tìm nhiều nhất:</span>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Quy trình Xây kênh
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Tạo video từ ảnh
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Edit video tự động
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Tạo landing page
                  </button>
                  <button onClick={() => setCurrentTab('courses')} className="text-[#F28A24] hover:underline font-semibold cursor-pointer">
                    Affiliate marketing
                  </button>
                </div>

              </div>

            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION MỚI (HỌC TỪ GITIHO): NỖI ĐAU THỰC TẾ CỦA CHỦ SHOP & DOANH NGHIỆP  */}
          {/* ========================================================================= */}
          <section className="pt-10 pb-16 bg-[#FFF8F6] relative overflow-hidden border-b border-orange-100/60">
            {/* Ambient light glow */}
            <div className="absolute top-0 right-1/4 w-80 h-80 bg-red-100/40 rounded-full blur-3xl pointer-events-none" />
            
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="text-center max-w-4xl lg:max-w-5xl mx-auto mb-12">
                {/* Viền khung màu đỏ, icon tam giác cảnh báo AlertTriangle theo đúng yêu cầu */}
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 border-2 border-red-500 text-red-600 text-xs font-bold uppercase tracking-wider mb-3 shadow-xs">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span>Thực Trạng Doanh Nghiệp &amp; Chủ Shop 2026</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Bạn Có Đang Gặp Những Vấn Đề Này?
                </h2>
                <div className="w-16 h-1 rounded-full bg-gradient-to-r from-rose-500 to-[#F28A24] mx-auto mt-2 mb-3" />
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
                  Nếu bạn nhận ra chính mình trong bất kỳ tình huống nào dưới đây, giải pháp AI Agent này được thiết kế dành riêng cho bạn.
                </p>
              </div>

              {/* LƯỚI 4 NỖI ĐAU THỰC TẾ VỚI ẢNH ĐIỆN ẢNH CHÂN THỰC TRẺ TRUNG, CẢM XÚC MẠNH */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* NỖI ĐAU 1 */}
                <div className="rounded-3xl bg-white border border-rose-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                  <div className="relative h-44 sm:h-48 overflow-hidden">
                    <img
                      src="/images/pain-ref-1.jpg"
                      alt="Dùng AI rồi nhưng vẫn phải tự làm"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 bg-red-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      Vấn Đề 01
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 text-center space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Tiêu đề chữ màu xanh cùng màu tiêu đề session #0C4E80 */}
                      <h3 className="font-bold text-[#0C4E80] text-base sm:text-lg leading-snug mb-2">
                        Dùng AI rồi nhưng vẫn phải tự làm?
                      </h3>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                        Hỏi AI → Copy nội dung → Chỉnh sửa → Xuất file → Lặp lại mỗi ngày. Quy trình này tốn thời gian và không tự động.
                      </p>
                    </div>
                    {/* Chữ màu cam năng lượng theo đúng yêu cầu */}
                    <div className="pt-3 border-t border-slate-100 text-xs font-bold text-[#F28A24]">
                      Tốn thời gian gấp đôi
                    </div>
                  </div>
                </div>

                {/* NỖI ĐAU 2 */}
                <div className="rounded-3xl bg-white border border-rose-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                  <div className="relative h-44 sm:h-48 overflow-hidden">
                    <img
                      src="/images/pain-ref-2.jpg"
                      alt="Làm cả ngày vẫn không hết việc"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 bg-red-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      Vấn Đề 02
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 text-center space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Tiêu đề chữ màu xanh cùng màu tiêu đề session #0C4E80 */}
                      <h3 className="font-bold text-[#0C4E80] text-base sm:text-lg leading-snug mb-2">
                        Làm cả ngày vẫn không hết việc?
                      </h3>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                        Email, báo cáo, Excel, PowerPoint, họp hành, tổng hợp dữ liệu. Bạn đuối sức với khối lượng công việc văn phòng.
                      </p>
                    </div>
                    {/* Chữ màu cam năng lượng theo đúng yêu cầu */}
                    <div className="pt-3 border-t border-slate-100 text-xs font-bold text-[#F28A24]">
                      Kiệt sức, không thể mở rộng
                    </div>
                  </div>
                </div>

                {/* NỖI ĐAU 3 */}
                <div className="rounded-3xl bg-white border border-rose-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                  <div className="relative h-44 sm:h-48 overflow-hidden">
                    <img
                      src="/images/pain-ref-3.jpg"
                      alt="Muốn tự động hóa nhưng sợ code phức tạp"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 bg-red-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      Vấn Đề 03
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 text-center space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Tiêu đề chữ màu xanh cùng màu tiêu đề session #0C4E80 */}
                      <h3 className="font-bold text-[#0C4E80] text-base sm:text-lg leading-snug mb-2">
                        Muốn tự động hóa nhưng sợ code phức tạp?
                      </h3>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                        Không biết code, không có IT, không biết bắt đầu từ đâu. Công cụ automation phức tạp không dành cho bạn.
                      </p>
                    </div>
                    {/* Chữ màu cam năng lượng theo đúng yêu cầu */}
                    <div className="pt-3 border-t border-slate-100 text-xs font-bold text-[#F28A24]">
                      Rào cản công nghệ
                    </div>
                  </div>
                </div>

                {/* NỖI ĐAU 4 */}
                <div className="rounded-3xl bg-white border border-rose-100 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden group">
                  <div className="relative h-44 sm:h-48 overflow-hidden">
                    <img
                      src="/images/pain-ref-4.jpg"
                      alt="AI trả lời hay nhưng kết quả không dùng được"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 bg-red-600/90 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                      Vấn Đề 04
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 text-center space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Tiêu đề chữ màu xanh cùng màu tiêu đề session #0C4E80 */}
                      <h3 className="font-bold text-[#0C4E80] text-base sm:text-lg leading-snug mb-2">
                        AI trả lời hay nhưng kết quả không dùng được?
                      </h3>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                        Sai format, sai quy chuẩn doanh nghiệp, phải làm lại từ đầu. Output của AI chưa đạt tiêu chuẩn công việc thực tế.
                      </p>
                    </div>
                    {/* Chữ màu cam năng lượng theo đúng yêu cầu */}
                    <div className="pt-3 border-t border-slate-100 text-xs font-bold text-[#F28A24]">
                      Lãng phí thời gian sửa lỗi
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION MỚI (HỌC TỪ GITIHO): SỰ KHÁC BIỆT AI CŨ 2025 VS AGENTIC AI 2026   */}
          {/* ========================================================================= */}
          <section className="pt-10 pb-16 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="text-center max-w-4xl lg:max-w-5xl mx-auto mb-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F28A24] text-xs font-bold uppercase tracking-wider mb-3">
                  <Workflow className="w-4 h-4 text-[#F28A24]" />
                  <span>Bước Nhảy Vọt Công Nghệ 2026</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Đây Là Sự Khác Biệt Giữa AI 2025 Và AI 2026
                </h2>
                <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24] mx-auto mt-2 mb-3" />
                <p className="text-slate-600 text-sm sm:text-base font-normal">
                  Agentic AI thay đổi hoàn toàn cách bạn vận hành kinh doanh và sản xuất nội dung trên Internet.
                </p>
              </div>

              {/* Bảng so sánh 2 cột trực quan (Chuẩn phong cách Gitiho) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
                
                {/* CỘT 1: AI CŨ 2025 (Hỏi - Đáp) */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white/90 border-2 border-slate-200/80 shadow-sm space-y-6">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <span className="text-[11px] font-black tracking-wider text-slate-400 uppercase">Thế Hệ Cũ</span>
                      <h3 className="text-xl font-black text-slate-700">AI 2025 (Hỏi - Đáp)</h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                      Tốn 90% Sức Người
                    </span>
                  </div>

                  <ul className="space-y-4 text-xs sm:text-sm text-slate-600">
                    <li className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <span><strong>Chỉ trả lời văn bản:</strong> Người dùng phải tự nghĩ câu lệnh prompt, tự sửa câu chữ, tự copy qua ứng dụng khác.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <span><strong>Rời rạc từng công đoạn:</strong> Dùng ChatGPT viết chữ, Midjourney làm ảnh, CapCut tự cắt ghép, mọi khâu đều thủ công.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <span><strong>Không có tính kết nối:</strong> Không thể tự động đọc dữ liệu đơn hàng, không tự gửi video đến khách, không tự chốt đơn.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      <span><strong>Dừng lại khi bạn ngủ:</strong> Khi bạn tắt máy tính đi ngủ, toàn bộ cỗ máy dừng hoạt động, không sinh ra doanh số.</span>
                    </li>
                  </ul>
                </div>

                {/* CỘT 2: AGENTIC AI 2026 (Giao việc - Tự động thực thi) */}
                <div className="p-7 sm:p-9 rounded-3xl bg-white border-2 border-[#00D26A] shadow-xl shadow-emerald-950/5 space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-[#00D26A] text-slate-950 text-[10px] font-black uppercase px-4 py-1 rounded-bl-xl tracking-wider">
                    Khuyên Dùng 2026
                  </div>

                  <div className="flex items-center justify-between pb-4 border-b border-emerald-50">
                    <div>
                      <span className="text-[11px] font-black tracking-wider text-[#00D26A] uppercase">Thế Hệ Mới</span>
                      <h3 className="text-xl font-black text-[#0C4E80]">AGENTIC AI (Giao - Thực Thi)</h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-[#00D26A] border border-[#00D26A]/30">
                      Tự Động 100%
                    </span>
                  </div>

                  <ul className="space-y-4 text-xs sm:text-sm text-slate-700 font-medium">
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>Giao 1 mục tiêu duy nhất:</strong> Chỉ cần giao "Xây kênh chuẩn SEO ngành thời trang", đội ngũ Agent tự động phân việc và làm.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>Tự phối hợp đa nhiệm vụ:</strong> Agent nghiên cứu quét từ khóa ➔ Agent viết kịch bản ➔ Agent render video ➔ Agent lên lịch đăng.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>Tự động xuất ra thành phẩm:</strong> Cho ra file MP4 hoàn chỉnh 1080x1920 có phụ đề karaoke, giọng đọc AI và thumbnail chuẩn SEO.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span><strong>Vận hành 24/7 với chi phí 0đ:</strong> Cỗ máy chạy liên tục, tự động phản hồi khách hàng và chốt đơn ngay cả khi bạn đang ngủ!</span>
                    </li>
                  </ul>
                </div>

              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION ĐẶC BIỆT: MÔ HÌNH ĐỘI NGŨ AI AGENT TỰ ĐỘNG VỚI CHI PHÍ 0Đ         */}
          {/* ========================================================================= */}
          <section id="ai-agent-team-section" className="pt-10 pb-16 bg-[#FFF9F0] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="text-center max-w-4xl lg:max-w-5xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F28A24] text-xs font-bold uppercase tracking-wider mb-3">
                  <Bot className="w-4 h-4 text-[#F28A24]" />
                  <span>Điểm Đặc Biệt Duy Nhất Tại Học Làm Online</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Xây Dựng Đội Ngũ AI Agent Thay Thế Cả Một Phòng Ban
                </h2>
                <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24] mx-auto mt-2 mb-3" />
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
                  Sở hữu 4 trợ lý AI Agent chuyên biệt hoạt động nhịp nhàng, giúp bạn X3 doanh số mà không tốn 1 đồng quỹ lương hàng tháng.
                </p>
              </div>

              {/* LƯỚI 4 AGENT CHUYÊN BIỆT: BO GÓC CAM ĐÁNH SỐ THỨ TỰ, BỎ NHÃN LƯƠNG 0Đ, CỠ CHỮ THỐNG NHẤT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                
                {/* AGENT 1: Researcher Agent */}
                <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative">
                  <div className="relative h-36 sm:h-40 overflow-hidden">
                    <img
                      src="/images/agent-1-researcher.jpg"
                      alt="Researcher Agent - Nghiên Cứu Xu Hướng"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {/* Bo góc màu cam trên đỉnh và đánh số thứ tự */}
                    <div className="absolute top-0 left-0 bg-[#F28A24] text-white font-black text-xs sm:text-sm px-3.5 py-1 rounded-tl-2xl rounded-br-2xl shadow-md z-10 tracking-wider">
                      01
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3 text-center">
                    <div>
                      <h3 className="text-lg font-bold text-[#0C4E80] leading-snug">
                        Researcher Agent
                      </h3>
                      <p className="text-xs text-[#F28A24] font-semibold mt-0.5">Nghiên Cứu &amp; Quét Xu Hướng</p>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal mt-2.5">
                        Tự động phân tích xu hướng TikTok, tìm từ khóa ngách và giải mã video triệu view của đối thủ trong 30 giây.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
                      <span>Tốc độ: <strong>30s/báo cáo</strong></span>
                      <span className="text-emerald-600 font-bold">Tự động 100%</span>
                    </div>
                  </div>
                </div>

                {/* AGENT 2: Copywriter Agent */}
                <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative">
                  <div className="relative h-36 sm:h-40 overflow-hidden">
                    <img
                      src="/images/agent-2-copywriter.jpg"
                      alt="Copywriter Agent - Biên Kịch Triệu View"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {/* Bo góc màu cam trên đỉnh và đánh số thứ tự */}
                    <div className="absolute top-0 left-0 bg-[#F28A24] text-white font-black text-xs sm:text-sm px-3.5 py-1 rounded-tl-2xl rounded-br-2xl shadow-md z-10 tracking-wider">
                      02
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3 text-center">
                    <div>
                      <h3 className="text-lg font-bold text-[#0C4E80] leading-snug">
                        Copywriter Agent
                      </h3>
                      <p className="text-xs text-[#F28A24] font-semibold mt-0.5">Biên Kịch Video Triệu View</p>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal mt-2.5">
                        Soạn kịch bản chuẩn hook 3s giữ chân người xem, dẫn dắt cảm xúc và kích hoạt tỷ lệ chốt đơn tự nhiên.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
                      <span>Tốc độ: <strong>15s/kịch bản</strong></span>
                      <span className="text-emerald-600 font-bold">Chuẩn SEO</span>
                    </div>
                  </div>
                </div>

                {/* AGENT 3: Producer Agent */}
                <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative">
                  <div className="relative h-36 sm:h-40 overflow-hidden">
                    <img
                      src="/images/agent-3-producer.jpg"
                      alt="Producer Agent - Dựng Video Ngắn"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {/* Bo góc màu cam trên đỉnh và đánh số thứ tự */}
                    <div className="absolute top-0 left-0 bg-[#F28A24] text-white font-black text-xs sm:text-sm px-3.5 py-1 rounded-tl-2xl rounded-br-2xl shadow-md z-10 tracking-wider">
                      03
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3 text-center">
                    <div>
                      <h3 className="text-lg font-bold text-[#0C4E80] leading-snug">
                        Producer Agent
                      </h3>
                      <p className="text-xs text-[#F28A24] font-semibold mt-0.5">Dựng Video Ngắn Tự Động</p>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal mt-2.5">
                        Ghép ảnh, lồng giọng đọc AI tiếng Việt cảm xúc, chèn phụ đề karaoke phát sáng và xuất file MP4 sắc nét.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
                      <span>Tốc độ: <strong>60s/video</strong></span>
                      <span className="text-emerald-600 font-bold">Không cần lộ mặt</span>
                    </div>
                  </div>
                </div>

                {/* AGENT 4: Sales Funnel Agent (Ảnh người Việt / tư vấn số hoá) */}
                <div className="rounded-3xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between overflow-hidden group relative">
                  <div className="relative h-36 sm:h-40 overflow-hidden">
                    <img
                      src="/images/agent-4-sales.jpg"
                      alt="Sales Funnel Agent - Chăm Sóc &amp; Chốt Đơn"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    {/* Bo góc màu cam trên đỉnh và đánh số thứ tự */}
                    <div className="absolute top-0 left-0 bg-[#F28A24] text-white font-black text-xs sm:text-sm px-3.5 py-1 rounded-tl-2xl rounded-br-2xl shadow-md z-10 tracking-wider">
                      04
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3 text-center">
                    <div>
                      <h3 className="text-lg font-bold text-[#0C4E80] leading-snug">
                        Sales Funnel Agent
                      </h3>
                      <p className="text-xs text-[#F28A24] font-semibold mt-0.5">Chăm Sóc &amp; Chốt Đơn 24/7</p>
                      <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal mt-2.5">
                        Tự động phản hồi tin nhắn 24/7, dẫn dắt khách vào phễu và tạo mã QR ngân hàng thanh toán tức thì.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-4 text-xs text-slate-500">
                      <span>Hoạt động: <strong>24/7/365</strong></span>
                      <span className="text-emerald-600 font-bold">Tự động thu tiền</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* BẢNG SO SÁNH HIỆU QUẢ: TIÊU ĐỀ BẰNG CÁC MỤC KHÁC, CỘT 18PX, NỘI DUNG 15PX */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-lg max-w-4xl mx-auto overflow-x-auto">
                <div className="text-center mb-8">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                    Bảng So Sánh: Nhân Sự Truyền Thống vs Đội Ngũ AI Agent
                  </h3>
                  <p className="text-[15px] sm:text-base text-slate-500 mt-2">
                    Con số thực tế chứng minh lý do bạn nên sở hữu hệ thống AI Agent ngay hôm nay
                  </p>
                </div>

                <table className="w-full text-left text-[15px] sm:text-base">
                  <thead>
                    <tr className="border-b-2 border-slate-200 text-base sm:text-lg font-bold text-[#0C4E80]">
                      <th className="pb-4 text-base sm:text-lg font-bold text-[#0C4E80]">Tiêu Chí So Sánh</th>
                      <th className="pb-4 text-base sm:text-lg font-bold text-rose-600">Thuê Nhân Sự Truyền Thống</th>
                      <th className="pb-4 text-base sm:text-lg font-bold text-[#059669]">Đội Ngũ AI Agent (Học Làm Online)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                    <tr>
                      <td className="py-3.5 text-[15px] sm:text-base font-bold text-slate-900">Chi phí quỹ lương</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-rose-600 font-semibold">15 – 30 triệu / tháng</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-[#059669] font-bold flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" /> 0đ vĩnh viễn
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 text-[15px] sm:text-base font-bold text-slate-900">Thời gian làm việc</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-slate-700 font-normal leading-relaxed">8 tiếng/ngày (nghỉ thứ 7, CN)</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-[#059669] font-bold flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" /> 24/7/365 không mệt mỏi
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 text-[15px] sm:text-base font-bold text-slate-900">Tốc độ sản xuất video</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-slate-700 font-normal leading-relaxed">1 – 2 ngày cho 1 video</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-[#059669] font-bold flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" /> 60 giây / 1 video hoàn chỉnh
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 text-[15px] sm:text-base font-bold text-slate-900">Khả năng mở rộng (Scale)</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-slate-700 font-normal leading-relaxed">Cần tuyển thêm &amp; đào tạo lại từ đầu</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-[#059669] font-bold flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Nhân bản x3, x5 với 1 click
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3.5 text-[15px] sm:text-base font-bold text-slate-900">Yêu cầu kỹ thuật</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-slate-700 font-normal leading-relaxed">Cần quản lý, chấm công, giám sát</td>
                      <td className="py-3.5 text-[15px] sm:text-base text-[#059669] font-bold flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" /> Không cần code, chỉ bấm chạy
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>
          </section>

          {/* SECTION 5: ĐỐI TƯỢNG PHÙ HỢP - NỀN XANH NHẠT #EAF2F8 */}
          <section className="pt-8 pb-14 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-4xl mx-auto mb-8">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Nền Tảng Này Dành Cho Ai?
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto mt-2">
                  Lộ trình thực chiến được thiết kế tinh gọn để bạn áp dụng và ra kết quả ngay.
                </p>
              </div>

              {/* 3 Mục: BỎ ICON, THAY VÀO ĐỂ HÌNH ẢNH CHÂN THỰC MINH HỌA */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                
                {/* 1. Người kinh doanh online */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-5 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&w=700&q=80"
                        alt="Người kinh doanh online"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C4E80] mb-2 group-hover:text-[#F28A24] transition-colors">
                      1. Người Kinh Doanh Online
                    </h3>
                    <p className="text-[15px] text-slate-700 leading-relaxed font-normal mb-4">
                      Chủ shop Facebook, Shopee, TikTok Shop muốn tự sản xuất video review, livestream và bài viết bán hàng hàng ngày mà không mất chi phí thuê media đắt đỏ.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium pt-3 border-t border-slate-100">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Tự động hóa nội dung 30 ngày</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Tăng lượng đơn tự nhiên không phụ thuộc ads</li>
                  </ul>
                </div>

                {/* 2. Kiếm thêm thu nhập */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-5 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80"
                        alt="Kiếm thêm thu nhập"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C4E80] mb-2 group-hover:text-[#F28A24] transition-colors">
                      2. Muốn Kiếm Thêm Thu Nhập
                    </h3>
                    <p className="text-[15px] text-slate-700 leading-relaxed font-normal mb-4">
                      Nhân viên văn phòng, mẹ bỉm sữa, sinh viên muốn làm nghề <strong>AI Freelancer</strong>: Nhận làm video, viết kịch bản, làm ảnh quảng cáo tại nhà với thu nhập 10-25tr/tháng.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium pt-3 border-t border-slate-100">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Có thêm nghề tay trái ổn định</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Chỉ cần máy tính & kết nối internet</li>
                  </ul>
                </div>

                {/* 3. Xây nhân hiệu */}
                <div className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-5 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80"
                        alt="Xây dựng nhân hiệu"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C4E80] mb-2 group-hover:text-[#F28A24] transition-colors">
                      3. Xây Dựng Nhân Hiệu
                    </h3>
                    <p className="text-[15px] text-slate-700 leading-relaxed font-normal mb-4">
                      Chuyên gia, diễn giả, quản lý muốn biến câu chuyện và năng lực thành thương hiệu cá nhân uy tín đa kênh, thu hút học viên, đối tác và khách hàng chất lượng cao.
                    </p>
                  </div>
                  <ul className="text-xs text-slate-500 space-y-2 font-medium pt-3 border-t border-slate-100">
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Định vị chuyên gia trong ngành</li>
                    <li className="flex items-center gap-1.5"><Check className="w-4 h-4 text-emerald-500" /> Bán sản phẩm giá cao dễ dàng</li>
                  </ul>
                </div>

              </div>
            </div>
          </section>

          {/* SECTION 3: MỤC "CÔNG CỤ MIỄN PHÍ" - NỀN TRẮNG KEM #FFF9F0 */}
          <section className="pt-8 pb-14 bg-[#FFF9F0] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="text-center max-w-4xl mx-auto mb-8">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Kho Công Cụ AI Miễn Phí
                </h2>
                <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal max-w-2xl mx-auto mt-2">
                  Bộ {allAvailableTools.length} công cụ chọn lọc giúp bạn tự động hóa công việc mỗi ngày.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                  <button
                    onClick={() => {
                      setCurrentTab('tools');
                      setIsCreateToolModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-full text-xs sm:text-sm shadow-md transition-all hover:scale-105 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Tạo Công Cụ AI Của Riêng Bạn
                  </button>
                  <button
                    onClick={() => setCurrentTab('tools')}
                    className="inline-flex items-center gap-2 bg-[#0C4E80] hover:bg-[#093d65] text-white font-bold px-5 py-2.5 rounded-full text-xs sm:text-sm shadow-md transition-all cursor-pointer"
                  >
                    Khám Phá Tất Cả Công Cụ <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 4 Card: MŨI TÊN LÊN PHÍA TRÊN BÊN CẠNH DÒNG TIÊU ĐỀ TÊN CÔNG CỤ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {HOMEPAGE_FREE_TOOLS.map((tool) => (
                  <div
                    key={tool.id}
                    onClick={() => {
                      const matchTool = ALL_TOOLS_CATALOG.find(t => t.id === tool.id) || ALL_TOOLS_CATALOG[0];
                      setActiveInteractiveTool(matchTool);
                    }}
                    className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer group hover:-translate-y-1 relative"
                  >
                    <div>
                      {/* Tiêu đề công cụ + Mũi tên nằm ngay phía trên bên cạnh */}
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-lg font-bold text-[#0C4E80] leading-snug group-hover:text-[#F28A24] transition-colors">
                          {tool.title}
                        </h3>
                        <div className="w-8 h-8 rounded-full bg-slate-100 group-hover:bg-[#F28A24] text-slate-600 group-hover:text-white flex items-center justify-center transition-colors shrink-0 shadow-2xs">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-1">
                        {tool.subtitle}
                      </p>
                    </div>

                    <div className="my-5 rounded-xl overflow-hidden aspect-square w-full shadow-md border border-slate-100 group-hover:scale-103 transition-transform duration-300 relative bg-slate-50 flex items-center justify-center">
                      {tool.id === 'remove-bg' && (
                        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                          <div 
                            className="absolute inset-0 opacity-40"
                            style={{
                              backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                              backgroundSize: '16px 16px',
                              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px'
                            }}
                          />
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
                        <div className="relative w-full h-full p-2.5 flex items-center justify-center bg-gradient-to-tr from-amber-200 via-rose-300 to-sky-300 overflow-hidden">
                          <div className="w-24 bg-white p-1 rounded-lg shadow-xl -rotate-6 space-y-1">
                            <img src="/images/tool-personal-color.jpg" alt="Photobooth 1" className="w-full h-9 object-cover rounded-xs" />
                            <img src="/images/pain-ref-2.jpg" alt="Photobooth 2" className="w-full h-9 object-cover rounded-xs" />
                            <img src="/images/pain-ref-4.jpg" alt="Photobooth 3" className="w-full h-9 object-cover rounded-xs" />
                          </div>
                        </div>
                      )}

                      {tool.id === 'personal-color' && (
                        <div className="relative w-full h-full flex items-center justify-center p-2 bg-gradient-to-br from-rose-50 to-indigo-50">
                          <img
                            src="/images/tool-personal-color.jpg"
                            alt="Màu cá nhân"
                            className="w-4/5 h-4/5 object-cover rounded-xl shadow-md rotate-2"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-2 text-right">
                      <span className="text-[11px] font-semibold text-[#F28A24] group-hover:underline">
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
                  className="px-8 py-3.5 rounded-xl bg-[#F28A24] hover:bg-[#d9771a] text-white text-sm font-semibold transition-all shadow-md hover:shadow-lg"
                >
                  Tất cả công cụ
                </button>
              </div>

            </div>
          </section>

          {/* SECTION 4: MỤC "KHÓA HỌC" - NỀN XANH NHẠT #EAF2F8 */}
          <section id="courses-section" className="pt-8 pb-14 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div className="max-w-4xl">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F28A24] text-xs font-bold uppercase tracking-wider mb-3">
                    <Sparkles className="w-4 h-4 text-[#F28A24]" />
                    <span>Khoá học thực chiến</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                    Khóa Học AI Thực Chiến Đột Phá Doanh Số
                  </h2>
                </div>

                <button
                  onClick={() => setCurrentTab('courses')}
                  className="self-start md:self-auto text-sm font-semibold text-[#F28A24] hover:text-[#d9771a] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span>Xem các khoá học</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* HÀNG TRÊN: KHÓA ĐẦU TIÊN LÀ QUY TRÌNH XÂY KÊNH CHUẨN SEO (BỎ ICON MIC) */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-sm hover:shadow-xl transition-all duration-300 mb-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  
                  {/* Ảnh minh họa phù hợp */}
                  <div className="lg:col-span-5">
                    <div className="rounded-xl overflow-hidden shadow-lg aspect-4/3 relative">
                      <img
                        src={COURSES_DATA[0].thumbnail}
                        alt={COURSES_DATA[0].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Nội dung khóa học chuẩn SEO */}
                  <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                    <span className="inline-block bg-orange-50 text-[#F28A24] font-semibold text-xs px-3 py-1 rounded-full border border-orange-200">
                      Khóa học thực chiến nổi bật nhất
                    </span>

                    <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight">
                      {COURSES_DATA[0].title}
                    </h3>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed font-normal">
                      {COURSES_DATA[0].shortDesc}
                    </p>

                    <div className="pt-2">
                      <button
                        onClick={() => setSelectedCourseForDetail(COURSES_DATA[0])}
                        className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white px-7 py-3 rounded-xl font-semibold text-sm shadow-md transition-all hover:shadow-lg"
                      >
                        <span>Vào khoá học</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>

              {/* HÀNG DƯỚI: 3 MỤC PHÍA DƯỚI (BỎ ICON, ĐỂ ẢNH MINH HỌA CHÂN THỰC) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Tiếp thị liên kết */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-4 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={COURSES_DATA[1].thumbnail}
                        alt={COURSES_DATA[1].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C4E80] mb-2 leading-snug group-hover:text-[#F28A24] transition-colors">
                      {COURSES_DATA[1].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal mb-5">
                      {COURSES_DATA[1].shortDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[1])}
                      className="text-sm font-semibold text-[#F28A24] hover:underline flex items-center gap-1.5"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2. Xây Dựng Đội Ngũ Trợ Lý AI Agent */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-4 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={COURSES_DATA[2].thumbnail}
                        alt={COURSES_DATA[2].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C4E80] mb-2 leading-snug group-hover:text-[#F28A24] transition-colors">
                      {COURSES_DATA[2].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal mb-5">
                      {COURSES_DATA[2].shortDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[2])}
                      className="text-sm font-semibold text-[#F28A24] hover:underline flex items-center gap-1.5"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 3. Sản phẩm số */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className="rounded-xl overflow-hidden aspect-video w-full mb-4 shadow-sm group-hover:scale-102 transition-transform duration-300">
                      <img
                        src={COURSES_DATA[3].thumbnail}
                        alt={COURSES_DATA[3].title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h3 className="text-lg font-bold text-[#0C4E80] mb-2 leading-snug group-hover:text-[#F28A24] transition-colors">
                      {COURSES_DATA[3].title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 leading-relaxed font-normal mb-5">
                      {COURSES_DATA[3].shortDesc}
                    </p>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => setSelectedCourseForDetail(COURSES_DATA[3])}
                      className="text-sm font-semibold text-[#F28A24] hover:underline flex items-center gap-1.5"
                    >
                      <span>Vào khoá học</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </section>

          {/* SECTION 5: LEAD MAGNET EBOOK - NỀN TRẮNG KEM #FFF9F0 */}
          <section id="lead-magnet-section" className="pt-8 pb-14 bg-[#FFF9F0] text-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="bg-[#0C4E80] border border-white/15 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center relative z-10">
                  
                  {/* CỘT TRÁI (7 CỘT): HỘP QUÀ NHỎ GỌN TRÊN TRÁI + TIÊU ĐỀ BÊN PHẢI + CHECKLIST BÊN DƯỚI */}
                  <div className="lg:col-span-7 space-y-6">
                    
                    {/* HÀNG TRÊN: Hộp quà nhỏ gọn ở góc trên bên trái, Tiêu đề Ebook ở phía bên phải */}
                    <div className="flex items-start sm:items-center gap-4 sm:gap-6">
                      <div className="relative shrink-0 w-20 h-20 sm:w-24 sm:h-24 p-2 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-xl flex items-center justify-center group">
                        <img
                          src="/gift-box-clean.png"
                          alt="Hộp Quà May Mắn Ebook Xây Kênh Chuẩn SEO"
                          className="w-full h-full object-contain filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)] group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute -bottom-2 bg-gradient-to-r from-[#F28A24] to-[#ea580c] text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
                          MIỄN PHÍ 100%
                        </span>
                      </div>

                      <div className="flex-1">
                        <span className="inline-block bg-orange-500/20 text-amber-300 font-bold text-xs px-3 py-1 rounded-full border border-orange-400/30 mb-2">
                          🎁 QUÀ TẶNG THỰC CHIẾN 2026
                        </span>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                          Ebook Quy Trình Xây Kênh<br />
                          <span className="text-amber-400">Thực Chiến Chuẩn SEO</span>
                        </h2>
                      </div>
                    </div>

                    {/* DÒNG MÔ TẢ NGẮN GỌN */}
                    <p className="text-[15px] sm:text-base text-white/90 leading-relaxed font-normal">
                      Toàn bộ quy trình từng bước làm chủ kênh video ngắn từ con số 0:
                    </p>

                    {/* CHECKLIST 5 Ý ĐÚNG YÊU CẦU */}
                    <div className="space-y-3 pt-1">
                      {[
                        'Cách tạo kênh chuẩn SEO',
                        'Chiến lược tìm kiếm từ khóa ngách',
                        'Công thức câu hook 3s mở đầu ấn tượng',
                        'Kịch bản nội dung chuyển đổi cao',
                        'Kỹ thuật tối ưu hóa thuật toán lên xu hướng',
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 text-white text-[15px] sm:text-base font-medium">
                          <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-400/40">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                    
                    {/* THÔNG SỐ FILE & LƯỢT TẢI */}
                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 pt-2 text-xs sm:text-sm text-white/80 font-medium">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-400" /> File PDF + Notion
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-400" /> Cập nhật 2026
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-amber-400" /> Hơn 1.840 lượt tải
                      </div>
                    </div>
                  </div>

                  {/* CỘT PHẢI (5 CỘT): FORM ĐĂNG KÝ NHẬN EBOOK TỨC THÌ */}
                  <div className="lg:col-span-5 bg-white text-slate-800 p-6 sm:p-8 rounded-3xl shadow-2xl border border-white/20">
                    {leadDownloaded ? (
                      <div className="text-center py-6 space-y-3">
                        <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <Check className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-bold text-[#0C4E80]">Gửi Ebook Thành Công!</h4>
                        <p className="text-sm text-slate-600 leading-relaxed font-normal">
                          Bộ tài liệu Ebook Quy Trình Xây Kênh Chuẩn SEO đã được gửi vào Zalo/Email của bạn.
                        </p>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setLeadDownloaded(true);
                        }}
                        className="space-y-3.5"
                      >
                        <h4 className="font-bold text-[#0C4E80] text-base">Điền thông tin để nhận Ebook tức thì:</h4>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Họ và tên của bạn</label>
                          <input
                            type="text"
                            required
                            placeholder="Ví dụ: Huệ Nguyễn"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F28A24]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại (Nhận qua Zalo)</label>
                          <input
                            type="tel"
                            required
                            value={leadPhone}
                            onChange={(e) => setLeadPhone(e.target.value)}
                            placeholder="0988xxxxxx"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F28A24]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Email nhận file PDF</label>
                          <input
                            type="email"
                            required
                            value={leadEmail}
                            onChange={(e) => setLeadEmail(e.target.value)}
                            placeholder="email@cuaban.com"
                            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#F28A24]"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-[#F28A24] hover:bg-[#d9771a] text-white font-semibold py-3 rounded-xl text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer mt-1"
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

          {/* SECTION 6: TIN TỨC & BÀI VIẾT - NỀN XANH NHẠT #EAF2F8 */}
          <section className="pt-8 pb-14 bg-[#EAF2F8] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              
              {/* Tiêu đề căn giữa đồng nhất */}
              <div className="text-center max-w-4xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F28A24] text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4 text-[#F28A24]" />
                  <span>Góc Chia Sẻ Thực Chiến</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Tin Tức, Case Study & Kiến Thức AI
                </h2>
                <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed font-normal max-w-4xl mx-auto mt-2 whitespace-normal sm:whitespace-nowrap">
                  Cập nhật các mẹo dùng AI, case study tạo doanh số thực tế và tư duy xây dựng nhân hiệu số.
                </p>
              </div>

              {/* Lưới 3 bài viết */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {BLOG_POSTS.map((post) => (
                  <article
                    key={post.id}
                    onClick={() => setCurrentTab('blog')}
                    className="group cursor-pointer rounded-2xl overflow-hidden border border-slate-200/80 hover:shadow-xl transition-all duration-300 flex flex-col bg-white"
                  >
                    <div className="relative h-48 overflow-hidden">
                      <img
                        src={post.image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      {/* Nhãn tag chuyên mục dạng pill viền cam giống Góc chia sẻ thực chiến */}
                      <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-md text-[#F28A24] border border-orange-200 text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                        {post.category}
                      </span>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        {/* Đã bỏ thời gian và số phút đọc theo yêu cầu */}
                        <h3 className="font-bold text-[#0C4E80] text-base group-hover:text-[#F28A24] transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-[15px] text-slate-700 mt-2 line-clamp-3 leading-relaxed font-normal">
                          {post.summary}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#F28A24]">
                        <span>Đọc tiếp →</span>
                        <span className="text-slate-400 font-normal">{post.views} lượt xem</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Nút Xem tất cả bài viết */}
              <div className="text-center mt-12">
                <button
                  onClick={() => setCurrentTab('blog')}
                  className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-[#d9771a] text-white font-semibold px-8 py-3.5 rounded-xl text-sm shadow-md transition-all hover:shadow-lg cursor-pointer"
                >
                  <span>Xem tất cả bài viết</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </section>

          {/* SECTION 7: VỀ HUỆ NGUYỄN - ẢNH RÕ NÉT 100% KHÔNG MỜ, BỎ ICON BÓNG ĐÈN/TÊN LỬA/BIỂU ĐỒ, CHỮ 15PX */}
          <section className="pt-8 pb-14 bg-[#FFF9F0] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="relative rounded-3xl bg-white border border-orange-200/80 shadow-xl overflow-hidden flex flex-col lg:flex-row items-center">
                
                {/* Khối Text & Thông Điệp Bên Trái */}
                <div className="flex-1 p-7 sm:p-10 lg:p-12 space-y-5 text-center lg:text-left">
                  
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-orange-50 border border-orange-200 text-[#F28A24] text-xs font-bold shadow-2xs">
                    <Sparkles className="w-4 h-4 text-[#F28A24]" />
                    <span>Người Đồng Hành Cùng Bạn</span>
                  </div>

                  {/* Tiêu đề 2 dòng, cỡ chữ bằng các mục tiêu đề chính */}
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight leading-snug">
                    Tôi là <span className="text-[#F28A24]">Huệ Nguyễn</span>,<br />
                    tôi là &ldquo;bộ não&rdquo; phía sau website này!
                  </h2>

                  {/* Vạch gradient trang trí */}
                  <div className="flex items-center gap-2 justify-center lg:justify-start">
                    <div className="w-14 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24]" />
                    <div className="w-2.5 h-1 rounded-full bg-[#F28A24]" />
                  </div>

                  <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                    Năm 2023 tôi rời môi trường công sở, từ bỏ công việc kĩ sư kiểm thử phần mềm tại tập đoàn hàng đầu Việt Nam, để theo đuổi ước mơ tự chủ, tự do.
                  </p>

                  <p className="text-[15px] sm:text-base text-slate-700 leading-relaxed font-normal">
                    Với mong muốn xây dựng nên cỗ máy Marketing Automation (Tự động hóa tiếp thị), tôi đã không ngừng học hỏi và nghiên cứu, tôi lập nên website <a href="https://hoclamonline.com" target="_blank" rel="noopener noreferrer" className="text-[#0C4E80] font-bold underline decoration-amber-400 hover:text-[#F28A24] transition-colors">hoclamonline.com</a> với mong muốn chia sẻ về hành trình này hi vọng sẽ hữu ích với ai đang vận hành hệ thống online và muốn tối ưu quy trình, thì hãy theo dõi hành trình này của tôi!
                  </p>

                  {/* 3 Hộp điểm nhấn: ĐÃ BỎ ICON BÓNG ĐÈN, TÊN LỬA, BIỂU ĐỒ - NỘI DUNG 15PX */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                    
                    {/* Thẻ 1: Ý Tưởng Đột Phá */}
                    <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200/80 shadow-2xs hover:shadow-md transition-all text-center">
                      <div className="text-[15px] font-bold text-[#0C4E80] whitespace-nowrap mb-1">Ý Tưởng Đột Phá</div>
                      <p className="text-[15px] text-slate-700 whitespace-nowrap font-normal">dẫn đầu xu hướng</p>
                    </div>

                    {/* Thẻ 2: Tự Động Hóa */}
                    <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200/80 shadow-2xs hover:shadow-md transition-all text-center">
                      <div className="text-[15px] font-bold text-[#0C4E80] whitespace-nowrap mb-1">Tự Động Hóa</div>
                      <p className="text-[15px] text-slate-700 whitespace-nowrap font-normal">Tiếp thị 24/7</p>
                    </div>

                    {/* Thẻ 3: X3 Doanh Số */}
                    <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-2xs hover:shadow-md transition-all text-center">
                      <div className="text-[15px] font-bold text-[#0C4E80] whitespace-nowrap mb-1">X3 Doanh Số</div>
                      <p className="text-[15px] text-slate-700 whitespace-nowrap font-normal">Tự do tài chính</p>
                    </div>

                  </div>

                </div>

                {/* Ảnh Huệ Nguyễn: Chân dung nhân vật chân thực từ studio, không text, hòa quyện ấn tượng trên background */}
                <div className="w-full lg:w-5/12 flex items-center justify-center p-6 lg:p-8 bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-100/40">
                  <div className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-slate-900 group">
                    <img
                      src="/images/hue-nguyen-portrait.jpg"
                      alt="Huệ Nguyễn"
                      className="w-full h-auto max-h-[500px] object-cover object-top transition-transform duration-700 group-hover:scale-102"
                    />
                  </div>
                </div>

              </div>
            </div>
          </section>

          {/* ========================================================================= */}
          {/* SECTION MỚI (HỌC TỪ GITIHO): CÂU HỎI THƯỜNG GẶP (FAQ ACCORDION)           */}
          {/* ========================================================================= */}
          <section className="pt-10 pb-16 bg-[#FFF9F0] relative overflow-hidden">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              
              <div className="text-center max-w-2xl mx-auto mb-10">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100/80 border border-orange-200 text-[#F28A24] text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles className="w-4 h-4 text-[#F28A24]" />
                  <span>Giải Đáp Thắc Mắc</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0C4E80] tracking-tight whitespace-normal sm:whitespace-nowrap">
                  Câu Hỏi Thường Gặp (FAQ)
                </h2>
                <div className="w-16 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24] mx-auto mt-2 mb-3" />
                <p className="text-slate-600 text-sm sm:text-base font-normal">
                  Những băn khoăn phổ biến nhất của học viên.
                </p>
              </div>

              {/* Accordion List */}
              <div className="space-y-4">
                {FAQ_DATA.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:border-orange-200 transition-all"
                    >
                      <button
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#0C4E80] hover:text-[#F28A24] transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-xl bg-teal-50 text-[#0C4E80] flex items-center justify-center text-xs font-black shrink-0">
                            Q{idx + 1}
                          </span>
                          <span>{item.q}</span>
                        </span>
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center shrink-0 text-slate-500">
                          {isOpen ? <ChevronUp className="w-4 h-4 text-[#F28A24]" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal border-t border-slate-100 pt-3 animate-in fade-in duration-200">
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
        <div className="py-12 bg-white min-h-[85vh]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Header: Tiêu đề lớn + Nút Tạo Công Cụ */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C4E80] tracking-tight">
                  Tất cả công cụ miễn phí
                </h1>
                <p className="text-slate-600 text-xs sm:text-sm mt-1">
                  Trải nghiệm trực tiếp hoặc tự thiết lập công cụ AI riêng biệt cho quy trình của bạn
                </p>
              </div>
              <button
                onClick={() => setIsCreateToolModalOpen(true)}
                className="inline-flex items-center gap-2 bg-[#F28A24] hover:bg-orange-600 text-white font-bold px-5 py-2.5 rounded-2xl text-xs sm:text-sm shadow-md transition-all hover:scale-105 cursor-pointer self-start sm:self-auto"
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
      {/* 5. CÁC TAB KHÓA HỌC, TIN TỨC, CỘNG ĐỒNG                                   */}
      {/* ========================================================================= */}
      {currentTab === 'courses' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Hệ Sinh Thái Đào Tạo
            </span>
            <h1 className="text-3xl font-black text-slate-900 mt-3">
              Danh Sách Các Khóa Học
            </h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {COURSES_DATA.map((course) => (
              <div key={course.id} className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-xl transition-all">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{course.title}</h3>
                  <p className="text-slate-600 text-xs sm:text-sm mb-4">{course.shortDesc}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <button onClick={() => setSelectedCourseForDetail(course)} className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold">
                    Vào Khóa Học
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {currentTab === 'blog' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="text-3xl font-black text-slate-900">Tin Tức, Case Study & Kiến Thức AI</h1>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {BLOG_POSTS.map((post) => (
              <div key={post.id} className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
                <img src={post.image} alt="" className="h-48 w-full object-cover" />
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <h3 className="font-bold text-slate-900 text-lg">{post.title}</h3>
                  <p className="text-slate-600 text-xs mt-2">{post.summary}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CỘNG ĐỒNG MỚI */}
      {currentTab === 'community' && (
        <div className="max-w-5xl mx-auto px-4 py-16">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
              Kết Nối & Giao Lưu
            </span>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mt-3">
              Cộng Đồng Học Làm Online & AI Marketing
            </h1>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Nơi quy tụ hơn 12.500+ học viên, chủ shop và freelancer cùng nhau chia sẻ case study thực chiến, mẫu prompt mới và giải đáp thắc mắc mỗi ngày.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Nhóm Zalo VIP */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <MessageCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Nhóm Zalo Trao Đổi Thực Chiến (Free)</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Nhận thông báo cập nhật công cụ AI mới nhất, được Huệ Nguyễn và các trợ giảng hỗ trợ kỹ thuật trực tiếp khi làm video hoặc kịch bản.
              </p>
              <a
                href="https://zalo.me"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all"
              >
                <span>Tham Gia Nhóm Zalo VIP</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Group Facebook */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm hover:shadow-xl transition-all space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Users className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Group Facebook: AI Cho Chủ Shop & Creator</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Nơi đăng tải các bài phân tích sâu, chữa kênh TikTok, nhận xét video của học viên và kho tài liệu Ebook, Template miễn phí.
              </p>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-xl text-sm transition-all"
              >
                <span>Tham Gia Group Facebook</span>
                <ExternalLink className="w-4 h-4" />
              </a>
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

      <footer className="bg-[#0C4E80] text-white border-t border-white/15 pt-8 pb-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

                {/* Vạch gradient trang trí dưới tiêu đề (phong cách VinBus) */}
                <div className="w-14 h-1 rounded-full bg-gradient-to-r from-[#00D26A] to-[#F28A24]" />

                <p className="text-xs text-slate-300 leading-relaxed font-normal max-w-sm">
                  Nền tảng chia sẻ AI ứng dụng cho người kinh doanh online, tự động hóa quy trình, X3 doanh số. Tự học - Tự làm - Tự chủ.
                </p>

                <div className="space-y-2 text-sm text-slate-300 pt-1">
                  {/* Email */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#F28A24] shrink-0 border border-white/10">
                      <Mail className="w-4 h-4" />
                    </div>
                    <a
                      href="mailto:huenguyenvideoai@gmail.com"
                      className="text-white hover:text-[#F28A24] transition-colors font-medium"
                    >
                      huenguyenvideoai@gmail.com
                    </a>
                  </div>

                  {/* Liên hệ */}
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#F28A24] shrink-0 border border-white/10">
                      <Phone className="w-4 h-4" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-300 font-medium">Liên hệ:</span>
                      <a
                        href="tel:0975949538"
                        className="text-[#F28A24] font-bold hover:underline"
                      >
                        0975949538
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Website - Nằm ở đáy cột 1 */}
              <div className="flex items-center gap-3 pt-3">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-[#F28A24] shrink-0 border border-white/10">
                  <Globe className="w-4 h-4" />
                </div>
                <a
                  href="https://hoclamonline.com"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white hover:text-[#F28A24] transition-colors font-medium"
                >
                  https://hoclamonline.com/
                </a>
              </div>
            </div>

            {/* CỘT 2: THÔNG TIN */}
            <div className="md:col-span-2 space-y-2.5">
              <h4 className="font-bold text-white text-sm uppercase tracking-wide">Thông tin</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2 font-medium">
                <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Tin tức</button></li>
                <li><a href="#tuyendung" onClick={(e) => { e.preventDefault(); alert('Chương trình tuyển dụng cộng tác viên & AI Creator.'); }} className="hover:text-[#F28A24] transition-colors">Tuyển dụng</a></li>
                <li><a href="#hoptac" onClick={(e) => { e.preventDefault(); alert('Liên hệ hợp tác đào tạo & giải pháp doanh nghiệp.'); }} className="hover:text-[#F28A24] transition-colors">Hợp tác</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#F28A24] transition-colors">Liên hệ</a></li>
                <li><a href="#chinhsach" onClick={(e) => { e.preventDefault(); alert('Chính sách bảo vệ quyền riêng tư & dữ liệu người dùng.'); }} className="hover:text-[#F28A24] transition-colors">Bảo vệ dữ liệu</a></li>
                <li><a href="#thanhtoan" onClick={(e) => { e.preventDefault(); alert('Hỗ trợ chuyển khoản ngân hàng VietQR tự động 24/7.'); }} className="hover:text-[#F28A24] transition-colors">Thông tin thanh toán</a></li>
                <li><a href="#dieukhoan" onClick={(e) => { e.preventDefault(); alert('Điều khoản sử dụng dịch vụ hoclamonline.com'); }} className="hover:text-[#F28A24] transition-colors">Điều khoản sử dụng</a></li>
                <li><a href="#baomat" onClick={(e) => { e.preventDefault(); alert('Chính sách bảo mật thông tin hoclamonline.com'); }} className="hover:text-[#F28A24] transition-colors">Chính sách bảo mật</a></li>
              </ul>
            </div>

            {/* CỘT 3: LIÊN KẾT */}
            <div className="md:col-span-2 space-y-2.5">
              <h4 className="font-bold text-white text-sm uppercase tracking-wide">Liên kết</h4>
              <ul className="text-xs sm:text-sm text-slate-300 space-y-2 font-medium">
                <li><a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Facebook</a></li>
                <li><a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Youtube</a></li>
                <li><a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">LinkedIn</a></li>
                <li><a href="https://zalo.me/0975949538" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Zalo</a></li>
                <li><a href="tel:0975949538" className="hover:text-[#F28A24] transition-colors">Liên hệ</a></li>
                <li><a href="https://tiktok.com" target="_blank" rel="noreferrer" className="hover:text-[#F28A24] transition-colors">Tiktok</a></li>
              </ul>
            </div>

            {/* CỘT 4: BLOGS + BẢN QUYỀN ĐẨY LÊN NGANG HÀNG DÒNG WEBSITE */}
            <div className="md:col-span-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <h4 className="font-bold text-white text-sm uppercase tracking-wide">Blogs</h4>
                <ul className="text-xs sm:text-sm text-slate-300 space-y-2 font-medium">
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Kinh doanh online</button></li>
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Marketing - Bán hàng</button></li>
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Quản lý & Tự động hóa</button></li>
                  <li><button onClick={() => setCurrentTab('blog')} className="hover:text-[#F28A24] transition-colors">Xây dựng nhân hiệu</button></li>
                  <li><button onClick={() => setCurrentTab('courses')} className="hover:text-[#F28A24] transition-colors">Khóa học trực tuyến</button></li>
                  <li><button onClick={() => setCurrentTab('tools')} className="hover:text-[#F28A24] transition-colors">AI & Công cụ số</button></li>
                </ul>
              </div>

              {/* Dòng bản quyền nằm ở đáy cột 4, ngang hàng chính xác với dòng Website */}
              <div className="pt-3 flex items-center justify-start md:justify-end h-8 text-xs sm:text-sm text-slate-300 font-medium whitespace-nowrap">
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
