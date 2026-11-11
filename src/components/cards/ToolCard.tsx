import React from "react";
import Link from "next/link";
import { ToolItem } from "@/types";
import { Sparkles, ArrowRight, Zap } from "lucide-react";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

export interface ToolCardProps {
  tool: ToolItem;
  className?: string;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, className = "" }) => {
  return (
    <div
      className={`group relative bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all duration-300 flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Card Header: Category & Badge */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100/80">
            {tool.category}
          </span>
          {tool.isFree ? (
            <Badge variant="success" size="sm">
              Miễn phí
            </Badge>
          ) : (
            <Badge variant="neutral" size="sm">
              Sắp ra mắt
            </Badge>
          )}
        </div>

        {/* Icon & Title */}
        <div className="flex items-start gap-3.5 mb-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg group-hover:text-blue-600 transition-colors leading-snug">
              {tool.title}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2 mb-5 font-normal">
          {tool.description}
        </p>
      </div>

      {/* Card Footer CTA */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          {tool.badgeText || "Trợ lý AI thấu hiểu giáo viên"}
        </span>
        <Link href={`/cong-cu-ai/${tool.slug}`}>
          <Button
            variant={tool.isFree ? "soft" : "outline"}
            size="sm"
            className="font-semibold"
            disabled={!tool.isFree}
          >
            <span>{tool.isFree ? "Sử dụng" : "Chờ ra mắt"}</span>
            {tool.isFree && <ArrowRight className="w-3.5 h-3.5" />}
          </Button>
        </Link>
      </div>
    </div>
  );
};
