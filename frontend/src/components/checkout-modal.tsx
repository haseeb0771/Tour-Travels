"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Wallet, CreditCard, CheckCircle, Loader, Smartphone, Landmark } from "lucide-react";
import GlassButton from "@/components/ui/glass-button";
import GlassInput from "@/components/ui/glass-input";
import { useToast } from "@/components/ui/glass-toaster";
import api, { ApiError } from "@/lib/api";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const stripePk = typeof window !== "undefined" ? process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY : null;
const stripePromise = stripePk ? loadStripe(stripePk) : null;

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

interface ActiveMethod {
  gateway: string;
  name: string;
  code: string;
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
  preferredGateway?: string;
}

interface FormState {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  mobileNumber: string;
  cnicLast6: string;
}

type Step = "form" | "processing" | "success" | "unavailable";

const gatewayIcons: Record<string, React.ReactNode> = {
  JAZZCASH: <Smartphone size={18} />,
  EASYPAISA: <Smartphone size={18} />,
  STRIPE: <CreditCard size={18} />,
};

function StripeCheckoutForm({ clientSecret, onSuccess, onError }: { clientSecret: string; onSuccess: (id: string) => void; onError: (msg: string) => void }) {
  const stripe = useStripe();
  const elements = useElements();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: { card: elements.getElement(CardElement)! },
    });

    if (error) {
      onError(error.message || "Card payment failed");
      return;
    }

    if (paymentIntent.status === "succeeded") {
      onSuccess(paymentIntent.id);
    } else {
      onError(`Payment status: ${paymentIntent.status}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="glass rounded-xl p-4">
        <label className="text-xs text-secondary font-medium uppercase tracking-wider mb-2 block">Card Details</label>
        <div className="bg-black/20 rounded-lg p-3 border border-white/10">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "14px",
                  color: "#fff",
                  "::placeholder": { color: "#6b7280" },
                },
                invalid: { color: "#ef4444" },
              },
            }}
          />
        </div>
      </div>
      <GlassButton variant="primary" className="w-full" size="lg" disabled={!stripe || !elements}>
        <CreditCard size={16} />
        Pay with Card
      </GlassButton>
    </form>
  );
}

export default function CheckoutModal({ open, onClose, tourId, tourTitle, price, batch, pickup, seats, preferredGateway = "" }: Props) {
  const { toast } = useToast();
  const [methods, setMethods] = useState<ActiveMethod[]>([]);
  const [selectedGateway, setSelectedGateway] = useState<string>("");
  const [step, setStep] = useState<Step>("form");
  const [form, setForm] = useState<FormState>({ customerName: "", customerEmail: "", customerPhone: "", mobileNumber: "", cnicLast6: "" });
  const [txnRef, setTxnRef] = useState("");
  const [stripeClientSecret, setStripeClientSecret] = useState("");

  const totalAmount = price * seats;

  useEffect(() => {
    if (!open) return;
    api.get<{ success: boolean; methods: ActiveMethod[] }>("/payments/active-methods")
      .then((data) => {
        const filtered = data.methods.filter((m) => m.gateway !== "STRIPE" || stripePromise);
        setMethods(filtered);
        if (filtered.length === 0) setStep("unavailable");
        else if (preferredGateway && filtered.some((m) => m.gateway === preferredGateway))
          setSelectedGateway(preferredGateway);
        else if (filtered.length === 1) setSelectedGateway(filtered[0].gateway);
      })
      .catch(() => {
        setMethods([]);
        setStep("unavailable");
      });
  }, [open, preferredGateway]);

  const update = (key: keyof FormState, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handlePay = async () => {
    if (!form.customerName || !form.customerEmail || !form.customerPhone) {
      toast("error", "Please fill in all required fields");
      return;
    }

    if (selectedGateway === "JAZZCASH" || selectedGateway === "EASYPAISA") {
      if (!/^\d{11}$/.test(form.mobileNumber)) { toast("error", "Mobile number must be 11 digits"); return; }
      if (!/^\d{6}$/.test(form.cnicLast6)) { toast("error", "CNIC last 6 digits required"); return; }
    }

    setStep("processing");

    if (selectedGateway === "STRIPE") {
      try {
        const res = await api.post<{ success: boolean; clientSecret: string; paymentIntentId: string; amount: number }>("/payments/initiate", {
          gateway: "STRIPE",
          tourId, batchId: batch._id, seats,
          customerName: form.customerName, customerEmail: form.customerEmail, customerPhone: form.customerPhone,
          pickupLocation: pickup || {},
        });
        setStripeClientSecret(res.clientSecret);
        setStep("form");
      } catch (err) {
        toast("error", err instanceof ApiError ? err.message : "Failed to initiate payment");
        setStep("form");
      }
      return;
    }

    try {
      const body: Record<string, unknown> = {
        gateway: selectedGateway,
        tourId, batchId: batch._id, seats,
        customerName: form.customerName, customerEmail: form.customerEmail, customerPhone: form.customerPhone,
        pickupLocation: pickup || {},
        mobileNumber: form.mobileNumber, cnicLast6: form.cnicLast6,
      };

      const res = await api.post<{ success: boolean; booking: { txnRefNo: string; id: string; amount: number; seats: number } }>("/payments/initiate", body);
      setTxnRef(res.booking.txnRefNo);
      setStep("success");
    } catch (err) {
      toast("error", err instanceof ApiError ? err.message : "Payment failed. Please try again.");
      setStep("form");
    }
  };

  const onStripeSuccess = async (paymentIntentId: string) => {
    try {
      const res = await api.post<{ success: boolean; booking: { txnRefNo: string } }>("/payments/stripe/confirm", { paymentIntentId });
      setTxnRef(res.booking.txnRefNo);
      setStep("success");
    } catch (err) {
      toast("error", err instanceof ApiError ? err.message : "Failed to confirm booking");
      setStep("form");
    }
  };

  const handleStripeError = (msg: string) => {
    toast("error", msg);
    setStep("form");
  };

  const resetAndClose = () => {
    setStep("form");
    setForm({ customerName: "", customerEmail: "", customerPhone: "", mobileNumber: "", cnicLast6: "" });
    setTxnRef("");
    setStripeClientSecret("");
    setSelectedGateway("");
    onClose();
  };

  const batchLabel = `${new Date(batch.startDate).toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${new Date(batch.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  const gatewayCard = (m: ActiveMethod) => {
    const borderMap: Record<string, string> = {
      JAZZCASH: "border-amber-500/30 bg-amber-500/10",
      EASYPAISA: "border-emerald-500/30 bg-emerald-500/10",
      STRIPE: "border-indigo-500/30 bg-indigo-500/10",
    };
    const selected = selectedGateway === m.gateway;
    return (
      <label key={m.gateway} className="block cursor-pointer">
        <input type="radio" name="gateway" value={m.gateway} className="peer sr-only" checked={selected} onChange={() => setSelectedGateway(m.gateway)} />
        <div className={`glass rounded-xl p-4 border-2 transition-all flex items-center gap-3 ${
          selected ? borderMap[m.gateway] : "border-transparent hover:border-white/20"
        }`}>
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selected ? borderMap[m.gateway] : "bg-white/5"}`}>
            {gatewayIcons[m.gateway]}
          </div>
          <div>
            <span className="text-sm font-semibold">{m.name}</span>
            <p className="text-[10px] text-muted">{m.gateway === "STRIPE" ? "Credit or debit card" : "Mobile wallet payment"}</p>
          </div>
        </div>
      </label>
    );
  };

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

              {step === "unavailable" && (
                <div className="py-10 text-center space-y-4">
                  <Landmark size={40} className="text-muted mx-auto" />
                  <p className="font-semibold">Online booking temporarily unavailable</p>
                  <p className="text-sm text-muted">Please contact us directly to reserve your seats.</p>
                  <GlassButton variant="primary" className="w-full" onClick={resetAndClose}>Close</GlassButton>
                </div>
              )}

              {step === "form" && methods.length > 1 && !selectedGateway && (
                <div className="space-y-3">
                  <p className="text-xs text-secondary font-medium uppercase tracking-wider">Choose Payment Method</p>
                  {methods.map(gatewayCard)}
                </div>
              )}

              {step === "form" && methods.length === 1 && !selectedGateway && (
                <div className="py-4 text-center">
                  <Loader size={24} className="animate-spin text-amber-400 mx-auto" />
                </div>
              )}

              {step === "form" && selectedGateway && (
                <div className="space-y-4">
                  {methods.length > 1 && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-secondary font-medium uppercase tracking-wider">
                        {gatewayIcons[selectedGateway]}
                        <span>Pay with {methods.find((m) => m.gateway === selectedGateway)?.name || selectedGateway}</span>
                      </div>
                      <button onClick={() => { setSelectedGateway(""); setStripeClientSecret(""); }} className="text-[10px] text-muted hover:text-foreground transition-colors cursor-pointer underline">
                        Change
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <GlassInput label="Full Name" value={form.customerName} onChange={(e) => update("customerName", e.target.value)} />
                    <GlassInput label="Email" type="email" value={form.customerEmail} onChange={(e) => update("customerEmail", e.target.value)} />
                    <GlassInput label="Contact Phone" value={form.customerPhone} onChange={(e) => update("customerPhone", e.target.value)} />
                  </div>

                  {selectedGateway !== "STRIPE" && (
                    <>
                      <p className="text-xs text-secondary font-medium uppercase tracking-wider pt-2">{selectedGateway === "JAZZCASH" ? "JazzCash" : "EasyPaisa"} Account</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <GlassInput label="Mobile Number (11 digits)" value={form.mobileNumber} onChange={(e) => update("mobileNumber", e.target.value)} placeholder="03XXXXXXXXX" />
                        <GlassInput label="CNIC Last 6 Digits" value={form.cnicLast6} onChange={(e) => update("cnicLast6", e.target.value)} placeholder="XXXXXX" maxLength={6} />
                      </div>
                      <GlassButton variant="primary" className="w-full" size="lg" onClick={handlePay}>
                        {gatewayIcons[selectedGateway]}
                        Pay with {methods.find((m) => m.gateway === selectedGateway)?.name || selectedGateway} — PKR {totalAmount.toLocaleString()}
                      </GlassButton>
                    </>
                  )}

                  {selectedGateway === "STRIPE" && stripeClientSecret && stripePromise && (
                    <Elements stripe={stripePromise} options={{ clientSecret: stripeClientSecret }}>
                      <StripeCheckoutForm clientSecret={stripeClientSecret} onSuccess={onStripeSuccess} onError={handleStripeError} />
                    </Elements>
                  )}

                  {selectedGateway === "STRIPE" && !stripeClientSecret && (
                    <GlassButton variant="primary" className="w-full" size="lg" onClick={handlePay}>
                      <CreditCard size={16} />
                      Pay with Card — PKR {totalAmount.toLocaleString()}
                    </GlassButton>
                  )}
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
                  <GlassButton variant="primary" className="w-full" onClick={resetAndClose}>Done</GlassButton>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
