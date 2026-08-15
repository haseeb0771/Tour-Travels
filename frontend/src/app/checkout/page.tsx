"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader, Info } from "lucide-react";
import CheckoutModal from "@/components/checkout-modal";
import api from "@/lib/api";

interface Pickup {
  city: string;
  time: string;
  locationName: string;
}

interface Batch {
  _id: string;
  startDate: string;
  endDate: string;
  totalSeats: number;
  bookedSeats: number;
  status: string;
  pickupLocations?: Pickup[];
}

interface TourDetail {
  id: string;
  slug?: string;
  title: string;
  price: number;
  batches?: Batch[];
}

const SEATS_CAP = 10;

function CenteredCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="glass w-full max-w-lg rounded-3xl border border-white/10 p-8 shadow-2xl">{children}</div>
    </div>
  );
}

function CheckoutPageInner() {
  const router = useRouter();
  const params = useSearchParams();

  const tourParam = params.get("tour") ?? "";
  const batchParam = params.get("batch") ?? "";
  const seatsParam = Number(params.get("seats") ?? "1");
  const pickupParam = Number(params.get("pickup") ?? "0");
  const gatewayParam = params.get("gateway") ?? "";

  const missingParams = !tourParam || !batchParam;

  const [tour, setTour] = useState<TourDetail | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (missingParams) return;
    let cancelled = false;
    api
      .get<{ success: boolean; tour: TourDetail }>(`/tours/${encodeURIComponent(tourParam)}`)
      .then((res) => {
        if (cancelled) return;
        if (res.tour) setTour(res.tour);
        else setLoadFailed(true);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [tourParam, batchParam, missingParams]);

  const batch = useMemo(
    () => (tour?.batches ?? []).find((b) => b._id === batchParam) ?? null,
    [tour, batchParam]
  );

  const seatsLeft = batch ? Math.max(0, (batch.totalSeats ?? 0) - (batch.bookedSeats ?? 0)) : 0;
  const pickups = batch?.pickupLocations ?? [];
  const pickup = pickups[Number.isNaN(pickupParam) ? 0 : pickupParam] ?? null;

  const isLoading = !missingParams && !tour && !loadFailed;
  const invalidSeats =
    batch && (Number.isNaN(seatsParam) || seatsParam < 1 || seatsParam > Math.min(seatsLeft || 1, SEATS_CAP));

  let content: React.ReactNode;

  if (missingParams) {
    content = (
      <CenteredCard>
        <div className="space-y-3 text-center">
          <Info className="mx-auto h-8 w-8 text-amber-400" />
          <p className="text-sm text-white/80">
            This checkout link is missing the tour or batch. Please start again from the chat.
          </p>
          <Link
            href="/tours"
            className="inline-block rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            Browse tours
          </Link>
        </div>
      </CenteredCard>
    );
  } else if (isLoading) {
    content = (
      <CenteredCard>
        <div className="flex flex-col items-center gap-2 text-white/70">
          <Loader className="h-8 w-8 animate-spin text-amber-400" />
          <p className="text-sm">Preparing your checkout&hellip;</p>
        </div>
      </CenteredCard>
    );
  } else if (loadFailed) {
    content = (
      <CenteredCard>
        <div className="space-y-3 text-center">
          <Info className="mx-auto h-8 w-8 text-amber-400" />
          <p className="text-sm text-white/80">
            Could not load this tour. It may have been removed. Please try again from the chat.
          </p>
          <Link
            href="/tours"
            className="inline-block rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            Browse tours
          </Link>
        </div>
      </CenteredCard>
    );
  } else if (!tour) {
    content = (
      <CenteredCard>
        <div className="space-y-3 text-center">
          <Info className="mx-auto h-8 w-8 text-amber-400" />
          <p className="text-sm text-white/80">Tour not found.</p>
          <Link
            href="/tours"
            className="inline-block rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            Browse tours
          </Link>
        </div>
      </CenteredCard>
    );
  } else if (!batch) {
    content = (
      <CenteredCard>
        <div className="space-y-3 text-center">
          <Info className="mx-auto h-8 w-8 text-amber-400" />
          <p className="text-sm text-white/80">
            The selected batch is no longer available for <span className="font-medium">{tour.title}</span>.
          </p>
          <Link
            href={`/tours/${tour.slug ?? tour.id}`}
            className="inline-block rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            See available dates
          </Link>
        </div>
      </CenteredCard>
    );
  } else if (invalidSeats || seatsLeft <= 0) {
    content = (
      <CenteredCard>
        <div className="space-y-3 text-center">
          <Info className="mx-auto h-8 w-8 text-amber-400" />
          <p className="text-sm text-white/80">
            {seatsLeft <= 0
              ? "That batch is fully booked. Choose another date."
              : `Only ${seatsLeft} seat(s) remain on this batch — the link asked for too many. Choose another date or fewer seats.`}
          </p>
          <Link
            href={`/tours/${tour.slug ?? tour.id}`}
            className="inline-block rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-2 text-sm font-medium text-white transition-transform hover:scale-105"
          >
            See available dates
          </Link>
        </div>
      </CenteredCard>
    );
  } else {
    content = (
      <CheckoutModal
        open
        onClose={() => router.push("/tours")}
        tourId={tour.id}
        tourTitle={tour.title}
        price={tour.price}
        batch={{ _id: batch._id, startDate: batch.startDate, endDate: batch.endDate }}
        pickup={pickup}
        seats={seatsParam}
        preferredGateway={gatewayParam}
      />
    );
  }

  return <>{content}</>;
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center text-white/70">
          <Loader className="h-8 w-8 animate-spin text-amber-400" />
        </div>
      }
    >
      <CheckoutPageInner />
    </Suspense>
  );
}