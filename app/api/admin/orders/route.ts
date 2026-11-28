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

export async function PATCH(request: NextRequest) {
  if (!verifyAdmin(request)) return unauthorized();
  const body = await request.json().catch(() => ({}));
  const orderNumber = String(body.orderNumber ?? "");
  const status = String(body.status ?? "");
  const allowed = ["processing","shipped","completed","cancelled","refunded"];
  if (!orderNumber || !allowed.includes(status)) return NextResponse.json({error:"وضعیت سفارش معتبر نیست"},{status:400});
  const result = await db.query("update orders set status=$2,updated_at=now() where order_number=$1 and status in ('paid','processing','shipped','completed') returning order_number,status",[orderNumber,status]);
  if (!result.rowCount) return NextResponse.json({error:"سفارش پیدا نشد یا تغییر وضعیت مجاز نیست"},{status:409});
  await db.query("insert into admin_audit_log(action,entity_type,entity_id,actor,details) values('status_change','order',$1,$2,$3)",[orderNumber,process.env.ADMIN_EMAIL,JSON.stringify({status})]);
  return NextResponse.json({order:result.rows[0]});
}
