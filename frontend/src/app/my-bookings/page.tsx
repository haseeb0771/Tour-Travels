"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Receipt,
  Star,
  X,
  ExternalLink,
  Download,
} from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassButton from "@/components/ui/glass-button";
import GlassInput from "@/components/ui/glass-input";
import { useToast } from "@/components/ui/glass-toaster";
import SiteHeader from "@/components/site-header";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";

interface BatchInfo {
  _id: string;
  startDate: string;
  endDate: string;
  status: string;
  totalSeats: number;
  bookedSeats: number;
}

interface TourInfo {
  _id: string;
  title: string;
  slug: string;
  price: number;
  coverImage: string;
  duration: string;
  destination: string;
  batches: BatchInfo[];
}

interface BookingRow {
  _id: string;
  tour: TourInfo;
  batchId: string;
  seats: number;
  totalAmount: number;
  paymentStatus: string;
  paymentMethod: string;
  transactionId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  pickupLocation: { city: string; time: string; locationName: string };
  bookingDate: string;
  createdAt: string;
}

interface PaginationInfo {
  total: number;
  totalPages: number;
  currentPage: number;
  count: number;
}

function Countdown({ target }: { target: string }) {
  const calc = useCallback(() => {
    const diff = new Date(target).getTime() - Date.now();
    if (diff <= 0)
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000) / 60000),
      seconds: Math.floor((diff % 60000) / 1000),
      expired: false,
    };
  }, [target]);
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, [calc]);
  if (t.expired)
    return (
      <span className="text-green-400 text-xs font-semibold">Departed</span>
    );
  return (
    <span className="text-xs text-amber-400 font-mono whitespace-nowrap">
      {t.days}d {t.hours.toString().padStart(2, "0")}:
      {t.minutes.toString().padStart(2, "0")}:
      {t.seconds.toString().padStart(2, "0")}
    </span>
  );
}

export default function MyBookingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [receiptBooking, setReceiptBooking] = useState<BookingRow | null>(null);
  const [reviewBooking, setReviewBooking] = useState<BookingRow | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?redirect=/my-bookings");
      return;
    }
    if (!user) return;
    setLoading(true);
    api
      .get<{
        success: boolean;
        bookings: BookingRow[];
        total: number;
        totalPages: number;
        currentPage: number;
      }>("/bookings/my-bookings", { page, limit: 10 })
      .then((data) => {
        setBookings(data.bookings);
        setPagination({
          total: data.total,
          totalPages: data.totalPages,
          currentPage: data.currentPage,
          count: data.bookings.length,
        });
      })
      .catch(() => toast("error", "Failed to load bookings"))
      .finally(() => setLoading(false));
  }, [user, authLoading, page]);

  const getBatch = (b: BookingRow) =>
    b.tour?.batches?.find((bt) => bt._id === b.batchId);

  const statusColor = (s: string) => {
    switch (s) {
      case "paid":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "danger";
      default:
        return "default" as const;
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewText.trim() || reviewText.length < 10) {
      toast("error", "Review must be at least 10 characters");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/reviews", {
        tour: reviewBooking!.tour._id,
        name: user!.name,
        location: "",
        rating: reviewRating,
        text: reviewText,
      });
      toast("success", "Review submitted! Awaiting moderation.");
      setReviewBooking(null);
      setReviewText("");
      setReviewRating(5);
    } catch (err: any) {
      toast("error", err?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 size={28} className="animate-spin text-muted" />
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-body)]">
      <SiteHeader variant="sticky" />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold">My Bookings</h1>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-muted" />
          </div>
        ) : bookings.length === 0 ? (
          <GlassCard className="p-12 text-center">
            <Calendar size={40} className="mx-auto text-muted mb-4" />
            <p className="font-semibold">No bookings yet</p>
            <p className="text-sm text-muted mt-1">
              Start exploring tours and book your next adventure!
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
          <>
            <div className="space-y-4">
              {bookings.map((b) => {
                const batch = getBatch(b);
                return (
                  <motion.div
                    key={b._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <GlassCard className="p-0 overflow-hidden">
                      <div className="flex flex-col sm:flex-row">
                        <div className="relative w-full sm:w-44 h-28 shrink-0">
                          <img
                            src={b.tour?.coverImage || "/placeholder.jpg"}
                            alt={b.tour?.title}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                        </div>
                        <div className="flex-1 p-4 space-y-2 min-w-0">
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate">
                                {b.tour?.title || "Unknown Tour"}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted mt-0.5 flex-wrap">
                                <span className="flex items-center gap-1">
                                  <MapPin size={10} />
                                  {b.tour?.destination || ""}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock size={10} />
                                  {b.tour?.duration || ""}
                                </span>
                              </div>
                            </div>
                            <GlassBadge
                              variant={statusColor(b.paymentStatus)}
                              size="sm"
                            >
                              {b.paymentStatus}
                            </GlassBadge>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                            <div>
                              <span className="text-muted">Seats</span>
                              <p className="font-semibold">{b.seats}</p>
                            </div>
                            <div>
                              <span className="text-muted">Amount</span>
                              <p className="font-semibold">
                                PKR {b.totalAmount.toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted">Booking Date</span>
                              <p className="font-medium">
                                {new Date(b.bookingDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div>
                              <span className="text-muted">Departure</span>
                              <p className="font-medium">
                                {batch
                                  ? new Date(
                                      batch.startDate,
                                    ).toLocaleDateString()
                                  : "—"}
                              </p>
                            </div>
                          </div>

                          {batch &&
                            batch.status !== "Completed" &&
                            batch.status !== "Sold Out" && (
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-muted">Countdown:</span>
                                <Countdown target={batch.startDate} />
                              </div>
                            )}

                          <div className="flex items-center gap-2 pt-1 flex-wrap">
                            <button
                              onClick={() => setReceiptBooking(b)}
                              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Receipt size={12} /> View Receipt
                            </button>
                            {b.paymentStatus === "paid" && (
                              <button
                                onClick={() => {
                                  setReviewBooking(b);
                                  setReviewRating(5);
                                  setReviewText("");
                                }}
                                className="text-xs text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Star size={12} /> Write Review
                              </button>
                            )}
                            {b.transactionId && (
                              <span className="text-[10px] text-muted">
                                Trx: {b.transactionId}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                );
              })}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-4">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="w-8 h-8 rounded-full glass flex items-center justify-center text-muted hover:text-foreground disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="text-xs text-muted">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                <button
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  disabled={page >= pagination.totalPages}
                  className="w-8 h-8 rounded-full glass flex items-center justify-center text-muted hover:text-foreground disabled:opacity-30 transition-colors cursor-pointer"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <AnimatePresence>
        {receiptBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          >
            <button
              onClick={() => setReceiptBooking(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="relative z-10 w-full max-w-lg glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="p-6 space-y-4" id="receipt-content">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold">Booking Receipt</h2>
                  <button
                    onClick={() => setReceiptBooking(null)}
                    className="w-8 h-8 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="space-y-2 text-sm border-t border-glass pt-4">
                  <div className="flex justify-between">
                    <span className="text-muted">Customer</span>
                    <span className="font-medium">
                      {receiptBooking.customerName}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Email</span>
                    <span>{receiptBooking.customerEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Phone</span>
                    <span>{receiptBooking.customerPhone}</span>
                  </div>
                  <hr className="border-glass" />
                  <div className="flex justify-between">
                    <span className="text-muted">Tour</span>
                    <span className="font-medium text-right">
                      {receiptBooking.tour?.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Seats</span>
                    <span>{receiptBooking.seats}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Booking Date</span>
                    <span>
                      {new Date(
                        receiptBooking.bookingDate,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Payment</span>
                    <span className="capitalize">
                      {receiptBooking.paymentMethod || "—"}
                    </span>
                  </div>
                  {receiptBooking.transactionId && (
                    <div className="flex justify-between">
                      <span className="text-muted">Transaction ID</span>
                      <span className="text-[10px]">
                        {receiptBooking.transactionId}
                      </span>
                    </div>
                  )}
                  <hr className="border-glass" />
                  <div className="flex justify-between text-base">
                    <span className="font-semibold">Total Amount</span>
                    <span className="font-bold">
                      PKR {receiptBooking.totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Status</span>
                    <GlassBadge
                      variant={statusColor(receiptBooking.paymentStatus)}
                      size="sm"
                    >
                      {receiptBooking.paymentStatus}
                    </GlassBadge>
                  </div>
                </div>
              </div>
              <div className="px-6 pb-6">
                <GlassButton
                  variant="primary"
                  className="w-full"
                  onClick={() => window.print()}
                >
                  <Download size={14} /> Print / Download Receipt
                </GlassButton>
              </div>
            </motion.div>
          </motion.div>
        )}

        {reviewBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
          >
            <button
              onClick={() => setReviewBooking(null)}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl cursor-pointer"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="relative z-10 w-full max-w-md glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between p-6 pb-0">
                <h2 className="text-lg font-bold">Review Your Trip</h2>
                <button
                  onClick={() => setReviewBooking(null)}
                  className="w-8 h-8 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-xs text-muted">
                  Share your experience for{" "}
                  <span className="font-semibold text-foreground">
                    {reviewBooking.tour?.title}
                  </span>
                </p>
                <div className="flex items-center justify-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setReviewRating(s)}
                      className="cursor-pointer"
                    >
                      <Star
                        size={28}
                        className={
                          s <= reviewRating
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted"
                        }
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Write your review (min 10 characters)..."
                  rows={3}
                  className="w-full glass rounded-xl px-4 py-2.5 text-sm text-foreground border border-glass focus:outline-none focus:border-amber-500/50 resize-none"
                />
                <GlassButton
                  variant="primary"
                  className="w-full"
                  onClick={handleReviewSubmit}
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </GlassButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
