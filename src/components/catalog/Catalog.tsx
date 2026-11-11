"use client";

import { useState, useEffect } from "react";
import { COURSES } from "@/data/designMaster";
import type { CourseItem } from "@/types";
import { COURSE_DETAILS } from "@/data/catalog";
import { CourseCard } from "@/components/cards/CourseCard";
import { Search } from "lucide-react";

const normalize = (s: string) =>
  s
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");

export function Catalog({
  kind = "courses",
  initialGrade = "",
}: {
  kind?: "resources" | "courses";
  initialGrade?: string;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [allCourses, setAllCourses] = useState<CourseItem[]>(COURSES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchCourses() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/admin/courses");
        if (res.ok) {
          const json = await res.json();
          if (json.data && Array.isArray(json.data) && json.data.length > 0 && active) {
            setAllCourses(
              json.data.map((c: any) => ({
                id: c.id,
                title: c.title,
                description: c.summary || c.description || "",
                level: c.level || "THỰC CHIẾN",
                slug: c.slug,
                visualType: "ai-basics",
                rating: c.rating?.toString() || "5.0",
                students: `${c.view_count || 120} học viên`,
              }))
            );
          }
        }
      } catch {
        // Fallback to local COURSES
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchCourses();
    return () => {
      active = false;
    };
  }, []);

  const courses = allCourses.filter((c) => {
    const matchQuery = normalize(c.title).includes(normalize(query));
    const matchLevel = !level || c.level === level;
    return matchQuery && matchLevel;
  });

  return (
    <>
      <section className="filter-panel" aria-label="Lọc khóa học">
        <label>
          Từ khóa tìm kiếm
          <input
            type="search"
            placeholder="Tìm theo tên khóa học..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Cấp độ
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="">Tất cả cấp độ</option>
            <option value="CƠ BẢN">Cơ bản</option>
            <option value="THỰC CHIẾN">Thực chiến</option>
            <option value="CHUYÊN SÂU">Chuyên sâu</option>
            <option value="NÂNG CAO">Nâng cao</option>
          </select>
        </label>
      </section>

      <div className="catalog-status">
        <p role="status">
          {courses.length} khóa học phù hợp · Lộ trình thực hành kèm video bài giảng chi tiết
        </p>
        <button
          className="text-link cursor-pointer"
          onClick={() => {
            setQuery("");
            setLevel("");
          }}
        >
          Xóa bộ lọc
        </button>
      </div>

      <h2 className="catalog-results-title">Danh sách khóa học</h2>

      {loading ? (
        <p role="status" className="text-xs text-slate-500 py-4">
          Đang tải danh sách khóa học...
        </p>
      ) : error ? (
        <p role="alert" className="text-xs text-rose-600 font-bold py-4">
          {error}
        </p>
      ) : courses.length > 0 ? (
        <div className="catalog-courses">
          {courses.map((c) => (
            <CourseCard key={c.id} course={c} />
          ))}
        </div>
      ) : (
        <div className="empty-state py-8 text-center">
          <h2 className="text-lg font-bold text-slate-700">Chưa có khóa học phù hợp</h2>
          <p className="text-xs text-slate-500">
            Bạn hãy đổi từ khóa hoặc bấm Xóa bộ lọc để xem các khóa học khác.
          </p>
        </div>
      )}
    </>
  );
}
