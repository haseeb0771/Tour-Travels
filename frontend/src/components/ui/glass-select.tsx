"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  label: string;
  value: string;
}

interface GlassSelectProps {
  label?: string;
  options: Option[];
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  className?: string;
}

export default function GlassSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Select...",
  error,
  className,
}: GlassSelectProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
        <span className={selected ? "text-foreground" : "text-muted"}>
          {selected ? selected.label : placeholder}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown size={18} className="text-muted" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute z-[9999] mt-2 w-full rounded-xl border border-glass shadow-2xl bg-[var(--bg-body)]"
          >
            {options.map((opt) => (
              <motion.li
                key={opt.value}
                whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={cn(
                  "px-4 py-2.5 cursor-pointer text-sm transition-colors",
                  opt.value === value ? "text-indigo-400 bg-indigo-500/10" : "text-foreground"
                )}
              >
                {opt.label}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      {error && <p className="text-red-400 text-xs mt-1.5">{error}</p>}
    </div>
  );
}
