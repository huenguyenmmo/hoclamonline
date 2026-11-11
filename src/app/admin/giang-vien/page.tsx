/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Database } from "@/types/database.types";
import { REQUIRED_MESSAGE, validImageUrl } from "@/lib/course-fields";
import { AlertCircle, CheckCircle2, Trash2, Edit, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

type Instructor = Database["public"]["Tables"]["instructors"]["Row"];
const empty = { full_name: "", title: "", bio: "", student_count: "0", rating: "5.0", avatar_url: "" };

function Screen() {
  const [items, setItems] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isErrorMsg, setIsErrorMsg] = useState(false);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(empty);
  const [formError, setFormError] = useState("");

  async function load() {
    try {
      const r = await fetch("/api/admin/instructors", { cache: "no-store" });
      const result = await r.json();
      if (!r.ok) throw new Error(result.error);
      setItems(result.data || []);
    } catch (e: any) {
      setMessage(e.message || "Không tải được giảng viên.");
      setIsErrorMsg(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/instructors", { cache: "no-store" })
      .then(async (r) => {
        const result = await r.json();
        if (!r.ok) throw new Error(result.error);
        if (active) setItems(result.data || []);
      })
      .catch((e: any) => {
        if (active) {
          setMessage(e.message || "Không tải được giảng viên.");
          setIsErrorMsg(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function edit(item?: Instructor) {
    setEditing(item?.id || null);
    setForm(
      item
        ? {
            full_name: item.full_name,
            title: item.title || "",
            bio: item.bio || "",
            student_count: String(item.student_count ?? 0),
            rating: String(item.rating ?? 5.0),
            avatar_url: item.avatar_url || "",
          }
        : empty
    );
    setFormError("");
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.full_name.trim()) {
      setFormError(REQUIRED_MESSAGE);
      return;
    }
    if (
      !validImageUrl(form.avatar_url) ||
      form.rating === "" ||
      form.student_count === "" ||
      !Number.isFinite(Number(form.student_count)) ||
      Number(form.student_count) < 0 ||
      Number(form.rating) < 0 ||
      Number(form.rating) > 5
    ) {
      setFormError("Vui lòng kiểm tra số học viên (>=0), đánh giá (0-5) và đường dẫn ảnh hợp lệ.");
      return;
    }
    setBusy(true);
    setFormError("");
    try {
      const r = await fetch("/api/admin/instructors", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, id: editing }),
      });
      const result = await r.json();
      if (!r.ok) throw new Error(result.error);
      setOpen(false);
      setMessage(editing ? "✅ Đã cập nhật giảng viên thành công." : "✅ Đã thêm giảng viên mới thành công.");
      setIsErrorMsg(false);
      await load();
    } catch (e: any) {
      setFormError(e.message || "Không lưu được giảng viên.");
    } finally {
      setBusy(false);
    }
  }

  const [instructorToDelete, setInstructorToDelete] = useState<Instructor | null>(null);
  const [isDeletingInstructor, setIsDeletingInstructor] = useState(false);

  function remove(item: Instructor) {
    setInstructorToDelete(item);
  }

  async function confirmDeleteInstructor() {
    if (!instructorToDelete) return;
    setIsDeletingInstructor(true);
    try {
      const r = await fetch("/api/admin/instructors?id=" + encodeURIComponent(instructorToDelete.id), { method: "DELETE" });
      const result = await r.json();
      if (!r.ok) throw new Error(result.error);
      setMessage(`✅ Đã xóa giảng viên "${instructorToDelete.full_name}".`);
      setIsErrorMsg(false);
      setInstructorToDelete(null);
      await load();
    } catch (e: any) {
      setMessage(`❌ ${e.message || "Không xóa được giảng viên."}`);
      setIsErrorMsg(true);
    } finally {
      setIsDeletingInstructor(false);
    }
  }

  return (
    <div className="space-y-6">

          <div className="bg-white p-6 rounded-3xl border border-[#D9E8F8] shadow-xs flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">Quản Trị Admin — Quản Lý Giảng Viên</h1>
              <p className="text-xs text-slate-500 mt-1">
                Thông tin giảng viên được liên kết và hiển thị trên các trang khóa học.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => edit()}
              className="bg-[#1261FF] font-bold text-xs rounded-2xl px-5 py-2.5 gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Giảng Viên</span>
            </Button>
          </div>

          {message && (
            <div
              role="status"
              className={`p-4 rounded-2xl text-xs font-bold border flex items-center gap-2 ${
                isErrorMsg ? "bg-rose-50 text-rose-800 border-rose-200" : "bg-emerald-50 text-emerald-800 border-emerald-200"
              }`}
            >
              {isErrorMsg ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span>{message}</span>
            </div>
          )}

          {loading ? (
            <p className="text-xs text-slate-500">Đang tải giảng viên...</p>
          ) : items.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {items.map((item) => (
                <article
                  className="bg-white p-5 rounded-3xl border border-[#D9E8F8] hover:border-blue-300 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  key={item.id}
                >
                  <div className="space-y-3">
                    <div className="flex gap-3.5 items-center">
                      <RemoteImage
                        src={item.avatar_url}
                        alt={item.full_name}
                        className="w-14 h-14 rounded-full object-cover shrink-0 border-2 border-blue-100 shadow-xs"
                      />
                      <div className="min-w-0">
                        <h2 className="font-extrabold text-sm text-[#10234A] truncate">{item.full_name}</h2>
                        <p className="text-[11px] font-semibold text-[#1261FF] truncate">{item.title || "Chuyên gia đào tạo"}</p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-normal line-clamp-3">
                      {item.bio || "Chưa có tiểu sử chi tiết."}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span>{item.student_count ?? 0} học viên</span>
                      <span className="text-amber-600 font-bold">★ {item.rating ?? 5.0}/5</span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => edit(item)}
                        className="flex-1 text-xs font-bold rounded-xl py-1.5 border-slate-200 cursor-pointer gap-1 hover:bg-blue-50 hover:text-[#1261FF]"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Sửa</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={busy}
                        onClick={() => remove(item)}
                        className="text-xs font-bold rounded-xl px-3 py-1.5 border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-white p-8 rounded-3xl border border-[#D9E8F8] text-center space-y-2">
              <p className="text-sm font-bold text-slate-700">Chưa có giảng viên nào trong hệ thống.</p>
              <p className="text-xs text-slate-500">Hãy thêm giảng viên trước khi tạo khóa học mới.</p>
            </div>
          )}

          {open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 p-4 overflow-y-auto flex items-start justify-center">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="instructor-heading"
            className="bg-white p-6 sm:p-8 rounded-3xl border border-[#D9E8F8] shadow-2xl w-full max-w-xl my-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 id="instructor-heading" className="text-lg font-extrabold text-[#10234A]">
                {editing ? "Chỉnh Sửa Giảng Viên" : "Thêm Giảng Viên Mới"}
              </h2>
              <button
                aria-label="Đóng"
                disabled={busy}
                onClick={() => setOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={save} noValidate className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#10234A] mb-1">
                  Tên giảng viên <span className="text-rose-500">*</span>
                </label>
                <input
                  required
                  value={form.full_name}
                  onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  placeholder="Ví dụ: Trần Thị Minh Hải"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F8] text-xs font-bold focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-[#10234A] mb-1">Chức danh / Học hàm</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ví dụ: Chuyên gia Đào tạo Giọng nói"
                  className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-[#10234A] mb-1">Tiểu sử giới thiệu</label>
                <textarea
                  rows={4}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Tiểu sử và kinh nghiệm giảng dạy..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D9E8F8] text-xs focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-[#10234A] mb-1">
                    Số lượng học viên <span className="text-slate-400 font-normal">(Nhập thủ công)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.student_count}
                    onChange={(e) => setForm({ ...form, student_count: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#10234A] mb-1">
                    Đánh giá (0–5) <span className="text-slate-400 font-normal">(Nhập thủ công)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-[#D9E8F8] text-xs font-bold focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <ImageUploader
                value={form.avatar_url}
                onChange={(url) => setForm({ ...form, avatar_url: url })}
                folder="instructors"
                label="Ảnh đại diện giảng viên"
                aspectRatio="square"
              />

              {formError && (
                <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <Button type="submit" variant="primary" disabled={busy} className="bg-[#1261FF] font-bold text-xs rounded-xl px-5 py-2.5 cursor-pointer">
                  {busy ? "Đang lưu..." : "Lưu Giảng Viên"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setOpen(false)}
                  className="font-bold text-xs rounded-xl px-5 py-2.5 cursor-pointer border-slate-200"
                >
                  Hủy
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      <ConfirmDeleteModal
        isOpen={!!instructorToDelete}
        onClose={() => setInstructorToDelete(null)}
        onConfirm={confirmDeleteInstructor}
        isDeleting={isDeletingInstructor}
        title="Xác nhận xóa giảng viên"
        itemName={instructorToDelete?.full_name || "Giảng viên"}
        itemType="Giảng viên"
        description="Bạn có chắc chắn muốn xóa giảng viên này? Hệ thống sẽ kiểm tra toàn vẹn dữ liệu: nếu giảng viên đang được gán cho khóa học bất kỳ, bạn sẽ cần đổi giảng viên cho khóa học đó trước khi được phép xóa."
        cascadeItems={[
          "Hồ sơ giảng viên và tiểu sử chuyên gia",
          "Ảnh chân dung đại diện liên kết",
          "Bảo toàn khóa học (yêu cầu chuyển giao khóa học trước)",
        ]}
      />
    </div>
  );
}

export default Screen;

