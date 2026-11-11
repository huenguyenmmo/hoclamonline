import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ASSISTANTS } from "@/data/designMaster";
import { HomeSection, IconBadge } from "./HomeSection";

export function AiToolsSection() {
  return (
    <HomeSection 
      id="cong-cu-tool" 
      title="Kho Tool & Phần Mềm Hỗ Trợ" 
      subtitle="Giải phóng thời gian với các công cụ tự động hóa, sản xuất nội dung và chốt đơn." 
      href="/cong-cu-ai" 
      linkText="Khám phá kho phần mềm"
    >
      <div className="assistants-grid">
        {ASSISTANTS.map(item => (
          <Link href="/cong-cu-ai" className="assistant-card" key={item.title}>
            <IconBadge icon={item.icon} tone={item.tone} />
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
            <ChevronRight className="card-arrow" size={15} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </HomeSection>
  );
}
