const asyncHandler = require("../middlewares/asyncHandler");
const AppError = require("../utils/AppError");
const Tour = require("../models/Tour");
const Booking = require("../models/Booking");
const Settings = require("../models/Settings");
const { generateTxnRefNo: jzTxn, buildPaymentPayload: jzPayload, postToJazzCash } = require("../utils/jazzcash");
const { generateTxnRefNo: epTxn, buildPaymentPayload: epPayload, postToEasyPaisa } = require("../utils/easypaisa");
const { createPaymentIntent, retrievePaymentIntent } = require("../utils/stripe");

const GATEWAY_MAP = {
  JAZZCASH: { name: "JazzCash", key: "isJazzCashActive", code: "jazzcash" },
  EASYPAISA: { name: "EasyPaisa", key: "isEasyPaisaActive", code: "easypaisa" },
  STRIPE: { name: "Stripe", key: "isStripeActive", code: "stripe" },
};

exports.getActiveMethods = asyncHandler(async (_req, res) => {
  const settings = await Settings.findOne().lean();
  const cfg = settings?.paymentConfig || {};

  const methods = Object.entries(GATEWAY_MAP)
    .filter(([_, v]) => cfg[v.key] !== false)
    .map(([gateway, v]) => ({
      gateway,
      name: v.name,
      code: v.code,
    }));

  res.json({ success: true, methods });
});

function validateCommon(req) {
  const { tourId, batchId, seats, customerName, customerEmail, customerPhone, gateway } = req.body;
  if (!tourId || !batchId || !seats || !customerName || !customerEmail || !customerPhone || !gateway) {
    throw new AppError("Missing required fields (tourId, batchId, seats, customerName, customerEmail, customerPhone, gateway)", 400);
  }
  if (!GATEWAY_MAP[gateway]) {
    throw new AppError(`Unsupported gateway: ${gateway}`, 400);
  }
}

async function validateBatch(tourId, batchId, seats) {
  const tour = await Tour.findById(tourId).lean();
  if (!tour) throw new AppError("Tour not found", 404);
  if (tour.status !== "active") throw new AppError("Tour is not available", 400);

  const batch = tour.batches.id(batchId);
  if (!batch) throw new AppError("Batch not found", 404);
  if (batch.status === "Sold Out" || batch.status === "Completed") {
    throw new AppError(`Batch is ${batch.status}`, 400);
  }

  const remaining = batch.totalSeats - batch.bookedSeats;
  if (seats > remaining) throw new AppError(`Only ${remaining} seat(s) available`, 400);

  return { tour, batch, remaining, amount: tour.price * seats };
}

async function atomicSeatUpdate(tourId, batchId, expectedBooked, seats) {
  const result = await Tour.findOneAndUpdate(
    { _id: tourId, "batches._id": batchId, "batches.bookedSeats": expectedBooked },
    { $inc: { "batches.$.bookedSeats": seats } },
    { new: true }
  );
  if (!result) throw new AppError("Seat conflict. Please refresh and try again.", 409);

  const updatedBatch = result.batches.id(batchId);
  if (updatedBatch.bookedSeats >= updatedBatch.totalSeats) {
    await Tour.findOneAndUpdate(
      { _id: tourId, "batches._id": batchId },
      { $set: { "batches.$.status": "Sold Out" } }
    );
  }
  return result;
}

async function createBookingRecord({ tourId, batchId, userId, pickupLocation, seats, amount, customerName, customerEmail, customerPhone, paymentGateway, transactionId }) {
  return Booking.create({
    tour: tourId,
    user: userId,
    batchId,
    pickupLocation: pickupLocation || {},
    bookingDate: new Date(),
    seats,
    totalAmount: amount,
    customerName,
    customerEmail,
    customerPhone,
    paymentStatus: "paid",
    paymentMethod: paymentGateway,
    transactionId,
  });
}

/* ---------- JazzCash ---------- */
async function handleJazzCash(req) {
  const { tourId, batchId, seats, customerName, customerEmail, customerPhone, pickupLocation, mobileNumber, cnicLast6 } = req.body;
  if (!/^\d{11}$/.test(mobileNumber)) throw new AppError("Mobile number must be 11 digits (e.g. 03001111111)", 400);
  if (!/^\d{6}$/.test(cnicLast6)) throw new AppError("CNIC last 6 digits are required", 400);

  const { batch, amount } = await validateBatch(tourId, batchId, seats);
  const amountInPaise = amount * 100;
  const txnRefNo = jzTxn();

  const merchantId = process.env.JAZZCASH_MERCHANT_ID;
  const password = process.env.JAZZCASH_PASSWORD;
  const integritySalt = process.env.JAZZCASH_INTEGRITY_SALT;
  if (!merchantId || !password || !integritySalt) throw new AppError("JazzCash not configured", 500);

  const responseURL = `${process.env.FRONTEND_URL || "http://localhost:3000"}/api/payments/jazzcash/callback`;
  const payload = jzPayload({ amount: amountInPaise, mobileNumber, cnic: cnicLast6, txnRefNo, merchantId, password, integritySalt, responseURL });

  let jazzcashRes;
  try { jazzcashRes = await postToJazzCash(payload); }
  catch { throw new AppError("Payment gateway unreachable. Please try again.", 502); }

  const code = jazzcashRes.pp_ResponseCode || jazzcashRes.pp_Response_Code || "500";
  const message = jazzcashRes.pp_ResponseMessage || jazzcashRes.pp_Response_Message || "Payment failed";
  if (code !== "000") throw new AppError(`Payment failed: ${message}`, 402);

  await atomicSeatUpdate(tourId, batchId, batch.bookedSeats, seats);

  const booking = await createBookingRecord({
    tourId, batchId, userId: req.user.id, pickupLocation, seats, amount,
    customerName, customerEmail, customerPhone, paymentGateway: "jazzcash", transactionId: txnRefNo,
  });

  return { booking: { id: booking._id, txnRefNo, amount, seats } };
}

/* ---------- EasyPaisa ---------- */
async function handleEasyPaisa(req) {
  const { tourId, batchId, seats, customerName, customerEmail, customerPhone, pickupLocation, mobileNumber, cnicLast6 } = req.body;
  if (!/^\d{11}$/.test(mobileNumber)) throw new AppError("Mobile number must be 11 digits", 400);
  if (!/^\d{6}$/.test(cnicLast6)) throw new AppError("CNIC last 6 digits are required", 400);

  const { batch, amount } = await validateBatch(tourId, batchId, seats);
  const amountInPaise = amount * 100;
  const txnRefNo = epTxn();

  const storeId = process.env.EASYPAISA_STORE_ID;
  const hashKey = process.env.EASYPAISA_HASH_KEY;
  if (!storeId || !hashKey) throw new AppError("EasyPaisa not configured", 500);

  const payload = epPayload({ amount: amountInPaise, mobileNumber, cnic: cnicLast6, txnRefNo, storeId, hashKey });

  let epRes;
  try { epRes = await postToEasyPaisa(payload); }
  catch { throw new AppError("Payment gateway unreachable. Please try again.", 502); }

  const code = epRes.responseCode || epRes.response_Code || "500";
  const message = epRes.responseMessage || epRes.response_Message || "Payment failed";
  if (code !== "000") throw new AppError(`Payment failed: ${message}`, 402);

  await atomicSeatUpdate(tourId, batchId, batch.bookedSeats, seats);

  const booking = await createBookingRecord({
    tourId, batchId, userId: req.user.id, pickupLocation, seats, amount,
    customerName, customerEmail, customerPhone, paymentGateway: "easypaisa", transactionId: txnRefNo,
  });

  return { booking: { id: booking._id, txnRefNo, amount, seats } };
}

/* ---------- Stripe ---------- */
async function handleStripeInitiate(req) {
  const { tourId, batchId, seats, customerName, customerEmail, customerPhone, pickupLocation } = req.body;

  const { batch, amount } = await validateBatch(tourId, batchId, seats);

  if (!process.env.STRIPE_SECRET_KEY) throw new AppError("Stripe not configured", 500);

  const paymentIntent = await createPaymentIntent({
    amount,
    currency: "pkr",
    metadata: {
      tourId,
      batchId,
      seats: String(seats),
      customerName,
      customerEmail,
      customerPhone,
      pickupLocation: JSON.stringify(pickupLocation || {}),
      userId: String(req.user.id),
      expectedBooked: String(batch.bookedSeats),
    },
  });

  return { clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id, amount };
}

async function handleStripeConfirm(req) {
  const { paymentIntentId } = req.body;
  if (!paymentIntentId) throw new AppError("paymentIntentId required", 400);

  let pi;
  try { pi = await retrievePaymentIntent(paymentIntentId); }
  catch { throw new AppError("Invalid PaymentIntent", 400); }

  if (pi.status !== "succeeded") throw new AppError(`Payment not completed (status: ${pi.status})`, 400);

  const m = pi.metadata;
  const tourId = m.tourId;
  const batchId = m.batchId;
  const seats = Number(m.seats);
  const expectedBooked = Number(m.expectedBooked);
  const amount = pi.amount / 100;

  await atomicSeatUpdate(tourId, batchId, expectedBooked, seats);

  const booking = await createBookingRecord({
    tourId, batchId, userId: m.userId,
    pickupLocation: JSON.parse(m.pickupLocation || "{}"),
    seats, amount,
    customerName: m.customerName,
    customerEmail: m.customerEmail,
    customerPhone: m.customerPhone,
    paymentGateway: "stripe",
    transactionId: paymentIntentId,
  });

  return { booking: { id: booking._id, txnRefNo: paymentIntentId, amount, seats } };
}

/* ---------- JazzCash Callback (IPN / Response URL) ---------- */
exports.jazzcashCallback = asyncHandler(async (req, res) => {
  const {
    pp_ResponseCode,
    pp_ResponseMessage,
    pp_TxnRefNo,
    pp_BillReference,
    pp_Amount,
    pp_TxnCurrency,
  } = req.body;

  if (!pp_BillReference) {
    return res.status(400).json({ success: false, message: "Missing pp_BillReference" });
  }

  const isSuccess = pp_ResponseCode === "000";
  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";

  const booking = await Booking.findOne({ transactionId: pp_BillReference });

  if (!booking) {
    return res.json({
      success: false,
      message: "Booking not found",
      redirect: `${frontendUrl}/booking-failed?reason=transaction_not_found`,
    });
  }

  if (booking.paymentStatus === "paid") {
    return res.json({
      success: true,
      message: "Already confirmed",
      redirect: `${frontendUrl}/booking-success?trx=${encodeURIComponent(pp_TxnRefNo || pp_BillReference)}`,
    });
  }

  if (!isSuccess) {
    return res.json({
      success: false,
      message: pp_ResponseMessage || "Payment declined",
      redirect: `${frontendUrl}/booking-failed?reason=${encodeURIComponent(pp_ResponseMessage || "declined")}`,
    });
  }

  const updated = await Booking.findByIdAndUpdate(
    booking._id,
    { paymentStatus: "paid", transactionId: pp_TxnRefNo || pp_BillReference },
    { new: true }
  );

  if (!updated) {
    return res.json({
      success: false,
      message: "Failed to update booking",
      redirect: `${frontendUrl}/booking-failed?reason=update_failed`,
    });
  }

  try {
    const tour = await Tour.findById(booking.tour).lean();
    const batch = tour?.batches?.id(booking.batchId);
    if (batch) {
      await atomicSeatUpdate(String(booking.tour), String(booking.batchId), batch.bookedSeats, booking.seats);
    }
  } catch {
    // seat update is best-effort on callback; primary flow already handles it
  }

  res.json({
    success: true,
    message: "Booking confirmed via callback",
    redirect: `${frontendUrl}/booking-success?trx=${encodeURIComponent(pp_TxnRefNo || pp_BillReference)}`,
  });
});

/* ---------- Dispatcher ---------- */
exports.initiatePayment = asyncHandler(async (req, res) => {
  validateCommon(req);
  const { gateway } = req.body;

  const settings = await Settings.findOne().lean();
  const cfg = settings?.paymentConfig || {};
  const gatewayDef = GATEWAY_MAP[gateway];
  if (cfg[gatewayDef.key] === false) {
    throw new AppError(`${gatewayDef.name} is not active`, 400);
  }

  let result;
  switch (gateway) {
    case "JAZZCASH":
      result = await handleJazzCash(req);
      break;
    case "EASYPAISA":
      result = await handleEasyPaisa(req);
      break;
    case "STRIPE":
      result = await handleStripeInitiate(req);
      break;
    default:
      throw new AppError("Unsupported gateway", 400);
  }

  res.status(201).json({ success: true, message: gateway === "STRIPE" ? "PaymentIntent created" : "Payment successful", ...result });
});

exports.confirmStripePayment = asyncHandler(async (req, res) => {
  const result = await handleStripeConfirm(req);
  res.status(201).json({ success: true, message: "Payment confirmed and booking created", ...result });
});
