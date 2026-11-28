import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
export const runtime = "nodejs";

function resultRedirect(request: NextRequest, status: string, orderNumber: string) {
  const url = new URL("/payment/result", process.env.SITE_URL || request.nextUrl.origin);
  url.searchParams.set("status",status);
  url.searchParams.set("order",orderNumber);
  return NextResponse.redirect(url);
}
export async function GET(request: NextRequest) {
  const authority = request.nextUrl.searchParams.get("Authority") || "";
  const status = request.nextUrl.searchParams.get("Status") || "";
  if (!authority) return resultRedirect(request,"invalid","");
  const found = await db.query(
    "select pa.id,pa.amount,pa.status as payment_status,o.id as order_id,o.order_number,o.status as order_status from payment_attempts pa join orders o on o.id=pa.order_id where pa.provider='zarinpal' and pa.provider_reference=$1 limit 1",
    [authority]
  );
  if (!found.rowCount) return resultRedirect(request,"not-found","");
  const payment = found.rows[0];
  if (payment.payment_status === "succeeded" || payment.order_status === "paid") return resultRedirect(request,"success",payment.order_number);
  if (payment.payment_status === "failed") return resultRedirect(request,"verification-error",payment.order_number);
  if (status !== "OK") {
    const client = await db.connect();
    try {
      await client.query("begin");
      const changed = await client.query("update payment_attempts set status='failed' where id=$1 and status in ('created','pending') returning id",[payment.id]);
      if (changed.rowCount) {
        await client.query("update products p set inventory_quantity=p.inventory_quantity+oi.quantity,updated_at=now() from order_items oi where oi.order_id=$1 and oi.product_id=p.id",[payment.order_id]);
        await client.query("update orders set status='cancelled',updated_at=now() where id=$1 and status='awaiting_payment'",[payment.order_id]);
      }
      await client.query("commit");
    } catch (error) { await client.query("rollback").catch(() => undefined); throw error; }
    finally { client.release(); }
    return resultRedirect(request,"cancelled",payment.order_number);
  }
  const merchant = process.env.PAYMENT_MERCHANT_ID;
  if (!merchant) return resultRedirect(request,"verification-error",payment.order_number);
  const sandbox = process.env.ZARINPAL_SANDBOX === "true";
  const base = sandbox ? "https://sandbox.zarinpal.com" : "https://api.zarinpal.com";
  try {
    const response = await fetch(base + "/pg/v4/payment/verify.json", {
      method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({merchant_id:merchant,amount:Number(payment.amount),authority}),
      signal:AbortSignal.timeout(15000)
    });
    const data = await response.json();
    const code = Number(data?.data?.code);
    if (!response.ok || ![100,101].includes(code)) {
      const client = await db.connect();
      try {
        await client.query("begin");
        const changed = await client.query("update payment_attempts set status='failed',provider_payload=$1::jsonb where id=$2 and status in ('created','pending') returning id",[JSON.stringify({code,message:data?.data?.message}),payment.id]);
        if (changed.rowCount) {
          await client.query("update products p set inventory_quantity=p.inventory_quantity+oi.quantity,updated_at=now() from order_items oi where oi.order_id=$1 and oi.product_id=p.id",[payment.order_id]);
          await client.query("update orders set status='cancelled',updated_at=now() where id=$1",[payment.order_id]);
        }
        await client.query("commit");
      } catch (error) { await client.query("rollback").catch(() => undefined); throw error; }
      finally { client.release(); }
      return resultRedirect(request,"failed",payment.order_number);
    }
    const refId = String(data?.data?.ref_id ?? "");
    const client = await db.connect();
    try {
      await client.query("begin");
      await client.query("update payment_attempts set status='succeeded',verified_at=now(),provider_payload=$1::jsonb where id=$2",[JSON.stringify({code,ref_id:refId}),payment.id]);
      await client.query("update orders set status='paid',updated_at=now() where id=$1",[payment.order_id]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback").catch(() => undefined);
      throw error;
    } finally { client.release(); }
    return resultRedirect(request,"success",payment.order_number);
  } catch (error) {
    console.error("zarinpal_verify_failed",error);
    return resultRedirect(request,"verification-error",payment.order_number);
  }
}
