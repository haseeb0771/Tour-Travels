"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Star,
  MapPin,
  Clock,
  Users,
  Check,
  X,
  Calendar,
  ChevronDown,
  ChevronUp,
  Loader2,
  LogOut,
  User,
  Compass,
  Menu,
  Share2,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassButton from "@/components/ui/glass-button";
import GlassInput from "@/components/ui/glass-input";

import GlassTourCard from "@/components/glass-tour-card";
import ThemeToggle from "@/components/theme-toggle";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/lib/auth-context";
import { useSettings } from "@/lib/settings-context";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import type { Tour } from "@/types";
import CheckoutModal from "@/components/checkout-modal";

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

function TourDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { settings } = useSettings();
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedDay, setExpandedDay] = useState<number | null>(0);
  const [suggested, setSuggested] = useState<Tour[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [selectedPickup, setSelectedPickup] = useState<string>("");
  const [guestCount, setGuestCount] = useState(1);
  const [showCheckout, setShowCheckout] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const currentBatch = tour?.batches.find((b) => b._id === selectedBatch);
  const availableBatches = (tour?.batches || []).filter(
    (b) => b.status !== "Completed" && b.totalSeats - b.bookedSeats > 0
  );
  const soldOutBatches = (tour?.batches || []).filter(
    (b) => b.status === "Sold Out" || (b.status !== "Completed" && b.totalSeats - b.bookedSeats === 0)
  );

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) {
      document.addEventListener("click", handler);
    }
    return () => document.removeEventListener("click", handler);
  }, [isMenuOpen]);

  useEffect(() => {
    api
      .get<{ success: boolean; tour: Record<string, unknown> }>(`/tours/${id}`)
      .then((data) => {
        const t = data.tour;
        const mapped = toTour(t);
        setTour(mapped);
        api
          .get<{ success: boolean; tours: Record<string, unknown>[] }>("/tours", {
            region: t.region || "",
            limit: 4,
          })
          .then((res) => {
            setSuggested(
              (res.tours || [])
                .map(toTour)
                .filter((s) => s.id !== mapped.id)
                .slice(0, 3)
            );
          })
          .catch(() => {});
      })
      .catch(() => setTour(null))
      .finally(() => setLoading(false));
  }, [id]);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: tour?.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-muted" />
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Tour Not Found</h1>
          <GlassButton variant="outline" onClick={() => router.push("/")}>
            Back to Home
          </GlassButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="mt-3 fixed top-0 left-0 w-full z-50 px-6 md:px-10 py-4 flex items-center justify-between transition-all duration-300">
        <Link
          href="/"
          className="flex items-center gap-2 cursor-pointer relative z-50"
        >
          {settings.logo ? (
            <Image
              src={settings.logo}
              alt={settings.companyName}
              width={32}
              height={32}
              className="w-8 h-8 rounded-lg object-cover"
              priority
            />
          ) : (
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center text-black shadow-lg shadow-amber-500/20">
              <Compass size={16} />
            </div>
          )}
          <span className="text-xl font-bold tracking-wider text-foreground hidden sm:inline">
            {settings.companyName}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-xs font-medium tracking-widest text-secondary uppercase glass py-4 px-7 rounded-full absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2">
          <Link href="/" className="hover:text-foreground transition-colors pb-1">
            Home
          </Link>
          <Link href="/#destinations" className="hover:text-foreground transition-colors pb-1">
            Tours
          </Link>
          <Link href="/#memories" className="hover:text-foreground transition-colors pb-1">
            Memories
          </Link>
          <Link href="/#reviews" className="hover:text-foreground transition-colors pb-1">
            Reviews
          </Link>
          <Link href="/#contact" className="hover:text-foreground transition-colors pb-1">
            Contact
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3 relative z-50">
          <button
            onClick={handleShare}
            className="glass border-glass text-secondary hover:text-foreground text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            <Share2 size={14} />
            Share
          </button>
          <ThemeToggle />
          {authLoading ? null : user ? (
            <>
              {user.role === "admin" ? (
                <Link href="/admin">
                  <button className="glass border-glass text-foreground text-xs font-semibold px-4 py-2 rounded-xl flex items-center gap-2 transition-all">
                    <User size={14} />
                    Admin Panel
                  </button>
                </Link>
              ) : (
                <span className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs text-foreground border-glass bg-glass">
                  <User size={14} />
                  {user.name.split(" ")[0]}
                </span>
              )}
              <button
                onClick={logout}
                className="text-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link href="/login">
                <button className="text-secondary hover:text-foreground text-xs font-medium tracking-widest uppercase transition-colors">
                  Sign In
                </button>
              </Link>
              <Link href="/register">
                <button className="bg-amber-500 hover:bg-amber-600 text-black text-xs font-semibold px-5 py-2 rounded-xl transition-all shadow-lg shadow-amber-500/20">
                  Register
                </button>
              </Link>
            </>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2 relative z-50">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="text-foreground text-xl p-2 focus:outline-none hover:text-amber-500 transition-colors cursor-pointer"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav
          ref={menuRef}
          className={`absolute top-full left-4 right-4 mt-2 bg-black/90 dark:bg-gray-900/95 backdrop-blur-lg rounded-2xl p-6 flex flex-col gap-4 text-sm font-medium tracking-widest text-white/90 uppercase shadow-2xl transition-all duration-300 md:hidden ${
            isMenuOpen
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-4 pointer-events-none"
          }`}
        >
          <Link
            href="/"
            onClick={() => setIsMenuOpen(false)}
            className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
          >
            Home
          </Link>
          <Link
            href="/#destinations"
            onClick={() => setIsMenuOpen(false)}
            className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
          >
            Tours
          </Link>
          <Link
            href="/#features"
            onClick={() => setIsMenuOpen(false)}
            className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
          >
            Memories
          </Link>
          <Link
            href="/#reviews"
            onClick={() => setIsMenuOpen(false)}
            className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
          >
            Reviews
          </Link>
          <Link
            href="/#contact"
            onClick={() => setIsMenuOpen(false)}
            className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
          >
            Contact
          </Link>
          <hr className="border-white/10 my-2" />
          {authLoading ? null : user ? (
            <>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setIsMenuOpen(false)}
                  className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
                >
                  Admin Panel
                </Link>
              )}
              <button
                onClick={() => {
                  logout();
                  setIsMenuOpen(false);
                }}
                className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all text-left"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setIsMenuOpen(false)}
                className="hover:text-white hover:bg-white/10 py-2 px-4 rounded-xl transition-all"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-28 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative h-80 md:h-96 rounded-2xl overflow-hidden glass"
            >
              <Image
                src={tour.image}
                alt={tour.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 66vw"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2">
                {tour.badges.map((badge) => (
                  <GlassBadge key={badge} variant="default">
                    {badge}
                  </GlassBadge>
                ))}
              </div>
              <Link
                href="/#destinations"
                className="absolute top-4 left-4 glass rounded-xl px-4 py-2 text-xs font-semibold text-secondary hover:text-foreground flex items-center gap-2 transition-all"
              >
                <ArrowLeft size={14} />
                Back
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-6"
            >
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-3">{tour.title}</h1>
                <div className="flex flex-wrap items-center gap-4 text-sm text-secondary">
                  <span className="flex items-center gap-1.5">
                    <MapPin size={14} />
                    {tour.destination}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} />
                    {tour.duration}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users size={14} />
                    Max {tour.maxGuests} guests
                  </span>
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <Star size={14} className="fill-amber-400" />
                    {tour.rating} ({tour.reviews} reviews)
                  </span>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-2">Description</h2>
                <p className="text-secondary leading-relaxed">{tour.description}</p>
              </div>

              <div>
                <h2 className="text-xl font-semibold mb-4">Itinerary</h2>
                <div className="space-y-2">
                  {tour.itinerary.map((item, i) => (
                    <GlassCard
                      key={i}
                      className={cn(
                        "cursor-pointer transition-all",
                        expandedDay === i ? "border-indigo-500/30" : ""
                      )}
                      onClick={() => setExpandedDay(expandedDay === i ? null : i)}
                    >
                      <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 text-xs font-bold">
                            {i + 1}
                          </span>
                          <div>
                            <p className="font-medium text-sm">{item.day}</p>
                            <p className="text-primary text-sm">{item.title}</p>
                          </div>
                        </div>
                        {expandedDay === i ? (
                          <ChevronUp size={18} className="text-muted" />
                        ) : (
                          <ChevronDown size={18} className="text-muted" />
                        )}
                      </div>
                      {expandedDay === i && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          className="px-4 pb-4 pt-0"
                        >
                          <p className="text-secondary text-sm border-t border-glass pt-3">
                            {item.description}
                          </p>
                        </motion.div>
                      )}
                    </GlassCard>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <GlassCard className="p-5">
                  <h3 className="font-semibold text-green-300 mb-3 flex items-center gap-2">
                    <Check size={16} /> Included
                  </h3>
                  <ul className="space-y-2">
                    {tour.included.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-secondary">
                        <Check size={14} className="text-green-400 mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
                <GlassCard className="p-5">
                  <h3 className="font-semibold text-red-300 mb-3 flex items-center gap-2">
                    <X size={16} /> Excluded
                  </h3>
                  <ul className="space-y-2">
                    {tour.excluded.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-secondary">
                        <X size={14} className="text-red-400 mt-0.5 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </div>
            </motion.div>
          </div>

          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <GlassCard className="p-6 space-y-5">
                <div>
                  <p className="text-sm text-muted">Price</p>
                  <p className="text-3xl font-bold text-gradient">
                    PKR {tour.price.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted">per person</p>
                </div>

                {/* Batch Selector */}
                <div>
                  <label className="block text-xs text-secondary mb-1.5 font-medium">
                    Select Batch
                  </label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {availableBatches.map((b) => {
                      const remaining = b.totalSeats - b.bookedSeats;
                      const pct = (b.bookedSeats / b.totalSeats) * 100;
                      return (
                        <button
                          key={b._id}
                          onClick={() => { setSelectedBatch(b._id); setSelectedPickup(""); }}
                          className={`w-full text-left glass rounded-xl p-3 transition-all border ${
                            selectedBatch === b._id
                              ? "border-amber-500 ring-2 ring-amber-500/40 bg-amber-500/10"
                              : "border-transparent hover:border-glass"
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-foreground">
                              {new Date(b.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {new Date(b.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            </span>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${remaining <= 3 ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"}`}>
                              {remaining} left
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-glass overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                remaining <= 3 ? "bg-red-500" : pct > 60 ? "bg-amber-500" : "bg-green-500"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                    {soldOutBatches.map((b) => (
                      <div
                        key={b._id}
                        className="glass rounded-xl p-3 opacity-50"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-xs text-muted">
                            {new Date(b.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {new Date(b.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                          <span className="text-[10px] text-muted">Sold Out</span>
                        </div>
                      </div>
                    ))}
                    {availableBatches.length === 0 && soldOutBatches.length === 0 && (
                      <p className="text-xs text-muted py-2">No dates available yet</p>
                    )}
                  </div>
                </div>

                {/* Pickup Location */}
                {currentBatch && currentBatch.pickupLocations.length > 0 && (
                  <div>
                    <label className="block text-xs text-secondary mb-1.5 font-medium">
                      Pickup Location
                    </label>
                    <div className="space-y-1.5">
                      {currentBatch.pickupLocations.map((loc, i) => (
                        <button
                          key={i}
                          onClick={() => setSelectedPickup(`${loc.city}|${loc.time}|${loc.locationName}`)}
                          className={`w-full text-left glass rounded-xl px-3 py-2 text-xs transition-all border ${
                            selectedPickup === `${loc.city}|${loc.time}|${loc.locationName}`
                              ? "border-amber-500 ring-2 ring-amber-500/40 bg-amber-500/10"
                              : "border-transparent hover:border-glass"
                          }`}
                        >
                          <span className="text-foreground font-medium">{loc.city}</span>
                          <span className="text-muted ml-2">{loc.time}</span>
                          <span className="text-muted block">{loc.locationName}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <GlassInput
                  label="Number of Guests"
                  type="number"
                  min={1}
                  max={Math.min(currentBatch ? currentBatch.totalSeats - currentBatch.bookedSeats : tour.maxGuests, tour.maxGuests)}
                  value={guestCount}
                  onChange={(e) => setGuestCount(Math.max(1, Math.min(Number(e.target.value) || 1, tour.maxGuests)))}
                />

                <GlassButton
                  variant="primary"
                  className="w-full"
                  size="lg"
                  disabled={!selectedBatch}
                  onClick={() => {
                    if (!user) {
                      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
                      return;
                    }
                    setShowCheckout(true);
                  }}
                >
                  Book Now — PKR {(tour.price * guestCount).toLocaleString()}
                </GlassButton>

                <p className="text-xs text-muted text-center flex items-center justify-center gap-1">
                  <Calendar size={12} />
                  Free cancellation up to 7 days before
                </p>
              </GlassCard>
            </motion.div>
          </div>
        </div>

        {suggested.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-24 space-y-8"
          >
            <div className="text-center space-y-2">
              <GlassBadge variant="info" size="md">Recommended</GlassBadge>
              <h2 className="text-2xl md:text-3xl font-bold">Suggested Tours for You</h2>
              <p className="text-secondary text-sm">
                More adventures in {tour.region}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {suggested.map((s, i) => (
                <GlassTourCard key={s.id} tour={s} index={i} />
              ))}
            </div>
          </motion.section>
        )}
      </main>

      <footer className="glass border-t border-glass py-10">
        <div className="max-w-7xl mx-auto px-4 text-center text-muted text-sm">
          <p className="text-lg font-semibold text-gradient mb-2">
            {settings.companyName}
          </p>
          {(settings.email || settings.phone) && (
            <p className="flex items-center justify-center gap-4 mt-2">
              {settings.email && <span>{settings.email}</span>}
              {settings.phone && <span>{settings.phone}</span>}
            </p>
          )}
          {settings.address && <p className="mt-1">{settings.address}</p>}
          <p className="mt-4">
            &copy; 2026 {settings.companyName}. All rights reserved.
          </p>
        </div>
      </footer>

      {tour && currentBatch && (
        <CheckoutModal
          open={showCheckout}
          onClose={() => setShowCheckout(false)}
          tourId={tour.id}
          tourTitle={tour.title}
          price={tour.price}
          batch={currentBatch}
          pickup={selectedPickup ? (() => {
            const [city, time, locationName] = selectedPickup.split("|");
            return { city, time, locationName };
          })() : null}
          seats={guestCount}
        />
      )}
    </div>
  );
}

export default function TourDetailPage() {
  return (
    <ThemeProvider>
      <TourDetailContent />
    </ThemeProvider>
  );
}
