"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import { GlassTextarea } from "@/components/ui/glass-input";
import GlassButton from "@/components/ui/glass-button";

import { useToast } from "@/components/ui/glass-toaster";
import { useSettings } from "@/lib/settings-context";
import { Send, Calendar, Settings, Loader, CheckCircle, XCircle, Upload } from "lucide-react";
import api from "@/lib/api";

const platformIcons: Record<string, string> = {
  facebook: "FB",
  instagram: "IG",
  tiktok: "TT",
  whatsapp: "WA",
};

export default function SocialPostsPage() {
  const { toast } = useToast();
  const { settings } = useSettings();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [caption, setCaption] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<Record<string, boolean>>({});
  const [publishing, setPublishing] = useState(false);
  const [results, setResults] = useState<Record<string, { success: boolean; message: string } | null>>({});

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("media", file);
      const res = await fetch("/api/v1/upload", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (data.success) {
        setMediaUrl(data.url);
        toast("success", "File uploaded", "Media is ready to post.");
      } else {
        toast("error", "Upload failed", data.message || "Something went wrong.");
      }
    } catch {
      toast("error", "Upload failed", "Could not upload file.");
    } finally {
      setUploading(false);
    }
  };

  const enabledAccounts = settings.socialAccounts.filter((a) => a.enabled && a.accessToken);
  const isConfigured = enabledAccounts.length > 0;

  const togglePlatform = (platform: string) => {
    setSelectedPlatforms((prev) => ({ ...prev, [platform]: !prev[platform] }));
  };

  const handlePublish = async () => {
    if (!caption && !mediaUrl) {
      toast("error", "Missing content", "Add a caption or media URL.");
      return;
    }
    const platforms = Object.entries(selectedPlatforms).filter(([, v]) => v).map(([k]) => k);
    if (platforms.length === 0) {
      toast("error", "No platform selected", "Select at least one platform to post to.");
      return;
    }

    setPublishing(true);
    setResults({});
    try {
      const data = await api.post<{ success: boolean; results: Record<string, { success: boolean; message: string }> }>("/social/publish", {
        caption,
        mediaUrl: mediaUrl || undefined,
        platforms,
      });
      setResults(data.results);
      const allOk = Object.values(data.results).every((r) => r.success);
      toast(allOk ? "success" : "warning", allOk ? "Posted successfully" : "Some platforms failed", "Check results below.");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast("error", "Publish failed", message);
    } finally {
      setPublishing(false);
    }
  };

  if (!isConfigured) {
    return (
      <div className="max-w-xl mx-auto mt-20">
        <GlassCard className="p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto">
            <Settings size={32} className="text-amber-400" />
          </div>
          <h2 className="text-xl font-bold">Social Media Settings Incomplete</h2>
          <p className="text-secondary text-sm max-w-md mx-auto">
            You need to configure and enable at least one social media account before you can start posting.
          </p>
          <Link href="/admin/settings?tab=social">
            <GlassButton variant="primary" size="lg">
              <Settings size={16} /> Go to Social Settings
            </GlassButton>
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <GlassBadge variant="info" size="md">Social Media</GlassBadge>
        <h1 className="text-2xl md:text-3xl font-bold mt-2">Create Post</h1>
        <p className="text-secondary text-sm">Publish to Facebook, Instagram, TikTok, and WhatsApp at once.</p>
      </div>

      <GlassCard className="p-6 space-y-5">
        <h2 className="font-semibold">Post Content</h2>
        <GlassTextarea
          label="Caption / Description"
          placeholder="Write your post caption... Use #hashtags for better reach."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={4}
        />
        <div>
          <p className="text-sm font-medium text-foreground mb-1.5">Media (optional)</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={handleFileSelect}
            className="hidden"
          />
          <div className="flex items-center gap-3">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="glass border-glass rounded-xl px-5 py-3 text-xs font-semibold flex items-center gap-2 hover:text-foreground transition-all cursor-pointer disabled:opacity-50"
            >
              {uploading ? <Loader size={16} className="animate-spin" /> : <Upload size={16} />}
              {uploading ? "Uploading..." : "Select Image / Video"}
            </button>
            {mediaUrl && (
              <button
                onClick={() => setMediaUrl("")}
                className="text-xs text-muted hover:text-red-400 transition-colors cursor-pointer"
              >
                Remove
              </button>
            )}
          </div>
          {mediaUrl && (
            <div className="mt-3 rounded-xl overflow-hidden border border-glass max-w-xs">
              {mediaUrl.match(/\.(mp4|mov|avi)$/i) ? (
                <video src={mediaUrl} controls className="w-full h-40 object-cover" />
              ) : (
                <img src={mediaUrl} alt="Preview" className="w-full h-40 object-cover" />
              )}
            </div>
          )}
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-4">
        <h2 className="font-semibold">Target Platforms</h2>
        <div className="flex flex-wrap gap-3">
          {enabledAccounts.map((acc) => (
            <button
              key={acc.platform}
              onClick={() => togglePlatform(acc.platform)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-widest flex items-center gap-2 transition-all cursor-pointer border ${
                selectedPlatforms[acc.platform]
                  ? "bg-primary/20 border-primary/40 text-primary"
                  : "glass border-glass text-secondary hover:text-foreground"
              }`}
            >
              <span className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold">
                {platformIcons[acc.platform]}
              </span>
              {acc.platform}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="p-6 space-y-5">
        <h2 className="font-semibold">Publish</h2>
        <div className="flex items-center gap-3">
          <GlassButton variant="primary" size="lg" onClick={handlePublish} disabled={publishing}>
            {publishing ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
            {publishing ? " Publishing..." : "Publish Now"}
          </GlassButton>
          <GlassButton variant="outline" size="lg" disabled>
            <Calendar size={16} /> Schedule
          </GlassButton>
        </div>
      </GlassCard>

      {Object.keys(results).length > 0 && (
        <GlassCard className="p-6 space-y-3">
          <h2 className="font-semibold">Results</h2>
          {Object.entries(results).map(([platform, result]) => (
            <div key={platform} className="flex items-center justify-between glass rounded-xl px-4 py-3">
              <div className="flex items-center gap-3">
                <span className={`text-sm font-semibold capitalize ${result?.success ? "text-green-400" : "text-red-400"}`}>
                  {platform}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {result?.success ? (
                  <CheckCircle size={14} className="text-green-400" />
                ) : (
                  <XCircle size={14} className="text-red-400" />
                )}
                <span className={result?.success ? "text-green-400" : "text-red-400"}>
                  {result?.message || (result?.success ? "Posted" : "Failed")}
                </span>
              </div>
            </div>
          ))}
        </GlassCard>
      )}
    </div>
  );
}
