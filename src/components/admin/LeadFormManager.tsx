'use client';

import React, { useState, useEffect } from 'react';
import {
  LeadFormSettings,
  DEFAULT_LEAD_FORM_SETTINGS,
  FormFieldConfig,
  CourseFormItem,
} from '@/types/form-settings';
import {
  Save,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  Copy,
  Eye,
  Sliders,
  Link2,
  FileSpreadsheet,
  MessageSquare,
  Sparkles,
  Layers,
  Palette,
  Check,
  AlertCircle,
  HelpCircle,
  Smartphone,
  Globe,
  BookOpen,
  Plus,
  Trash2,
  Edit,
  Clock,
  MapPin,
  User,
  DollarSign,
  Image as ImageIcon,
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  X,
  Code2,
} from 'lucide-react';

const PRESET_BG_COLORS = [
  { name: 'Xanh Sky Chuẩn (Huệ Nguyễn)', hex: '#29B6F6' },
  { name: 'Xanh Đậm Ocean', hex: '#0284C7' },
  { name: 'Xanh Navy Midnight', hex: '#0F172A' },
  { name: 'Tím Indigo Sang Trọng', hex: '#4F46E5' },
  { name: 'Xanh Lá Emerald', hex: '#059669' },
  { name: 'Cam Hoàng Hôn Sunset', hex: '#EA580C' },
  { name: 'Đen Carbon Pro', hex: '#18181B' },
];

const PRESET_BTN_COLORS = [
  { name: 'Đỏ Rực Nổi Bật', hex: '#FF0000' },
  { name: 'Cam Năng Động', hex: '#EA580C' },
  { name: 'Xanh Zalo', hex: '#0068FF' },
  { name: 'Xanh Lá Thịnh Vượng', hex: '#16A34A' },
  { name: 'Tím Tinh Tế', hex: '#7C3AED' },
  { name: 'Đen Sang Trọng', hex: '#0F172A' },
];

const PRESET_BANNER_IMAGES = [
  { name: 'Slide AI Creator', url: '/images/slide-ai-video-creator.jpg' },
  { name: 'Khóa SEO YouTube', url: '/images/course-seo-youtube.jpg' },
  { name: 'Khóa AI Video K02/2026', url: '/images/course-ai-video-k02.jpg' },
  { name: 'Khóa Học Nổi Bật VN', url: '/images/course-featured-vn.jpg' },
  { name: 'Blog Phễu Sales VietQR', url: '/images/blog-sales-funnel-vietqr.jpg' },
  { name: 'Chân Dung Huệ Nguyễn', url: '/images/hue-nguyen-portrait.jpg' },
];

export function LeadFormManager() {
  const [settings, setSettings] = useState<LeadFormSettings>(DEFAULT_LEAD_FORM_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Sub-tabs trong bộ cấu hình
  const [activeSubTab, setActiveSubTab] = useState<'funnel' | 'courses' | 'fields' | 'styling' | 'success'>('courses');

  // Preview Mode: 'form' | 'success'
  const [previewMode, setPreviewMode] = useState<'form' | 'success'>('form');

  // Modal / Form biên tập khóa học
  const [editingCourse, setEditingCourse] = useState<CourseFormItem | null>(null);
  const [showCourseModal, setShowCourseModal] = useState(false);

  // Hiển thị mã Apps Script mẫu cho Google Sheet
  const [showScriptModal, setShowScriptModal] = useState(false);

  // Khóa học đang chọn để xem trước Modal thông tin ở Live Preview
  const [previewSelectedCourseId, setPreviewSelectedCourseId] = useState<string>('');
  const [showPreviewCourseModal, setShowPreviewCourseModal] = useState(false);

  // Tải cấu hình hiện tại từ Server API
  useEffect(() => {
    async function loadSettings() {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/lead-form-settings');
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings(data.settings);
          if (data.settings.courses && data.settings.courses.length > 0) {
            setPreviewSelectedCourseId(data.settings.courses[0].id);
          }
        }
      } catch (err) {
        console.error('Lỗi tải cấu hình form:', err);
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const showNotification = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ message: msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Lưu cấu hình vào cơ sở dữ liệu (hỗ trợ truyền customSettings khi auto-save)
  const saveSettingsToDB = async (customSettings?: LeadFormSettings) => {
    const toSave = customSettings || settings;
    try {
      setSaving(true);
      const res = await fetch('/api/admin/lead-form-settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toSave),
      });
      const data = await res.json();
      if (data.success) {
        showNotification('✅ Đã lưu thay đổi vào cơ sở dữ liệu thành công!', 'success');
        if (data.settings) setSettings(data.settings);
        return true;
      } else {
        showNotification(data.error || 'Lỗi khi lưu cấu hình', 'error');
        return false;
      }
    } catch (err: any) {
      showNotification(err?.message || 'Có lỗi xảy ra', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => saveSettingsToDB();

  // Khôi phục mặc định
  const handleReset = () => {
    if (confirm('Bạn có chắc muốn khôi phục toàn bộ cấu hình form về mặc định ban đầu không?')) {
      setSettings(DEFAULT_LEAD_FORM_SETTINGS);
      showNotification('Đã đặt lại về cấu hình mặc định (Nhớ bấm "Lưu Thay Đổi" để cập nhật DB)');
    }
  };

  // Cập nhật trạng thái từng field
  const updateField = (
    key: keyof LeadFormSettings['fields'],
    fieldKey: keyof FormFieldConfig,
    value: any
  ) => {
    setSettings((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        [key]: {
          ...prev.fields[key],
          [fieldKey]: value,
        },
      },
    }));
  };

  // Bật/tắt hiển thị khóa học trực tiếp trong danh sách và tự động lưu DB
  const toggleCourseEnabled = async (courseId: string) => {
    const updatedCourses = (settings.courses || []).map((c) =>
      c.id === courseId ? { ...c, enabled: !c.enabled } : c
    );
    const newSettings: LeadFormSettings = {
      ...settings,
      courses: updatedCourses,
    };
    setSettings(newSettings);
    await saveSettingsToDB(newSettings);
  };

  // Mở modal tạo mới khóa học
  const handleAddNewCourse = () => {
    const newCourse: CourseFormItem = {
      id: `course_${Date.now()}`,
      title: '',
      bannerImage: '/images/slide-ai-video-creator.jpg',
      instructor: 'Chuyên gia Huệ Nguyễn (Huệ Xây Kênh)',
      curriculum: 'Module 1: ...\nModule 2: ...\nModule 3: ...',
      outcomes: 'Nắm vững kiến thức thực chiến và quy trình triển khai tự động...',
      schedule: 'Tối Thứ 3 & Thứ 5 (20:00 - 22:00)',
      location: 'Online qua Zoom + Kho video xem lại 24/7',
      format: 'online',
      hasPrice: true,
      price: '1.990.000đ',
      enabled: true,
    };
    setEditingCourse(newCourse);
    setShowCourseModal(true);
  };

  // Mở modal sửa khóa học
  const handleEditCourse = (course: CourseFormItem) => {
    setEditingCourse({ ...course });
    setShowCourseModal(true);
  };

  // Xóa khóa học và tự động lưu DB
  const handleDeleteCourse = async (courseId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa thông tin khóa học này khỏi danh sách form?')) {
      const updatedCourses = (settings.courses || []).filter((c) => c.id !== courseId);
      const newSettings: LeadFormSettings = {
        ...settings,
        courses: updatedCourses,
      };
      setSettings(newSettings);
      await saveSettingsToDB(newSettings);
    }
  };

  // Lưu khóa học từ modal và tự động ghi thẳng vào DB
  const handleSaveCourseModal = async () => {
    if (!editingCourse) return;
    if (!editingCourse.title.trim()) {
      alert('Vui lòng nhập tiêu đề khóa học!');
      return;
    }

    const existingCourses = settings.courses || [];
    const index = existingCourses.findIndex((c) => c.id === editingCourse.id);
    let updated: CourseFormItem[];
    if (index >= 0) {
      updated = [...existingCourses];
      updated[index] = editingCourse;
    } else {
      updated = [...existingCourses, editingCourse];
    }

    const newSettings: LeadFormSettings = {
      ...settings,
      courses: updated,
    };

    setSettings(newSettings);
    setShowCourseModal(false);
    setEditingCourse(null);

    // Tự động lưu ngay lập tức vào cơ sở dữ liệu!
    await saveSettingsToDB(newSettings);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    showNotification(`Đã sao chép ${label} vào bộ nhớ tạm!`);
  };

  const enabledCourses = (settings.courses || []).filter((c) => c.enabled);
  const selectedPreviewCourse =
    (settings.courses || []).find((c) => c.id === previewSelectedCourseId) ||
    enabledCourses[0] ||
    (settings.courses || [])[0];

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-400 flex items-center justify-center gap-3">
        <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        <span>Đang nạp cấu hình Form Quản Trị...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200 ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/90 border-rose-500/50 text-rose-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Sliders className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-black text-white flex items-center gap-2">
                Thiết Kế &amp; Quản Lý Form Thu Phễu Lead
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  Local Mode
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Quản lý các khóa học hiển thị, link Google Sheet thu phễu, nhóm Zalo và tùy biến form đăng ký
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all flex items-center gap-1.5 border border-slate-700 cursor-pointer"
            title="Khôi phục mặc định"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mặc Định</span>
          </button>

          <a
            href="/gioi-thieu#form-dang-ky"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 hover:text-sky-200 text-xs font-bold transition-all flex items-center gap-1.5 border border-sky-500/30 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Xem Trang Đăng Ký</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </a>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-black shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? 'Đang lưu...' : 'Lưu Cấu Hình Form'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Configuration & Right Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ========================================================================= */}
        {/* CỘT TRÁI: TABS CẤU HÌNH (7 CỘT)                                            */}
        {/* ========================================================================= */}
        <div className="lg:col-span-7 space-y-4">
          {/* Sub-Tabs Selector */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-900 border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setActiveSubTab('courses')}
              className={`flex-1 min-w-[130px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'courses'
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>1. Khóa Học ({settings.courses?.filter(c => c.enabled).length || 0})</span>
            </button>

            <button
              onClick={() => setActiveSubTab('funnel')}
              className={`flex-1 min-w-[120px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'funnel'
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>2. Phễu Sheet &amp; Zalo</span>
            </button>

            <button
              onClick={() => setActiveSubTab('fields')}
              className={`flex-1 min-w-[110px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'fields'
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>3. Trường Dữ Liệu</span>
            </button>

            <button
              onClick={() => setActiveSubTab('styling')}
              className={`flex-1 min-w-[110px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'styling'
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>4. Giao Diện &amp; Màu</span>
            </button>

            <button
              onClick={() => setActiveSubTab('success')}
              className={`flex-1 min-w-[120px] py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                activeSubTab === 'success'
                  ? 'bg-cyan-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>5. Sau Khi Gửi</span>
            </button>
          </div>

          {/* TAB 1: QUẢN LÝ THÔNG TIN KHÓA HỌC (THEO YÊU CẦU MỚI) */}
          {activeSubTab === 'courses' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    Quản Lý Danh Sách Khóa Học / Lớp Học Cho Form
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Chỉ những khóa học được <strong className="text-cyan-300">tick chọn hiển thị</strong> mới xuất hiện trong dropdown đăng ký trên website
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddNewCourse}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shrink-0 shadow-md cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm Khóa Học Mới</span>
                </button>
              </div>

              {/* Danh sách các khóa học */}
              <div className="space-y-3">
                {(settings.courses || []).length === 0 ? (
                  <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-xl">
                    Chưa có khóa học nào. Hãy bấm &quot;Thêm Khóa Học Mới&quot; ở trên.
                  </div>
                ) : (
                  (settings.courses || []).map((course, idx) => (
                    <div
                      key={course.id || idx}
                      className={`p-4 rounded-xl border transition-all ${
                        course.enabled
                          ? 'bg-slate-950/80 border-cyan-500/30 shadow-md'
                          : 'bg-slate-950/30 border-slate-800 opacity-60'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Checkbox bật tắt hiển thị & Tên khóa học */}
                        <div className="flex items-start gap-3 flex-1">
                          <label className="flex items-center gap-2 cursor-pointer pt-0.5">
                            <input
                              type="checkbox"
                              checked={course.enabled}
                              onChange={() => toggleCourseEnabled(course.id)}
                              className="w-4 h-4 text-cyan-500 rounded border-slate-700 bg-slate-900 focus:ring-cyan-500 cursor-pointer"
                            />
                            <span className="sr-only">Hiển thị</span>
                          </label>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-black text-white">{course.title}</span>
                              {course.enabled ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  ✓ Đang hiển thị trên Web
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
                                  ✕ Ẩn khỏi Web
                                </span>
                              )}
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-300">
                                {course.format === 'online' ? 'Online' : course.format === 'offline' ? 'Offline' : 'Hybrid'}
                              </span>
                              {course.hasPrice && course.price ? (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                  {course.price}
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-400 bg-slate-800/80">
                                  Ẩn học phí
                                </span>
                              )}
                            </div>

                            <div className="text-[11px] text-slate-400 flex items-center gap-3 flex-wrap">
                              <span>👤 {course.instructor}</span>
                              <span>⏰ {course.schedule}</span>
                              <span>📍 {course.location}</span>
                            </div>
                          </div>
                        </div>

                        {/* Thao tác Sửa / Xóa */}
                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewSelectedCourseId(course.id);
                              setShowPreviewCourseModal(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-bold transition-colors cursor-pointer"
                            title="Xem trước popup thông tin"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditCourse(course)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <Edit className="w-3 h-3 text-cyan-400" />
                            <span>Sửa</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(course.id)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-300 text-xs font-bold transition-colors cursor-pointer"
                            title="Xóa khóa học này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PHỄU THU LEAD & ZALO & GOOGLE SHEET */}
          {activeSubTab === 'funnel' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
              <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    Cấu Hình Phễu Thu Thập &amp; Điều Hướng Zalo
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    File Google Sheet thu phễu data và liên kết nhóm Zalo học viên sẽ tham gia sau khi điền
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowScriptModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Mã Script Tự Động Bắn Sheet</span>
                </button>
              </div>

              {/* 1. Link Google Drive / Google Sheet Của Chị Huệ */}
              <div className="space-y-2 p-4 rounded-xl bg-slate-950 border border-emerald-500/30">
                <label className="text-xs font-bold text-white flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    File Google Sheet Thu Phễu Data (Template Chị Huệ):
                  </span>
                  {settings.funnel.googleDriveOrSheetUrl && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(settings.funnel.googleDriveOrSheetUrl, 'Link Sheet')}
                        className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                      <a
                        href={settings.funnel.googleDriveOrSheetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shadow-xs cursor-pointer"
                      >
                        Mở Bảng Tính Của Chị Huệ <ExternalLink className="w-3 h-3 ml-0.5" />
                      </a>
                    </div>
                  )}
                </label>
                <input
                  type="url"
                  value={settings.funnel.googleDriveOrSheetUrl}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      funnel: { ...settings.funnel, googleDriveOrSheetUrl: e.target.value },
                    })
                  }
                  placeholder="https://docs.google.com/spreadsheets/d/1qp_u4bkpEA_q5QzANiX5VGLc14T6kaiOADpnZHig8UY/edit?gid=0#gid=0"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-emerald-300 focus:outline-none focus:border-emerald-500 font-mono"
                />
                <p className="text-[11px] text-slate-400">
                  ✅ File Google Sheet chính thức: <span className="text-emerald-400 font-mono">1qp_u4bkpEA_q5QzANiX5VGLc14T6kaiOADpnZHig8UY</span>
                </p>
              </div>

              {/* 1.1 Link Webhook Tự Động Ghi Vào Sheet */}
              <div className="space-y-2 p-4 rounded-xl bg-slate-950 border border-cyan-500/30">
                <label className="text-xs font-bold text-white flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    Link Webhook Tự Động Bắn Data Vào Sheet (Apps Script Web App):
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowScriptModal(true)}
                    className="text-[11px] text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 cursor-pointer underline"
                  >
                    📖 Xem Hướng Dẫn &amp; Copy Code
                  </button>
                </label>
                <input
                  type="url"
                  value={settings.funnel.webhookUrl || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      funnel: { ...settings.funnel, webhookUrl: e.target.value },
                    })
                  }
                  placeholder="Dán link Web App tại đây: https://script.google.com/macros/s/AKfycb.../exec"
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-cyan-300 focus:outline-none focus:border-cyan-500 font-mono"
                />
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  💡 Để dữ liệu điền form tự động thêm dòng mới vào file Google Sheet của chị, chị chỉ cần dán code Apps Script vào file Sheet (xem nút hướng dẫn phía trên) rồi dán link Web App vào đây.
                </p>
              </div>

              {/* 2. Link Nhóm Zalo Lớp Học */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                    Link Nhóm Zalo Nhận Thông Báo Lớp Học:
                  </span>
                  {settings.funnel.zaloGroupUrl && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyToClipboard(settings.funnel.zaloGroupUrl, 'Link Zalo')}
                        className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                      <a
                        href={settings.funnel.zaloGroupUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-400 hover:underline flex items-center gap-1"
                      >
                        Mở Thử <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </label>
                <input
                  type="url"
                  value={settings.funnel.zaloGroupUrl}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      funnel: { ...settings.funnel, zaloGroupUrl: e.target.value },
                    })
                  }
                  placeholder="https://zalo.me/g/..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
                <p className="text-[11px] text-slate-500">
                  Học viên khi bấm nút &quot;Tham Gia Nhóm Zalo&quot; ở thông báo thành công sẽ được chuyển trực tiếp vào nhóm này.
                </p>
              </div>

              {/* 3. Tên Nhóm Zalo */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-200">
                  Tên Gợi Nhớ Nhóm Zalo (Nội bộ):
                </label>
                <input
                  type="text"
                  value={settings.funnel.zaloGroupName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      funnel: { ...settings.funnel, zaloGroupName: e.target.value },
                    })
                  }
                  placeholder="Ví dụ: Nhóm Zalo Khóa K02/2026 Huệ Nguyễn"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              {/* 4. Switch Tự Động Gửi Webhook */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Tự Động Bắn Lead Sang Webhook Google Sheet
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Gửi payload JSON qua phương thức POST tới link Sheet/Webhook khi có người đăng ký
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.funnel.autoSyncWebhook}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        funnel: { ...settings.funnel, autoSyncWebhook: e.target.checked },
                      })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>
            </div>
          )}

          {/* TAB 3: CẤU HÌNH TRƯỜNG DỮ LIỆU */}
          {activeSubTab === 'fields' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" />
                  Bật / Tắt &amp; Ràng Buộc Các Trường Nhập Liệu
                </h3>
                <p className="text-[11px] text-slate-400">
                  Tùy chỉnh form ngắn gọn hay chi tiết tùy theo chiến dịch quảng cáo và giai đoạn thu phễu
                </p>
              </div>

              {/* Danh sách các fields */}
              <div className="space-y-3">
                {/* 1. Họ và Tên */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      👤 1. Họ và Tên
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.fullName.enabled}
                          onChange={(e) => updateField('fullName', 'enabled', e.target.checked)}
                          className="rounded text-cyan-500"
                        />
                        <span>Hiển thị</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.fullName.required}
                          onChange={(e) => updateField('fullName', 'required', e.target.checked)}
                          className="rounded text-rose-500"
                        />
                        <span className="text-rose-400">Bắt buộc</span>
                      </label>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={settings.fields.fullName.placeholder || ''}
                    onChange={(e) => updateField('fullName', 'placeholder', e.target.value)}
                    placeholder="Placeholder: Họ và Tên Của Bạn"
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>

                {/* 2. Số điện thoại */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      📱 2. Số Điện Thoại (Zalo)
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.phone.enabled}
                          onChange={(e) => updateField('phone', 'enabled', e.target.checked)}
                          className="rounded text-cyan-500"
                        />
                        <span>Hiển thị</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.phone.required}
                          onChange={(e) => updateField('phone', 'required', e.target.checked)}
                          className="rounded text-rose-500"
                        />
                        <span className="text-rose-400">Bắt buộc</span>
                      </label>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={settings.fields.phone.placeholder || ''}
                    onChange={(e) => updateField('phone', 'placeholder', e.target.value)}
                    placeholder="Placeholder: Số điện thoại (Zalo)"
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>

                {/* 3. Email */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      ✉️ 3. Email
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.email.enabled}
                          onChange={(e) => updateField('email', 'enabled', e.target.checked)}
                          className="rounded text-cyan-500"
                        />
                        <span>Hiển thị</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.email.required}
                          onChange={(e) => updateField('email', 'required', e.target.checked)}
                          className="rounded text-rose-500"
                        />
                        <span className="text-rose-400">Bắt buộc</span>
                      </label>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={settings.fields.email.placeholder || ''}
                    onChange={(e) => updateField('email', 'placeholder', e.target.value)}
                    placeholder="Placeholder: Email Của Bạn"
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>

                {/* 4. Địa chỉ */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      🏠 4. Địa Chỉ
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.address.enabled}
                          onChange={(e) => updateField('address', 'enabled', e.target.checked)}
                          className="rounded text-cyan-500"
                        />
                        <span>Hiển thị</span>
                      </label>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={settings.fields.address.placeholder || ''}
                    onChange={(e) => updateField('address', 'placeholder', e.target.value)}
                    placeholder="Placeholder: Địa Chỉ Của Bạn"
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>

                {/* 5. Chọn Khóa Học / Lớp Học */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      🎓 5. Chọn Khóa Học / Lớp Học
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.courseSelect.enabled}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              fields: {
                                ...settings.fields,
                                courseSelect: {
                                  ...settings.fields.courseSelect,
                                  enabled: e.target.checked,
                                },
                              },
                            })
                          }
                          className="rounded text-cyan-500"
                        />
                        <span>Hiển thị</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-900 border border-slate-800">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-sky-400" />
                      Hiển thị nút &quot;Xem chi tiết thông tin khóa học (Lịch &amp; Địa điểm)&quot;
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.fields.courseSelect.showCourseInfoButton}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          fields: {
                            ...settings.fields,
                            courseSelect: {
                              ...settings.fields.courseSelect,
                              showCourseInfoButton: e.target.checked,
                            },
                          },
                        })
                      }
                      className="rounded text-sky-500"
                    />
                  </div>
                </div>

                {/* 6. Người giới thiệu */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      🤝 6. Người Giới Thiệu (Tên &amp; SĐT)
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.referrerName.enabled}
                          onChange={(e) => {
                            const val = e.target.checked;
                            updateField('referrerName', 'enabled', val);
                            updateField('referrerPhone', 'enabled', val);
                          }}
                          className="rounded text-cyan-500"
                        />
                        <span>Bật cả 2 trường</span>
                      </label>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={settings.fields.referrerName.placeholder || ''}
                      onChange={(e) => updateField('referrerName', 'placeholder', e.target.value)}
                      placeholder="Placeholder tên người giới thiệu"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                    />
                    <input
                      type="text"
                      value={settings.fields.referrerPhone.placeholder || ''}
                      onChange={(e) => updateField('referrerPhone', 'placeholder', e.target.value)}
                      placeholder="Placeholder SĐT người giới thiệu"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                    />
                  </div>
                </div>

                {/* 7. Lý do lớn nhất */}
                <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      💬 7. Lý Do Tham Gia Khoá Học
                    </span>
                    <div className="flex items-center gap-4 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 hover:text-white">
                        <input
                          type="checkbox"
                          checked={settings.fields.reason.enabled}
                          onChange={(e) => updateField('reason', 'enabled', e.target.checked)}
                          className="rounded text-cyan-500"
                        />
                        <span>Hiển thị</span>
                      </label>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={settings.fields.reason.placeholder || ''}
                    onChange={(e) => updateField('reason', 'placeholder', e.target.value)}
                    placeholder="Placeholder: Lý do lớn nhất bạn muốn tham gia..."
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: GIAO DIỆN & MÀU SẮC */}
          {activeSubTab === 'styling' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-5">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Palette className="w-4 h-4 text-amber-400" />
                  Màu Sắc Khung Form &amp; Nút Đăng Ký
                </h3>
                <p className="text-[11px] text-slate-400">
                  Tùy biến tiêu đề và màu sắc nhận diện nổi bật
                </p>
              </div>

              {/* Tiêu đề & Subtitle */}
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-200">Tiêu đề Form:</label>
                  <input
                    type="text"
                    value={settings.formTitle}
                    onChange={(e) => setSettings({ ...settings, formTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-200">Mô tả phụ (Subtitle):</label>
                  <textarea
                    rows={2}
                    value={settings.formSubtitle}
                    onChange={(e) => setSettings({ ...settings, formSubtitle: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300"
                  />
                </div>
              </div>

              {/* Màu nền khung Form */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span>Màu Nền Khung Form (Form Card Background):</span>
                  <span className="font-mono text-cyan-400">{settings.formBgColor}</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_BG_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSettings({ ...settings, formBgColor: c.hex })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                        settings.formBgColor === c.hex
                          ? 'border-white text-white shadow-md'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-white/80" />
                      <span className="drop-shadow">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Nút bấm Submit */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-200">Chữ trên nút Đăng Ký:</label>
                <input
                  type="text"
                  value={settings.submitButtonText}
                  onChange={(e) => setSettings({ ...settings, submitButtonText: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                />

                <label className="text-xs font-bold text-slate-200 flex items-center justify-between pt-2">
                  <span>Màu Nút Đăng Ký:</span>
                  <span className="font-mono text-rose-400">{settings.submitButtonColor}</span>
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {PRESET_BTN_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => setSettings({ ...settings, submitButtonColor: c.hex })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                        settings.submitButtonColor === c.hex
                          ? 'border-white text-white shadow-md'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-white/80" />
                      <span className="drop-shadow">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: MÀN HÌNH ĐĂNG KÝ THÀNH CÔNG */}
          {activeSubTab === 'success' && (
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Màn Hình &amp; Lời Cảm Ơn Đăng Ký Thành Công
                </h3>
                <p className="text-[11px] text-slate-400">
                  Nội dung hiển thị ngay sau khi người dùng gửi form, kèm lời mời vào nhóm Zalo thông báo
                </p>
              </div>

              {/* Tiêu đề thông báo */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200">Tiêu đề thông báo:</label>
                <input
                  type="text"
                  value={settings.successState.title}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      successState: { ...settings.successState, title: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-bold"
                />
              </div>

              {/* Lời cảm ơn và điều hướng */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200 flex items-center justify-between">
                  <span>Nội dung cảm ơn (Theo yêu cầu của Chị Huệ):</span>
                  <span className="text-[10px] text-emerald-400">Chuẩn chỉ thị</span>
                </label>
                <textarea
                  rows={3}
                  value={settings.successState.message}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      successState: { ...settings.successState, message: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-emerald-300 font-medium leading-relaxed"
                />
              </div>

              {/* Nút bấm Zalo */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                      Hiển Thị Nút Tham Gia Nhóm Zalo
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Bấm vào sẽ mở nhóm Zalo lớp học đã cấu hình
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.successState.showZaloButton}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          successState: {
                            ...settings.successState,
                            showZaloButton: e.target.checked,
                          },
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>

                {settings.successState.showZaloButton && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-800">
                    <label className="text-[11px] font-bold text-slate-300">
                      Chữ hiển thị trên Nút Zalo:
                    </label>
                    <input
                      type="text"
                      value={settings.successState.zaloButtonText}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          successState: {
                            ...settings.successState,
                            zaloButtonText: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* Nút Phụ Điều Hướng (Về Trang Chủ) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200">
                  Chữ hiển thị nút điều hướng phụ (Mặc định: Về Trang Chủ):
                </label>
                <input
                  type="text"
                  value={settings.successState.secondaryButtonText || 'Về Trang Chủ'}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      successState: {
                        ...settings.successState,
                        secondaryButtonText: e.target.value,
                      },
                    })
                  }
                  placeholder="Về Trang Chủ"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-medium"
                />
              </div>
            </div>
          )}
        </div>

        {/* ========================================================================= */}
        {/* CỘT PHẢI: INTERACTIVE LIVE PREVIEW (5 CỘT)                                 */}
        {/* ========================================================================= */}
        <div className="lg:col-span-5 space-y-4 sticky top-6">
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
            {/* Header Preview */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-black text-white uppercase tracking-wider">
                  Live Preview Thực Tế
                </span>
              </div>

              {/* Mode switch */}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPreviewMode('form')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    previewMode === 'form' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Form Điền
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('success')}
                  className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                    previewMode === 'success' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Khi Thành Công
                </button>
              </div>
            </div>

            {/* Mockup Card Container */}
            <div className="rounded-xl overflow-hidden shadow-2xl border border-slate-800/80 bg-slate-950 p-3 sm:p-4">
              <div className="text-[10px] text-slate-500 text-center mb-2 font-mono">
                — Giao diện khách hàng nhìn thấy trên trang giới thiệu —
              </div>

              {/* Form Khách Hàng */}
              {previewMode === 'form' ? (
                <div
                  className="rounded-xl p-4 sm:p-5 shadow-xl transition-all"
                  style={{ backgroundColor: settings.formBgColor }}
                >
                  <form onSubmit={(e) => e.preventDefault()} className="space-y-2.5">
                    {/* 1. Họ và Tên */}
                    {settings.fields.fullName.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Họ và tên của bạn{' '}
                          {settings.fields.fullName.required && <span className="text-red-600">*</span>}
                        </label>
                        <input
                          type="text"
                          readOnly
                          placeholder={settings.fields.fullName.placeholder || 'Họ và Tên Của Bạn'}
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium"
                        />
                      </div>
                    )}

                    {/* 2. Số điện thoại */}
                    {settings.fields.phone.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Số điện thoại (Zalo){' '}
                          {settings.fields.phone.required && <span className="text-red-600">*</span>}
                        </label>
                        <input
                          type="text"
                          readOnly
                          placeholder={settings.fields.phone.placeholder || 'Số điện thoại (Zalo)'}
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium"
                        />
                      </div>
                    )}

                    {/* 3. Email */}
                    {settings.fields.email.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Địa chỉ Email{' '}
                          {settings.fields.email.required && <span className="text-red-600">*</span>}
                        </label>
                        <input
                          type="text"
                          readOnly
                          placeholder={settings.fields.email.placeholder || 'Email Của Bạn'}
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium"
                        />
                      </div>
                    )}

                    {/* 4. Địa chỉ */}
                    {settings.fields.address.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Địa chỉ của bạn{' '}
                          {settings.fields.address.required && <span className="text-red-600">*</span>}
                        </label>
                        <input
                          type="text"
                          readOnly
                          placeholder={settings.fields.address.placeholder || 'Địa Chỉ Của Bạn'}
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium"
                        />
                      </div>
                    )}

                    {/* 5. Chọn Khóa Học - Dựa trên danh sách khóa học có enabled = true */}
                    {settings.fields.courseSelect.enabled && (
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Khóa học bạn muốn tham gia{' '}
                          {settings.fields.courseSelect.required && <span className="text-red-600">*</span>}
                        </label>
                        <select
                          disabled
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 border border-slate-300 rounded text-xs font-medium cursor-pointer"
                        >
                          <option>
                            {settings.fields.courseSelect.placeholder ||
                              '-- Chọn khoá học bạn muốn tham gia --'}
                          </option>
                          {enabledCourses.map((c) => (
                            <option key={c.id}>
                              {c.title} {c.hasPrice && c.price ? `(${c.price})` : ''}
                            </option>
                          ))}
                        </select>

                        {settings.fields.courseSelect.showCourseInfoButton && (
                          <button
                            type="button"
                            onClick={() => setShowPreviewCourseModal(true)}
                            className="w-full py-2 px-3 rounded-lg bg-white/95 text-sky-900 border border-sky-300 text-[11px] font-bold flex items-center justify-center gap-1.5 hover:bg-white transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-sky-600" />
                            <span>Xem chi tiết thông tin khóa học (Lịch &amp; Địa điểm)</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* 6. Người giới thiệu */}
                    {settings.fields.referrerName.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Họ tên người giới thiệu (Nếu có)
                        </label>
                        <input
                          type="text"
                          readOnly
                          placeholder={
                            settings.fields.referrerName.placeholder ||
                            'Họ Tên Người Giới Thiệu Bạn (Nếu Không Có Thì Bỏ Trống)'
                          }
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium"
                        />
                      </div>
                    )}

                    {/* 7. SĐT người giới thiệu */}
                    {settings.fields.referrerPhone.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          SĐT người giới thiệu (Nếu có)
                        </label>
                        <input
                          type="text"
                          readOnly
                          placeholder={
                            settings.fields.referrerPhone.placeholder ||
                            'SĐT Người Giới Thiệu Bạn (Nếu Không có thì bỏ trống)'
                          }
                          className="w-full px-3.5 py-2.5 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium"
                        />
                      </div>
                    )}

                    {/* 8. Lý do */}
                    {settings.fields.reason.enabled && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-900 mb-1">
                          Lý do lớn nhất bạn muốn tham gia khóa học
                        </label>
                        <textarea
                          rows={2}
                          readOnly
                          placeholder={
                            settings.fields.reason.placeholder ||
                            'Lý do lớn nhất bạn muốn tham gia khoá học là gì?'
                          }
                          className="w-full px-3.5 py-2 bg-white text-slate-900 placeholder-slate-500 rounded border border-slate-300 text-xs font-medium resize-none"
                        />
                      </div>
                    )}

                    {/* Nút Đăng Ký */}
                    <div className="pt-1">
                      <button
                        type="button"
                        className="w-full py-3 text-white font-black text-sm tracking-wide rounded shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                        style={{ backgroundColor: settings.submitButtonColor }}
                      >
                        <span>{settings.submitButtonText || 'Đăng Ký Tham Gia Khoá Học'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* Card Thành Công Mockup */
                <div className="bg-white rounded-xl p-6 text-center space-y-4 shadow-xl border border-slate-200">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>

                  <h3 className="text-lg font-black text-slate-900">
                    {settings.successState.title || 'Đăng Ký Thành Công!'}
                  </h3>

                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {settings.successState.message}
                  </p>

                  {/* Nút tham gia nhóm Zalo (đã bỏ icon thông tin) */}
                  {settings.successState.showZaloButton && (
                    <a
                      href={settings.funnel.zaloGroupUrl || 'https://zalo.me'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0068FF] hover:bg-[#0054cc] text-white font-black text-xs shadow-md transition-all cursor-pointer group"
                    >
                      <span>
                        {settings.successState.zaloButtonText ||
                          'Tham gia nhóm Zalo lớp học nhận thông báo'}
                      </span>
                    </a>
                  )}

                  <div>
                    <button
                      type="button"
                      className="px-5 py-2 rounded-lg bg-slate-900 text-white font-bold text-[11px] hover:bg-slate-800 transition-all cursor-pointer"
                    >
                      {settings.successState.secondaryButtonText || 'Về Trang Chủ'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Thông tin link Sheet của Chị Huệ */}
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-[11px] text-emerald-300 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                Đã kết nối Template Google Sheet Chị Huệ
              </div>
              <p className="text-slate-400 truncate font-mono text-[10px]">
                {settings.funnel.googleDriveOrSheetUrl}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL THÊM / SỬA KHÓA HỌC (COURSE EDITOR MODAL)                          */}
      {/* ========================================================================= */}
      {showCourseModal && editingCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowCourseModal(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-slate-900 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden my-auto max-h-[92vh] flex flex-col text-white animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-black">
                  {editingCourse.title ? `Sửa: ${editingCourse.title}` : 'Thêm Khóa Học Mới Cho Form'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs">
              {/* 1. Tiêu đề khóa học */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-200 flex items-center justify-between">
                  <span>Tiêu đề khóa học: *</span>
                </label>
                <input
                  type="text"
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  placeholder="Ví dụ: Dựng Video Ngắn AI & Edit CapCut Chuyên nghiệp"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white font-bold"
                />
              </div>

              {/* 2. Ảnh Banner */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-200 flex items-center justify-between">
                  <span>Ảnh Banner Khóa Học (URL hoặc chọn mẫu có sẵn):</span>
                </label>
                <input
                  type="text"
                  value={editingCourse.bannerImage || ''}
                  onChange={(e) => setEditingCourse({ ...editingCourse, bannerImage: e.target.value })}
                  placeholder="/images/slide-ai-video-creator.jpg hoặc https://..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-mono text-[11px]"
                />
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-400">Chọn nhanh:</span>
                  {PRESET_BANNER_IMAGES.map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setEditingCourse({ ...editingCourse, bannerImage: img.url })}
                      className="px-2 py-0.5 rounded text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    >
                      {img.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Giảng viên & Hình thức */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-200">Thông tin Giảng Viên:</label>
                  <input
                    type="text"
                    value={editingCourse.instructor}
                    onChange={(e) => setEditingCourse({ ...editingCourse, instructor: e.target.value })}
                    placeholder="Chuyên gia Huệ Nguyễn"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-200">Hình thức học:</label>
                  <select
                    value={editingCourse.format}
                    onChange={(e: any) => setEditingCourse({ ...editingCourse, format: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 cursor-pointer"
                  >
                    <option value="online">Online (Trực tuyến qua Zoom)</option>
                    <option value="offline">Offline (Trực tiếp tại phòng học)</option>
                    <option value="hybrid">Kết hợp Online &amp; Offline</option>
                  </select>
                </div>
              </div>

              {/* 4. Thời gian & Địa điểm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-bold text-slate-200">Thời gian học:</label>
                  <input
                    type="text"
                    value={editingCourse.schedule}
                    onChange={(e) => setEditingCourse({ ...editingCourse, schedule: e.target.value })}
                    placeholder="Tối T3 & T5 (20:00 - 22:00)"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-bold text-slate-200">Địa điểm học:</label>
                  <input
                    type="text"
                    value={editingCourse.location}
                    onChange={(e) => setEditingCourse({ ...editingCourse, location: e.target.value })}
                    placeholder="Online qua Zoom + Kho video xem lại"
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200"
                  />
                </div>
              </div>

              {/* 5. Chi phí tham gia (Checkbox + input giá nếu tích) */}
              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-200 flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingCourse.hasPrice}
                      onChange={(e) => setEditingCourse({ ...editingCourse, hasPrice: e.target.checked })}
                      className="w-4 h-4 text-cyan-500 rounded border-slate-700 bg-slate-900 cursor-pointer"
                    />
                    <span>Hiển thị chi phí tham gia khóa học</span>
                  </label>
                  <span className="text-[10px] text-slate-400">
                    {editingCourse.hasPrice ? 'Đang bật hiển thị giá' : 'Không tích: Ẩn giá (báo giá sau)'}
                  </span>
                </div>

                {editingCourse.hasPrice && (
                  <div className="space-y-1 pt-1.5 border-t border-slate-800">
                    <label className="text-[11px] font-bold text-amber-300">Nhập mức học phí / chi phí:</label>
                    <input
                      type="text"
                      value={editingCourse.price || ''}
                      onChange={(e) => setEditingCourse({ ...editingCourse, price: e.target.value })}
                      placeholder="Ví dụ: 1.990.000đ hoặc Ưu đãi 50%"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-amber-300 font-bold"
                    />
                  </div>
                )}
              </div>

              {/* 6. Nội dung đào tạo */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-200">Nội dung đào tạo (Modules / Lộ trình):</label>
                <textarea
                  rows={3}
                  value={editingCourse.curriculum}
                  onChange={(e) => setEditingCourse({ ...editingCourse, curriculum: e.target.value })}
                  placeholder="Module 1: ...&#10;Module 2: ...&#10;Module 3: ..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 leading-relaxed"
                />
              </div>

              {/* 7. Kết quả đạt được */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-200">Kết quả đạt được sau khóa học:</label>
                <textarea
                  rows={2}
                  value={editingCourse.outcomes}
                  onChange={(e) => setEditingCourse({ ...editingCourse, outcomes: e.target.value })}
                  placeholder="Tự tay làm được video ngắn chất lượng cao; Nắm vững quy trình tự động hóa..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 leading-relaxed"
                />
              </div>

              {/* 8. Tick chọn hiển thị */}
              <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-800/50 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Hiển thị khóa học này trong danh sách đăng ký</span>
                  <span className="text-[10px] text-slate-400">Nếu bỏ tick, khóa học sẽ được lưu trong hệ thống nhưng không hiện trên form web</span>
                </div>
                <input
                  type="checkbox"
                  checked={editingCourse.enabled}
                  onChange={(e) => setEditingCourse({ ...editingCourse, enabled: e.target.checked })}
                  className="w-5 h-5 text-cyan-500 rounded border-slate-700 bg-slate-900 cursor-pointer"
                />
              </div>
            </div>

            {/* Footer Modal */}
            <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowCourseModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSaveCourseModal}
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs shadow-md cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                <span>{saving ? 'Đang Lưu...' : 'Cập Nhật & Lưu Khóa Học'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL MÃ GOOGLE APPS SCRIPT CHO SHEET CỦA CHỊ HUỆ                         */}
      {/* ========================================================================= */}
      {showScriptModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowScriptModal(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-slate-900 rounded-3xl shadow-2xl border border-slate-700 overflow-hidden my-auto max-h-[92vh] flex flex-col text-white animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-950 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-black">
                  Mã Script Tự Động Lưu Data Vào Google Sheet Chị Huệ
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                className="w-7 h-7 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs text-slate-300">
              <p className="text-slate-200">
                Để dữ liệu học viên điền trên form tự động ghi dòng vào file Google Sheet của Chị Huệ, Chị chỉ cần thực hiện 4 bước đơn giản:
              </p>

              <ol className="list-decimal pl-5 space-y-2 text-slate-200 leading-relaxed">
                <li>
                  Mở file Google Sheet của chị:{' '}
                  <a
                    href={settings.funnel.googleDriveOrSheetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-400 font-bold underline font-mono"
                  >
                    Bấm Mở File Sheet Template (1qp_u4bkpEA...)
                  </a>
                </li>
                <li>
                  Vào menu <strong>Tiện ích mở rộng (Extensions)</strong> &gt; chọn <strong>Apps Script</strong>.
                </li>
                <li>
                  Xóa toàn bộ mã cũ và dán đoạn mã bên dưới vào, sau đó bấm biểu tượng đĩa mềm <strong>Lưu (Save)</strong>.
                </li>
                <li>
                  Bấm nút <strong>Triển khai (Deploy)</strong> &gt; <strong>Tùy chọn triển khai mới (New deployment)</strong> &gt; Chọn loại <strong>Ứng dụng web (Web app)</strong> &gt; Ai có quyền truy cập: chọn <strong>Bất kỳ ai (Anyone)</strong> &gt; Bấm <strong>Triển khai</strong> &gt; Copy link Web App dán vào ô <em>&quot;Link Webhook Tự Động Bắn Data Vào Sheet&quot;</em> trên website.
                </li>
              </ol>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const code = `function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    // Tính STT tự động theo số hàng hiện tại
    var lastRow = sheet.getLastRow();
    var stt = lastRow >= 1 ? lastRow : 1;
    
    // Thêm dòng mới đúng 9 cột theo mẫu file Google Sheet của Chị Huệ:
    // 1. STT | 2. Họ tên | 3. SĐT | 4. Email | 5. Địa chỉ
    // 6. Khóa học | 7. Tên người giới thiệu | 8. SDT người giới thiệu | 9. Lý do học
    sheet.appendRow([
      stt,
      data.fullName || '',
      data.phone || '',
      data.email || '',
      data.address || '',
      data.courseName || '',
      data.referrerName || '',
      data.referrerPhone || '',
      data.reason || ''
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ result: "success", row: lastRow + 1 }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ result: "error", error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Webhook HocLamOnline hoạt động tốt!");
}`;
                    copyToClipboard(code, 'Mã Apps Script');
                  }}
                  className="absolute top-2 right-2 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-emerald-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> Copy Code
                </button>
                <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-300 overflow-x-auto leading-relaxed">
{`function doPost(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getActiveSheet();
    var data = JSON.parse(e.postData.contents);
    
    // Tính STT tự động theo số hàng hiện tại
    var lastRow = sheet.getLastRow();
    var stt = lastRow >= 1 ? lastRow : 1;
    
    // Thêm dòng mới đúng 9 cột theo mẫu file Google Sheet của Chị Huệ:
    // 1. STT | 2. Họ tên | 3. SĐT | 4. Email | 5. Địa chỉ
    // 6. Khóa học | 7. Tên người giới thiệu | 8. SDT người giới thiệu | 9. Lý do học
    sheet.appendRow([
      stt,
      data.fullName || '',
      data.phone || '',
      data.email || '',
      data.address || '',
      data.courseName || '',
      data.referrerName || '',
      data.referrerPhone || '',
      data.reason || ''
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({ result: "success", row: lastRow + 1 }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ result: "error", error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Webhook HocLamOnline hoạt động tốt!");
}`}
                </pre>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-end">
              <button
                type="button"
                onClick={() => setShowScriptModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL XEM TRƯỚC THÔNG TIN KHÓA HỌC (LIVE PREVIEW MODAL)                  */}
      {/* ========================================================================= */}
      {showPreviewCourseModal && selectedPreviewCourse && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowPreviewCourseModal(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col text-slate-900 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="px-5 py-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <h3 className="text-base font-black">Thông Tin Chi Tiết Khóa Học</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewCourseModal(false)}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Selector nhanh giữa các khóa học */}
            {enabledCourses.length > 1 && (
              <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 shrink-0 overflow-x-auto flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500 shrink-0 mr-1">Khóa học:</span>
                {enabledCourses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPreviewSelectedCourseId(c.id)}
                    className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                      selectedPreviewCourse.id === c.id
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>
            )}

            {/* Nội dung chi tiết */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1">
              {/* Banner */}
              {selectedPreviewCourse.bannerImage && (
                <div className="relative w-full h-44 sm:h-52 rounded-2xl overflow-hidden shadow-md">
                  <img
                    src={selectedPreviewCourse.bannerImage}
                    alt={selectedPreviewCourse.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent flex items-end p-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-white text-slate-900 shadow">
                      {selectedPreviewCourse.format === 'online' ? 'Trực Tuyến Zoom' : selectedPreviewCourse.format === 'offline' ? 'Offline Trực Tiếp' : 'Hybrid Kết Hợp'}
                    </span>
                  </div>
                </div>
              )}

              {/* Tiêu đề & Học phí */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedPreviewCourse.hasPrice && selectedPreviewCourse.price ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-black">
                      Học phí: {selectedPreviewCourse.price}
                    </span>
                  ) : null}
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                    Giảng viên: {selectedPreviewCourse.instructor}
                  </span>
                </div>
                <h4 className="text-xl font-black text-slate-900">{selectedPreviewCourse.title}</h4>
              </div>

              {/* Lịch học & Địa điểm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                  <span className="font-bold text-amber-800 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-600" /> Thời gian học:
                  </span>
                  <p className="font-semibold text-slate-800">{selectedPreviewCourse.schedule}</p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1">
                  <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Địa điểm học:
                  </span>
                  <p className="font-semibold text-slate-800">{selectedPreviewCourse.location}</p>
                </div>
              </div>

              {/* Nội dung đào tạo */}
              {selectedPreviewCourse.curriculum && (
                <div className="space-y-1.5 text-xs">
                  <span className="font-black text-slate-900 uppercase tracking-wide">Nội dung đào tạo:</span>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-line">
                    {selectedPreviewCourse.curriculum}
                  </div>
                </div>
              )}

              {/* Kết quả đạt được */}
              {selectedPreviewCourse.outcomes && (
                <div className="space-y-1.5 text-xs">
                  <span className="font-black text-slate-900 uppercase tracking-wide">Kết quả đạt được:</span>
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-900 leading-relaxed font-medium">
                    {selectedPreviewCourse.outcomes}
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setShowPreviewCourseModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 cursor-pointer"
              >
                Đóng Xem Trước
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
