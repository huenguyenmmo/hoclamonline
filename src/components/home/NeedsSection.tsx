import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NEEDS } from "@/data/designMaster";
import { HomeSection, IconBadge } from "./HomeSection";

export function NeedsSection() {
  return (
    <HomeSection 
      id="nhu-cau" 
      title="Bạn muốn phát triển nguồn thu nhập nào hôm nay?" 
      subtitle="Chọn lộ trình kỹ năng hoặc giải pháp công nghệ phù hợp để bắt đầu ngay." 
      href="/khoa-hoc" 
      linkText="Xem tất cả khóa học"
    >
      <div className="needs-grid">
        {NEEDS.map(item => (
          <Link href={item.href} className="need-card" key={item.title}>
            <IconBadge icon={item.icon} tone={item.tone} />
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <ChevronRight className="card-arrow" aria-hidden="true" size={17} />
          </Link>
        ))}
      </div>
    </HomeSection>
  );
}
