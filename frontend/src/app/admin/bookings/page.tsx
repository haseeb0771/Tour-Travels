"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassSearchInput from "@/components/ui/glass-search-input";
import GlassButton from "@/components/ui/glass-button";
import BarChart from "@/components/ui/bar-chart";
import api from "@/lib/api";

interface BookingRow {
  _id: string;
  customerName: string;
  customerEmail: string;
  tour?: { title: string };
  user?: { name: string; email: string };
  bookingDate: string;
  totalAmount: number;
  paymentStatus: string;
}

interface ApiResponse {
  success: boolean;
  total: number;
  totalPages: number;
  currentPage: number;
  bookings: BookingRow[];
}

const badgeVariant: Record<string, "success" | "warning" | "danger"> = {
  paid: "success",
  pending: "warning",
  cancelled: "danger",
};

const PAGE_SIZE = 10;

export default function AdminBookingsPage() {
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<{ month: string; count: number; revenue: number }[]>([]);

  useEffect(() => {
    Promise.all([
      api.get<ApiResponse>("/bookings", { page, limit: PAGE_SIZE }),
      api.get<{ success: boolean; data: { bookings: { month: string; count: number; revenue: number }[] } }>("/dashboard/monthly-trend", { months: 12 }),
    ])
      .then(([bookingsRes, trendRes]) => {
        setRows(bookingsRes.bookings);
        setTotal(bookingsRes.total);
        setTotalPages(bookingsRes.totalPages);
        setChartData(trendRes.data.bookings);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  const filtered = search
    ? rows.filter(
        (b) =>
          (b.customerName || "").toLowerCase().includes(search.toLowerCase()) ||
          (b.customerEmail || "").toLowerCase().includes(search.toLowerCase()) ||
          (b.tour?.title || "").toLowerCase().includes(search.toLowerCase())
      )
    : rows;

  return (
    <div className="space-y-6">
      <div>
        <GlassBadge variant="info" size="md">Management</GlassBadge>
        <h1 className="text-2xl md:text-3xl font-bold mt-2">Bookings</h1>
        <p className="text-secondary text-sm">{total} total bookings</p>
      </div>

      <GlassCard className="p-5">
        <h2 className="font-semibold mb-4">Monthly Booking Trend</h2>
        <BarChart data={chartData} variant="bookings" height={80} />
      </GlassCard>

      <GlassSearchInput
        value={search}
        onChange={(v) => setSearch(v)}
        label="Search bookings"
        className="max-w-sm"
      />

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-muted" />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-glass text-muted text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3 font-medium">ID</th>
                  <th className="text-left px-4 py-3 font-medium">Customer</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Tour</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Date</th>
                  <th className="text-left px-4 py-3 font-medium">Amount</th>
                  <th className="text-left px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {(search ? filtered : rows).map((b, i) => (
                  <motion.tr
                    key={b._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-glass hover:bg-glass-light transition-colors"
                  >
                    <td className="px-4 py-3 text-secondary font-mono text-xs">{b._id.slice(-8)}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-primary">{b.customerName || b.user?.name || "—"}</p>
                      <p className="text-xs text-muted">{b.customerEmail || b.user?.email || ""}</p>
                    </td>
                    <td className="px-4 py-3 text-secondary hidden md:table-cell">{b.tour?.title || "—"}</td>
                    <td className="px-4 py-3 text-secondary hidden md:table-cell">
                      {new Date(b.bookingDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-medium">PKR {b.totalAmount.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <GlassBadge variant={badgeVariant[b.paymentStatus] || "warning"} size="sm">{b.paymentStatus}</GlassBadge>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {totalPages > 1 && !loading && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-glass">
            <p className="text-xs text-muted">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <GlassButton variant="ghost" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
                <ChevronLeft size={16} />
              </GlassButton>
              {Array.from({ length: totalPages }, (_, i) => (
                <GlassButton
                  key={i}
                  variant={i + 1 === page ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setPage(i + 1)}
                  className="!w-7 !px-0"
                >
                  {i + 1}
                </GlassButton>
              ))}
              <GlassButton variant="ghost" size="sm" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                <ChevronRight size={16} />
              </GlassButton>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
