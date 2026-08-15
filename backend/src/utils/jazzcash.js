const crypto = require("crypto");
const https = require("https");

const SANDBOX_URL = "https://sandbox.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction";

function generateTxnRefNo() {
  const date = new Date();
  const y = date.getFullYear().toString().slice(-2);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `T${y}${m}${d}-${rand}`;
}

function computeSecureHash(payload, integritySalt) {
  const keys = Object.keys(payload).sort();
  const concat = keys.map((k) => `${k}=${payload[k]}`).join("&") + integritySalt;
  return crypto.createHmac("sha256", integritySalt).update(concat).digest("hex").toUpperCase();
}

function buildPaymentPayload({ amount, mobileNumber, cnic, txnRefNo, merchantId, password, integritySalt, responseURL }) {
  const payload = {
    pp_Version: "2.0",
    pp_TxnType: "MWALLET",
    pp_Language: "EN",
    pp_MerchantID: merchantId,
    pp_Password: password,
    pp_TxnRefNo: txnRefNo,
    pp_Amount: String(amount),
    pp_TxnCurrency: "PKR",
    pp_TxnDateTime: new Date().toISOString().replace(/[-:.TZ]/g, "").slice(0, 14),
    pp_BillReference: txnRefNo,
    pp_Description: "Tour Booking Payment",
    pp_MobileNumber: mobileNumber,
    pp_CNIC: cnic,
    pp_SubMerchantID: "",
    pp_TxnExpiryDateTime: new Date(Date.now() + 86400000).toISOString().replace(/[-:.TZ]/g, "").slice(0, 14),
    pp_ResponseURL: responseURL || "",
    ppmpf_1: "",
    ppmpf_2: "",
    ppmpf_3: "",
    ppmpf_4: "",
    ppmpf_5: "",
  };

  payload.pp_SecureHash = computeSecureHash(payload, integritySalt);
  return payload;
}

function postToJazzCash(payload) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({ pp_Request: payload });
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
          resolve({ pp_ResponseCode: "500", pp_ResponseMessage: data });
        }
      });
    });

    req.on("error", (err) => reject(err));
    req.write(body);
    req.end();
  });
}

module.exports = { generateTxnRefNo, buildPaymentPayload, postToJazzCash, SANDBOX_URL };
