"use client";

import { forwardRef, useState, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Eye, EyeOff, Upload, X } from "lucide-react";

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const GlassInput = forwardRef<HTMLInputElement, GlassInputProps>(
  ({ className, label, error, id, type, ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    const isPassword = type === "password";
    const inputType = isPassword && showPassword ? "text" : type;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-foreground mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            type={inputType}
            className={cn(
              "w-full rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted text-sm",
              "bg-glass-light backdrop-blur-xl border",
              "focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50",
              "transition-all duration-200",
              error
                ? "border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50"
                : "border-glass hover:border-glass-hover",
              isPassword && "pr-12",
              type === "number" &&
                "[-moz-appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              className
            )}
            {...props}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        {error && (
          <p className="text-red-400 text-xs mt-1.5">{error}</p>
        )}
      </div>
    );
  }
);
GlassInput.displayName = "GlassInput";

export function GlassDateRange({ className, ...props }: GlassInputProps) {
  return (
    <GlassInput
      type="date"
      className={cn("uppercase text-xs tracking-wider", className)}
      {...props}
    />
  );
}

export const GlassTextarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  error?: string;
}>(
  ({ className, label, error, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-foreground mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-xl px-4 py-2.5 text-foreground placeholder:text-muted text-sm",
            "bg-glass-light backdrop-blur-xl border",
            "focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50",
            "transition-all duration-200 resize-none",
            error
              ? "border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50"
              : "border-glass hover:border-glass-hover",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-red-400 text-xs mt-1.5">{error}</p>
        )}
      </div>
    );
  }
);
GlassTextarea.displayName = "GlassTextarea";

export function GlassFileDropzone({
  onFiles,
  accept,
  maxFiles = 5,
}: {
  onFiles: (files: File[]) => void;
  accept?: string;
  maxFiles?: number;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files).slice(0, maxFiles);
    setFiles(dropped);
    onFiles(dropped);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files).slice(0, maxFiles) : [];
    setFiles(selected);
    onFiles(selected);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "relative rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200",
        "backdrop-blur-xl cursor-pointer",
        dragging
          ? "border-indigo-500/50 bg-indigo-500/10"
          : "border-glass hover:border-glass-hover bg-glass-light"
      )}
    >
      <input type="file" accept={accept} multiple onChange={handleChange} className="absolute inset-0 opacity-0 cursor-pointer" />
      <Upload className="mx-auto mb-3 text-muted" size={32} />
      <p className="text-secondary text-sm">
        {dragging ? "Drop files here" : "Drag & drop files or click to browse"}
      </p>
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((f, i) => (
            <div key={i} className="flex items-center justify-between glass rounded-lg px-3 py-2 text-sm">
              <span className="text-foreground truncate">{f.name}</span>
              <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))}>
                <X size={16} className="text-muted hover:text-primary" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default GlassInput;
