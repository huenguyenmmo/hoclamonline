import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Container } from "../layout/Container";

export function IconBadge({ icon: Icon, tone = "blue" }: { icon: LucideIcon; tone?: string }) {
  return <span className={`icon-badge tone-${tone}`} aria-hidden="true"><Icon strokeWidth={1.9} /></span>;
}
export function HomeSection({ id, title, subtitle, href, linkText, children }: { id: string; title: string; subtitle: string; href: string; linkText: string; children: ReactNode }) {
  return <section id={id} className="home-section"><Container>
    <div className="section-top"><div><h2>{title}</h2><p>{subtitle}</p></div><Link href={href} className="text-link">{linkText}<ArrowRight size={15} /></Link></div>
    {children}
  </Container></section>;
}
