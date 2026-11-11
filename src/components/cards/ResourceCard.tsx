import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ResourceItem } from "@/types";
import { ResourcePreview } from "./ResourcePreview";

export interface ResourceCardProps { resource: ResourceItem; className?: string }
export function ResourceCard({resource,className=""}:ResourceCardProps) {
  return <Link href={`/hoc-lieu/${resource.slug}`} className={`resource-card ${className}`}><ResourcePreview resource={resource}/><div className="resource-info"><h3>{resource.title}</h3><div className="resource-bottom"><span className="format-tag">{resource.format}</span><span>Xem trước <ArrowRight size={13}/></span></div></div></Link>;
}
