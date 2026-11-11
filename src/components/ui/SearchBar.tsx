"use client";

import React, { useState } from "react";
import { Search, Sparkles } from "lucide-react";
import { Button } from "./Button";

export interface SearchBarProps {
  placeholder?: string;
  onSearch?: (query: string) => void;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Tìm giáo án, bài giảng, đề thi, công cụ AI...",
  onSearch,
  className = "",
}) => {
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(query);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative w-full max-w-2xl flex items-center p-1.5 rounded-2xl bg-white border border-slate-200/90 shadow-lg shadow-blue-900/5 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all ${className}`}
    >
      <div className="pl-3 text-slate-400">
        <Search className="w-5 h-5 text-blue-600" />
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2.5 bg-transparent text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none font-medium"
      />
      <Button type="submit" variant="primary" size="md" className="shrink-0 font-bold gap-1.5 shadow-md shadow-blue-600/20">
        <span>Tìm kiếm</span>
        <Sparkles className="w-4 h-4 hidden sm:inline" />
      </Button>
    </form>
  );
};
