"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  DollarSign,
  MapPin,
  Users,
  CalendarCheck,
  Settings,
  Images,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import type { DashboardStats } from "@/types";
import Link from "next/link";

interface RecentBooking {
  id: string;
  tour: string;
  customer: string;
  amount: number;
  status: string;
}

const badgeVariant: Record<string, "success" | "warning" | "danger"> = {
  paid: "success",
  pending: "warning",
  cancelled: "danger",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<RecentBooking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ success: boolean; data: DashboardStats }>("/dashboard/stats"),
      api.get<{ success: boolean; data: RecentBooking[] }>("/dashboard/recent-bookings"),
    ])
      .then(([statsRes, bookingsRes]) => {
        setStats(statsRes.data);
        setRecentBookings(bookingsRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-muted" />
      </div>
    );
  }

  const statCards = stats
    ? [
        {
          label: "Total Bookings",
          value: stats.totalBookings,
          change: stats.bookingsChange,
          icon: TrendingUp,
          color: "text-secondary",
          bg: "bg-glass-light",
        },
        {
          label: "Revenue (PKR)",
          value: `PKR ${stats.revenue.toLocaleString()}`,
          change: stats.revenueChange,
          icon: DollarSign,
          color: "text-primary",
          bg: "bg-glass-light",
        },
        {
          label: "Active Tours",
          value: stats.activeTours,
          change: stats.toursChange,
          icon: MapPin,
          color: "text-primary",
          bg: "bg-glass-light",
        },
        {
          label: "Total Users",
          value: stats.totalUsers,
          change: stats.usersChange,
          icon: Users,
          color: "text-primary",
          bg: "bg-glass-light",
        },
      ]
    : [];

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <GlassBadge variant="info" size="md">Admin Dashboard</GlassBadge>
        <h1 className="text-2xl md:text-3xl font-bold mt-2">Welcome back, Admin</h1>
        <p className="text-secondary text-sm">Here&apos;s what&apos;s happening with your tours today.</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <GlassCard className="p-5 space-y-3 hover:glow-primary">
              <div className="flex items-center justify-between">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", stat.bg)}>
                  <stat.icon size={20} className={stat.color} />
                </div>
                <span className={cn(
                  "flex items-center gap-0.5 text-xs font-medium",
                  stat.change >= 0 ? "text-emerald-400" : "text-red-400"
                )}>
                  {stat.change >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                  {Math.abs(stat.change)}%
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted">{stat.label}</p>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard className="p-5">
            <h2 className="font-semibold mb-4">Recent Bookings</h2>
            {recentBookings.length === 0 ? (
              <p className="text-sm text-muted py-4 text-center">No bookings yet.</p>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((b) => (
                  <div key={b.id} className="flex items-center justify-between py-2 border-b border-glass last:border-0">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{b.tour}</p>
                      <p className="text-xs text-muted">{b.customer}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-medium">PKR {b.amount.toLocaleString()}</span>
                      <GlassBadge variant={badgeVariant[b.status] || "warning"} size="sm">{b.status}</GlassBadge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <GlassCard className="p-5">
            <h2 className="font-semibold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Create Tour", desc: "Add new package", icon: MapPin, href: "/admin/tours", color: "from-indigo-500/20 to-indigo-600/10 border-indigo-500/20 hover:border-indigo-500/40" },
                { label: "Manage Carousels", desc: "Hero slides", icon: Images, href: "/admin/carousels", color: "from-cyan-500/20 to-cyan-600/10 border-cyan-500/20 hover:border-cyan-500/40" },
                { label: "View Bookings", desc: "Check reservations", icon: CalendarCheck, href: "/admin/bookings", color: "from-amber-500/20 to-amber-600/10 border-amber-500/20 hover:border-amber-500/40" },
                { label: "Manage Users", desc: "User accounts", icon: Users, href: "/admin/users", color: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/20 hover:border-emerald-500/40" },
                { label: "Settings", desc: "Configure system", icon: Settings, href: "/admin/settings", color: "from-rose-500/20 to-rose-600/10 border-rose-500/20 hover:border-rose-500/40" },
              ].map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className={`block glass rounded-xl p-4 border bg-gradient-to-br ${action.color} transition-all duration-200 group hover:scale-[1.02]`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/5 group-hover:bg-white/10 transition-colors">
                      <action.icon size={20} className="text-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-foreground">{action.label}</p>
                      <p className="text-xs text-muted">{action.desc}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
