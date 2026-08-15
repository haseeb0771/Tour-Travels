"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const variants = {
  primary:
    "bg-gradient-to-r from-indigo-500/80 to-cyan-500/80 hover:from-indigo-500 hover:to-cyan-500 text-white border border-glass-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] glow-primary",
  secondary:
    "bg-glass-light hover:bg-white/20 text-foreground border border-glass shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  danger:
    "bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/20 hover:border-red-500/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]",
  outline:
    "bg-transparent hover:bg-glass-light text-foreground border border-glass-hover hover:border-white/40",
  ghost: "bg-transparent hover:bg-glass-light text-foreground border border-transparent",
};

const sizes = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-8 py-3.5 text-base",
};

const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    return (
      <motion.div
        whileHover={{ scale: disabled ? 1 : 1.02 }}
        whileTap={{ scale: disabled ? 1 : 0.97 }}
        className="inline-flex"
      >
        <button
          ref={ref}
          disabled={disabled || loading}
          className={cn(
            "relative inline-flex items-center justify-center gap-2 rounded-xl font-medium backdrop-blur-xl transition-colors duration-200 cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            "overflow-hidden group",
            variants[variant],
            sizes[size],
            className
          )}
          {...props}
        >
          <span className="absolute inset-0 bg-gradient-to-t from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          {loading && (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          {children}
        </button>
      </motion.div>
    );
  }
);
GlassButton.displayName = "GlassButton";

export default GlassButton;
