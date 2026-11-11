"use client";

import React from "react";
import { GradeLevel } from "@/types";

export interface GradeOption {
  id: GradeLevel;
  label: string;
}

export const DEFAULT_GRADE_OPTIONS: GradeOption[] = [
  { id: "all", label: "Tất cả khối lớp" },
  { id: "mam-non", label: "Mầm non" },
  { id: "tieu-hoc", label: "Tiểu học" },
  { id: "thcs", label: "THCS" },
  { id: "thpt", label: "THPT" },
];

export interface GradeSelectorProps {
  selectedGrade: GradeLevel;
  onSelectGrade: (grade: GradeLevel) => void;
  className?: string;
}

export const GradeSelector: React.FC<GradeSelectorProps> = ({
  selectedGrade,
  onSelectGrade,
  className = "",
}) => {
  return (
    <div className={`flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar ${className}`}>
      {DEFAULT_GRADE_OPTIONS.map((grade) => {
        const isSelected = selectedGrade === grade.id;
        return (
          <button
            key={grade.id}
            type="button"
            onClick={() => onSelectGrade(grade.id)}
            className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              isSelected
                ? "bg-[#1261FF] text-white shadow-xs"
                : "bg-white text-[#526987] hover:bg-[#F5FAFF] hover:text-[#10234A] border border-[#D9E8F8]"
            }`}
          >
            {grade.label}
          </button>
        );
      })}
    </div>
  );
};
