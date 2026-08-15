"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  label: string;
  value: string;
}

interface SearchableSelectProps {
  label?: string;
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  className?: string;
  searchPlaceholder?: string;
}

export default function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Search or select...",
  error,
  className,
  searchPlaceholder,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const selected = options.find((o) => o.value === value);

  const filtered = useMemo(
    () => options.filter((o) => o.label.toLowerCase().includes(query.toLowerCase())),
    [options, query]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open && inputRef.current) {
      inputRef.current.focus();
    }
  }, [open]);

  const handleSelect = (optValue: string) => {
    onChange(optValue);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={ref} className="relative w-full">
      {label && <label className="block text-sm font-medium text-foreground mb-1.5">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm text-left",
          "bg-glass-light backdrop-blur-xl border border-glass hover:border-glass-hover",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500/50",
          "transition-all duration-200",
          error && "border-red-500/50",
          className
        )}
      >
        <span className={selected ? "text-foreground" : "text-muted truncate"}>
          {selected ? selected.label : placeholder}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} className="text-muted shrink-0" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-[9999] mt-2 w-full rounded-xl border border-glass shadow-2xl bg-[var(--bg-body)] overflow-hidden"
          >
            <div className="relative border-b border-glass">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder || "Search..."}
                className="w-full bg-transparent pl-9 pr-8 py-2.5 text-sm text-foreground focus:outline-none"
              />
              {query && (
                <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer">
                  <X size={14} />
                </button>
              )}
            </div>
            <div className="max-h-48 overflow-y-auto">
              {filtered.length === 0 ? (
                <p className="px-4 py-3 text-sm text-muted text-center">No results</p>
              ) : (
                filtered.map((opt) => (
                  <motion.div
                    key={opt.value}
                    whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                    onClick={() => handleSelect(opt.value)}
                    className={cn(
                      "px-4 py-2.5 cursor-pointer text-sm transition-colors",
                      opt.value === value ? "text-indigo-400 bg-indigo-500/10" : "text-foreground"
                    )}
                  >
                    {opt.label}
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
    </div>
  );
}
