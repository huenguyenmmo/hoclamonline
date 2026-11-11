import Link from "next/link";
import { Send, Zap, ArrowRight } from "lucide-react";
import { Container } from "../layout/Container";

export function FinalCTA() {
  return (
    <section className="final-cta">
      <Container>
        <div className="final-cta-inner">
          <Send className="cta-plane" aria-hidden="true" />
          <div>
            <h2>Bắt đầu hành trình tạo thu nhập online ngay hôm nay</h2>
            <p>Đăng ký khóa học, tải tool tự động hoặc trở thành giảng viên đối tác</p>
          </div>
          <Link href="/khoa-hoc" className="action-primary">
            Khám phá ngay <ArrowRight size={16} />
          </Link>
          <Zap className="cta-sprout" aria-hidden="true" />
        </div>
      </Container>
    </section>
  );
}
