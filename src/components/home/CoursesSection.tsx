import { COURSES } from "@/data/designMaster";
import { CourseCard } from "../cards/CourseCard";
import { HomeSection } from "./HomeSection";

export function CoursesSection() {
  return (
    <HomeSection 
      id="khoa-hoc" 
      title="Khóa học Thực chiến Nổi bật" 
      subtitle="Học qua thực hành – Làm bài tập thực tế – Ra kết quả & doanh số thật" 
      href="/khoa-hoc" 
      linkText="Xem tất cả khóa học"
    >
      <div className="courses-grid">
        {COURSES.map(course => (
          <CourseCard course={course} key={course.id} />
        ))}
      </div>
    </HomeSection>
  );
}
