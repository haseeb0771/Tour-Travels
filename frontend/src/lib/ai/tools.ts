import { z } from "zod";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const TOOL_CACHE_TTL = 15_000;

interface CachedEntry {
  value: unknown;
  expires: number;
}

const toolCache = new Map<string, CachedEntry>();

async function toolFetch<T>(cacheKey: string, path: string, cookieHeader?: string): Promise<T | null> {
  const hit = toolCache.get(cacheKey);
  if (hit && Date.now() < hit.expires) return hit.value as T;

  try {
    const res = await fetch(`${BACKEND_URL}/api/v1${path}`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
    });
    if (!res.ok) {
      return null;
    }
    const data = (await res.json()) as T;
    toolCache.set(cacheKey, { value: data, expires: Date.now() + TOOL_CACHE_TTL });
    return data;
  } catch {
    return null;
  }
}

function formatDate(value?: string): string {
  if (!value) return "N/A";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toISOString().slice(0, 10);
}

function formatMoney(value: number): string {
  return `Rs. ${value.toLocaleString("en-US")}`;
}

const ACTIVE_BATCH_STATUSES = new Set(["Upcoming", "In Progress"]);

interface ApiPickup {
  city?: string;
  time?: string;
  locationName?: string;
}

interface ApiBatch {
  _id?: string;
  startDate?: string;
  endDate?: string;
  totalSeats?: number;
  bookedSeats?: number;
  status?: string;
  pickupLocations?: ApiPickup[];
}

interface ApiTour {
  _id?: string;
  slug?: string;
  title?: string;
  destination?: string;
  region?: string;
  duration?: string;
  price?: number;
  rating?: number;
  reviewCount?: number;
  badges?: string[];
  maxGroupSize?: number;
  isFeatured?: boolean;
  included?: string[];
  exclusions?: string[];
  itinerary?: { day?: string; title?: string; description?: string }[];
  batches?: ApiBatch[];
}

interface ApiBooking {
  batchId?: string;
  tour?: { title?: string };
  customerName?: string;
  user?: { name?: string };
  totalAmount?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  seats?: number;
  bookingDate?: string;
}

interface ApiExpense {
  category?: string;
  amount?: number;
}

export async function getCompanyName(cookieHeader?: string): Promise<string> {
  const res = await toolFetch<{ success?: boolean; settings?: { companyName?: string } }>(
    "/settings",
    "/settings",
    cookieHeader
  );
  return res?.settings?.companyName || "Travel Pakistan";
}

interface ToolLinkResult {
  url: string;
  tour: string;
  batchStart?: string;
  seats: number;
  pickupCity?: string | null;
  gateway?: string | null;
  total: number;
  totalLabel: string;
}

interface ToolErrorResult {
  error: string;
}

function buildCheckoutLink(
  t: ApiTour,
  batch: ApiBatch,
  seats: number,
  pickupCity?: string,
  gateway?: string
): ToolLinkResult | ToolErrorResult {
  const pickups = batch.pickupLocations ?? [];
  let pickupIndex = 0;
  if (pickupCity) {
    const i = pickups.findIndex((p) => p.city?.toLowerCase() === pickupCity.toLowerCase());
    if (i === -1) {
      const cities = pickups.map((p) => p.city).filter(Boolean).join(", ") || "none";
      return { error: `Pickup "${pickupCity}" is not available on that batch. Pickup points are: ${cities}.` };
    }
    pickupIndex = i;
  }

  const tourRef = t._id ?? t.slug;
  const batchRef = batch._id;
  if (!tourRef || !batchRef) {
    return { error: "This tour/batch cannot be booked through the chat right now." };
  }

  const params = new URLSearchParams({ tour: tourRef, batch: batchRef, seats: String(seats) });
  if (pickups.length > 0) params.set("pickup", String(pickupIndex));
  if (gateway) params.set("gateway", gateway);

  return {
    url: `/checkout?${params.toString()}`,
    tour: t.title ?? tourRef,
    batchStart: batch.startDate || "N/A",
    seats,
    pickupCity: pickups[pickupIndex]?.city ?? null,
    gateway: gateway ?? null,
    total: (t.price ?? 0) * seats,
    totalLabel: formatMoney((t.price ?? 0) * seats),
  };
}

export function buildTools({ cookieHeader }: { cookieHeader?: string } = {}) {
  return {
    get_tours: {
      description:
        "Search the published tours and their active batches. Returns each tour's title, destination, region, duration, price per seat, rating, and any active (Upcoming / In Progress) batches with start/end dates, remaining seats and pickup cities. Optionally filter by region (e.g. North, Gilgit-Baltistan, Kashmir, Punjab) or by batch month (e.g. 2026-08).",
      parameters: z.object({
        region: z.string().optional().describe("Case-insensitive region or destination filter"),
        month: z.string().optional().describe("Batch month filter as YYYY-MM"),
        limit: z.number().int().positive().max(25).optional().describe("Maximum tours to return"),
      }),
      execute: async ({ region, month, limit }: { region?: string; month?: string; limit?: number }) => {
        const res = await toolFetch<{ success?: boolean; tours?: ApiTour[] }>(
          "/tours",
          "/tours?limit=100",
          cookieHeader
        );
        let tours = res?.tours ?? [];

        const regionFilter = region?.toLowerCase().trim();
        if (regionFilter) {
          tours = tours.filter((t) =>
            `${t.destination ?? ""} ${t.region ?? ""} ${t.title ?? ""}`
              .toLowerCase()
              .includes(regionFilter)
          );
        }

        if (month) {
          tours = tours.filter((t) =>
            (t.batches ?? []).some((b) => b.startDate?.startsWith(month))
          );
        }

        return tours.slice(0, limit ?? 20).map((t) => ({
          id: t._id ?? t.slug ?? null,
          slug: t.slug ?? null,
          title: t.title ?? "Untitled tour",
          destination: t.destination ?? null,
          region: t.region ?? null,
          duration: t.duration ?? null,
          price: t.price ?? null,
          priceLabel: formatMoney(t.price ?? 0),
          rating: t.rating ?? null,
          reviews: t.reviewCount ?? 0,
          featured: Boolean(t.isFeatured),
          maxGroupSize: t.maxGroupSize ?? null,
          activeBatches: (t.batches ?? [])
            .filter((b) => ACTIVE_BATCH_STATUSES.has(b.status ?? ""))
            .slice(0, 4)
            .map((b) => ({
              batchId: b._id ?? null,
              start: formatDate(b.startDate),
              end: formatDate(b.endDate),
              seatsLeft: (b.totalSeats ?? 0) - (b.bookedSeats ?? 0),
              totalSeats: b.totalSeats ?? 0,
              pickups: (b.pickupLocations ?? [])
                .map((p) => p.city)
                .filter(Boolean)
                .join(", "),
            })),
        }));
      },
    },

    get_tour_detail: {
      description:
        "Get the full detail of ONE tour by its slug or id: complete itinerary, included amenities, exclusions, badges, pricing and active batches with pickup locations.",
      parameters: z.object({
        idOrSlug: z.string().describe("Tour id or slug"),
      }),
      execute: async ({ idOrSlug }: { idOrSlug: string }) => {
        const res = await toolFetch<{ success?: boolean; tour?: ApiTour }>(
          `/tours/${idOrSlug}`,
          `/tours/${encodeURIComponent(idOrSlug)}`,
          cookieHeader
        );
        const t = res?.tour;
        if (!t) {
          return { error: `No tour found for id/slug "${idOrSlug}".` };
        }
        return {
          id: t._id ?? t.slug ?? null,
          slug: t.slug ?? null,
          title: t.title ?? null,
          destination: t.destination ?? null,
          region: t.region ?? null,
          duration: t.duration ?? null,
          price: t.price ?? null,
          priceLabel: formatMoney(t.price ?? 0),
          rating: t.rating ?? null,
          reviews: t.reviewCount ?? 0,
          badges: t.badges ?? [],
          maxGroupSize: t.maxGroupSize ?? null,
          included: t.included ?? [],
          exclusions: t.exclusions ?? [],
          itinerary: (t.itinerary ?? []).map((d) => ({
            day: d.day ?? null,
            title: d.title ?? null,
            highlights: d.description ?? null,
          })),
          batches: (t.batches ?? []).map((b) => ({
            batchId: b._id ?? null,
            status: b.status ?? null,
            start: formatDate(b.startDate),
            end: formatDate(b.endDate),
            seatsLeft: (b.totalSeats ?? 0) - (b.bookedSeats ?? 0),
            pickups: (b.pickupLocations ?? [])
              .map((p) =>
                `${p.city ?? ""}${p.time ? ` ${p.time}` : ""}${p.locationName ? ` (${p.locationName})` : ""}`
                  .trim()
              )
              .filter(Boolean),
          })),
        };
      },
    },

    create_checkout_link: {
      description:
        "USERS: create a checkout link to complete a booking. Pass the tour (exact id/slug OR a title/destination keyword like 'Hunza'), the number of seats, and optionally a specific batch _id, a preferred month (YYYY-MM), a pickup city and a payment gateway (JAZZCASH, EASYPAISA or STRIPE). The tool validates availability and automatically picks the next available batch when none is specified. Returns a checkout url, or an error the assistant should relay to the customer. Only use tour/batch ids from get_tours / get_tour_detail.",
      parameters: z.object({
        tour: z.string().optional().describe("Exact tour id or slug from get_tours/get_tour_detail"),
        tourName: z.string().optional().describe("Tour title or destination keyword, e.g. 'Hunza'"),
        batchId: z.string().optional().describe("Exact batch _id when the customer chose a specific batch"),
        month: z.string().optional().describe("Preferred departure month as YYYY-MM"),
        seats: z.number().int().positive().max(10).describe("Number of seats"),
        pickupCity: z.string().optional().describe("Pickup city from the batch's pickup list"),
        gateway: z.enum(["JAZZCASH", "EASYPAISA", "STRIPE"]).optional().describe("Preferred payment method"),
      }),
      execute: async ({
        tour,
        tourName,
        batchId,
        month,
        seats,
        pickupCity,
        gateway,
      }: {
        tour?: string;
        tourName?: string;
        batchId?: string;
        month?: string;
        seats: number;
        pickupCity?: string;
        gateway?: "JAZZCASH" | "EASYPAISA" | "STRIPE";
      }) => {
        if (!tour && !tourName) {
          return { error: "Please tell me which tour to book (its name or id)." };
        }

        const res = await toolFetch<{ success?: boolean; tours?: ApiTour[] }>(
          "/tours",
          "/tours?limit=100",
          cookieHeader
        );
        const allTours = res?.tours ?? [];

        const searchKey = (tour ?? tourName)!.toLowerCase();
        let candidates = allTours.filter((t) =>
          `${t._id ?? ""} ${t.slug ?? ""} ${t.title ?? ""} ${t.destination ?? ""} ${t.region ?? ""}`
            .toLowerCase()
            .includes(searchKey)
        );

        if (tour) {
          const exact = allTours.filter((t) => t._id === tour || t.slug === tour);
          if (exact.length > 0) candidates = exact;
        }

        if (candidates.length === 0) {
          const names = allTours.slice(0, 5).map((t) => t.title ?? t.slug ?? "Untitled").join("; ");
          return { error: `No tour matches "${tour ?? tourName}". Popular tours: ${names}. — Please pick one.` };
        }
        if (candidates.length > 1 && !tour) {
          candidates.sort((a, b) => {
            const aHit = (a.title ?? "").toLowerCase().startsWith(searchKey) ? 0 : 1;
            const bHit = (b.title ?? "").toLowerCase().startsWith(searchKey) ? 0 : 1;
            return aHit - bHit;
          });
        }

        const hasSeats = (b: ApiBatch) =>
          !!b._id &&
          b.status !== "Sold Out" &&
          b.status !== "Completed" &&
          (b.totalSeats ?? 0) - (b.bookedSeats ?? 0) >= seats;

        if (batchId) {
          for (const t of candidates) {
            const b = (t.batches ?? []).find((x) => x._id === batchId);
            if (b) {
              if (!hasSeats(b)) {
                return { error: `The ${formatDate(b.startDate)} batch doesn't have ${seats} seat(s) left.` };
              }
              return buildCheckoutLink(t, b, seats, pickupCity, gateway);
            }
          }
          return {
            error: `Batch "${batchId}" wasn't found for "${tour ?? tourName}". Use a batch id from get_tours, or omit it and I'll pick the next available batch.`,
          };
        }

        const now = Date.now();
        let best: { t: ApiTour; b: ApiBatch; when: number } | null = null;
        for (const t of candidates) {
          for (const b of t.batches ?? []) {
            if (!hasSeats(b)) continue;
            const start = b.startDate ? new Date(b.startDate).getTime() : Number.POSITIVE_INFINITY;
            if (!Number.isFinite(start)) continue;
            if (month && !b.startDate?.startsWith(month)) continue;
            if (start < now - 86400000) continue;
            if (!best || start < best.when) best = { t, b, when: start };
          }
        }

        if (!best) {
          return {
            error: `No batch with ${seats} free seat(s) was found for "${tour ?? tourName}". Suggest a different date or fewer seats.`,
          };
        }
        return buildCheckoutLink(best.t, best.b, seats, pickupCity, gateway);
      },
    },

    get_contact: {
      description:
        "Get the travel company's public contact details (name, email, phone, address) to answer booking/contact questions.",
      parameters: z.object({}),
      execute: async () => {
        const res = await toolFetch<{
          success?: boolean;
          settings?: { companyName?: string; email?: string; phone?: string; address?: string };
        }>("/settings", "/settings", cookieHeader);
        const s = res?.settings ?? {};
        return {
          companyName: s.companyName ?? null,
          email: s.email ?? null,
          phone: s.phone ?? null,
          address: s.address ?? null,
        };
      },
    },

    get_stats: {
      description:
        "Admin only: get current KPIs — total bookings, total revenue (paid), active tour count, registered users, and month-over-month change percentages.",
      parameters: z.object({}),
      execute: async () => {
        const res = await toolFetch<{ success?: boolean; data?: Record<string, unknown> }>(
          "/dashboard/stats",
          "/dashboard/stats",
          cookieHeader
        );
        return res?.data ?? { error: "Stats unavailable." };
      },
    },

    get_bookings: {
      description:
        "Admin only: get booking analytics — counts by payment status (pending / paid / cancelled) and by payment method (JazzCash / EasyPaisa / Stripe / bank transfer), plus a sample of the latest bookings.",
      parameters: z.object({}),
      execute: async () => {
        const res = await toolFetch<{ success?: boolean; bookings?: ApiBooking[] }>(
          "/bookings",
          "/bookings?limit=100",
          cookieHeader
        );
        const bookings = res?.bookings ?? [];
        const byStatus = new Map<string, number>();
        const byMethod = new Map<string, number>();
        bookings.forEach((b) => {
          const status = b.paymentStatus ?? "unknown";
          const method = b.paymentMethod || "unspecified";
          byStatus.set(status, (byStatus.get(status) ?? 0) + 1);
          byMethod.set(method, (byMethod.get(method) ?? 0) + 1);
        });
        return {
          count: bookings.length,
          byPaymentStatus: Object.fromEntries(byStatus),
          byPaymentMethod: Object.fromEntries(byMethod),
          recent: bookings.slice(0, 10).map((b) => ({
            customer: b.customerName ?? b.user?.name ?? "Unknown",
            tour: b.tour?.title ?? "Unknown tour",
            amount: b.totalAmount ?? 0,
            amountLabel: formatMoney(b.totalAmount ?? 0),
            status: b.paymentStatus ?? "n/a",
            seats: b.seats ?? null,
            date: formatDate(b.bookingDate),
          })),
        };
      },
    },

    get_expenses: {
      description: "Admin only: get company expenses — total amount and breakdown by category.",
      parameters: z.object({}),
      execute: async () => {
        const res = await toolFetch<{ success?: boolean; expenses?: ApiExpense[] }>(
          "/admin/expenses",
          "/admin/expenses",
          cookieHeader
        );
        const expenses = res?.expenses ?? [];
        const total = expenses.reduce((sum, e) => sum + (e.amount ?? 0), 0);
        const byCategory = new Map<string, number>();
        expenses.forEach((e) => {
          const cat = e.category ?? "uncategorized";
          byCategory.set(cat, (byCategory.get(cat) ?? 0) + (e.amount ?? 0));
        });
        return {
          count: expenses.length,
          total,
          totalLabel: formatMoney(total),
          byCategory: Object.fromEntries(
            [...byCategory.entries()].map(([cat, amt]) => [cat, { amount: amt, label: formatMoney(amt) }])
          ),
        };
      },
    },

    get_recent_bookings: {
      description: "Admin only: get the most recent bookings with tour, customer, amount and status.",
      parameters: z.object({}),
      execute: async () => {
        const res = await toolFetch<{
          success?: boolean;
          data?: { tour?: string; customer?: string; amount?: number; status?: string }[];
        }>("/dashboard/recent-bookings", "/dashboard/recent-bookings", cookieHeader);
        return (res?.data ?? []).map((r) => ({
          tour: r.tour ?? "Unknown tour",
          customer: r.customer ?? "Unknown customer",
          amount: r.amount ?? 0,
          amountLabel: formatMoney(r.amount ?? 0),
          status: r.status ?? "n/a",
        }));
      },
    },
  };
}

export type ChatTools = ReturnType<typeof buildTools>;