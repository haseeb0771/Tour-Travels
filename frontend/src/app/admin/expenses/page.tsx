"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Trash2, Loader2, Search, Wallet, TrendingUp, TrendingDown, Receipt } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import GlassCard from "@/components/ui/glass-card";
import GlassBadge from "@/components/ui/glass-badge";
import GlassInput from "@/components/ui/glass-input";
import GlassButton from "@/components/ui/glass-button";
import GlassSelect from "@/components/ui/glass-select";
import SearchableSelect from "@/components/ui/searchable-select";
import { useToast } from "@/components/ui/glass-toaster";
import api from "@/lib/api";

const CATEGORIES = ["Fuel & Tolls", "Accommodation", "Food & Refreshments", "Transport & Maintenance", "Tickets & Guides", "Misc & Contingency"];
const PAYMENT_METHODS = ["Cash", "Bank Transfer", "JazzCash", "EasyPaisa", "Company Card"];

const CATEGORY_COLORS: Record<string, string> = {
  "Fuel & Tolls": "#f59e0b",
  Accommodation: "#8b5cf6",
  "Food & Refreshments": "#10b981",
  "Transport & Maintenance": "#3b82f6",
  "Tickets & Guides": "#ec4899",
  "Misc & Contingency": "#6b7280",
};

interface TourOption { _id: string; title: string; batches: { _id: string; startDate: string; endDate: string; status: string }[] }
interface ExpenseRow { _id: string; title: string; category: string; amount: number; paymentMethod: string; expenseDate: string; receiptUrl: string; notes: string; createdBy?: { name: string } }
interface AnalyticsData { totalRevenue: number; totalExpense: number; netProfit: number; profitMargin: number; categoryBreakdown: { category: string; totalAmount: number; percentage: number }[]; confirmedBookings: number }

const initialForm = { title: "", category: CATEGORIES[0], amount: "", paymentMethod: "Cash", expenseDate: new Date().toISOString().split("T")[0], notes: "", receiptUrl: "" };

export default function AdminExpensesPage() {
  const { toast } = useToast();
  const [tours, setTours] = useState<TourOption[]>([]);
  const [selectedTourId, setSelectedTourId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [expenses, setExpenses] = useState<ExpenseRow[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [toursLoading, setToursLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const filteredExpenses = useMemo(() => {
    let list = expenses;
    if (search) list = list.filter((e) => e.title.toLowerCase().includes(search.toLowerCase()) || e.category.toLowerCase().includes(search.toLowerCase()));
    if (categoryFilter) list = list.filter((e) => e.category === categoryFilter);
    return list;
  }, [expenses, search, categoryFilter]);

  const selectedTour = tours.find((t) => t._id === selectedTourId);
  const batches = selectedTour?.batches || [];

  useEffect(() => {
    api.get<{ success: boolean; tours: TourOption[] }>("/tours", { limit: 100, status: "active" })
      .then((data) => setTours(data.tours))
      .catch(() => toast("error", "Failed to load tours"))
      .finally(() => setToursLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedTourId || !selectedBatchId) {
      setExpenses([]);
      setAnalytics(null);
      setDataError("");
      return;
    }
    setDataLoading(true);
    setDataError("");
    Promise.all([
      api.get<{ success: boolean; expenses: ExpenseRow[] }>("/admin/expenses", { tourId: selectedTourId, batchId: selectedBatchId }),
      api.get<{ success: boolean; data: AnalyticsData }>("/admin/expenses/analytics", { tourId: selectedTourId, batchId: selectedBatchId }),
    ])
      .then(([expRes, anaRes]) => {
        setExpenses(expRes.expenses);
        setAnalytics(anaRes.data);
      })
      .catch(() => setDataError("Failed to load expense data. Check your connection and try again."))
      .finally(() => setDataLoading(false));
  }, [selectedTourId, selectedBatchId]);

  const handleCreate = async () => {
    if (!form.title || !form.amount) { toast("error", "Title and amount are required"); return; }
    setSaving(true);
    try {
      await api.post("/admin/expenses", {
        tourId: selectedTourId, batchId: selectedBatchId, title: form.title, category: form.category,
        amount: Number(form.amount), paymentMethod: form.paymentMethod, expenseDate: form.expenseDate, notes: form.notes,
      });
      toast("success", "Expense logged");
      setShowModal(false);
      setForm(initialForm);
      const [expRes, anaRes] = await Promise.all([
        api.get<{ success: boolean; expenses: ExpenseRow[] }>("/admin/expenses", { tourId: selectedTourId, batchId: selectedBatchId }),
        api.get<{ success: boolean; data: AnalyticsData }>("/admin/expenses/analytics", { tourId: selectedTourId, batchId: selectedBatchId }),
      ]);
      setExpenses(expRes.expenses);
      setAnalytics(anaRes.data);
    } catch (err: any) {
      toast("error", err?.message || "Failed to create expense");
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/admin/expenses/${id}`);
      setExpenses((prev) => prev.filter((e) => e._id !== id));
      const anaRes = await api.get<{ success: boolean; data: AnalyticsData }>("/admin/expenses/analytics", { tourId: selectedTourId, batchId: selectedBatchId });
      setAnalytics(anaRes.data);
    } catch { toast("error", "Failed to delete"); }
  };

  const isProfit = (analytics?.netProfit || 0) >= 0;
  const donutData = analytics?.categoryBreakdown || [];

  const hasSelection = selectedTourId && selectedBatchId;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <GlassBadge variant="info" size="md">Finance</GlassBadge>
          <h1 className="text-2xl md:text-3xl font-bold mt-2">Batch Expenses</h1>
          <p className="text-secondary text-sm">Track and manage batch-level profitability.</p>
        </div>
      </div>

      <div className="flex items-start gap-3 flex-wrap">
        <div className="w-72">
          <SearchableSelect
            options={tours.map((t) => ({ label: t.title, value: t._id }))}
            value={selectedTourId}
            onChange={(v) => { setSelectedTourId(v); setSelectedBatchId(""); }}
            placeholder={toursLoading ? "Loading tours..." : "Search tours..."}
            searchPlaceholder="Type to search tours..."
          />
        </div>
        {selectedTourId && (
          <div className="w-72">
            <SearchableSelect
              options={batches.map((b) => ({
                label: `${new Date(b.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${new Date(b.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} (${b.status})`,
                value: b._id,
              }))}
              value={selectedBatchId}
              onChange={setSelectedBatchId}
              placeholder="Search batches..."
              searchPlaceholder="Type to search batches..."
            />
          </div>
        )}
      </div>

      {dataError && (
        <GlassCard className="p-6 text-center">
          <p className="text-red-400 text-sm">{dataError}</p>
          <GlassButton variant="ghost" size="sm" className="mt-3" onClick={() => {
            setDataLoading(true); setDataError("");
            Promise.all([
              api.get<{ success: boolean; expenses: ExpenseRow[] }>("/admin/expenses", { tourId: selectedTourId, batchId: selectedBatchId }),
              api.get<{ success: boolean; data: AnalyticsData }>("/admin/expenses/analytics", { tourId: selectedTourId, batchId: selectedBatchId }),
            ])
              .then(([expRes, anaRes]) => { setExpenses(expRes.expenses); setAnalytics(anaRes.data); })
              .catch(() => setDataError("Failed to load expense data"))
              .finally(() => setDataLoading(false));
          }}>Retry</GlassButton>
        </GlassCard>
      )}

      {hasSelection && dataLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={28} className="animate-spin text-muted" />
        </div>
      )}

      {hasSelection && !dataLoading && !dataError && analytics && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted"><Wallet size={14} /> Total Revenue</div>
              <p className="text-xl font-bold text-green-400">PKR {analytics.totalRevenue.toLocaleString()}</p>
              <p className="text-[10px] text-muted">{analytics.confirmedBookings} confirmed bookings</p>
            </GlassCard>
            <GlassCard className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted"><Receipt size={14} /> Total Expenses</div>
              <p className="text-xl font-bold text-amber-400">PKR {analytics.totalExpense.toLocaleString()}</p>
            </GlassCard>
            <GlassCard className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted">{isProfit ? <TrendingUp size={14} /> : <TrendingDown size={14} />} Net Profit</div>
              <p className={`text-xl font-bold ${isProfit ? "text-green-400" : "text-red-400"}`}>
                {isProfit ? "" : "-"}PKR {Math.abs(analytics.netProfit).toLocaleString()}
              </p>
              <GlassBadge variant={isProfit ? "success" : "danger"} size="sm">{isProfit ? "Profit" : "Loss"}</GlassBadge>
            </GlassCard>
            <GlassCard className="p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted">Profit Margin</div>
              <p className={`text-xl font-bold ${analytics.profitMargin >= 0 ? "text-green-400" : "text-red-400"}`}>
                {analytics.profitMargin}%
              </p>
              <div className="w-full h-1.5 rounded-full bg-glass overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${analytics.profitMargin >= 0 ? "bg-green-500" : "bg-red-500"}`}
                  style={{ width: `${Math.min(Math.abs(analytics.profitMargin), 100)}%` }}
                />
              </div>
            </GlassCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="p-5 lg:col-span-1">
              <h2 className="font-semibold mb-4">Category Breakdown</h2>
              {donutData.length === 0 ? (
                <p className="text-sm text-muted text-center py-8">No expenses logged yet</p>
              ) : (
                <div className="flex flex-col items-center">
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={donutData} dataKey="totalAmount" nameKey="category" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3}>
                        {donutData.map((entry) => (
                          <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || "#6b7280"} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", fontSize: "12px" }}
                        formatter={(value: number) => `PKR ${value.toLocaleString()}`}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="w-full space-y-1.5 mt-2">
                    {donutData.map((d) => (
                      <div key={d.category} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ background: CATEGORY_COLORS[d.category] || "#6b7280" }} />
                          {d.category}
                        </span>
                        <span className="text-muted">{d.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>

            <GlassCard className="p-5 lg:col-span-2">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <h2 className="font-semibold">Expense Log ({expenses.length})</h2>
                <GlassButton variant="primary" size="sm" onClick={() => setShowModal(true)}>
                  <Plus size={14} /> Add Expense
                </GlassButton>
              </div>

              <div className="flex items-center gap-3 mb-4 flex-wrap">
                <div className="relative flex-1 min-w-[160px]">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search expenses..."
                    className="w-full glass rounded-xl pl-9 pr-3 py-2 text-xs text-foreground border border-glass focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <GlassSelect
                  options={[{ label: "All Categories", value: "" }, ...CATEGORIES.map((c) => ({ label: c, value: c }))]}
                  value={categoryFilter}
                  onChange={setCategoryFilter}
                  placeholder="Filter by category"
                />
              </div>

              {filteredExpenses.length === 0 ? (
                <p className="text-sm text-muted text-center py-8">{search || categoryFilter ? "No matching expenses" : "No expenses logged yet. Click 'Add Expense' above."}</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-glass text-muted text-xs uppercase tracking-wider">
                        <th className="text-left px-3 py-2 font-medium">Title</th>
                        <th className="text-left px-3 py-2 font-medium">Category</th>
                        <th className="text-right px-3 py-2 font-medium">Amount</th>
                        <th className="text-left px-3 py-2 font-medium hidden md:table-cell">Payment</th>
                        <th className="text-left px-3 py-2 font-medium hidden md:table-cell">Date</th>
                        <th className="text-center px-3 py-2 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExpenses.map((e) => (
                        <tr key={e._id} className="border-b border-glass hover:bg-glass-light transition-colors">
                          <td className="px-3 py-2.5 text-foreground font-medium">{e.title}</td>
                          <td className="px-3 py-2.5"><GlassBadge variant="default" size="sm">{e.category}</GlassBadge></td>
                          <td className="px-3 py-2.5 text-right font-medium">PKR {e.amount.toLocaleString()}</td>
                          <td className="px-3 py-2.5 text-secondary text-xs hidden md:table-cell">{e.paymentMethod}</td>
                          <td className="px-3 py-2.5 text-secondary text-xs hidden md:table-cell">{new Date(e.expenseDate).toLocaleDateString()}</td>
                          <td className="px-3 py-2.5 text-center">
                            <button onClick={() => handleDelete(e._id)} className="text-muted hover:text-red-400 transition-colors cursor-pointer">
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          </div>
        </>
      )}

      {!hasSelection && (
        <GlassCard className="p-12 text-center">
          <Wallet size={40} className="mx-auto text-muted mb-4" />
          <p className="font-semibold">Select a Tour and Batch</p>
          <p className="text-sm text-muted mt-1">Choose a tour and batch above to view expenses and profitability.</p>
        </GlassCard>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <button onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl cursor-pointer" />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="relative z-10 w-full max-w-lg glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between p-6 pb-0">
                <h2 className="text-lg font-bold">Log Expense</h2>
                <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer"><X size={16} /></button>
              </div>
              <div className="p-6 space-y-4">
                <GlassSelect
                  label="Category"
                  options={CATEGORIES.map((c) => ({ label: c, value: c }))}
                  value={form.category}
                  onChange={(v) => setForm({ ...form, category: v })}
                />
                <GlassInput label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Hotel advance payment" />
                <div className="grid grid-cols-2 gap-3">
                  <GlassInput label="Amount (PKR)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0" />
                  <GlassSelect
                    label="Payment Method"
                    options={PAYMENT_METHODS.map((m) => ({ label: m, value: m }))}
                    value={form.paymentMethod}
                    onChange={(v) => setForm({ ...form, paymentMethod: v })}
                  />
                </div>
                <GlassInput label="Date" type="date" value={form.expenseDate} onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} />
                <div>
                  <label className="text-xs text-secondary font-medium uppercase tracking-wider mb-1 block">Notes (optional)</label>
                  <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} className="w-full glass rounded-xl px-4 py-2.5 text-sm text-foreground border border-glass focus:outline-none focus:border-amber-500/50 resize-none" />
                </div>
                <GlassButton variant="primary" className="w-full" size="lg" onClick={handleCreate} disabled={saving}>
                  {saving ? "Saving..." : "Save Expense"}
                </GlassButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
