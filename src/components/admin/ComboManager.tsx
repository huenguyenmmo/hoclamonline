"use client";

import React, { useState, useEffect } from 'react';
import {
  Gift,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Check,
  CheckCircle2,
  Sparkles,
  Layers,
  GraduationCap,
  Zap,
  Wrench,
  BookOpen,
  Eye,
  RefreshCw,
  Search,
  ExternalLink,
  Tag,
  ArrowRight
} from 'lucide-react';
import { ComboDeal, ComboIncludedItem, DEFAULT_COMBOS } from '@/types/combo';

interface ComboManagerProps {
  courses?: any[];
  skills?: any[];
  tools?: any[];
  ebooks?: any[];
  onDataUpdated?: () => void;
}

export function ComboManager({
  courses = [],
  skills = [],
  tools = [],
  ebooks = [],
  onDataUpdated
}: ComboManagerProps) {
  const [combos, setCombos] = useState<ComboDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCombo, setEditingCombo] = useState<Partial<ComboDeal> | null>(null);
  const [productPickerTab, setProductPickerTab] = useState<'all' | 'course' | 'skill' | 'tool' | 'ebook'>('all');
  const [productSearch, setProductSearch] = useState('');

  // Load combos from API
  const fetchCombos = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/combos');
      const data = await res.json();
      if (data.combos && Array.isArray(data.combos)) {
        setCombos(data.combos);
      } else {
        setCombos(DEFAULT_COMBOS);
      }
    } catch (err) {
      console.warn('Lỗi tải danh sách combos:', err);
      setCombos(DEFAULT_COMBOS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCombos();
  }, []);

  // Tổng hợp tất cả các sản phẩm có thể chọn
  const allAvailableProducts = [
    ...courses.map((c) => ({
      id: c.slug || c.id,
      type: 'course' as const,
      title: c.title,
      originalPrice: Number(c.originalPrice || c.price || 0),
      price: Number(c.price || 0),
    })),
    ...skills.map((s) => ({
      id: s.id || `skill-${s.num}`,
      type: 'skill' as const,
      title: `SKILL: ${s.title}`,
      originalPrice: Number(s.originalPrice || s.original_price || 299000),
      price: Number(s.price || 0),
    })),
    ...tools.map((t) => ({
      id: t.slug || t.id,
      type: 'tool' as const,
      title: `Công Cụ: ${t.title}`,
      originalPrice: Number(t.originalPrice || t.original_price || 390000),
      price: Number(t.price || 0),
    })),
    ...(ebooks.length > 0
      ? ebooks.map((e) => ({
          id: e.id,
          type: 'ebook' as const,
          title: `Ebook: ${e.title}`,
          originalPrice: Number(e.originalPrice || 199000),
          price: Number(e.price || 0),
        }))
      : [
          {
            id: 'ebook-quy-trinh-seo',
            type: 'ebook' as const,
            title: 'Ebook: Quy Trình Xây Kênh Chuẩn SEO 2026',
            originalPrice: 490000,
            price: 0,
          },
        ]),
  ];

  // Mở modal tạo combo mới
  const handleAddNew = () => {
    setEditingCombo({
      id: `combo-${Date.now()}`,
      title: '',
      category: 'Combo Khóa Học',
      thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      description: '',
      badge: 'HOT SALE • TIẾT KIỆM 90%',
      originalPrice: 0,
      price: 199000,
      isPublished: true,
      includedItems: [],
    });
    setIsModalOpen(true);
  };

  // Mở modal chỉnh sửa combo
  const handleEdit = (combo: ComboDeal) => {
    setEditingCombo({ ...combo });
    setIsModalOpen(true);
  };

  // Xóa combo
  const handleDelete = async (id: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa gói combo ưu đãi này?')) return;
    try {
      const res = await fetch(`/api/admin/combos?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setCombos((prev) => prev.filter((c) => c.id !== id));
        if (onDataUpdated) onDataUpdated();
      } else {
        alert('Không thể xóa combo.');
      }
    } catch (err) {
      alert('Lỗi kết nối khi xóa combo.');
    }
  };

  // Toggle chọn / bỏ chọn sản phẩm trong combo
  const toggleProductInCombo = (prod: { id: string; type: any; title: string; originalPrice: number; price: number }) => {
    if (!editingCombo) return;
    const currentItems = editingCombo.includedItems || [];
    const isSelected = currentItems.some((item) => item.id === prod.id);

    let updatedItems: ComboIncludedItem[];
    if (isSelected) {
      updatedItems = currentItems.filter((item) => item.id !== prod.id);
    } else {
      updatedItems = [
        ...currentItems,
        {
          id: prod.id,
          type: prod.type,
          title: prod.title,
          originalPrice: prod.originalPrice,
          price: prod.price,
        },
      ];
    }

    // Tự động tính lại tổng giá gốc của các sản phẩm được chọn
    const calculatedOriginalPrice = updatedItems.reduce(
      (sum, item) => sum + (item.originalPrice || item.price || 0),
      0
    );

    setEditingCombo({
      ...editingCombo,
      includedItems: updatedItems,
      originalPrice: calculatedOriginalPrice > 0 ? calculatedOriginalPrice : editingCombo.originalPrice,
    });
  };

  // Tự động tính lại giá gốc
  const recalculateOriginalPrice = () => {
    if (!editingCombo || !editingCombo.includedItems) return;
    const total = editingCombo.includedItems.reduce((sum, item) => {
      const found = allAvailableProducts.find((p) => p.id === item.id);
      return sum + (found?.originalPrice || item.originalPrice || item.price || 0);
    }, 0);
    setEditingCombo({
      ...editingCombo,
      originalPrice: total,
    });
  };

  // Lưu combo vào API
  const handleSaveCombo = async () => {
    if (!editingCombo?.title?.trim()) {
      alert('Vui lòng nhập tên gói combo.');
      return;
    }
    if (!editingCombo?.price || editingCombo.price <= 0) {
      alert('Vui lòng nhập giá ưu đãi của combo.');
      return;
    }

    try {
      setSaving(true);
      const res = await fetch('/api/admin/combos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ combo: editingCombo }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        alert('Lỗi lưu combo: ' + (errorData.error || 'Không xác định'));
        return;
      }

      await fetchCombos();
      setIsModalOpen(false);
      setEditingCombo(null);
      if (onDataUpdated) onDataUpdated();
    } catch (err: any) {
      alert('Lỗi kết nối khi lưu combo: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Lọc combos hiển thị trong bảng
  const filteredCombos = combos.filter((c) => {
    const matchSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = filterCategory === 'all' || c.category === filterCategory;
    return matchSearch && matchCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header thanh công cụ quản trị Combo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF914D] to-[#C45050] flex items-center justify-center text-white shadow-sm">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">
                Quản Lý Combo Ưu Đãi
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Thiết lập các gói combo kết hợp Khóa học, SKILL, Công cụ AI và Ebook với giá gốc tự động cộng dồn
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchCombos}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleAddNew}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Combo Mới</span>
          </button>
        </div>
      </div>

      {/* Tìm kiếm & Lọc */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-900/60 border border-slate-800 p-3 rounded-xl">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên combo, danh mục..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-hidden focus:border-[#FF914D]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white focus:outline-hidden cursor-pointer"
          >
            <option value="all">Tất cả danh mục ({combos.length})</option>
            <option value="Combo Khóa Học">Combo Khóa Học</option>
            <option value="Combo SKILL Pro">Combo SKILL Pro</option>
            <option value="Combo Toàn Năng">Combo Toàn Năng</option>
            <option value="Combo Công Cụ">Combo Công Cụ</option>
            <option value="Trí Tuệ Nhân Tạo">Trí Tuệ Nhân Tạo</option>
          </select>
        </div>
      </div>

      {/* Danh sách các Combo hiện có */}
      {loading ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/40 rounded-2xl border border-slate-800">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-[#FF914D]" />
          <span>Đang tải danh sách combo ưu đãi...</span>
        </div>
      ) : filteredCombos.length === 0 ? (
        <div className="p-12 text-center text-slate-400 bg-slate-900/40 rounded-2xl border border-slate-800">
          <Gift className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-300">Chưa có gói combo nào phù hợp</p>
          <p className="text-xs text-slate-500 mt-1">Bấm "+ Thêm Combo Mới" để thiết lập gói ưu đãi đầu tiên.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCombos.map((combo) => {
            const discountPct =
              combo.originalPrice > combo.price
                ? Math.round(((combo.originalPrice - combo.price) / combo.originalPrice) * 100)
                : 0;

            return (
              <div
                key={combo.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-all flex flex-col justify-between group shadow-sm"
              >
                <div>
                  {/* Thumbnail */}
                  <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                    <img
                      src={combo.thumbnail || '/images/hero-teacher.jpg'}
                      alt={combo.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    
                    {/* Badge */}
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#0A0317]/85 text-[#FF914D] border border-white/10 text-[10px] font-black uppercase tracking-wide">
                      {combo.category}
                    </span>

                    {discountPct > 0 && (
                      <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-black">
                        -{discountPct}%
                      </span>
                    )}

                    <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-slate-300">
                      <span className="flex items-center gap-1 text-[11px] font-medium text-amber-300">
                        <Layers className="w-3.5 h-3.5" />
                        <span>{(combo.includedItems || []).length} sản phẩm</span>
                      </span>
                      {combo.salesCount ? (
                        <span className="text-[10px] text-slate-400">Đã bán {combo.salesCount}</span>
                      ) : null}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-3">
                    <h3 className="text-sm font-extrabold text-white line-clamp-2 leading-snug group-hover:text-[#FF914D] transition-colors">
                      {combo.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {combo.description || 'Chưa có mô tả chi tiết'}
                    </p>

                    {/* Danh sách tóm tắt sản phẩm bên trong */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(combo.includedItems || []).slice(0, 3).map((item, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/60 truncate max-w-[200px]"
                        >
                          {item.type === 'course' ? '🎓 ' : item.type === 'skill' ? '⚡ ' : '🛠️ '}
                          {item.title}
                        </span>
                      ))}
                      {(combo.includedItems || []).length > 3 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                          +{(combo.includedItems || []).length - 3} nữa
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer Giá & Nút hành động */}
                <div className="p-4 pt-3 border-t border-slate-800/80 bg-slate-900/60 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] text-slate-400 line-through">
                      {(combo.originalPrice || 0).toLocaleString('vi-VN')} ₫
                    </div>
                    <div className="text-base font-black text-[#FF914D]">
                      {(combo.price || 0).toLocaleString('vi-VN')} ₫
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleEdit(combo)}
                      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition-all cursor-pointer"
                      title="Chỉnh sửa combo"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(combo.id)}
                      className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all cursor-pointer"
                      title="Xóa combo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL THÊM / CHỈNH SỬA COMBO                                              */}
      {/* ========================================================================= */}
      {isModalOpen && editingCombo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
            {/* Header Modal */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#FF914D]/20 text-[#FF914D] flex items-center justify-center">
                  <Gift className="w-4 h-4" />
                </div>
                <h3 className="text-base font-black text-white">
                  {editingCombo.title ? `Sửa: ${editingCombo.title}` : 'Thêm Gói Combo Ưu Đãi Mới'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nội dung Form cuộn */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-200">
              {/* Thông tin cơ bản */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-slate-300">
                    Tên Gói Combo <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={editingCombo.title || ''}
                    onChange={(e) => setEditingCombo({ ...editingCombo, title: e.target.value })}
                    placeholder="VD: Combo 16+ Khóa Học Làm Chủ Claude AI & AI Agent Thực Chiến..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-[#FF914D]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">
                    Phân Loại / Danh Mục
                  </label>
                  <select
                    value={editingCombo.category || 'Combo Khóa Học'}
                    onChange={(e) => setEditingCombo({ ...editingCombo, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-hidden cursor-pointer"
                  >
                    <option value="Combo Khóa Học">Combo Khóa Học</option>
                    <option value="Combo SKILL Pro">Combo SKILL Pro</option>
                    <option value="Combo Toàn Năng">Combo Toàn Năng</option>
                    <option value="Combo Công Cụ">Combo Công Cụ</option>
                    <option value="Trí Tuệ Nhân Tạo">Trí Tuệ Nhân Tạo</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">
                    Badge Nổi Bật (Thẻ nhãn)
                  </label>
                  <input
                    type="text"
                    value={editingCombo.badge || ''}
                    onChange={(e) => setEditingCombo({ ...editingCombo, badge: e.target.value })}
                    placeholder="VD: HOT SALE • TIẾT KIỆM 90%"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-hidden focus:border-[#FF914D]"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-slate-300">
                    Link Ảnh Bìa (Thumbnail 16:9)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editingCombo.thumbnail || ''}
                      onChange={(e) => setEditingCombo({ ...editingCombo, thumbnail: e.target.value })}
                      placeholder="/images/... hoặc https://images.unsplash.com/..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-hidden focus:border-[#FF914D]"
                    />
                  </div>
                  {/* Chọn nhanh ảnh mẫu */}
                  <div className="flex items-center gap-2 pt-1.5 overflow-x-auto pb-1 text-[11px] text-slate-400">
                    <span className="shrink-0 text-slate-500">Mẫu sẵn:</span>
                    {[
                      { label: 'Claude AI', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80' },
                      { label: '2000+ Khóa học', url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80' },
                      { label: 'Vibe Coding', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80' },
                      { label: 'Shopee Seller', url: 'https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&w=800&q=80' },
                      { label: '12 SKILL Pro', url: '/images/hero-teacher.jpg' },
                    ].map((sample) => (
                      <button
                        key={sample.label}
                        type="button"
                        onClick={() => setEditingCombo({ ...editingCombo, thumbnail: sample.url })}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0 border border-slate-700 text-[10px] cursor-pointer"
                      >
                        {sample.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* ========================================================================= */}
              {/* CHỌN SẢN PHẨM TRONG COMBO (MULTI-SELECT VỚI TỰ ĐỘNG CỘNG GIÁ GỐC)         */}
              {/* ========================================================================= */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#FF914D]" />
                      <span>Chọn Sản Phẩm Nằm Trong Gói Combo</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FF914D]/20 text-[#FF914D] text-xs">
                        {(editingCombo.includedItems || []).length} đã chọn
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Tích chọn các khóa học, SKILL, công cụ để đóng gói combo. Giá gốc sẽ tự động cộng dồn!
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={recalculateOriginalPrice}
                    className="self-start sm:self-auto text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/20"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Cộng lại giá gốc</span>
                  </button>
                </div>

                {/* Tabs lọc sản phẩm để chọn */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  {[
                    { id: 'all', label: `Tất cả (${allAvailableProducts.length})` },
                    { id: 'course', label: `Khóa học (${courses.length})` },
                    { id: 'skill', label: `SKILL AI (${skills.length})` },
                    { id: 'tool', label: `Công cụ (${tools.length})` },
                    { id: 'ebook', label: `Ebook` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setProductPickerTab(tab.id as any)}
                      className={`px-3 py-1.5 rounded-lg font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                        productPickerTab === tab.id
                          ? 'bg-[#FF914D] text-white shadow-xs'
                          : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Ô tìm sản phẩm */}
                <input
                  type="text"
                  placeholder="Tìm nhanh khóa học, SKILL, công cụ..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-[#FF914D]"
                />

                {/* Danh sách sản phẩm cuộn chọn */}
                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                  {allAvailableProducts
                    .filter((p) => {
                      const matchTab = productPickerTab === 'all' || p.type === productPickerTab;
                      const matchSearch = p.title.toLowerCase().includes(productSearch.toLowerCase());
                      return matchTab && matchSearch;
                    })
                    .map((prod) => {
                      const isSelected = (editingCombo.includedItems || []).some((item) => item.id === prod.id);

                      return (
                        <div
                          key={prod.id}
                          onClick={() => toggleProductInCombo(prod)}
                          className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-amber-500/10 border-amber-500/40 text-white'
                              : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/60 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                isSelected
                                  ? 'bg-[#FF914D] border-[#FF914D] text-white'
                                  : 'border-slate-600 bg-slate-800'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className="text-xs truncate font-medium">{prod.title}</span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-slate-300">
                              {(prod.originalPrice || prod.price || 0).toLocaleString('vi-VN')} ₫
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>

                {/* Danh sách các món đã chọn hiển thị tóm tắt */}
                {(editingCombo.includedItems || []).length > 0 && (
                  <div className="pt-2 border-t border-slate-800">
                    <span className="text-[11px] font-bold text-slate-400 block mb-1.5">
                      Sản phẩm đã chọn trong combo (bấm vào để gỡ bỏ):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {editingCombo.includedItems?.map((item) => (
                        <span
                          key={item.id}
                          onClick={() => {
                            const found = allAvailableProducts.find((p) => p.id === item.id);
                            if (found) toggleProductInCombo(found);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#FF914D]/15 text-[#FF914D] border border-[#FF914D]/30 text-xs font-bold flex items-center gap-1.5 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/30 cursor-pointer transition-all"
                        >
                          <span>{item.title}</span>
                          <X className="w-3 h-3" />
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Thiết lập Giá gốc & Giá ưu đãi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300">
                      Giá Gốc (đ) — <span className="text-slate-400 font-normal">Tự động cộng dồn</span>
                    </label>
                  </div>
                  <input
                    type="number"
                    value={editingCombo.originalPrice || 0}
                    onChange={(e) =>
                      setEditingCombo({ ...editingCombo, originalPrice: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-bold text-slate-300 focus:outline-hidden focus:border-[#FF914D]"
                  />
                  <span className="text-[11px] text-slate-400 block">
                    Định dạng: {(editingCombo.originalPrice || 0).toLocaleString('vi-VN')} ₫
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-amber-400">
                    Giá Ưu Đãi Mới (đ) <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="number"
                    value={editingCombo.price || 0}
                    onChange={(e) => setEditingCombo({ ...editingCombo, price: Number(e.target.value) })}
                    placeholder="VD: 199000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-amber-500/50 text-base font-black text-amber-400 focus:outline-hidden focus:border-amber-400"
                  />
                  <span className="text-[11px] text-amber-400/80 block">
                    Khách sẽ trả: {(editingCombo.price || 0).toLocaleString('vi-VN')} ₫
                  </span>
                </div>
              </div>

              {/* Mô tả chi tiết combo */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Mô Tả Quyền Lợi & Nội Dung Gói Combo
                </label>
                <textarea
                  rows={4}
                  value={editingCombo.description || ''}
                  onChange={(e) => setEditingCombo({ ...editingCombo, description: e.target.value })}
                  placeholder="Mô tả chi tiết những gì học viên nhận được khi sở hữu gói combo này..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-hidden focus:border-[#FF914D] leading-relaxed"
                />
              </div>

              {/* Trạng thái hiển thị */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="combo_is_published"
                  checked={editingCombo.isPublished !== false}
                  onChange={(e) => setEditingCombo({ ...editingCombo, isPublished: e.target.checked })}
                  className="w-4 h-4 rounded text-[#FF914D] focus:ring-0 bg-slate-800 border-slate-700 cursor-pointer"
                />
                <label htmlFor="combo_is_published" className="text-xs font-medium text-slate-300 cursor-pointer">
                  Kích hoạt hiển thị công khai trên tab Ưu Đãi của trang web
                </label>
              </div>
            </div>

            {/* Footer Modal */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
              >
                Hủy bỏ
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveCombo}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Đang lưu...' : 'Lưu Gói Combo'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
