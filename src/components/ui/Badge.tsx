import React from "react";

export interface BadgeProps {
  children: React.ReactNode;
  variant?: "primary" | "success" | "accent" | "cyan" | "neutral";
  size?: "sm" | "md";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
}) => {
  const baseStyles = "inline-flex items-center font-bold tracking-wide rounded-full border";

  const variantStyles = {
    primary: "bg-blue-50 text-blue-700 border-blue-200/80",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    accent: "bg-amber-50 text-amber-800 border-amber-200/80",
    cyan: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    neutral: "bg-slate-100 text-slate-700 border-slate-200/80",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[10px]",
    md: "px-2.5 py-1 text-xs",
  };

  return (
    <span
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};
