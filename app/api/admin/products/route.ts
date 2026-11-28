import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { unauthorized, verifyAdmin } from "@/lib/admin-auth";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!verifyAdmin(request)) return unauthorized();
  const result = await db.query("select id, sku, title, tribe_label, pattern_label, price_amount, inventory_quantity, is_published from products order by created_at desc");
  return NextResponse.json({ products: result.rows });
}
export async function PATCH(request: NextRequest) {
  if (!verifyAdmin(request)) return unauthorized();
  const body = await request.json().catch(() => ({}));
  const sku = String(body.sku ?? "");
  const quantity = Number(body.inventory_quantity);
  const price = Number(body.price_amount);
  const published = body.is_published;
  if (!sku || !Number.isInteger(quantity) || quantity < 0 || !Number.isSafeInteger(price) || price < 0 || typeof published !== "boolean") {
    return NextResponse.json({ error: "اطلاعات کالا معتبر نیست" }, { status: 400 });
  }
  const result = await db.query(
    "update products set inventory_quantity=$2, price_amount=$3, is_published=$4, updated_at=now() where sku=$1 returning sku, inventory_quantity, price_amount, is_published",
    [sku, quantity, price, published]
  );
  if (!result.rowCount) return NextResponse.json({ error: "کالا پیدا نشد" }, { status: 404 });
  await db.query("insert into admin_audit_log(action,entity_type,entity_id,actor,details) values('update','product',$1,$2,$3)", [sku, process.env.ADMIN_EMAIL, JSON.stringify({ quantity, price, published })]);
  return NextResponse.json({ product: result.rows[0] });
}
