"use client";

import { useState, useEffect, useMemo } from "react";
import { Loader2, Trash2, Search, MessageSquareText } from "lucide-react";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassSelect from "@/components/ui/glass-select";
import { useToast } from "@/components/ui/glass-toaster";
import api from "@/lib/api";

interface ReviewRow {
  _id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  isActive: boolean;
  createdAt: string;
  tour: { _id: string; title: string; slug: string };
  user?: { _id: string; name: string; email: string };
}

export default function AdminReviewsPage() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [toggling, setToggling] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    api.get<{ success: boolean; reviews: ReviewRow[] }>("/reviews/admin")
      .then((data) => setReviews(data.reviews))
      .catch(() => toast("error", "Failed to load reviews"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    let list = reviews;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((r) => r.name.toLowerCase().includes(q) || r.text.toLowerCase().includes(q) || r.tour?.title?.toLowerCase().includes(q));
    }
    if (statusFilter === "active") list = list.filter((r) => r.isActive);
    else if (statusFilter === "disabled") list = list.filter((r) => !r.isActive);
    return list;
  }, [reviews, search, statusFilter]);

  const handleToggle = async (id: string) => {
    setToggling(id);
    try {
      const data = await api.put<{ success: boolean; review: ReviewRow }>(`/reviews/admin/${id}/toggle`);
      setReviews((prev) => prev.map((r) => r._id === id ? { ...r, isActive: data.review.isActive } : r));
      toast("success", data.review.isActive ? "Review enabled" : "Review disabled");
    } catch { toast("error", "Failed to toggle review"); }
    finally { setToggling(null); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review permanently?")) return;
    setDeleting(id);
    try {
      await api.delete(`/reviews/admin/${id}`);
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast("success", "Review deleted");
    } catch { toast("error", "Failed to delete review"); }
    finally { setDeleting(null); }
  };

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
        <GlassBadge variant="info" size="md">Moderation</GlassBadge>
        <h1 className="text-2xl md:text-3xl font-bold mt-2">Reviews</h1>
        <p className="text-secondary text-sm">Manage all traveler reviews — enable, disable, or delete.</p>
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reviews..."
            className="w-full glass rounded-xl pl-9 pr-3 py-2 text-xs text-foreground border border-glass focus:outline-none focus:border-amber-500/50"
          />
        </div>
        <GlassSelect
          options={[
            { label: "All Status", value: "" },
            { label: "Active", value: "active" },
            { label: "Disabled", value: "disabled" },
          ]}
          value={statusFilter}
          onChange={setStatusFilter}
          placeholder="Filter status"
        />
      </div>

      {reviews.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <MessageSquareText size={40} className="mx-auto text-muted mb-4" />
          <p className="font-semibold">No reviews yet</p>
          <p className="text-sm text-muted mt-1">Reviews from travelers will appear here.</p>
        </GlassCard>
      ) : (
        <GlassCard className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-glass text-muted text-xs uppercase tracking-wider">
                  <th className="text-left px-4 py-3 font-medium">Reviewer</th>
                  <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Tour</th>
                  <th className="text-left px-4 py-3 font-medium">Rating</th>
                  <th className="text-left px-4 py-3 font-medium max-w-xs">Text</th>
                  <th className="text-center px-4 py-3 font-medium">Status</th>
                  <th className="text-center px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r._id} className="border-b border-glass hover:bg-glass-light transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{r.name}</p>
                      <p className="text-[10px] text-muted">{r.location || "—"}</p>
                      <p className="text-[10px] text-muted">{new Date(r.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="px-4 py-3 text-secondary text-xs hidden md:table-cell max-w-[150px] truncate">
                      {r.tour?.title || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-amber-400 font-semibold">{r.rating}/5</span>
                    </td>
                    <td className="px-4 py-3 text-secondary text-xs max-w-xs truncate">
                      &ldquo;{r.text}&rdquo;
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggle(r._id)}
                        disabled={toggling === r._id}
                        className="cursor-pointer"
                      >
                        <GlassBadge
                          variant={r.isActive ? "success" : "default"}
                          size="sm"
                        >
                          {toggling === r._id ? "..." : r.isActive ? "Active" : "Disabled"}
                        </GlassBadge>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleToggle(r._id)}
                          disabled={toggling === r._id}
                          className="text-xs text-indigo-400 hover:text-indigo-300 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          {toggling === r._id ? "..." : r.isActive ? "Disable" : "Enable"}
                        </button>
                        <button
                          onClick={() => handleDelete(r._id)}
                          disabled={deleting === r._id}
                          className="text-red-400 hover:text-red-300 disabled:opacity-40 transition-colors cursor-pointer"
                        >
                          {deleting === r._id ? <Loader2 size={12} className="animate-spin" /> : <Trash2 size={14} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 text-xs text-muted border-t border-glass">
            {filtered.length} of {reviews.length} reviews
          </div>
        </GlassCard>
      )}
    </div>
  );
}
