"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Upload,
  ExternalLink,
  RefreshCw,
  Search,
  Eye,
  Link2,
  CheckCircle2,
  Code2,
  Layers,
} from 'lucide-react';
import { DEFAULT_WEB_TEMPLATES, WebTemplateItem } from '@/types/web-template';

interface WebTemplatesManagerProps {
  onDataUpdated?: () => void;
}

export function WebTemplatesManager({ onDataUpdated }: WebTemplatesManagerProps) {
  const [templates, setTemplates] = useState<WebTemplateItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'landing' | 'website'>('all');
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<Partial<WebTemplateItem> | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (type: 'success' | 'error', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/web-templates', { cache: 'no-store' });
      const data = await res.json();
      if (data.templates && Array.isArray(data.templates)) {
        setTemplates(data.templates);
      } else {
        setTemplates(DEFAULT_WEB_TEMPLATES);
      }
    } catch (err) {
      console.warn('Lỗi tải danh sách mẫu web:', err);
      setTemplates(DEFAULT_WEB_TEMPLATES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const openCreateModal = () => {
    const nextNum = `WEB-${String(templates.length + 1).padStart(2, '0')}`;
    setEditingTpl({
      id: `web-tpl-${Date.now()}`,
      num: nextNum,
      category: 'website',
      categoryLabel: 'Thiết Kế Website',
      industry: 'Doanh nghiệp & Bán hàng',
      badge: 'MẪU MỚI',
      title: '',
      description: '',
      image: '',
      htmlLink: '',
      price: 0,
      buttonText: 'Xem mẫu',
      previewDomain: 'hoclamonline.com',
      idealFor: '',
      features: [],
      isPublished: true,
    });
    setFeaturesText('');
    setIsModalOpen(true);
  };

  const openEditModal = (tpl: WebTemplateItem) => {
    setEditingTpl({ ...tpl });
    setFeaturesText(Array.isArray(tpl.features) ? tpl.features.join('\n') : '');
    setIsModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTpl) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'web-templates');
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        notify('error', data.error || 'Không thể tải ảnh mẫu lên.');
        return;
      }
      setEditingTpl({ ...editingTpl, image: data.url });
      notify('success', 'Đã tải ảnh mẫu lên thành công!');
    } catch {
      notify('error', 'Lỗi kết nối khi tải ảnh mẫu.');
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTpl) return;

    const cleanTitle = (editingTpl.title || '').trim();
    const cleanImage = (editingTpl.image || '').trim();
    const cleanHtmlLink = (editingTpl.htmlLink || '').trim();

    if (!cleanTitle) {
      notify('error', 'Vui lòng nhập tiêu đề mẫu web.');
      return;
    }
    if (!cleanImage && !cleanHtmlLink) {
      notify('error', 'Vui lòng nhập Ảnh mẫu hoặc Link HTML demo.');
      return;
    }

    setSaving(true);
    try {
      const category = editingTpl.category === 'landing' ? 'landing' : 'website';
      const payload: Partial<WebTemplateItem> = {
        ...editingTpl,
        category,
        categoryLabel: category === 'landing' ? 'Thiết Kế Landing Page' : 'Thiết Kế Website',
        title: cleanTitle,
        description: (editingTpl.description || '').trim(),
        image: cleanImage,
        htmlLink: cleanHtmlLink,
        price: Number(editingTpl.price || 0),
        buttonText: (editingTpl.buttonText || '').trim() || 'Xem mẫu',
        features: featuresText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };

      const res = await fetch('/api/admin/web-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ template: payload }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        notify('error', data.error || 'Không thể lưu mẫu giao diện web.');
        return;
      }

      if (Array.isArray(data.templates)) {
        setTemplates(data.templates);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('hoclamonline_web_templates_updated', { detail: data.templates })
          );
        }
      }
      setIsModalOpen(false);
      setEditingTpl(null);
      notify('success', `Đã lưu mẫu web "${cleanTitle}" thành công!`);
      if (onDataUpdated) onDataUpdated();
    } catch {
      notify('error', 'Lỗi kết nối khi lưu mẫu giao diện web.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTemplate = async (tpl: WebTemplateItem) => {
    if (!confirm(`Bạn có chắc muốn xóa mẫu web "${tpl.title}" không?`)) return;
    try {
      const res = await fetch(`/api/admin/web-templates?id=${encodeURIComponent(tpl.id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        notify('error', data.error || 'Không thể xóa mẫu web.');
        return;
      }
      if (Array.isArray(data.templates)) {
        setTemplates(data.templates);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('hoclamonline_web_templates_updated', { detail: data.templates })
          );
        }
      }
      notify('success', `Đã xóa mẫu web "${tpl.title}".`);
      if (onDataUpdated) onDataUpdated();
    } catch {
      notify('error', 'Lỗi kết nối khi xóa mẫu web.');
    }
  };

  const filteredTemplates = templates.filter((tpl) => {
    const matchCategory = filterCategory === 'all' || tpl.category === filterCategory;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      tpl.title.toLowerCase().includes(q) ||
      (tpl.description || '').toLowerCase().includes(q) ||
      (tpl.industry || '').toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#1E293B] p-5 sm:p-6 rounded-3xl border border-slate-700/80 text-white">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-wider text-amber-400 mb-1">
            <Globe className="w-3.5 h-3.5" />
            <span>KHO GIAO DIỆN THIẾT KẾ WEB</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            Quản Lý Mẫu Thiết Kế Web &amp; Landing Page
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Thêm, sửa, xóa mẫu giao diện hiển thị tại trang Thiết Kế Web (Tiêu đề, Mô tả, Ảnh mẫu, Link HTML, Giá tiền, Tiêu đề nút bấm).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={fetchTemplates}
            className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Mẫu Web Mới</span>
          </button>
        </div>
      </div>

      {/* Notice Banner */}
      {statusNotice && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            statusNotice.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-950/70 border-rose-500/40 text-rose-300'
          }`}
        >
          <span>{statusNotice.text}</span>
          <button type="button" onClick={() => setStatusNotice(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-[#1E293B] p-4 rounded-2xl border border-slate-700/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'all', label: `Tất cả (${templates.length})` },
            { id: 'landing', label: `Landing Page (${templates.filter((t) => t.category === 'landing').length})` },
            { id: 'website', label: `Website (${templates.filter((t) => t.category === 'website').length})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCategory(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                filterCategory === tab.id
                  ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-sm'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm tiêu đề, mô tả, lĩnh vực..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-hidden focus:border-amber-500"
          />
        </div>
      </div>

      {/* Templates Grid */}
      <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80">
        {loading ? (
          <div className="py-12 text-center text-slate-400 text-sm">Đang tải danh sách mẫu thiết kế web...</div>
        ) : filteredTemplates.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            Chưa có mẫu giao diện web nào phù hợp bộ lọc.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="bg-slate-800/85 rounded-2xl p-4 border border-slate-700/80 flex flex-col justify-between space-y-3 text-white"
              >
                <div className="space-y-2.5">
                  <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-slate-700">
                    {tpl.image ? (
                      <img
                        src={tpl.image}
                        alt={tpl.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-3 text-center gap-1.5">
                        <Code2 className="w-8 h-8 text-sky-400" />
                        <span className="text-[11px] font-bold text-sky-300">Sử dụng Link HTML Demo</span>
                        <span className="text-[10px] truncate max-w-full text-slate-400">{tpl.htmlLink}</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 text-amber-400 text-[10px] font-mono font-bold">
                      {tpl.num}
                    </span>
                    {tpl.isPublished === false && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold">
                        Đang ẩn
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black uppercase bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-md">
                      {tpl.category === 'landing' ? 'Landing Page' : 'Website'}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate max-w-[130px]">
                      {tpl.industry || 'Đa ngành'}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-white line-clamp-2 leading-snug">{tpl.title}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{tpl.description}</p>

                  <div className="space-y-1 text-[11px] text-slate-300 bg-slate-900/60 p-2.5 rounded-xl border border-slate-700/60">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Nút bấm:</span>
                      <span className="font-bold text-amber-300">{tpl.buttonText || 'Xem mẫu'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Giá quản trị:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {Number(tpl.price || 0) > 0
                          ? `${Number(tpl.price).toLocaleString('vi-VN')} đ`
                          : 'Bỏ giá / Liên hệ'}
                      </span>
                    </div>
                    {tpl.htmlLink && (
                      <div className="flex items-center gap-1 text-sky-400 truncate pt-0.5">
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">{tpl.htmlLink}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-700/70 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(tpl)}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit className="w-3.5 h-3.5 text-amber-400" />
                    <span>Sửa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteTemplate(tpl)}
                    className="py-2 px-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Thêm / Sửa Mẫu Web */}
      {isModalOpen && editingTpl && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1E293B] border border-slate-700 rounded-3xl max-w-2xl w-full p-6 text-white shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <div>
                <h2 className="text-lg font-black text-white">
                  {templates.some((t) => t.id === editingTpl.id)
                    ? 'Chỉnh Sửa Mẫu Giao Diện Web'
                    : 'Thêm Mẫu Giao Diện Web Mới'}
                </h2>
                <p className="text-xs text-slate-400">
                  Thông tin sẽ hiển thị tại trang Thiết Kế Web và trong khung chi tiết khi người dùng bấm Xem mẫu.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTemplate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Tiêu đề mẫu web <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTpl.title || ''}
                    onChange={(e) => setEditingTpl({ ...editingTpl, title: e.target.value })}
                    placeholder="VD: Mẫu Website Bán Hàng Thời Trang 04"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Phân loại</label>
                  <select
                    value={editingTpl.category || 'website'}
                    onChange={(e) =>
                      setEditingTpl({
                        ...editingTpl,
                        category: e.target.value as 'landing' | 'website',
                        categoryLabel:
                          e.target.value === 'landing' ? 'Thiết Kế Landing Page' : 'Thiết Kế Website',
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  >
                    <option value="landing">Thiết Kế Landing Page</option>
                    <option value="website">Thiết Kế Website</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Lĩnh vực / Ngành nghề
                  </label>
                  <input
                    type="text"
                    value={editingTpl.industry || ''}
                    onChange={(e) => setEditingTpl({ ...editingTpl, industry: e.target.value })}
                    placeholder="VD: Thời trang, Giáo dục, Doanh nghiệp..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Mô tả chi tiết (hiển thị khi người dùng bấm nút Xem mẫu)
                </label>
                <textarea
                  rows={3}
                  value={editingTpl.description || ''}
                  onChange={(e) => setEditingTpl({ ...editingTpl, description: e.target.value })}
                  placeholder="Mô tả tính năng nổi bật, bố cục trang, tối ưu SEO & trải nghiệm..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                />
              </div>

              {/* Ảnh mẫu + Upload */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-300">
                  Ảnh mẫu (URL ảnh hoặc tải ảnh từ máy)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={editingTpl.image || ''}
                    onChange={(e) => setEditingTpl({ ...editingTpl, image: e.target.value })}
                    placeholder="/images/web-templates/... hoặc https://..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleUploadImage}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? 'Đang tải...' : 'Tải ảnh lên'}</span>
                  </button>
                </div>
              </div>

              {/* Link HTML */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Link HTML / URL Demo trực tiếp (hoặc thay cho Ảnh mẫu)
                </label>
                <input
                  type="text"
                  value={editingTpl.htmlLink || ''}
                  onChange={(e) => setEditingTpl({ ...editingTpl, htmlLink: e.target.value })}
                  placeholder="VD: https://demo.hoclamonline.com/mau-01 hoặc /templates/landing-01.html"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Nếu có Link HTML, khách bấm &ldquo;{editingTpl.buttonText || 'Xem mẫu'}&rdquo; sẽ xem được trực tiếp giao diện HTML sống động ngay trong khung xem thử.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Giá tiền (VNĐ - nhập 0 nếu ẩn giá)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={editingTpl.price ?? 0}
                    onChange={(e) =>
                      setEditingTpl({ ...editingTpl, price: Number(e.target.value || 0) })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Tiêu đề nút bấm
                  </label>
                  <input
                    type="text"
                    value={editingTpl.buttonText || ''}
                    onChange={(e) => setEditingTpl({ ...editingTpl, buttonText: e.target.value })}
                    placeholder="Mặc định: Xem mẫu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Mã / Nhãn nổi bật
                  </label>
                  <input
                    type="text"
                    value={editingTpl.badge || ''}
                    onChange={(e) => setEditingTpl({ ...editingTpl, badge: e.target.value })}
                    placeholder="VD: BÁN CHẠY / CHUẨN SEO"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Phù hợp nhất cho
                  </label>
                  <input
                    type="text"
                    value={editingTpl.idealFor || ''}
                    onChange={(e) => setEditingTpl({ ...editingTpl, idealFor: e.target.value })}
                    placeholder="VD: Chủ shop, Doanh nghiệp, Giảng viên..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Các điểm nổi bật (mỗi dòng 1 ý - tùy chọn)
                </label>
                <textarea
                  rows={3}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder={"Chuẩn SEO & tốc độ tải nhanh\nTích hợp giỏ hàng & Zalo\nHiển thị đẹp trên mọi điện thoại"}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:outline-hidden focus:border-amber-500"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingTpl.isPublished !== false}
                  onChange={(e) => setEditingTpl({ ...editingTpl, isPublished: e.target.checked })}
                  className="w-4 h-4 accent-amber-500"
                />
                <span>Hiển thị công khai mẫu này trên trang Thiết Kế Web</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 disabled:opacity-60 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Đang lưu...' : 'Lưu Mẫu Giao Diện'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
