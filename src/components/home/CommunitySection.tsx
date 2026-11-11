import Link from "next/link";
import { Users, MessageCircle, Sparkles, TrendingUp, ArrowRight } from "lucide-react";
import { Container } from "../layout/Container";
import { IconBadge } from "./HomeSection";

export function CommunitySection() {
  return (
    <section id="cong-dong" className="community-section">
      <Container>
        <div className="community-panel">
          <div className="community-title">
            <IconBadge icon={Users} tone="green" />
            <div>
              <h2>Cộng đồng Học Làm Online Thực Chiến</h2>
              <p>Chia sẻ kinh nghiệm làm MMO, xây kênh và hỗ trợ kỹ thuật 24/7</p>
            </div>
          </div>
          <div className="community-benefits">
            <span><MessageCircle /> Thảo luận case study thực tế</span>
            <span><Sparkles /> Cập nhật thuật toán & xu hướng AI</span>
            <span><TrendingUp /> Hướng dẫn tối ưu doanh thu cá nhân</span>
          </div>
          <Link href="/blog" className="action-primary">
            Xem bài viết kinh nghiệm <ArrowRight size={16} />
          </Link>
        </div>
      </Container>
    </section>
  );
}
