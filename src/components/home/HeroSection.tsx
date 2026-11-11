import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Laptop, Sparkles } from "lucide-react";
import { Container } from "../layout/Container";
import { TRUST_ITEMS } from "@/data/designMaster";
import { IconBadge } from "./HomeSection";

export function HeroSection() {
  return (
    <section className="hero-section">
      <Container>
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="hero-eyebrow">
              <Sparkles className="inline-block w-4 h-4 mr-1 text-amber-500" />
              NỀN TẢNG ĐÀO TẠO KỸ NĂNG & TOOL BÁN HÀNG SỐ
            </p>
            <h1>
              Học Thực Chiến, Làm Thực Tế<br />
              Kiến tạo <span>Thu nhập Online 24/7</span>
            </h1>
            <p className="hero-description">
              Cung cấp các khóa học online thực chiến, phần mềm tự động hóa và công cụ AI hỗ trợ tạo doanh thu thụ động từ Internet: Video Automation, Khóa học số, Affiliate Marketing & Công cụ hỗ trợ kinh doanh.
            </p>
            <div className="hero-actions">
              <Link className="action-primary" href="/khoa-hoc">
                Khám phá khóa học <ArrowRight size={17} />
              </Link>
              <Link className="action-outline" href="/cong-cu-ai">
                <Laptop size={18} />
                Kho Tool & Phần mềm
              </Link>
            </div>
            <div className="trust-strip">
              {TRUST_ITEMS.map(item => (
                <div key={item.title}>
                  <IconBadge icon={item.icon} tone={item.tone} />
                  <span>{item.title}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="hero-photo">
            <Image 
              src="/hero-teacher.jpg" 
              alt="Học làm online - Đào tạo và phần mềm kiếm tiền online" 
              fill 
              priority 
              sizes="(max-width: 767px) 100vw, (max-width: 1240px) 50vw, 590px" 
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
