import React from "react";
import { Badge } from "./Badge";

export interface SectionHeadingProps {
  badgeText?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badgeText,
  title,
  subtitle,
  align = "left",
  className = "",
}) => {
  const alignClass = align === "center" ? "text-center items-center" : "text-left items-start";

  return (
    <div className={`flex flex-col ${alignClass} space-y-2.5 max-w-2xl ${className}`}>
      {badgeText && (
        <Badge variant="primary" size="md">
          {badgeText}
        </Badge>
      )}
      <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm sm:text-base text-slate-600 font-medium leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
};
