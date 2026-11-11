import Image from "next/image";
import { RemoteImage } from "../ui/RemoteImage";
import Link from "next/link";
import { ChevronRight, Play, Image as ImageIcon, Sparkles } from "lucide-react";
import type { CourseItem } from "@/types";

export interface CourseCardProps { course: CourseItem; className?: string }
export function CourseCard({course,className=""}:CourseCardProps) {
  return <Link href={`/khoa-hoc/${course.slug}`} className={`course-card ${className}`}>
    <div className={`course-visual course-${course.visualType}`}>
      {course.thumbnailUrl !== undefined ? <RemoteImage src={course.thumbnailUrl} alt={"Poster " + course.title} className="w-full h-full object-cover"/> : course.visualType === "ai-basics" ? <Image src="/teacher-classroom.png" alt="" fill sizes="120px" /> : course.visualType === "video" ? <div className="video-screen"><Play fill="currentColor"/><span/><span/></div> : <div className="design-sheets"><ImageIcon/><Sparkles/></div>}
    </div>
    <div className="course-copy"><span>{course.level}</span><h3>{course.title}</h3><p>{course.description}</p>{course.instructorName !== undefined && <p className="course-meta">Giảng viên: {course.instructorName || "Chưa phân công"}</p>}{course.totalDuration !== undefined && <p className="course-meta">Thời gian học: {course.totalDuration || "Chưa cập nhật"}</p>}</div><ChevronRight size={17} className="card-arrow" aria-hidden="true" />
  </Link>;
}
