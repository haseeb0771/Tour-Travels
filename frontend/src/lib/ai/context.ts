const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface BatchContext {
  _id: string;
  startDate: string;
  endDate: string;
  totalSeats: number;
  bookedSeats: number;
  status: string;
  pickupLocations?: { city?: string; time?: string; locationName?: string }[];
}

interface TourContext {
  _id?: string;
  title: string;
  slug: string;
  destination: string;
  region: string;
  duration: string;
  price: number;
  rating?: number;
  reviewCount?: number;
  badges?: string[];
  maxGroupSize?: number;
  isFeatured?: boolean;
  batches?: BatchContext[];
  included?: string[];
  itinerary?: { day?: string; title?: string }[];
}

interface BookingContext {
  _id: string;
  batchId: string;
  tour?: { title?: string };
  customerName?: string;
  totalAmount?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  seats?: number;
  bookingDate?: string;
  user?: { name?: string };
}

interface ExpenseContext {
  _id: string;
  tourId: string;
  batchId: string;
  category: string;
  amount: number;
}

function formatDate(value?: string | Date): string {
  if (!value) return "N/A";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });
}

function formatMoney(value: number): string {
  return `Rs. ${value.toLocaleString("en-US")}`;
}

async function fetchJson<T>(path: string, init: RequestInit = {}): Promise<T | null> {
  try {
    const res = await fetch(`${BACKEND_URL}/api/v1${path}`, {
      ...init,
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...init.headers },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const ACTIVE_BATCH_STATUSES = new Set(["Upcoming", "In Progress"]);

const cache = new Map<string, { value: unknown; expires: number }>();

async function withCache<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() < hit.expires) return hit.value as T;
  const value = await loader();
  cache.set(key, { value, expires: Date.now() + ttlMs });
  return value;
}

function summarizeUserTours(tours: TourContext[]): string {
  if (tours.length === 0) {
    return "No tours are currently published. Answer that there are no scheduled tours right now.";
  }

  const lines: string[] = [];
  tours.slice(0, 12).forEach((t, idx) => {
    const highlighted = t.isFeatured ? " (featured)" : "";
    lines.push(
      `${idx + 1}. **${t.title}** — ${t.destination} (${t.region})${highlighted}\n` +
        `   Duration: ${t.duration || "N/A"} | Price: ${formatMoney(t.price)} per seat | ` +
        `Rating: ${t.rating ?? "N/A"}${t.reviewCount ? ` (${t.reviewCount} reviews)` : ""}`
    );

    const activeBatches = (t.batches ?? []).filter((b) => ACTIVE_BATCH_STATUSES.has(b.status));
    if (activeBatches.length === 0) {
      lines.push("   No currently bookable batches (all sold out or completed).");
    } else {
      activeBatches.slice(0, 4).forEach((b) => {
        const remaining = b.totalSeats - b.bookedSeats;
        const pickups = (b.pickupLocations ?? [])
          .map((p) => p.city)
          .filter(Boolean)
          .join(", ");
        lines.push(
          `   Batch: ${b.status}, ${formatDate(b.startDate)} → ${formatDate(b.endDate)}, ` +
            `${remaining} of ${b.totalSeats} seats available` +
            (pickups ? `, pickups: ${pickups}` : "")
        );
      });
    }

    const included = (t.included ?? []).slice(0, 6);
    if (included.length) {
      lines.push(`   Includes: ${included.join(", ")}`);
    }
    const itinerary = (t.itinerary ?? []).map((d) => `${d.day || ""} ${d.title || ""}`.trim()).filter(Boolean);
    if (itinerary.length) {
      lines.push(`   Itinerary: ${itinerary.join(" | ")}`);
    }
  });

  if (tours.length > 12) {
    lines.push(`... and ${tours.length - 12} more tours available.`);
  }
  return lines.join("\n");
}

export function buildUserContext(): Promise<{
  context: string;
  companyName: string;
}> {
  return withCache("user-context", 45_000, async () => {
    const [settingsRes, toursRes] = await Promise.all([
      fetchJson<{ success: boolean; settings?: { companyName?: string; email?: string; phone?: string; address?: string } }>("/settings"),
      fetchJson<{ success: boolean; tours?: TourContext[] }>("/tours?limit=100"),
    ]);

    const companyName = settingsRes?.settings?.companyName || "Travel Pakistan";
    const contact: string[] = [];
    if (settingsRes?.settings?.email) contact.push(`Email: ${settingsRes.settings.email}`);
    if (settingsRes?.settings?.phone) contact.push(`Phone: ${settingsRes.settings.phone}`);
    if (settingsRes?.settings?.address) contact.push(`Address: ${settingsRes.settings.address}`);

    const tours = toursRes?.tours ?? [];

    const DETAIL_FETCH_CAP = 8;
    const detailResponse = await Promise.all(
      tours.slice(0, DETAIL_FETCH_CAP).map((t) =>
        fetchJson<{ success: boolean; tour?: TourContext }>(`/tours/${t._id ?? t.slug}`).then((r) => r?.tour ?? null)
      )
    );
    const enrichedTours = tours.map((t, i) => {
      const detail = i < DETAIL_FETCH_CAP ? detailResponse[i] : null;
      return {
        ...t,
        included: detail?.included ?? t.included ?? [],
        itinerary: detail?.itinerary ?? t.itinerary ?? [],
      };
    });

    const parts: string[] = [`Company: ${companyName}${contact.length ? " | " + contact.join(" | ") : ""}`];
    parts.push(`Published tours & active batches:\n${summarizeUserTours(enrichedTours)}`);

    return { context: parts.join("\n\n"), companyName };
  });
}

export function buildAdminContext(_cookieHeader: string): Promise<{
  context: string;
  companyName: string;
}> {
  return withCache("admin-context", 45_000, async () => {
    const cookie = { Cookie: _cookieHeader };

  const [settingsRes, statsRes, bookingsRes, expensesRes, toursRes, recentRes] = await Promise.all([
    fetchJson<{
      success: boolean;
      settings?: {
        companyName?: string;
        paymentConfig?: { isJazzCashActive?: boolean; isEasyPaisaActive?: boolean; isStripeActive?: boolean };
        socialAccounts?: unknown[];
      };
    }>("/settings", { headers: cookie }),
    fetchJson<{
      success: boolean;
      data?: {
        totalBookings: number;
        revenue: number;
        activeTours: number;
        totalUsers: number;
        revenueChange: number;
        bookingsChange: number;
        toursChange: number;
        usersChange: number;
      };
    }>("/dashboard/stats", { headers: cookie }),
    fetchJson<{ success: boolean; bookings?: BookingContext[] }>("/bookings?limit=100", { headers: cookie }),
    fetchJson<{ success: boolean; expenses?: ExpenseContext[] }>("/admin/expenses", { headers: cookie }),
    fetchJson<{ success: boolean; tours?: TourContext[] }>("/tours?limit=100", { headers: cookie }),
    fetchJson<{ success: boolean; data?: { id?: string; tour?: string; customer?: string; amount?: number; status?: string }[] }>(
      "/dashboard/recent-bookings",
      { headers: cookie }
    ),
  ]);

  const companyName = settingsRes?.settings?.companyName || "Travel Pakistan";
  const parts: string[] = [`Company: ${companyName}`];

  const stats = statsRes?.data;
  if (stats) {
    const kpi: string[] = [
      `Total bookings: ${stats.totalBookings.toLocaleString("en-US")}`,
      `Total revenue (paid): ${formatMoney(stats.revenue)}`,
      `Active tours: ${stats.activeTours}`,
      `Registered users: ${stats.totalUsers.toLocaleString("en-US")}`,
    ];
    const changes: string[] = [
      `Bookings MoM: ${stats.bookingsChange}%`,
      `Revenue MoM: ${stats.revenueChange}%`,
      `Tours MoM: ${stats.toursChange}%`,
      `Users MoM: ${stats.usersChange}%`,
    ];
    parts.push(`KPI snapshot:\n- ${kpi.join("\n- ")}\n- ${changes.join("\n- ")}`);
  }

  const bookings = bookingsRes?.bookings ?? [];
  if (bookings.length) {
    const byStatus = new Map<string, number>();
    const byMethod = new Map<string, number>();
    bookings.forEach((b) => {
      byStatus.set(b.paymentStatus ?? "unknown", (byStatus.get(b.paymentStatus ?? "unknown") ?? 0) + 1);
      byMethod.set(b.paymentMethod || "unspecified", (byMethod.get(b.paymentMethod || "unspecified") ?? 0) + 1);
    });
    parts.push(
      `Booking breakdown (latest ${bookings.length} bookings):\n- ` +
        [...byStatus.entries()].map(([k, v]) => `${k}: ${v}`).join(", ") +
        `\n- ` +
        [...byMethod.entries()].map(([k, v]) => `${k}: ${v}`).join(", ")
    );
  }

  const cfg = settingsRes?.settings?.paymentConfig;
  if (cfg) {
    parts.push(
      `Payment gateway configuration: JazzCash: ${cfg.isJazzCashActive ? "active" : "inactive"} | EasyPaisa: ${
        cfg.isEasyPaisaActive ? "active" : "inactive"
      } | Stripe: ${cfg.isStripeActive ? "active" : "inactive"}`
    );
  }

  const expenses = expensesRes?.expenses ?? [];
  if (expenses.length) {
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const byCategory = new Map<string, number>();
    expenses.forEach((e) => byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amount));
    parts.push(
      `Expenses total: ${formatMoney(totalExpense)} across ${expenses.length} entries\n- ` +
        [...byCategory.entries()]
          .map(([cat, amt]) => `${cat}: ${formatMoney(amt)} (${((amt / totalExpense) * 100).toFixed(1)}%)`)
          .join("\n- ")
    );
  }

  if (stats) {
    const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = stats.revenue - totalExpense;
    const margin = stats.revenue > 0 ? ((netProfit / stats.revenue) * 100).toFixed(1) : "0";
    parts.push(
      `Profit & loss (company-wide): Revenue ${formatMoney(stats.revenue)} − Expenses ${formatMoney(
        totalExpense
      )} = Net profit ${formatMoney(netProfit)} (margin ${margin}%)`
    );
  }

  const tours = toursRes?.tours ?? [];
  if (tours.length) {
    let totalSeats = 0;
    let bookedSeats = 0;
    let soldOut = 0;
    tours.forEach((t) => {
      (t.batches ?? []).forEach((b) => {
        totalSeats += b.totalSeats;
        bookedSeats += b.bookedSeats;
        if (b.status === "Sold Out") soldOut += 1;
      });
    });
    parts.push(
      `Seat allocation (all batches): total seats ${totalSeats}, booked ${bookedSeats}, sold-out batches ${soldOut}`
    );
  }

  const batchLabel = new Map<string, string>();
  tours.forEach((t) => {
    (t.batches ?? []).forEach((b) => {
      batchLabel.set(b._id, `${t.title} · ${formatDate(b.startDate)}`);
    });
  });
  const paidBookings = bookings.filter((b) => b.paymentStatus === "paid");
  if (paidBookings.length || expenses.length) {
    const revenueByBatch = new Map<string, number>();
    const expenseByBatch = new Map<string, number>();
    paidBookings.forEach((b) => revenueByBatch.set(b.batchId, (revenueByBatch.get(b.batchId) ?? 0) + (b.totalAmount ?? 0)));
    expenses.forEach((e) => expenseByBatch.set(e.batchId, (expenseByBatch.get(e.batchId) ?? 0) + e.amount));

    const rows = [...new Set([...revenueByBatch.keys(), ...expenseByBatch.keys()])]
      .map((batchId) => ({
        batchId,
        label: batchLabel.get(batchId) ?? `Batch ${batchId}`,
        revenue: revenueByBatch.get(batchId) ?? 0,
        expense: expenseByBatch.get(batchId) ?? 0,
      }))
      .sort((a, b) => b.expense - a.expense)
      .slice(0, 8);

    if (rows.length) {
      parts.push(
        `Batch profitability (approximate, from latest ${bookings.length} bookings):\n- ` +
          rows.map((r) => `${r.label}: revenue ${formatMoney(r.revenue)}, expenses ${formatMoney(r.expense)}, profit ${formatMoney(r.revenue - r.expense)}`).join("\n- ")
      );
    }
  }

  const recent = recentRes?.data ?? [];
  if (recent.length) {
    parts.push(
      `Recent bookings:\n- ` +
        recent.map((r) => `${r.tour || "Unknown tour"} | ${r.customer || "Unknown customer"} | ${formatMoney(r.amount ?? 0)} | ${r.status || "n/a"}`).join("\n- ")
    );
  }

  return { context: parts.join("\n\n"), companyName };
  });
}