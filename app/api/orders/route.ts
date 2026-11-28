import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const fullName = String(body?.fullName ?? "").trim();
  const phone = String(body?.phone ?? "").trim();
  const city = String(body?.city ?? "").trim();
  const address = String(body?.address ?? "").trim();
  const items = Array.isArray(body?.items) ? body.items : [];
  if (fullName.length < 3 || phone.length < 8 || city.length < 2 || address.length < 10 || !items.length || items.length > 30) {
    return NextResponse.json({ error: "اطلاعات سفارش کامل یا معتبر نیست" }, { status: 400 });
  }
  const quantities = new Map<string, number>();
  for (const item of items) {
    const sku = String(item?.sku ?? "");
    const quantity = Number(item?.quantity);
    if (!/^GN-[0-9]{3}$/.test(sku) || !Number.isInteger(quantity) || quantity < 1 || quantity > 5) {
      return NextResponse.json({ error: "اقلام سفارش معتبر نیستند" }, { status: 400 });
    }
    quantities.set(sku, (quantities.get(sku) ?? 0) + quantity);
    if (quantities.get(sku)! > 5) return NextResponse.json({ error: "تعداد هر کالا نمی‌تواند بیشتر از ۵ باشد" }, { status: 400 });
  }
  const client = await db.connect();
  try {
    await client.query("begin");
    const skus = [...quantities.keys()];
    const products = await client.query(
      "select id,sku,title,price_amount,currency_code,inventory_quantity from products where sku=any($1) and is_published=true for update",
      [skus]
    );
    if (products.rowCount !== skus.length) {
      await client.query("rollback");
      return NextResponse.json({ error: "برخی کالاها هنوز برای فروش فعال نیستند؛ با فروشگاه تماس بگیرید." }, { status: 409 });
    }
    let subtotal = 0;
    for (const product of products.rows) {
      const quantity = quantities.get(product.sku)!;
      if (product.inventory_quantity < quantity) {
        await client.query("rollback");
        return NextResponse.json({ error: "موجودی یکی از کالاها کافی نیست" }, { status: 409 });
      }
      subtotal += Number(product.price_amount) * quantity;
    }
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) throw new Error("Invalid order total");
    const customer = await client.query(
      "insert into customers(full_name,phone) values($1,$2) returning id",
      [fullName, phone]
    );
    const orderNumber = "GN-" + new Date().toISOString().slice(0,10).replaceAll("-","") + "-" + randomUUID().slice(0,8).toUpperCase();
    const addressJson = JSON.stringify({ city, address });
    const order = await client.query(
      "insert into orders(order_number,customer_id,status,currency_code,subtotal_amount,shipping_amount,total_amount,shipping_address) values($1,$2,'pending','IRT',$3,0,$3,$4::jsonb) returning id",
      [orderNumber, customer.rows[0].id, subtotal, addressJson]
    );
    for (const product of products.rows) {
      const quantity = quantities.get(product.sku)!;
      const lineTotal = Number(product.price_amount) * quantity;
      await client.query(
        "insert into order_items(order_id,product_id,sku_snapshot,title_snapshot,quantity,unit_price_amount,line_total_amount) values($1,$2,$3,$4,$5,$6,$7)",
        [order.rows[0].id, product.id, product.sku, product.title, quantity, product.price_amount, lineTotal]
      );
      await client.query("update products set inventory_quantity=inventory_quantity-$2,updated_at=now() where id=$1",[product.id,quantity]);
    }
    await client.query("commit");
    return NextResponse.json({ ok: true, orderNumber, status: "pending", total: subtotal, payment: "not_configured" }, { status: 201 });
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    console.error("order_create_failed", error);
    return NextResponse.json({ error: "ثبت سفارش موقتاً ممکن نیست؛ دوباره تلاش کنید." }, { status: 500 });
  } finally {
    client.release();
  }
}
