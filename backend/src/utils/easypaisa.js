const crypto = require("crypto");
const https = require("https");

const SANDBOX_URL = "https://sandbox.easypaisa.com.pk/merchant/MerchantIPN/MerchantIPN";

function generateTxnRefNo() {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `E${y}${m}${d}-${rand}`;
}

function computeSecureHash(payload, hashKey) {
  const keys = Object.keys(payload).sort();
  const concat = keys.map((k) => `${k}=${payload[k]}`).join("&") + hashKey;
  return crypto.createHmac("sha256", hashKey).update(concat).digest("hex").toUpperCase();
}

function buildPaymentPayload({ amount, mobileNumber, cnic, txnRefNo, storeId, hashKey }) {
  const payload = {
    amount: String(amount),
    authMobileNumber: mobileNumber,
    cnic,
    currency: "PKR",
    description: "Tour Booking Payment",
    orderRefNum: txnRefNo,
    storeId,
    transactionDateTime: new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14),
    transactionType: "MWALLET",
    version: "2.0",
  };

  payload.signature = computeSecureHash(payload, hashKey);
  return payload;
}

function postToEasyPaisa(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ request: payload });
    const url = new URL(SANDBOX_URL);

    const options = {
      hostname: url.hostname,
      path: url.pathname,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
      },
      rejectUnauthorized: false,
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve({ responseCode: "500", responseMessage: data });
        }
      });
    });

    req.on("error", (err) => reject(err));
    req.write(body);
    req.end();
  });
}

module.exports = { generateTxnRefNo, buildPaymentPayload, postToEasyPaisa, SANDBOX_URL };
