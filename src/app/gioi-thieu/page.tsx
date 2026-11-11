import Image from "next/image";
import Link from "next/link";
import {BookOpen,HeartHandshake,Lightbulb,ArrowRight} from "lucide-react";
import {ContentPage} from "@/components/layout/ContentPage";
import {ABOUT} from "@/data/about";
export const metadata={title:"Giới thiệu | Giáo Viên Công Nghệ",description:ABOUT.intro,alternates:{canonical:"/gioi-thieu"}};
export default function Page(){return <ContentPage title={ABOUT.title} intro={ABOUT.intro}>
<article className="about-story">
<figure className="about-photo"><Image src="/teacher-classroom.png" alt="Minh họa giáo viên chuẩn bị bài giảng trên máy tính trong lớp học" width={1536} height={1024} sizes="(max-width: 767px) 100vw, 900px" priority/><figcaption>Hình minh họa: công nghệ đồng hành cùng sự chuẩn bị tận tâm của người giáo viên.</figcaption></figure>
<div className="about-values"><div><BookOpen aria-hidden="true"/><span>Gần với lớp học</span></div><div><Lightbulb aria-hidden="true"/><span>Dễ học, dễ thử</span></div><div><HeartHandshake aria-hidden="true"/><span>Cùng nhau chia sẻ</span></div></div>
{ABOUT.sections.map((section,i)=><section key={section.title} id={i===4?"giang-day":undefined}><h2>{section.title}</h2>{section.paragraphs.map(p=><p key={p}>{p}</p>)}</section>)}
<aside className="about-invitation"><HeartHandshake size={36} aria-hidden="true"/><h2>Cùng nhau, mỗi bước nhỏ đều có ý nghĩa</h2><p className="about-quote">{ABOUT.invitation}</p><p>{ABOUT.closing}</p><div className="guide-actions"><Link className="action-primary" href="/blog">Khám phá những chia sẻ <ArrowRight size={18}/></Link><Link className="action-outline" href="/tai-nguyen">Bắt đầu với tài nguyên miễn phí</Link></div><p className="about-status">Kênh tham gia cộng đồng và đăng ký cộng tác đang được chuẩn bị.</p></aside>
</article></ContentPage>}
