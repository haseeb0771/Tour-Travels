"use client";

import { cn } from "@/lib/utils";

interface GlassToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}

export default function GlassToggle({
  checked,
  onChange,
  disabled,
  label,
}: GlassToggleProps) {
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <div className="relative">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          className="sr-only peer"
        />
        <div
          className={cn(
            "w-9 h-[22px] rounded-full transition-all duration-200 border",
            "bg-glass-light backdrop-blur-xl border-glass",
            "peer-checked:bg-indigo-500/60 peer-checked:border-indigo-500/60",
            "peer-disabled:opacity-50 peer-disabled:cursor-not-allowed",
          )}
        />
        <div
          className={cn(
            "absolute top-0.5 left-0.5 w-[18px] h-[18px] rounded-full transition-all duration-200",
            "bg-white/80 shadow-sm",
            "peer-checked:translate-x-[17px] peer-checked:bg-white",
          )}
        />
      </div>
      {label && (
        <span className="text-xs text-muted select-none">{label}</span>
      )}
    </label>
  );
}
