"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import {
  Volume2,
  Plus,
  Upload,
  Play,
  Pause,
  Trash2,
  Edit3,
  Download,
  FileSpreadsheet,
  Search,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Repeat,
  ExternalLink,
  X,
} from "lucide-react";
import { SOUND_GROUPS } from "@/lib/sfx/catalog-300";
import type { SoundEffectItem, SoundIntensity, SoundStatus } from "@/lib/sfx/types";

interface AdminStats {
  total: number;
  publicCount: number;
  hiddenCount: number;
  readyFilesCount: number;
  pendingFilesCount: number;
  totalDownloads: number;
  totalPlays: number;
}

const SAMPLE_CSV = `id,name,englishName,groupNumber,description,tags,format,isLoop,license,sourceName,status,mood,contextSetting,soundObject,intensity
SFX-301,Tiếng chuông mở đầu khóa học,Course Intro Bell,3,Tiếng chuông nhẹ nhàng mở đầu video giảng dạy,"chuong;mo dau;giao duc;intro",MP3,0,CC0 - Miễn phí thương mại,HocLamOnline Original,public,hao-hung,studio,chuong,vua-phai
SFX-302,Nhạc nền tập trung học tập,Study Focus Loop,19,Giai điệu lo-fi nhẹ nhàng giúp tập trung,"hoc tap;thu gian;lofi;loop",MP3,1,CC0 - Miễn phí thương mại,HocLamOnline Original,public,thu-gian,studio,nhac-nen,nhe-nhang`;

export default function AdminSoundEffectsPage() {
  const [items, setItems] = useState<SoundEffectItem[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQ, setSearchQ] = useState("");
  const [fileFilter, setFileFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [groupFilter, setGroupFilter] = useState("all");
  const [page, setPage] = useState(1);
  const perPage = 30;

  // Test Audio Player
  const testAudioRef = useRef<HTMLAudioElement | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResultMsg, setTestResultMsg] = useState<{ id: string; ok: boolean; msg: string } | null>(null);

  // Edit / Create Modal
  const [editingItem, setEditingItem] = useState<Partial<SoundEffectItem> | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [tagsInput, setTagsInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // CSV Modal
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [csvImporting, setCsvImporting] = useState(false);

  const [bannerMsg, setBannerMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showBanner = (type: "success" | "error", text: string) => {
    setBannerMsg({ type, text });
    setTimeout(() => setBannerMsg(null), 5000);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        q: searchQ,
        fileStatus: fileFilter,
        status: statusFilter,
      });
      if (groupFilter !== "all") params.set("group", groupFilter);
      const res = await fetch(`/api/admin/sfx?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        setStats(data.stats || null);
      }
    } catch {
      showBanner("error", "Không thể tải dữ liệu thư viện âm thanh.");
    } finally {
      setLoading(false);
    }
  }, [searchQ, fileFilter, statusFilter, groupFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Kiểm tra file có phát được không
  const handleTestPlay = async (item: SoundEffectItem) => {
    const audio = testAudioRef.current;
    if (!audio) return;

    if (!item.audioUrl) {
      setTestResultMsg({ id: item.id, ok: false, msg: "Chưa có file âm thanh để kiểm tra." });
      return;
    }

    if (testingId === item.id) {
      audio.pause();
      setTestingId(null);
      return;
    }

    setTestingId(item.id);
    setTestResultMsg(null);
    audio.src = item.audioUrl;
    try {
      await audio.play();
      setTestResultMsg({ id: item.id, ok: true, msg: `Phát thử "${item.name}" thành công (${item.format})` });
    } catch {
      setTestingId(null);
      setTestResultMsg({ id: item.id, ok: false, msg: `Lỗi: File của "${item.name}" không phát được!` });
    }
  };

  // Upload / Replace MP3 or WAV directly
  const handleFileUpload = async (soundId: string, file: File) => {
    setUploadingId(soundId);
    try {
      const fd = new FormData();
      fd.append("soundId", soundId);
      fd.append("file", file);

      const res = await fetch("/api/admin/sfx/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showBanner("error", data.error || "Tải lên file âm thanh thất bại.");
      } else {
        showBanner(
          "success",
          `Đã tải lên & kiểm tra phát file thành công cho ${soundId} (${data.item.durationSeconds}s, ${data.item.format}).`
        );
        if (editingItem && editingItem.id === soundId) {
          setEditingItem(data.item);
        }
        loadData();
      }
    } catch {
      showBanner("error", "Lỗi kết nối khi upload file âm thanh.");
    } finally {
      setUploadingId(null);
    }
  };

  const openCreateModal = () => {
    setIsNewItem(true);
    setTagsInput("");
    setEditingItem({
      name: "",
      englishName: "",
      groupNumber: 1,
      description: "",
      format: "MP3",
      isLoop: false,
      license: "CC0 - Miễn phí thương mại",
      sourceName: "Admin Upload",
      status: "public",
      mood: "tu-nhien",
      contextSetting: "studio",
      soundObject: "sfx",
      intensity: "vua-phai",
    });
  };

  const openEditModal = (item: SoundEffectItem) => {
    setIsNewItem(false);
    setTagsInput(item.tags.join(", "));
    setEditingItem({ ...item });
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem?.name?.trim()) {
      showBanner("error", "Tên hiệu ứng không được để trống.");
      return;
    }
    setSaving(true);
    try {
      const parsedTags = tagsInput
        .split(/[,;]/)
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);

      const res = await fetch("/api/admin/sfx", {
        method: isNewItem ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editingItem,
          tags: parsedTags,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showBanner("error", data.error || "Lưu thông tin thất bại.");
      } else {
        showBanner("success", isNewItem ? "Đã thêm hiệu ứng mới!" : `Đã cập nhật ${data.item.id}!`);
        setEditingItem(null);
        loadData();
      }
    } catch {
      showBanner("error", "Lỗi kết nối khi lưu.");
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPatch = async (id: string, patch: Partial<SoundEffectItem>) => {
    try {
      const res = await fetch("/api/admin/sfx", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (data.success) {
        setItems((prev) => prev.map((it) => (it.id === id ? data.item : it)));
        loadData();
      }
    } catch {}
  };

  const handleDelete = async (item: SoundEffectItem) => {
    if (!confirm(`Xác nhận xóa vĩnh viễn hiệu ứng "${item.name}" (${item.id})?`)) return;
    try {
      const res = await fetch(`/api/admin/sfx?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showBanner("success", `Đã xóa ${item.id}.`);
        loadData();
      }
    } catch {
      showBanner("error", "Lỗi khi xóa hiệu ứng.");
    }
  };

  const handleCsvImport = async () => {
    if (!csvText.trim()) return;
    setCsvImporting(true);
    try {
      const res = await fetch("/api/admin/sfx/csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csvText }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        showBanner("error", data.error || "Lỗi nhập CSV.");
      } else {
        showBanner("success", data.message);
        setCsvModalOpen(false);
        loadData();
      }
    } catch {
      showBanner("error", "Lỗi kết nối khi nhập CSV.");
    } finally {
      setCsvImporting(false);
    }
  };

  const pagedItems = items.slice((page - 1) * perPage, page * perPage);
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));

  return (
    <div className="space-y-6">
      <audio
        ref={testAudioRef}
        onEnded={() => setTestingId(null)}
        onError={() => {
          if (testingId) {
            setTestResultMsg({ id: testingId, ok: false, msg: "Lỗi: Không phát được file này!" });
            setTestingId(null);
          }
        }}
      />

      {/* HEADER BAR */}
      <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
            Quản Trị Sound Effects Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2.5 pt-1">
            <Volume2 className="w-7 h-7 text-[#F28A24]" />
            <span>Thư Viện Hiệu Ứng Âm Thanh</span>
          </h1>
          <p className="text-xs text-[#526987]">
            Upload MP3/WAV, kiểm tra phát file, quản lý giấy phép thương mại, gắn nhãn AI và nhập danh sách CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/sound-effects"
            target="_blank"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Mở Studio Công Khai</span>
          </Link>

          <a
            href="/api/admin/sfx/csv"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Xuất CSV</span>
          </a>

          <button
            type="button"
            onClick={() => setCsvModalOpen(true)}
            className="px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Nhập CSV</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-[#F28A24] hover:bg-[#d9771a] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Hiệu Ứng</span>
          </button>
        </div>
      </div>

      {/* BANNER FEEDBACK */}
      {bannerMsg && (
        <div
          className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs font-bold ${
            bannerMsg.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {bannerMsg.type === "success" ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{bannerMsg.text}</span>
          </div>
          <button onClick={() => setBannerMsg(null)} className="cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TEST PLAY STATUS */}
      {testResultMsg && (
        <div
          className={`p-3 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            testResultMsg.ok
              ? "bg-blue-50 border-blue-200 text-blue-800"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>{testResultMsg.msg}</span>
        </div>
      )}

      {/* KPI CARDS */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="bg-white p-4 rounded-2xl border border-[#D9E8F8]">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Tổng mục danh mục</p>
            <p className="text-2xl font-black text-[#10234A] mt-1">{stats.total}</p>
          </div>
          <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200">
            <p className="text-[11px] font-bold text-emerald-700 uppercase">Đã có file MP3/WAV</p>
            <p className="text-2xl font-black text-emerald-800 mt-1">{stats.readyFilesCount}</p>
          </div>
          <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
            <p className="text-[11px] font-bold text-amber-700 uppercase">Chờ Admin bổ sung</p>
            <p className="text-2xl font-black text-amber-800 mt-1">{stats.pendingFilesCount}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#D9E8F8]">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Tổng lượt nghe</p>
            <p className="text-2xl font-black text-[#1261FF] mt-1">{stats.totalPlays}</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-[#D9E8F8]">
            <p className="text-[11px] font-bold text-slate-400 uppercase">Tổng lượt tải</p>
            <p className="text-2xl font-black text-[#F28A24] mt-1">{stats.totalDownloads}</p>
          </div>
        </div>
      )}

      {/* FILTER BAR */}
      <div className="bg-white p-4 rounded-2xl border border-[#D9E8F8] grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQ}
            onChange={(e) => {
              setSearchQ(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo mã SFX, tên Việt, English hoặc từ khóa..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={groupFilter}
            onChange={(e) => {
              setGroupFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
          >
            <option value="all">Tất cả 9 Thể loại</option>
            {SOUND_GROUPS.map((g) => (
              <option key={g.groupNumber} value={g.groupNumber}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={fileFilter}
            onChange={(e) => {
              setFileFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
          >
            <option value="all">File: Tất cả</option>
            <option value="ready">Đã có file MP3/WAV</option>
            <option value="pending">Chưa có file (Cần up)</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
          >
            <option value="all">Trạng thái: Tất cả</option>
            <option value="public">Đang công khai</option>
            <option value="hidden">Đang ẩn</option>
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      <div className="bg-white rounded-3xl border border-[#D9E8F8] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <th className="p-3.5">Mã &amp; Tên hiệu ứng</th>
                <th className="p-3.5">Nhóm / Danh mục</th>
                <th className="p-3.5">Kiểm tra File</th>
                <th className="p-3.5">Loop &amp; Hiển thị</th>
                <th className="p-3.5">Nghe / Tải</th>
                <th className="p-3.5">Giấy phép &amp; Nguồn</th>
                <th className="p-3.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Đang tải danh sách...
                  </td>
                </tr>
              ) : pagedItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    Không tìm thấy mục nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                pagedItems.map((item) => {
                  const hasFile = Boolean(item.audioUrl);
                  const isTesting = testingId === item.id;
                  const isUploading = uploadingId === item.id;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-3.5 max-w-[230px]">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-slate-100 text-slate-600">
                            {item.id}
                          </span>
                          <span className="font-bold text-slate-900 truncate">{item.name}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{item.englishName}</p>
                      </td>

                      <td className="p-3.5">
                        <span className="font-semibold text-[#1261FF]">{item.subcategory}</span>
                        <p className="text-[10px] text-slate-400">Nhóm {String(item.groupNumber).padStart(2, "0")}</p>
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleTestPlay(item)}
                            disabled={!hasFile}
                            title={hasFile ? "Kiểm tra phát thử" : "Chưa có file"}
                            className={`p-1.5 rounded-lg border cursor-pointer disabled:opacity-35 ${
                              isTesting
                                ? "bg-[#F28A24] text-white border-[#F28A24]"
                                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {isTesting ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          </button>

                          <label className="cursor-pointer px-2 py-1.5 rounded-lg border border-dashed border-slate-300 hover:border-[#F28A24] text-[10px] font-bold text-slate-700 bg-white inline-flex items-center gap-1">
                            <Upload className="w-3 h-3 text-[#F28A24]" />
                            <span>{isUploading ? "Đang up..." : hasFile ? `Thay (${item.format})` : "Up MP3/WAV"}</span>
                            <input
                              type="file"
                              accept=".mp3,.wav,audio/mpeg,audio/wav"
                              className="hidden"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleFileUpload(item.id, f);
                                e.target.value = "";
                              }}
                            />
                          </label>
                        </div>
                        {hasFile && (
                          <p className="text-[10px] text-emerald-700 mt-1 font-medium">
                            ✓ {item.durationSeconds}s • {((item.fileSize || 0) / 1024).toFixed(1)} KB
                          </p>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleQuickPatch(item.id, { isLoop: !item.isLoop })}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                              item.isLoop
                                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                                : "bg-slate-50 border-slate-200 text-slate-400"
                            }`}
                          >
                            <Repeat className="w-3 h-3" /> Loop
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleQuickPatch(item.id, {
                                status: item.status === "public" ? "hidden" : "public",
                              })
                            }
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border inline-flex items-center gap-1 cursor-pointer ${
                              item.status === "public"
                                ? "bg-blue-50 border-blue-200 text-blue-700"
                                : "bg-rose-50 border-rose-200 text-rose-700"
                            }`}
                          >
                            {item.status === "public" ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                            <span>{item.status === "public" ? "Công khai" : "Ẩn"}</span>
                          </button>
                        </div>
                      </td>

                      <td className="p-3.5 font-mono">
                        <span className="text-slate-700 font-bold">{item.plays}</span> nghe •{" "}
                        <span className="text-[#F28A24] font-bold">{item.downloads}</span> tải
                      </td>

                      <td className="p-3.5 max-w-[180px]">
                        <p className="text-[11px] font-semibold text-slate-700 truncate">{item.license}</p>
                        <p className="text-[10px] text-slate-400 truncate">{item.sourceName || "Chưa ghi nguồn"}</p>
                      </td>

                      <td className="p-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1261FF] mr-1 cursor-pointer"
                          title="Chỉnh sửa chi tiết"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 cursor-pointer"
                          title="Xóa hiệu ứng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="p-3.5 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Trang {page} / {totalPages} ({items.length} kết quả)
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 cursor-pointer"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MODAL EDIT / CREATE SFX */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveItem}
            className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="font-extrabold text-lg text-[#10234A]">
                {isNewItem ? "Thêm Hiệu Ứng Âm Thanh Mới" : `Chỉnh Sửa Hiệu Ứng (${editingItem.id})`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tên tiếng Việt *</label>
                <input
                  required
                  value={editingItem.name || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Tên tiếng Anh *</label>
                <input
                  required
                  value={editingItem.englishName || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, englishName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nhóm (1–20)</label>
                <select
                  value={editingItem.groupNumber || 1}
                  onChange={(e) => setEditingItem({ ...editingItem, groupNumber: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  {SOUND_GROUPS.map((g) => (
                    <option key={g.groupNumber} value={g.groupNumber}>
                      Nhóm {String(g.groupNumber).padStart(2, "0")}: {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Trạng thái</label>
                <select
                  value={editingItem.status || "public"}
                  onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value as SoundStatus })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="public">Công khai</option>
                  <option value="hidden">Tạm ẩn</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Mô tả âm thanh</label>
                <textarea
                  rows={2}
                  value={editingItem.description || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Từ khóa tiếng Việt &amp; tiếng Anh (cách nhau bằng dấu phẩy)
                </label>
                <input
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="whoosh, chuyển cảnh, transition, nhanh..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Cảm xúc (AI tag)</label>
                <input
                  value={editingItem.mood || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, mood: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Bối cảnh (AI tag)</label>
                <input
                  value={editingItem.contextSetting || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, contextSetting: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Vật thể (AI tag)</label>
                <input
                  value={editingItem.soundObject || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, soundObject: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Cường độ</label>
                <select
                  value={editingItem.intensity || "vua-phai"}
                  onChange={(e) => setEditingItem({ ...editingItem, intensity: e.target.value as SoundIntensity })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                >
                  <option value="nhe-nhang">Nhẹ nhàng</option>
                  <option value="vua-phai">Vừa phải</option>
                  <option value="manh-me">Mạnh mẽ</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Giấy phép sử dụng</label>
                <input
                  value={editingItem.license || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, license: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nguồn âm thanh hợp pháp</label>
                <input
                  value={editingItem.sourceName || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, sourceName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="sm:col-span-2 flex items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingItem.isLoop)}
                    onChange={(e) => setEditingItem({ ...editingItem, isLoop: e.target.checked })}
                  />
                  <span>Cho phép phát lặp (Loop ∞)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-[#1261FF] hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
              >
                {saving ? "Đang lưu..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL CSV IMPORT */}
      {csvModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-lg text-[#10234A]">
                Nhập Danh Sách Âm Thanh Hàng Loạt Bằng CSV
              </h2>
              <button onClick={() => setCsvModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600">
              Chọn file <code>.csv</code> hoặc dán trực tiếp nội dung CSV bên dưới (hỗ trợ cả tiếng Việt &amp; từ khóa). Bạn có thể tải CSV mẫu bằng nút <strong>Xuất CSV</strong>.
            </p>

            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  f.text().then((txt) => setCsvText(txt));
                }
              }}
              className="text-xs"
            />

            <textarea
              rows={8}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              className="w-full p-3 rounded-2xl border border-slate-200 font-mono text-[11px]"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCsvModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleCsvImport}
                disabled={csvImporting}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                {csvImporting ? "Đang nhập..." : "Bắt đầu nhập CSV"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
