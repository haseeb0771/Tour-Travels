"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { XCircle } from "lucide-react";

function FailureContent() {
  const params = useSearchParams();
  const reason = params.get("reason") || "payment_failed";

  const messages: Record<string, string> = {
    payment_failed: "Your payment could not be processed. Please try again.",
    declined: "The transaction was declined by your bank or mobile wallet provider.",
    transaction_not_found: "We could not find a matching booking for this transaction.",
    update_failed: "An error occurred while confirming your booking. Please contact support.",
    callback_error: "A communication error occurred. Please check your booking status or contact support.",
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass rounded-3xl p-8 max-w-md w-full text-center space-y-6 border border-white/10">
        <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto">
          <XCircle size={40} className="text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-red-400">Payment Failed</h1>
        <p className="text-muted text-sm">{messages[reason] || "Something went wrong. Please try again."}</p>
        <div className="flex flex-col gap-3">
          <Link href="/tours" className="inline-flex items-center justify-center gap-2 rounded-xl font-medium backdrop-blur-xl px-8 py-3.5 text-base bg-gradient-to-r from-indigo-500/80 to-cyan-500/80 hover:from-indigo-500 hover:to-cyan-500 text-white border border-glass-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-colors duration-200">
            Try Again
          </Link>
          <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-xl font-medium backdrop-blur-xl px-5 py-2.5 text-sm bg-transparent hover:bg-glass-light text-foreground border border-transparent transition-colors duration-200">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingFailedPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <FailureContent />
    </Suspense>
  );
}
