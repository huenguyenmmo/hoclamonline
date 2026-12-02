"use client";

import React, { useState, useMemo } from 'react';
import {
  Gift,
  ShoppingCart,
  Check,
  ArrowRight,
  Sparkles,
  Layers,
  GraduationCap,
  Zap,
  Wrench,
  BookOpen,
  X,
  Clock,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { ComboDeal } from '@/types/combo';

interface ComboDealsPageProps {
  combos: ComboDeal[];
  cartItems: any[];
  onAddToCart: (item: {
    id: string;
    title: string;
    price: number;
    originalPrice: number;
    thumbnail: string;
    type: 'combo' | 'course' | 'skill' | 'tool' | 'ebook';
  }) => void;
  onDirectBuy?: (combo: ComboDeal) => void;
}

export function ComboDealsPage({
  combos,
  cartItems,
  onAddToCart,
  onDirectBuy
}: ComboDealsPageProps) {
  // Bộ lọc danh mục
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  // Sắp xếp
  const [sortOption, setSortOption] = useState<'newest' | 'bestseller' | 'price-asc' | 'price-desc'>('newest');
  // Modal xem chi tiết combo
  const [selectedComboDetail, setSelectedComboDetail] = useState<ComboDeal | null>(null);

  // Danh mục duy nhất có trong dữ liệu
  const categories = useMemo(() => {
    const set = new Set<string>();
    combos.forEach((c) => {
      if (c.category) set.add(c.category);
    });
    return Array.from(set);
  }, [combos]);

  // Lọc và sắp xếp combos
  const displayCombos = useMemo(() => {
    let list = combos.filter((c) => c.isPublished !== false);

    if (selectedCategory !== 'all') {
      list = list.filter((c) => c.category === selectedCategory);
    }

    return [...list].sort((a, b) => {
      if (sortOption === 'bestseller') {
        return (b.salesCount || 0) - (a.salesCount || 0);
      }
      if (sortOption === 'price-asc') {
        return a.price - b.price;
      }
      if (sortOption === 'price-desc') {
        return b.price - a.price;
      }
      // newest
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [combos, selectedCategory, sortOption]);

  const handleAdd = (combo: ComboDeal) => {
    onAddToCart({
      id: combo.id,
      title: combo.title,
      price: combo.price,
      originalPrice: combo.originalPrice,
      thumbnail: combo.thumbnail,
      type: 'combo',
    });
  };

  return (
    <div className="min-h-screen bg-[#FFF8F6] pt-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Banner Tiêu Đề Ưu Đãi */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0ED] border border-[#D97777]/40 text-[#C45050] text-xs font-black tracking-wide shadow-2xs">
            <Gift className="w-3.5 h-3.5 text-[#FF914D]" />
            <span>SIÊU COMBO TIẾT KIỆM ĐẾN 95%</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black text-[#111827] tracking-tight leading-[1.2]">
            Gói Combo Khóa Học &amp;{' '}
            <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
              Tài Nguyên AI Đặc Quyền
            </span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
            Sở hữu trọn gói các khóa học thực chiến, bộ 12 SKILL tự động hóa và công cụ AI với mức giá ưu đãi nhất năm 2026.
          </p>
        </div>

        {/* ========================================================================= */}
        {/* BỘ LỌC VÀ SẮP XẾP (TƯƠNG TỰ ẢNH SỐ 2)                                      */}
        {/* ========================================================================= */}
        <div className="space-y-4 mb-8">
          {/* Hàng 1: Chip danh mục filter + Xóa tất cả */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-[#F2D9D3] hover:border-[#D97777]'
              }`}
            >
              Tất cả ({combos.length})
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(isSelected ? 'all' : cat)}
                  className={`px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#111827] text-white border border-[#111827] shadow-sm'
                      : 'bg-white text-slate-700 border border-[#F2D9D3] hover:border-[#D97777]'
                  }`}
                >
                  <span>{cat}</span>
                  {isSelected && <X className="w-3.5 h-3.5 text-slate-300 hover:text-white" />}
                </button>
              );
            })}

            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="text-xs font-bold text-[#C45050] hover:underline px-2 py-1 cursor-pointer"
              >
                Xóa tất cả
              </button>
            )}
          </div>

          {/* Hàng 2: Thanh sắp xếp (Mới nhất | Bán chạy | Giá thấp -> cao | Giá cao -> thấp) */}
          <div className="bg-[#EDE8E5] p-1.5 rounded-2xl inline-flex flex-wrap items-center gap-1 shadow-2xs">
            {[
              { id: 'newest', label: 'Mới nhất' },
              { id: 'bestseller', label: 'Bán chạy' },
              { id: 'price-asc', label: 'Giá thấp → cao' },
              { id: 'price-desc', label: 'Giá cao → thấp' },
            ].map((sort) => {
              const isActive = sortOption === sort.id;
              return (
                <button
                  key={sort.id}
                  onClick={() => setSortOption(sort.id as any)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-slate-600 hover:text-[#111827]'
                  }`}
                >
                  {sort.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* LƯỚI THẺ COMBO (3 CỘT CHUẨN ĐỒNG BỘ ẢNH 2)                                */}
        {/* ========================================================================= */}
        {displayCombos.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#F2D9D3] max-w-md mx-auto shadow-sm">
            <Gift className="w-12 h-12 text-[#FF914D] mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">Không tìm thấy gói combo phù hợp</h3>
            <p className="text-xs text-slate-500 mt-1">Vui lòng chọn danh mục khác hoặc bấm xóa bộ lọc.</p>
            <button
              onClick={() => setSelectedCategory('all')}
              className="mt-4 px-5 py-2 rounded-full bg-[#111827] text-white text-xs font-bold cursor-pointer"
            >
              Xem tất cả combo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 items-stretch">
            {displayCombos.map((combo) => {
              const isInCart = cartItems.some((item) => item.id === combo.id);

              return (
                <div
                  key={combo.id}
                  className="bg-white rounded-3xl border border-[#F2D9D3] shadow-[0_10px_30px_-14px_rgba(17,24,39,0.1)] hover:border-[#D97777] hover:shadow-[0_20px_45px_-16px_rgba(196,80,80,0.25)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
                >
                  {/* Top content */}
                  <div>
                    {/* Thumbnail 16:9 bo góc mềm mại */}
                    <div
                      onClick={() => setSelectedComboDetail(combo)}
                      className="relative aspect-video w-full overflow-hidden bg-[#160B24] cursor-pointer"
                    >
                      <img
                        src={combo.thumbnail || '/images/hero-teacher.jpg'}
                        alt={combo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                      {/* Badge danh mục hoặc tiết kiệm */}
                      {combo.badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0A0317]/85 text-[#FF914D] border border-white/10 text-[10px] font-black tracking-wide shadow-sm">
                          {combo.badge}
                        </span>
                      )}
                    </div>

                    {/* Nội dung text thẻ */}
                    <div className="p-5 sm:p-6 space-y-2.5">
                      {/* Tên category in hoa nhỏ */}
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C45050] block">
                        {combo.category}
                      </span>

                      {/* Tiêu đề Combo */}
                      <h3
                        onClick={() => setSelectedComboDetail(combo)}
                        className="text-[18px] sm:text-[19px] font-extrabold text-[#111827] leading-snug group-hover:text-[#C45050] transition-colors cursor-pointer line-clamp-2 min-h-[50px]"
                      >
                        {combo.title}
                      </h3>

                      {/* Giá: Giá ưu đãi mới + Giá gốc gạch ngang */}
                      <div className="flex items-baseline gap-2.5 pt-1">
                        <span className="text-[20px] sm:text-[22px] font-black text-[#DC2626] tracking-tight">
                          {combo.price.toLocaleString('vi-VN')} ₫
                        </span>
                        {combo.originalPrice > combo.price && (
                          <span className="text-xs sm:text-sm text-slate-400 line-through font-medium">
                            {combo.originalPrice.toLocaleString('vi-VN')} ₫
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Nút Xem chi tiết & Nút Thêm vào giỏ */}
                  <div className="p-5 sm:p-6 pt-0 space-y-3">
                    <div className="text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedComboDetail(combo)}
                        className="text-xs sm:text-[13px] font-bold text-[#111827] hover:text-[#C45050] hover:underline inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>Xem chi tiết</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleAdd(combo)}
                        className={`w-full py-3 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                          isInCart
                            ? 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
                            : 'bg-[#111827] hover:bg-[#1F2937] text-white hover:shadow-md'
                        }`}
                      >
                        {isInCart ? (
                          <>
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>Đã có trong giỏ</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>Thêm giỏ hàng</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (onDirectBuy) {
                            onDirectBuy(combo);
                          } else {
                            handleAdd(combo);
                          }
                        }}
                        className="w-full py-3 px-3 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md transition-all cursor-pointer"
                      >
                        <Zap className="w-3.5 h-3.5 fill-white shrink-0" />
                        <span>Mua ngay</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL XEM CHI TIẾT GÓI COMBO                                              */}
      {/* ========================================================================= */}
      {selectedComboDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto border border-[#F2D9D3]">
            {/* Header Modal */}
            <div className="relative aspect-video w-full bg-[#160B24] shrink-0">
              <img
                src={selectedComboDetail.thumbnail}
                alt={selectedComboDetail.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              <button
                onClick={() => setSelectedComboDetail(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="absolute bottom-4 left-5 right-5 text-white">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#FF914D] block mb-1">
                  {selectedComboDetail.category}
                </span>
                <h2 className="text-xl sm:text-2xl font-black leading-tight drop-shadow-sm">
                  {selectedComboDetail.title}
                </h2>
              </div>
            </div>

            {/* Nội dung cuộn */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Khung Giá & Tiết kiệm */}
              <div className="p-4 rounded-2xl bg-[#FFF0ED] border border-[#F2D9D3] flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-500 font-medium block">Giá trọn gói ưu đãi:</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[#DC2626]">
                      {selectedComboDetail.price.toLocaleString('vi-VN')} ₫
                    </span>
                    {selectedComboDetail.originalPrice > selectedComboDetail.price && (
                      <span className="text-sm text-slate-400 line-through">
                        {selectedComboDetail.originalPrice.toLocaleString('vi-VN')} ₫
                      </span>
                    )}
                  </div>
                </div>

                {selectedComboDetail.originalPrice > selectedComboDetail.price && (
                  <span className="px-3 py-1 rounded-full bg-[#DC2626] text-white text-xs font-black">
                    Tiết kiệm{' '}
                    {(selectedComboDetail.originalPrice - selectedComboDetail.price).toLocaleString('vi-VN')} ₫
                  </span>
                )}
              </div>

              {/* Mô tả chi tiết */}
              <div className="space-y-2">
                <h4 className="text-sm font-extrabold text-[#111827]">Mô tả gói ưu đãi</h4>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  {selectedComboDetail.description || 'Gói combo tổng hợp trọn bộ tài nguyên và khóa học thực chiến.'}
                </p>
              </div>

              {/* Danh sách các sản phẩm có bên trong */}
              {(selectedComboDetail.includedItems || []).length > 0 && (
                <div className="space-y-2.5">
                  <h4 className="text-sm font-extrabold text-[#111827] flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#FF914D]" />
                    <span>Các sản phẩm nằm trong combo ({(selectedComboDetail.includedItems || []).length}):</span>
                  </h4>

                  <div className="space-y-2">
                    {selectedComboDetail.includedItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.type === 'course' ? (
                            <GraduationCap className="w-4 h-4 text-[#FF914D] shrink-0" />
                          ) : item.type === 'skill' ? (
                            <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                          ) : item.type === 'tool' ? (
                            <Wrench className="w-4 h-4 text-blue-500 shrink-0" />
                          ) : (
                            <BookOpen className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                          <span className="font-bold text-slate-800 truncate">{item.title}</span>
                        </div>

                        {item.originalPrice ? (
                          <span className="text-slate-400 line-through shrink-0">
                            {item.originalPrice.toLocaleString('vi-VN')} ₫
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Cam kết & quyền lợi */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Quyền lợi sở hữu trọn đời</span>
                </div>
                <ul className="space-y-1.5 pl-6 list-disc text-slate-600">
                  <li>Kích hoạt tức thì ngay sau khi chuyển khoản VietQR tự động 24/7.</li>
                  <li>Xem bài giảng và tải toàn bộ file đính kèm trực tiếp trên website.</li>
                  <li>Hỗ trợ kỹ thuật 1-1 qua nhóm Zalo VIP Hotline 0975949538.</li>
                </ul>
              </div>
            </div>

            {/* Footer Modal: Thêm vào giỏ / Mua ngay */}
            {(() => {
              const isModalInCart = selectedComboDetail ? cartItems.some((item) => item.id === selectedComboDetail.id) : false;

              return (
                <div className="p-5 border-t border-[#F2D9D3] bg-white flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedComboDetail(null)}
                    className="px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                  >
                    Đóng
                  </button>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleAdd(selectedComboDetail)}
                      className={`px-5 py-2.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs ${
                        isModalInCart
                          ? 'bg-[#0D9488] text-white hover:bg-[#0F766E]'
                          : 'bg-[#111827] hover:bg-slate-800 text-white'
                      }`}
                    >
                      {isModalInCart ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Đã có trong giỏ</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4 text-amber-300" />
                          <span>Thêm giỏ hàng</span>
                        </>
                      )}
                    </button>

                    {onDirectBuy && (
                      <button
                        type="button"
                        onClick={() => {
                          onDirectBuy(selectedComboDetail);
                          setSelectedComboDetail(null);
                        }}
                        className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                      >
                        Mua ngay
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
