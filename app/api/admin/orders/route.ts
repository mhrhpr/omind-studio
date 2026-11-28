import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { unauthorized, verifyAdmin } from "@/lib/admin-auth";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  if (!verifyAdmin(request)) return unauthorized();
  const result = await db.query(`select o.order_number,o.status,o.total_amount,o.currency_code,o.created_at,o.shipping_address,c.full_name,c.phone
    from orders o join customers c on c.id=o.customer_id order by o.created_at desc limit 200`);
  return NextResponse.json({ orders: result.rows });
}
