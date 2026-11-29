"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CourseEditorForm } from "@/components/admin/CourseEditorForm";

function CreateCourseWrapper() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  return (
    <CourseEditorForm
      courseId={editId}
      onBack={() => router.push("/admin")}
      onSaved={() => router.push("/admin")}
    />
  );
}

export default function AdminCreateCoursePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-slate-500">Đang tải form tạo khóa học...</div>}>
      <CreateCourseWrapper />
    </Suspense>
  );
}
