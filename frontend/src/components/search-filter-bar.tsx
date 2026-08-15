"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import GlassSelect from "./ui/glass-select";

const regions = [
  { label: "All Regions", value: "" },
  { label: "Gilgit-Baltistan", value: "Gilgit-Baltistan" },
  { label: "Khyber Pakhtunkhwa", value: "Khyber Pakhtunkhwa" },
];

const durations = [
  { label: "Any Duration", value: "" },
  { label: "5 Days", value: "5" },
  { label: "6 Days", value: "6" },
  { label: "7 Days", value: "7" },
  { label: "8 Days", value: "8" },
  { label: "9 Days", value: "9" },
];

const sortOptions = [
  { label: "Default", value: "" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Rating: High to Low", value: "rating" },
  { label: "Most Popular", value: "popular" },
];

interface FilterValues {
  search: string;
  region: string;
  duration: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
}

interface SearchFilterBarProps {
  onFilter: (filters: FilterValues) => void;
}

export default function SearchFilterBar({ onFilter }: SearchFilterBarProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterValues>({
    search: "",
    region: "",
    duration: "",
    sort: "",
    minPrice: "",
    maxPrice: "",
  });

  const update = (key: keyof FilterValues, value: string) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    onFilter(next);
  };

  const clear = () => {
    const cleared = { search: "", region: "", duration: "", sort: "", minPrice: "", maxPrice: "" };
    setFilters(cleared);
    onFilter(cleared);
  };

  const activeCount = Object.entries(filters).filter(
    ([k, v]) => k !== "search" && v !== ""
  ).length;

  const activeTags = Object.entries(filters).filter(
    ([k, v]) => k !== "search" && v !== ""
  );

  const tagLabels: Record<string, (v: string) => string> = {
    region: (v) => v,
    duration: (v) => `${v} Days`,
    minPrice: (v) => `Min: PKR ${v}`,
    maxPrice: (v) => `Max: PKR ${v}`,
    sort: (v) => sortOptions.find((o) => o.value === v)?.label || v,
  };

  return (
    <div className="relative z-50">
      <div
        className={cn(
          "rounded-2xl border backdrop-blur-xl transition-all duration-300",
          showFilters
            ? "border-indigo-500/30 shadow-lg shadow-indigo-500/10"
            : "border-glass",
          "bg-gradient-to-b from-white/[0.07] to-white/[0.03]"
        )}
      >
        <div className="p-3 md:p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 group">
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-500/10 via-transparent to-amber-500/10 opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 pointer-events-none" />
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-indigo-400 transition-colors duration-300"
              />
              <input
                value={filters.search}
                onChange={(e) => update("search", e.target.value)}
                placeholder="Search destinations, regions..."
                className={cn(
                  "w-full rounded-xl pl-10 pr-4 py-3 text-sm text-foreground placeholder:text-muted/60",
                  "bg-glass-light/50 backdrop-blur-xl border",
                  "focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40",
                  "transition-all duration-300",
                  "border-glass hover:border-glass-hover"
                )}
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowFilters(!showFilters)}
              className={cn(
                "relative flex items-center gap-2 px-4 py-3 rounded-xl border backdrop-blur-xl transition-all duration-300 cursor-pointer shrink-0",
                showFilters
                  ? "bg-indigo-500/15 border-indigo-500/30 text-indigo-300 shadow-sm shadow-indigo-500/10"
                  : "bg-glass-light/50 border-glass text-secondary hover:text-foreground hover:border-glass-hover"
              )}
            >
              <SlidersHorizontal size={16} />
              <span className="hidden sm:inline text-xs font-medium">Filters</span>
              {activeCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-indigo-500 text-[10px] font-bold text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
                  {activeCount}
                </span>
              )}
            </motion.button>
          </div>

          <AnimatePresence>
            {activeTags.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="flex flex-wrap items-center gap-1.5 overflow-hidden"
              >
                {activeTags.map(([key, val]) => (
                  <span
                    key={key}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-indigo-500/10 text-indigo-300 border border-indigo-500/20"
                  >
                    {tagLabels[key as keyof typeof tagLabels]?.(val as string) || val as string}
                    <button
                      onClick={() => update(key as keyof FilterValues, "")}
                      className="hover:text-white transition-colors cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <button
                  onClick={clear}
                  className="text-[11px] text-muted hover:text-foreground transition-colors ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="overflow-visible"
            >
              <div className="border-t border-glass/50 mx-3 md:mx-4" />
              <div className="p-3 md:p-4 pt-3 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <GlassSelect
                    label="Region"
                    options={regions}
                    value={filters.region}
                    onChange={(v) => update("region", v)}
                  />
                  <GlassSelect
                    label="Duration"
                    options={durations}
                    value={filters.duration}
                    onChange={(v) => update("duration", v)}
                  />
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-medium text-muted tracking-wide uppercase">
                      Min Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-muted font-medium">
                        PKR
                      </span>
                      <input
                        type="number"
                        value={filters.minPrice}
                        onChange={(e) => update("minPrice", e.target.value)}
                        placeholder="Min"
                        className={cn(
                          "w-full rounded-xl pl-11 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted/50",
                          "bg-glass-light/50 backdrop-blur-xl border border-glass hover:border-glass-hover",
                          "focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40",
                          "transition-all duration-200",
                          "[-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        )}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-medium text-muted tracking-wide uppercase">
                      Max Price
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] text-muted font-medium">
                        PKR
                      </span>
                      <input
                        type="number"
                        value={filters.maxPrice}
                        onChange={(e) => update("maxPrice", e.target.value)}
                        placeholder="Max"
                        className={cn(
                          "w-full rounded-xl pl-11 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted/50",
                          "bg-glass-light/50 backdrop-blur-xl border border-glass hover:border-glass-hover",
                          "focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/40",
                          "transition-all duration-200",
                          "[-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        )}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={clear}
                    className="flex items-center gap-1.5 text-[11px] text-muted hover:text-foreground transition-colors cursor-pointer group"
                  >
                    <X size={13} className="group-hover:rotate-90 transition-transform duration-300" />
                    Reset all filters
                  </button>
                  <div className="flex items-center gap-2.5">
                    <Sparkles size={13} className="text-indigo-400/60" />
                    <GlassSelect
                      options={sortOptions}
                      value={filters.sort}
                      onChange={(v) => update("sort", v)}
                      placeholder="Sort by..."
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
