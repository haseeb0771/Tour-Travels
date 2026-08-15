import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const entries = Object.fromEntries(formData.entries());

  const pp_ResponseCode = (entries.pp_ResponseCode as string) || (entries.pp_Response_Code as string) || "";
  const pp_TxnRefNo = (entries.pp_TxnRefNo as string) || "";
  const pp_BillReference = (entries.pp_BillReference as string) || "";
  const pp_ResponseMessage = (entries.pp_ResponseMessage as string) || (entries.pp_Response_Message as string) || "";

  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  try {
    const backendRes = await fetch(`${backendUrl}/api/v1/payments/jazzcash/callback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pp_ResponseCode,
        pp_TxnRefNo,
        pp_BillReference,
        pp_ResponseMessage,
      }),
    });

    const data = await backendRes.json();

    if (data.redirect) {
      return NextResponse.redirect(new URL(data.redirect), 303);
    }

    if (pp_ResponseCode === "000") {
      return NextResponse.redirect(
        new URL(`/booking-success?trx=${encodeURIComponent(pp_TxnRefNo || pp_BillReference)}`, request.url),
        303
      );
    }

    return NextResponse.redirect(
      new URL(`/booking-failed?reason=${encodeURIComponent(pp_ResponseMessage || "payment_failed")}`, request.url),
      303
    );
  } catch {
    if (pp_ResponseCode === "000") {
      return NextResponse.redirect(
        new URL(`/booking-success?trx=${encodeURIComponent(pp_TxnRefNo || pp_BillReference)}`, request.url),
        303
      );
    }
    return NextResponse.redirect(
      new URL(`/booking-failed?reason=${encodeURIComponent(pp_ResponseMessage || "callback_error")}`, request.url),
      303
    );
  }
}
