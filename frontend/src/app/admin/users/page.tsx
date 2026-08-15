"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import BarChart from "@/components/ui/bar-chart";
import api from "@/lib/api";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  bookings: number;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [chartData, setChartData] = useState<{ month: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<{ success: boolean; users: UserRow[] }>("/auth/users"),
      api.get<{ success: boolean; data: { users: { month: string; count: number }[] } }>("/dashboard/monthly-trend", { months: 12 }),
    ])
      .then(([usersRes, trendRes]) => {
        setUsers(usersRes.users);
        setChartData(trendRes.data.users);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <GlassBadge variant="info" size="md">Management</GlassBadge>
        <h1 className="text-2xl md:text-3xl font-bold mt-2">Users</h1>
        <p className="text-secondary text-sm">{users.length} registered users</p>
      </div>

      <GlassCard className="p-5">
        <h2 className="font-semibold mb-4">Monthly User Growth</h2>
        <BarChart data={chartData} variant="users" height={80} />
      </GlassCard>

      <GlassCard className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-glass text-muted text-xs uppercase tracking-wider">
                <th className="text-left px-4 py-3 font-medium">Name</th>
                <th className="text-left px-4 py-3 font-medium">Email</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Role</th>
                <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Joined</th>
                <th className="text-left px-4 py-3 font-medium">Bookings</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, i) => (
                <motion.tr
                  key={user._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-glass hover:bg-glass-light transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-primary">{user.name}</td>
                  <td className="px-4 py-3 text-secondary">{user.email}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <GlassBadge variant={user.role === "admin" ? "info" : "default"} size="sm">
                      {user.role}
                    </GlassBadge>
                  </td>
                  <td className="px-4 py-3 text-secondary hidden md:table-cell">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-secondary">{user.bookings}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
