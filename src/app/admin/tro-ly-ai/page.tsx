"use client";

import React, { useState } from "react";
import { useAuth, AdminAITool } from "@/context/AuthContext";
import { Sparkles, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function AdminAIToolsPage() {
  const { aiToolsList, addAITool, deleteAITool } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Soạn bài 5512");
  const [badgeText, setBadgeText] = useState("HOT");

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    const safeSlug = slug || title.toLowerCase().replace(/[^a-z0-9]/g, "-");

    try {
      const { insertAIToolToSupabase } = await import("@/lib/supabase/db");
      const dbTool = await insertAIToolToSupabase({
        title,
        slug: safeSlug,
        category,
        price: 0,
        is_free: true,
        badge_text: badgeText || "Mới",
      });

      addAITool({
        id: dbTool.id,
        title: dbTool.title,
        slug: dbTool.slug,
        category: dbTool.category,
        price: dbTool.price,
        is_free: dbTool.is_free,
        badge_text: dbTool.badge_text || "Mới",
      });
    } catch {
      addAITool({
        title,
        slug: safeSlug,
        category,
        price: 0,
        is_free: true,
        badge_text: badgeText || "Mới",
      });
    }

    setIsModalOpen(false);
    setTitle("");
    setSlug("");
  };

  const handleDeleteAITool = async (id: string) => {
    try {
      const { deleteAIToolFromSupabase } = await import("@/lib/supabase/db");
      await deleteAIToolFromSupabase(id);
    } catch (err) {
      console.warn("Delete AI Tool error:", err);
    }
    deleteAITool(id);
  };

  return (
    <div className="space-y-6">

          {/* PAGE TITLE BAR */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#1261FF] uppercase tracking-wider bg-[#EAF5FF] px-3 py-1 rounded-full border border-[#D9E8F8]">
                Quản lý Trợ lý AI Giảng dạy
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10234A] flex items-center gap-2">
                <Sparkles className="w-8 h-8 text-purple-600" />
                <span>Danh Sách Công Cụ Trợ Lý AI ({aiToolsList.length})</span>
              </h1>
              <p className="text-xs text-[#526987]">
                Thêm công cụ AI mới, thiết lập prompts mẫu và cấu hình hiển thị trên giao diện học viên.
              </p>
            </div>

            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl px-5 py-2.5 text-xs gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Trợ Lý AI Mới</span>
            </Button>
          </div>

          {/* QUICK STATS CARDS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Tổng công cụ AI</span>
              <p className="text-xl sm:text-2xl font-black text-[#10234A]">{aiToolsList.length}</p>
            </div>
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Trợ lý Soạn bài 5512</span>
              <p className="text-xl sm:text-2xl font-black text-purple-600">Đang kích hoạt</p>
            </div>
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Chế độ truy cập</span>
              <p className="text-xl sm:text-2xl font-black text-emerald-600">Miễn phí cho GV</p>
            </div>
            <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#D9E8F8] shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Mô hình AI</span>
              <p className="text-xl sm:text-2xl font-black text-blue-600">Gemini 2.5 Flash</p>
            </div>
          </div>

          {/* AI TOOLS TABLE */}
          <div className="bg-white rounded-3xl border border-[#D9E8F8] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5FAFF] border-b border-[#D9E8F8] text-[#526987] uppercase font-extrabold">
                  <tr>
                    <th className="py-4 px-6">Tên công cụ AI</th>
                    <th className="py-4 px-6">Chuyên mục</th>
                    <th className="py-4 px-6">Thẻ Badge</th>
                    <th className="py-4 px-6">Giá sử dụng</th>
                    <th className="py-4 px-6 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF5FF]">
                  {aiToolsList.map((tool: AdminAITool) => (
                    <tr key={tool.id} className="hover:bg-[#F5FAFF]/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-bold text-[#10234A] text-sm">{tool.title}</div>
                        <div className="text-[#526987] font-mono text-[11px]">/cong-cu-ai/{tool.slug}</div>
                      </td>

                      <td className="py-4 px-6 text-[#526987] font-medium">{tool.category}</td>

                      <td className="py-4 px-6">
                        <span className="bg-purple-50 text-purple-700 border border-purple-200 px-2.5 py-0.5 rounded-full font-bold text-[10px]">
                          {tool.badge_text || "Miễn phí"}
                        </span>
                      </td>

                      <td className="py-4 px-6 font-bold text-emerald-600">
                        {tool.is_free ? "Miễn phí" : `${tool.price.toLocaleString("vi-VN")} đ`}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleDeleteAITool(tool.id)}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 transition-colors"
                          title="Xóa công cụ AI"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ADD AI TOOL MODAL */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b pb-3 border-slate-100">
                  <h3 className="font-extrabold text-slate-900 text-lg">Thêm Trợ Lý AI Mới</h3>
                  <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tên Công cụ AI</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ví dụ: Tạo Kịch bản Slide Bài giảng"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Đường dẫn Slug</label>
                    <input
                      type="text"
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                      placeholder="kich-ban-slide"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Chuyên mục</label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Soạn bài / Đề thi / Slide"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Thẻ Nổi bật (Badge)</label>
                    <input
                      type="text"
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value)}
                      placeholder="HOT / Chuẩn BGD / Mới"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
                    />
                  </div>

                  <Button type="submit" className="w-full py-2.5 bg-purple-600 text-white font-bold rounded-xl text-xs">
                    Lưu Trợ Lý AI Mới
                  </Button>
                </form>
              </div>
            </div>
          )}
    </div>
  );
}
