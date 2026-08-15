"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface GlassSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch?: () => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

export default function GlassSearchInput({
  value,
  onChange,
  onSearch,
  placeholder = "Search...",
  label = "Search",
  className,
}: GlassSearchInputProps) {
  return (
    <div className={cn("w-full", className)}>
      <label className="block text-sm font-medium text-foreground mb-1.5">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search size={16} className="text-muted" />
        </div>
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && onSearch) onSearch();
          }}
          placeholder={placeholder}
          className={cn(
            "w-full rounded-xl px-4 py-2.5 pl-9 text-foreground placeholder:text-muted text-sm",
            "bg-glass-light backdrop-blur-xl border",
            "focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50",
            "transition-all duration-200",
            "border-glass hover:border-glass-hover",
            onSearch && "pr-24"
          )}
        />
        {onSearch && (
          <button
            type="button"
            onClick={onSearch}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 text-xs font-medium leading-5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 shadow-xs"
          >
            Search
          </button>
        )}
      </div>
    </div>
  );
}
