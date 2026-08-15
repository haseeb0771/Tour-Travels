"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Loader2,
  Heart,
  MapPin,
  Clock,
  Star,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassButton from "@/components/ui/glass-button";
import SiteHeader from "@/components/site-header";
import { useToast } from "@/components/ui/glass-toaster";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [tours, setTours] = useState<
    {
      _id: string;
      title: string;
      slug: string;
      price: number;
      coverImage: string;
      duration: string;
      destination: string;
      rating: number;
    }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/saved");
      return;
    }
    if (!user) return;
    api
      .get<{ success: boolean; tours: typeof tours }>("/wishlist")
      .then((data) => setTours(data.tours))
      .catch(() => toast("error", "Failed to load saved tours"))
      .finally(() => setLoading(false));
  }, [user, authLoading]);

  if (authLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={28} className="animate-spin text-muted" />
      </div>
    );
  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-body)]">
      <SiteHeader variant="sticky" />
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center gap-3"> 
          <div>
            <GlassBadge variant="info" size="md">
              Wishlist
            </GlassBadge>
            <h1 className="text-2xl font-bold mt-1">Saved Tours</h1>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-muted" />
          </div>
        ) : tours.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <Heart size={40} className="mx-auto text-muted mb-4" />
            <p className="font-semibold">No saved tours</p>
            <p className="text-sm text-muted mt-1">
              Tap the heart icon on any tour to save it here.
            </p>
            <GlassButton
              variant="primary"
              className="mt-4"
              onClick={() => router.push("/#destinations")}
            >
              Explore Tours
            </GlassButton>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tours.map((t, i) => (
              <motion.div
                key={t._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GlassCard className="p-0 overflow-hidden">
                  <div className="flex flex-col sm:flex-row">
                    <div className="relative w-full sm:w-40 h-24 shrink-0">
                      <img
                        src={t.coverImage}
                        alt={t.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                    </div>
                    <div className="flex-1 p-4 min-w-0">
                      <Link
                        href={`/tours/${t.slug}`}
                        className="font-semibold text-sm hover:text-indigo-300 transition-colors line-clamp-1"
                      >
                        {t.title}
                      </Link>
                      <div className="flex items-center gap-2 text-xs text-muted mt-1 flex-wrap">
                        <MapPin size={10} /> {t.destination}
                        <span className="mx-1">&middot;</span>
                        <Clock size={10} /> {t.duration}
                        <span className="mx-1">&middot;</span>
                        <Star size={10} className="text-amber-400" /> {t.rating}
                      </div>
                      <p className="text-base font-bold mt-2">
                        PKR {t.price.toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2 mt-3">
                        <Link href={`/tours/${t.slug}`}>
                          <GlassButton size="sm" variant="primary">
                            View Tour
                          </GlassButton>
                        </Link>
                        <button
                          onClick={async () => {
                            setRemovingId(t._id);
                            try {
                              await api.delete(`/wishlist/${t._id}`);
                              setTours((prev) =>
                                prev.filter((x) => x._id !== t._id),
                              );
                              toast("success", "Removed from saved");
                            } catch {
                              toast("error", "Failed to remove");
                            } finally {
                              setRemovingId(null);
                            }
                          }}
                          disabled={removingId === t._id}
                          className="text-xs text-muted hover:text-red-400 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40"
                        >
                          {removingId === t._id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Trash2 size={12} />
                          )}
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
