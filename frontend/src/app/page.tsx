"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Star,
  ChevronDown,
  Loader,
} from "lucide-react";
import GlassTourCard from "@/components/glass-tour-card";
import GlassButton from "@/components/ui/glass-button";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import WallOfMemories from "@/components/wall-of-memories";
import SiteHeader from "@/components/site-header";
import { ThemeProvider } from "@/components/theme-provider";
import { useSettings } from "@/lib/settings-context";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/ui/glass-toaster";
import api from "@/lib/api";
import type { Tour } from "@/types";

const GlassHeroCarousel = dynamic(
  () => import("@/components/glass-hero-carousel"),
  { ssr: false },
);

const SearchFilterBar = dynamic(
  () => import("@/components/search-filter-bar"),
  { ssr: false },
);

interface FilterValues {
  search: string;
  region: string;
  duration: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
}

const toTour = (t: Record<string, unknown>): Tour => ({
  id: t._id as string,
  title: t.title as string,
  destination: t.destination as string,
  region: t.region as string,
  duration: t.duration as string,
  price: t.price as number,
  rating: t.rating as number,
  reviews: t.reviewCount as number,
  image: t.coverImage as string,
  images: (t.galleryImages as string[]) || [],
  badges: (t.badges as string[]) || [],
  description: t.description as string,
  itinerary: (t.itinerary as Tour["itinerary"]) || [],
  included: (t.included as string[]) || [],
  excluded: (t.excluded as string[]) || [],
  maxGuests: t.maxGroupSize as number,
  batches: (t.batches as Tour["batches"]) || [],
});

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function ToursSection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tours, setTours] = useState<Tour[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [filters, setFilters] = useState<FilterValues>({
    search: "",
    region: "",
    duration: "",
    sort: "",
    minPrice: "",
    maxPrice: "",
  });

  const debouncedFilters = useDebounce(filters, 300);

  const buildParams = useCallback(
    (p: number, f: FilterValues): Record<string, string | number> => {
      const params: Record<string, string | number> = { page: p, limit: 6 };
      if (f.search) params.search = f.search;
      if (f.region) params.region = f.region;
      if (f.duration) params.duration = f.duration;
      if (f.sort) params.sort = f.sort;
      if (f.minPrice) params.minPrice = f.minPrice;
      if (f.maxPrice) params.maxPrice = f.maxPrice;
      return params;
    },
    [],
  );

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setPage(1);
      setTours([]);
      try {
        const data = await api.get<{
          success: boolean;
          tours: Record<string, unknown>[];
          totalPages: number;
        }>("/tours", buildParams(1, debouncedFilters));
        setTours((data.tours || []).map(toTour));
        setTotalPages(data.totalPages || 1);
      } catch {
        setTours([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [debouncedFilters, buildParams]);

  useEffect(() => {
    if (!user) { setWishlist([]); return; }
    api.get<{ success: boolean; tours: { _id: string }[] }>("/wishlist")
      .then((data) => setWishlist(data.tours.map((t) => t._id)))
      .catch(() => {});
  }, [user]);

  const handleShowMore = async () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    try {
      const data = await api.get<{
        success: boolean;
        tours: Record<string, unknown>[];
        totalPages: number;
      }>("/tours", buildParams(nextPage, filters));
      setTours((prev) => [...prev, ...(data.tours || []).map(toTour)]);
      setPage(nextPage);
      setTotalPages(data.totalPages || 1);
    } catch {
      // ignore
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section id="destinations" className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center space-y-3"
      >
        <GlassBadge variant="info" size="md">
          Explore Pakistan
        </GlassBadge>
        <h2 className="text-3xl md:text-4xl font-bold">All Tour Packages</h2>
        <p className="text-secondary max-w-xl mx-auto">
          Discover breathtaking destinations across Pakistan
        </p>
      </motion.div>

      <SearchFilterBar onFilter={setFilters} />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="glass rounded-2xl overflow-hidden border border-glass animate-pulse"
            >
              <div className="h-56 bg-glass-light" />
              <div className="p-5 space-y-3">
                <div className="h-5 w-3/4 rounded bg-glass-light" />
                <div className="h-3 w-1/2 rounded bg-glass-light" />
                <div className="h-3 w-full rounded bg-glass-light" />
                <div className="h-3 w-full rounded bg-glass-light" />
                <div className="h-8 w-1/3 rounded bg-glass-light" />
              </div>
            </div>
          ))}
        </div>
      ) : tours.length === 0 ? (
        <div className="text-center py-20 glass rounded-2xl border border-glass">
          <p className="text-muted text-lg">No tours match your filters.</p>
          <GlassButton
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() =>
              setFilters({
                search: "",
                region: "",
                duration: "",
                sort: "",
                minPrice: "",
                maxPrice: "",
              })
            }
          >
            Clear Filters
          </GlassButton>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tours.map((tour, i) => (
              <GlassTourCard
                key={tour.id}
                tour={tour}
                index={i}
                isWishlisted={wishlist.includes(tour.id)}
                onToggleWishlist={user ? async (id) => {
                  const isIn = wishlist.includes(id);
                  try {
                    if (isIn) {
                      await api.delete(`/wishlist/${id}`);
                      setWishlist((prev) => prev.filter((x) => x !== id));
                      toast("success", "Removed from saved");
                    } else {
                      await api.post(`/wishlist/${id}`);
                      setWishlist((prev) => [...prev, id]);
                      toast("success", "Tour saved!");
                    }
                  } catch { toast("error", "Failed to update"); }
                } : undefined}
              />
            ))}
          </div>
          {page < totalPages && (
            <div className="text-center pt-4">
              <GlassButton
                variant="outline"
                size="lg"
                onClick={handleShowMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <Loader size={16} className="animate-spin" />
                ) : (
                  <ChevronDown size={16} />
                )}
                {loadingMore ? "Loading..." : "Show More"}
              </GlassButton>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ReviewsSection() {
  const [reviews, setReviews] = useState<{ name: string; location: string; rating: number; text: string; _id: string }[]>([]);
  const [revLoading, setRevLoading] = useState(true);
  const [revPage, setRevPage] = useState(1);
  const [revTotalPages, setRevTotalPages] = useState(1);
  const [revLoadingMore, setRevLoadingMore] = useState(false);

  const loadReviews = async (p: number, append: boolean) => {
    if (append) setRevLoadingMore(true); else setRevLoading(true);
    try {
      const data = await api.get<{
        success: boolean; reviews: { name: string; location: string; rating: number; text: string; _id: string }[];
        totalPages: number; currentPage: number; total: number;
      }>("/reviews", { page: p, limit: 4 });
      setReviews((prev) => append ? [...prev, ...data.reviews] : data.reviews);
      setRevTotalPages(data.totalPages);
    } catch { setReviews((prev) => append ? prev : []); }
    finally { setRevLoading(false); setRevLoadingMore(false); }
  };

  useEffect(() => { loadReviews(1, false); }, []);

  const handleLoadMore = () => {
    const next = revPage + 1;
    setRevPage(next);
    loadReviews(next, true);
  };

  return (
    <section id="reviews" className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center space-y-3"
      >
        <GlassBadge variant="info" size="md">Reviews</GlassBadge>
        <h2 className="text-3xl md:text-4xl font-bold">What Our Travelers Say</h2>
        <p className="text-secondary max-w-xl mx-auto">Real experiences from real travelers</p>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {revLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <Loader size={20} className="animate-spin text-muted" />
          </div>
        ) : reviews.length === 0 ? (
          <p className="col-span-full text-center text-muted text-sm py-12">No reviews yet. Be the first to share your experience!</p>
        ) : (
          reviews.map((r, i) => (
            <motion.div
              key={r._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="glass rounded-2xl p-6 space-y-3 h-full">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={14} className={s < r.rating ? "fill-amber-400 text-amber-400" : "text-muted"} />
                  ))}
                </div>
                <p className="text-sm text-secondary leading-relaxed">&ldquo;{r.text}&rdquo;</p>
                <div>
                  <p className="font-semibold text-sm">{r.name}</p>
                  <p className="text-xs text-muted">{r.location}</p>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
      {revPage < revTotalPages && !revLoading && (
        <div className="text-center pt-2">
          <GlassButton variant="outline" size="md" onClick={handleLoadMore} disabled={revLoadingMore}>
            {revLoadingMore ? <Loader size={14} className="animate-spin" /> : null}
            {revLoadingMore ? "Loading..." : "Load More Reviews"}
          </GlassButton>
        </div>
      )}
    </section>
  );
}

function ContactSection() {
  const { settings } = useSettings();
  return (
    <section id="contact" className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center space-y-3"
      >
        <GlassBadge variant="info" size="md">
          Contact Us
        </GlassBadge>
        <h2 className="text-3xl md:text-4xl font-bold">Get In Touch</h2>
        <p className="text-secondary max-w-xl mx-auto">
          Have questions? We&apos;d love to hear from you
        </p>
      </motion.div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
        >
          <GlassCard className="p-6 text-center space-y-3 h-full">
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center mx-auto">
              <MapPin size={20} className="text-indigo-400" />
            </div>
            <h3 className="font-semibold">Visit Us</h3>
            <p className="text-sm text-secondary">
              {settings.address || "No address set"}
            </p>
          </GlassCard>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard className="p-6 text-center space-y-3 h-full">
            <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-green-400"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
            </div>
            <h3 className="font-semibold">Call Us</h3>
            <p className="text-sm text-secondary break-all">
              {settings.phone || "No phone set"}
            </p>
          </GlassCard>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard className="p-6 text-center space-y-3 h-full">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center mx-auto">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-amber-400"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <h3 className="font-semibold">Email Us</h3>
            <p className="text-sm text-secondary break-all">
              {settings.email || "No email set"}
            </p>
          </GlassCard>
        </motion.div>
      </div>
      {(settings.instagram || settings.facebook || settings.tiktok) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="text-center space-y-4"
        >
          <p className="text-sm text-secondary font-medium">Follow Us</p>
          <div className="flex items-center justify-center gap-4">
            {settings.facebook && (
              <a
                href={
                  settings.facebook.startsWith("http")
                    ? settings.facebook
                    : `https://facebook.com/${settings.facebook}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-glass flex items-center justify-center text-secondary hover:text-white hover:bg-blue-600/30 transition-all"
                title="Facebook"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            )}
            {settings.instagram && (
              <a
                href={
                  settings.instagram.startsWith("http")
                    ? settings.instagram
                    : `https://instagram.com/${settings.instagram}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-glass flex items-center justify-center text-secondary hover:text-white hover:bg-pink-600/30 transition-all"
                title="Instagram"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            )}
            {settings.tiktok && (
              <a
                href={
                  settings.tiktok.startsWith("http")
                    ? settings.tiktok
                    : `https://tiktok.com/@${settings.tiktok}`
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-glass flex items-center justify-center text-secondary hover:text-white hover:bg-gray-800/50 transition-all"
                title="TikTok"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M9 12.53a3.47 3.47 0 1 0 3.47 3.47V2h4.59c.09 1.52.92 2.92 2.23 3.74l-3.65 2.85a7.09 7.09 0 0 1-3.2 3.94H9z" />
                </svg>
              </a>
            )}
          </div>
        </motion.div>
      )}
    </section>
  );
}

export default function HomePage() {
  return (
    <ThemeProvider>
      <div
        className="scroll-container h-screen overflow-y-scroll snap-y snap-mandatory scroll-smooth"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        <style>{`div::-webkit-scrollbar { display: none; }`}</style>
        <SiteHeader variant="fixed" />

        <div id="home-hero" className="snap-start shrink-0 min-h-screen">
          <Suspense fallback={<div className="h-screen bg-[var(--bg-body)]" />}>
            <GlassHeroCarousel
              onExplore={() =>
                document
                  .getElementById("destinations")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
            />
          </Suspense>
        </div>

        <main className="snap-start shrink-0 min-h-screen max-w-7xl mx-auto px-4 pt-24 pb-20 space-y-24">
          <Suspense
            fallback={
              <div className="h-96 flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
              </div>
            }
          >
            <ToursSection />
          </Suspense>

          <WallOfMemories />

          <ReviewsSection />

          <ContactSection />
        </main>
      </div>
    </ThemeProvider>
  );
}
