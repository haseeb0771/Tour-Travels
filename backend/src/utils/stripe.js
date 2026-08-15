const Stripe = require("stripe");

function getStripeInstance() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { apiVersion: "2025-02-24.acacia" });
}

async function createPaymentIntent({ amount, currency, metadata }) {
  const stripe = getStripeInstance();
  if (!stripe) throw new Error("Stripe not configured");
  return stripe.paymentIntents.create({
    amount: Math.round(amount * 100),
    currency: currency || "pkr",
    metadata,
    automatic_payment_methods: { enabled: true },
  });
}

async function retrievePaymentIntent(id) {
  const stripe = getStripeInstance();
  if (!stripe) throw new Error("Stripe not configured");
  return stripe.paymentIntents.retrieve(id);
}

module.exports = { createPaymentIntent, retrievePaymentIntent, getStripeInstance };
