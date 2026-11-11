import Link from "next/link";
import { ContentPage } from "@/components/layout/ContentPage";
import { GUIDES } from "@/data/guides";

const guide = GUIDES["blog"];

export const metadata = {
  title: guide.title + " | Học Làm Online",
  description: guide.intro,
  alternates: { canonical: "/blog" },
};

export default function Page() {
  return (
    <ContentPage title={guide.title} intro={guide.intro}>
      <article className="reading-panel guide-article">
        {guide.sections.map((s) => (
          <section key={s.title}>
            <h2>{s.title}</h2>
            <p>{s.text}</p>
          </section>
        ))}
        <div className="guide-actions">
          <Link className="action-primary" href="/khoa-hoc">
            Khám phá các khóa học thực chiến
          </Link>
          <Link className="action-outline" href="/cong-cu-ai">
            Xem kho phần mềm & Tool AI
          </Link>
        </div>
      </article>
    </ContentPage>
  );
}
