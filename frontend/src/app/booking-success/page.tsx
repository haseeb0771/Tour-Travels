"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle } from "lucide-react";

function SuccessContent() {
  const params = useSearchParams();
  const trx = params.get("trx") || "";

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass rounded-3xl p-8 max-w-md w-full text-center space-y-6 border border-white/10">
        <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <h1 className="text-2xl font-bold text-green-400">Payment Successful!</h1>
        <p className="text-muted text-sm">Your booking has been confirmed.</p>
        {trx && (
          <div className="glass rounded-xl p-3 text-sm">
            <span className="text-muted">Transaction ID: </span>
            <span className="font-mono text-foreground">{trx}</span>
          </div>
        )}
        <div className="flex flex-col gap-3">
          <Link href="/tours" className="inline-flex items-center justify-center gap-2 rounded-xl font-medium backdrop-blur-xl px-8 py-3.5 text-base bg-gradient-to-r from-indigo-500/80 to-cyan-500/80 hover:from-indigo-500 hover:to-cyan-500 text-white border border-glass-hover shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] transition-colors duration-200">
            Browse More Tours
          </Link>
          <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-xl font-medium backdrop-blur-xl px-5 py-2.5 text-sm bg-transparent hover:bg-glass-light text-foreground border border-transparent transition-colors duration-200">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
