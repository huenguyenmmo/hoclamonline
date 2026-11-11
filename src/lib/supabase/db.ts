import { createClient } from "./client";
import { Database } from "@/types/database.types";

export type CourseInsert = Database["public"]["Tables"]["courses"]["Insert"];
export type SectionInsert = Database["public"]["Tables"]["course_sections"]["Insert"];
export type LessonInsert = Database["public"]["Tables"]["course_lessons"]["Insert"];
export type InstructorInsert = Database["public"]["Tables"]["instructors"]["Insert"];
export type AIToolInsert = Database["public"]["Tables"]["ai_tools"]["Insert"];
export type ResourceInsert = Database["public"]["Tables"]["resources"]["Insert"];
export type PostInsert = Database["public"]["Tables"]["posts"]["Insert"];

export interface CourseFullData {
  course: CourseInsert;
  sections: {
    id?: string;
    title: string;
    order_index: number;
    lessons: {
      id?: string;
      title: string;
      slug: string;
      youtube_url?: string | null;
      youtube_video_id: string;
      duration_formatted?: string;
      duration_seconds?: number;
      order_index: number;
      is_preview: boolean;
    }[];
  }[];
}

/**
 * Fetch all instructors from Supabase
 */
export async function fetchInstructorsFromSupabase() {
  const supabase = createClient();
  const { data, error } = await supabase.from("instructors").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/**
 * Insert a new instructor into Supabase (bypasses RLS via API route)
 */
export async function insertInstructorToSupabase(instructor: InstructorInsert) {
  if (typeof window !== "undefined") {
    const res = await fetch("/api/admin/instructors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(instructor),
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi thêm giảng viên");
    }
    return result.data as Database["public"]["Tables"]["instructors"]["Row"];
  }

  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("instructors" as any) as any)
    .insert([instructor])
    .select()
    .single();
  if (error) throw error;
  return data as Database["public"]["Tables"]["instructors"]["Row"];
}

/**
 * Delete instructor from Supabase
 */
export async function deleteInstructorFromSupabase(id: string) {
  if (typeof window !== "undefined") {
    const res = await fetch(`/api/admin/instructors?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi xóa giảng viên");
    }
    return;
  }

  const supabase = createClient();
  const { error } = await supabase.from("instructors").delete().eq("id", id);
  if (error) throw error;
}

/**
 * Fetch all AI Tools from Supabase
 */
export async function fetchAIToolsFromSupabase() {
  const supabase = createClient();
  const { data, error } = await supabase.from("ai_tools").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/**
 * Insert a new AI tool into Supabase (bypasses RLS via API route)
 */
export async function insertAIToolToSupabase(tool: AIToolInsert) {
  if (typeof window !== "undefined") {
    const res = await fetch("/api/admin/ai-tools", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tool),
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi thêm công cụ AI");
    }
    return result.data as Database["public"]["Tables"]["ai_tools"]["Row"];
  }

  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("ai_tools" as any) as any)
    .insert([tool])
    .select()
    .single();
  if (error) throw error;
  return data as Database["public"]["Tables"]["ai_tools"]["Row"];
}

/**
 * Delete AI tool from Supabase
 */
export async function deleteAIToolFromSupabase(id: string) {
  if (typeof window !== "undefined") {
    const res = await fetch(`/api/admin/ai-tools?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi xóa công cụ AI");
    }
    return;
  }

  const supabase = createClient();
  const { error } = await supabase.from("ai_tools").delete().eq("id", id);
  if (error) throw error;
}

/**
 * Fetch all Resources from Supabase
 */
export async function fetchResourcesFromSupabase() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("resources")
    .select("id, title, slug, description, subject, grade_level, category, file_format, preview_url, thumbnail_url, thumbnail_type, price, is_free, download_count, view_count, author_id, created_at, updated_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/**
 * Insert a new resource into Supabase (bypasses RLS via API route)
 */
export async function insertResourceToSupabase(resource: ResourceInsert) {
  if (typeof window !== "undefined") {
    const res = await fetch("/api/admin/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(resource),
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi thêm tài nguyên");
    }
    return result.data as Database["public"]["Tables"]["resources"]["Row"];
  }

  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("resources" as any) as any)
    .insert([resource])
    .select()
    .single();
  if (error) throw error;
  return data as Database["public"]["Tables"]["resources"]["Row"];
}

/**
 * Delete resource from Supabase
 */
export async function deleteResourceFromSupabase(id: string) {
  if (typeof window !== "undefined") {
    const res = await fetch(`/api/admin/resources?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi xóa tài nguyên");
    }
    return;
  }

  const supabase = createClient();
  const { error } = await supabase.from("resources").delete().eq("id", id);
  if (error) throw error;
}

/**
 * Fetch all Blog Posts from Supabase
 */
export async function fetchPostsFromSupabase() {
  const supabase = createClient();
  const { data, error } = await supabase.from("posts").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/**
 * Insert a new blog post into Supabase (bypasses RLS via API route)
 */
export async function insertPostToSupabase(post: PostInsert) {
  if (typeof window !== "undefined") {
    const res = await fetch("/api/admin/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(post),
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi thêm bài viết");
    }
    return result.data as Database["public"]["Tables"]["posts"]["Row"];
  }

  const supabase = createClient();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase.from("posts" as any) as any)
    .insert([post])
    .select()
    .single();
  if (error) throw error;
  return data as Database["public"]["Tables"]["posts"]["Row"];
}

/**
 * Delete blog post from Supabase
 */
export async function deletePostFromSupabase(id: string) {
  if (typeof window !== "undefined") {
    const res = await fetch(`/api/admin/posts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi xóa bài viết");
    }
    return;
  }

  const supabase = createClient();
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw error;
}

/**
 * Fetch all courses with sections and lessons
 */
export async function fetchCoursesFromSupabase() {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("courses")
    .select("*, instructors(*), course_sections(*, course_lessons(id, course_id, section_id, title, slug, duration_seconds, duration_formatted, order_index, is_preview, created_at))")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}

/**
 * Insert full course hierarchy (course + sections + lessons) via Server API (bypassing RLS)
 */
export async function insertCourseToSupabase(fullCourse: CourseFullData) {
  if (typeof window !== "undefined") {
    const res = await fetch("/api/admin/courses", {
      method: fullCourse.course.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fullCourse),
    });

    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi xuất bản khóa học qua Server API");
    }
    return result.course as Database["public"]["Tables"]["courses"]["Row"];
  }

  const supabase = createClient();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: course, error: courseError } = await (supabase.from("courses" as any) as any)
    .insert([fullCourse.course])
    .select()
    .single();

  if (courseError) throw courseError;
  const courseRow = course as Database["public"]["Tables"]["courses"]["Row"];

  for (const sec of fullCourse.sections) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: section, error: sectionError } = await (supabase.from("course_sections" as any) as any)
      .insert([{
        course_id: courseRow.id,
        title: sec.title,
        order_index: sec.order_index,
      }])
      .select()
      .single();

    if (sectionError) throw sectionError;
    const sectionRow = section as Database["public"]["Tables"]["course_sections"]["Row"];

    if (sec.lessons && sec.lessons.length > 0) {
      const lessonsToInsert: LessonInsert[] = sec.lessons.map((les) => ({
        course_id: courseRow.id,
        section_id: sectionRow.id,
        title: les.title,
        slug: les.slug,
        youtube_url: les.youtube_url || null,
        youtube_video_id: les.youtube_video_id,
        duration_formatted: les.duration_formatted || "00:05:00",
        duration_seconds: les.duration_seconds || 300,
        order_index: les.order_index,
        is_preview: les.is_preview,
      }));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error: lessonsError } = await (supabase.from("course_lessons" as any) as any).insert(lessonsToInsert);
      if (lessonsError) throw lessonsError;
    }
  }

  return courseRow;
}

/**
 * Delete course from Supabase
 */
export async function deleteCourseFromSupabase(id: string) {
  if (typeof window !== "undefined") {
    const res = await fetch(`/api/admin/courses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const result = await res.json();
    if (!res.ok || result.error) {
      throw new Error(result.error || "Lỗi xóa khóa học");
    }
    return;
  }

  const supabase = createClient();
  const { error } = await supabase.from("courses").delete().eq("id", id);
  if (error) throw error;
}

