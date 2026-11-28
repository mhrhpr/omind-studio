import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const merchant = process.env.PAYMENT_MERCHANT_ID;
  if (process.env.PAYMENT_PROVIDER !== "zarinpal" || !merchant) {
    return NextResponse.json({ error: "درگاه پرداخت هنوز پیکربندی نشده است." }, { status: 503 });
  }
  const body = await request.json().catch(() => ({}));
  const orderNumber = String(body.orderNumber ?? "");
  const orderResult = await db.query("select id,order_number,total_amount,status from orders where order_number=$1",[orderNumber]);
  if (!orderResult.rowCount) return NextResponse.json({ error: "سفارش پیدا نشد" }, { status: 404 });
  const order = orderResult.rows[0];
  if (!["pending","awaiting_payment"].includes(order.status)) return NextResponse.json({ error: "این سفارش قابل پرداخت نیست" }, { status: 409 });
  const amountToman = Number(order.total_amount);
  const amountRial = amountToman * 10;
  if (!Number.isSafeInteger(amountRial) || amountRial <= 0) return NextResponse.json({ error: "مبلغ سفارش معتبر نیست" }, { status: 400 });
  const existing = await db.query("select id,status from payment_attempts where order_id=$1 and status='pending' order by created_at desc limit 1",[order.id]);
  if (existing.rowCount) return NextResponse.json({ error: "برای این سفارش درخواست پرداخت فعال وجود دارد؛ صفحه سفارش را دوباره بارگذاری کنید." }, { status: 409 });
  const idempotency = randomUUID();
  const attempt = await db.query(
    "insert into payment_attempts(order_id,provider,idempotency_key,amount,currency_code,status) values($1,'zarinpal',$2,$3,'IRR','created') returning id",
    [order.id,idempotency,amountRial]
  );
  const sandbox = process.env.ZARINPAL_SANDBOX === "true";
  const base = sandbox ? "https://sandbox.zarinpal.com" : "https://api.zarinpal.com";
  const callback = new URL("/api/payments/zarinpal/callback", process.env.SITE_URL).toString();
  try {
    const response = await fetch(base + "/pg/v4/payment/request.json", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ merchant_id: merchant, amount: amountRial, callback_url: callback, description: "پرداخت سفارش " + order.order_number, metadata: {} }),
      signal: AbortSignal.timeout(15000)
    });
    const data = await response.json();
    const code = Number(data?.data?.code);
    const authority = String(data?.data?.authority ?? "");
    if (!response.ok || code !== 100 || !authority) throw new Error("Payment request rejected: " + code);
    await db.query("update payment_attempts set provider_reference=$1,status='pending' where id=$2",[authority,attempt.rows[0].id]);
    await db.query("update orders set status='awaiting_payment',updated_at=now() where id=$1",[order.id]);
    const gateway = (sandbox ? "https://sandbox.zarinpal.com/pg/StartPay/" : "https://www.zarinpal.com/pg/StartPay/") + encodeURIComponent(authority);
    return NextResponse.json({ redirectUrl: gateway });
  } catch (error) {
    await db.query("update payment_attempts set status='failed' where id=$1",[attempt.rows[0].id]);
    console.error("zarinpal_request_failed",error);
    return NextResponse.json({ error: "اتصال به درگاه پرداخت ناموفق بود. سفارش شما ثبت شده است." }, { status: 502 });
  }
}
