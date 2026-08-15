"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wallet, CreditCard, CheckCircle, Loader } from "lucide-react";
import GlassButton from "@/components/ui/glass-button";
import GlassInput from "@/components/ui/glass-input";
import { useToast } from "@/components/ui/glass-toaster";
import api from "@/lib/api";

interface BatchInfo {
  _id: string;
  startDate: string;
  endDate: string;
}

interface PickupInfo {
  city: string;
  time: string;
  locationName: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
  tourId: string;
  tourTitle: string;
  price: number;
  batch: BatchInfo;
  pickup: PickupInfo | null;
  seats: number;
}

interface FormState {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  mobileNumber: string;
  cnicLast6: string;
}

type Step = "form" | "processing" | "success";

export default function JazzCashCheckoutModal({ open, onClose, tourId, tourTitle, price, batch, pickup, seats }: Props) {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<FormState>({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    mobileNumber: "",
    cnicLast6: "",
  });
  const [txnRef, setTxnRef] = useState("");

  const totalAmount = price * seats;

  const update = (key: keyof FormState, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handlePay = async () => {
    if (!form.customerName || !form.customerEmail || !form.customerPhone || !form.mobileNumber || !form.cnicLast6) {
      toast("error", "Please fill in all fields");
      return;
    }
    if (!/^\d{11}$/.test(form.mobileNumber)) {
      toast("error", "Mobile number must be 11 digits");
      return;
    }
    if (!/^\d{6}$/.test(form.cnicLast6)) {
      toast("error", "CNIC last 6 digits required");
      return;
    }

    setStep("processing");
    try {
      const res = await api.post<{ success: boolean; booking: { txnRefNo: string } }>("/payments/jazzcash/initiate", {
        tourId,
        batchId: batch._id,
        seats,
        customerName: form.customerName,
        customerEmail: form.customerEmail,
        customerPhone: form.customerPhone,
        pickupLocation: pickup || {},
        mobileNumber: form.mobileNumber,
        cnicLast6: form.cnicLast6,
      });
      setTxnRef(res.booking.txnRefNo);
      setStep("success");
    } catch (err: any) {
      toast("error", err?.message || "Payment failed. Please try again.");
      setStep("form");
    }
  };

  const resetAndClose = () => {
    setStep("form");
    setForm({ customerName: "", customerEmail: "", customerPhone: "", mobileNumber: "", cnicLast6: "" });
    setTxnRef("");
    onClose();
  };

  const batchLabel = `${new Date(batch.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${new Date(batch.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
        >
          <button onClick={resetAndClose} className="absolute inset-0 bg-slate-900/80 backdrop-blur-xl cursor-pointer" />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative z-10 w-full max-w-lg glass rounded-3xl overflow-hidden border border-white/10 shadow-2xl"
          >
            <div className="flex items-center justify-between p-6 pb-0">
              <div className="flex items-center gap-2">
                <Wallet size={18} className="text-amber-400" />
                <h2 className="text-lg font-bold">Checkout</h2>
              </div>
              <button onClick={resetAndClose} className="w-8 h-8 rounded-full bg-black/20 backdrop-blur flex items-center justify-center text-white/70 hover:text-white transition-colors cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="glass rounded-xl p-4 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted">Tour</span>
                  <span className="text-foreground font-medium text-right">{tourTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Batch</span>
                  <span className="text-foreground">{batchLabel}</span>
                </div>
                {pickup && (
                  <div className="flex justify-between">
                    <span className="text-muted">Pickup</span>
                    <span className="text-foreground">{pickup.city} - {pickup.locationName}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted">Seats</span>
                  <span className="text-foreground">{seats}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-1 mt-1">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-amber-400">PKR {totalAmount.toLocaleString()}</span>
                </div>
              </div>

              {step === "form" && (
                <div className="space-y-4">
                  <p className="text-xs text-secondary font-medium uppercase tracking-wider">Traveler Details</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="Full Name" value={form.customerName} onChange={(e) => update("customerName", e.target.value)} />
                    <GlassInput label="Email" type="email" value={form.customerEmail} onChange={(e) => update("customerEmail", e.target.value)} />
                    <GlassInput label="Contact Phone" value={form.customerPhone} onChange={(e) => update("customerPhone", e.target.value)} />
                  </div>

                  <p className="text-xs text-secondary font-medium uppercase tracking-wider pt-2">JazzCash Payment</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="JazzCash Account (11 digits)" value={form.mobileNumber} onChange={(e) => update("mobileNumber", e.target.value)} placeholder="03XXXXXXXXX" />
                    <GlassInput label="CNIC Last 6 Digits" value={form.cnicLast6} onChange={(e) => update("cnicLast6", e.target.value)} placeholder="XXXXXX" maxLength={6} />
                  </div>

                  <GlassButton variant="primary" className="w-full" size="lg" onClick={handlePay}>
                    <CreditCard size={16} />
                    Pay with JazzCash — PKR {totalAmount.toLocaleString()}
                  </GlassButton>
                </div>
              )}

              {step === "processing" && (
                <div className="py-10 text-center space-y-4">
                  <Loader size={40} className="animate-spin text-amber-400 mx-auto" />
                  <p className="font-semibold">Processing Payment...</p>
                  <p className="text-sm text-muted">Please wait while we confirm your transaction.</p>
                </div>
              )}

              {step === "success" && (
                <div className="py-6 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                    <CheckCircle size={32} className="text-green-400" />
                  </div>
                  <p className="text-lg font-bold text-green-400">Payment Successful!</p>
                  <div className="glass rounded-xl p-4 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">Transaction ID</span>
                      <span className="text-foreground font-mono text-xs">{txnRef}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Amount Paid</span>
                      <span className="text-foreground font-semibold">PKR {totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                  <GlassButton variant="primary" className="w-full" onClick={resetAndClose}>
                    Done
                  </GlassButton>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
