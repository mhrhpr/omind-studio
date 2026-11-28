import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { createAdminCookie, clearAdminCookie } from "@/lib/admin-auth";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email ?? "");
  const password = String(body.password ?? "");
  const expectedEmail = process.env.ADMIN_EMAIL ?? "";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "";
  const a = Buffer.from(password);
  const b = Buffer.from(expectedPassword);
  const validPassword = a.length > 0 && a.length === b.length && timingSafeEqual(a, b);
  if (!expectedEmail || !expectedPassword || email.toLowerCase() !== expectedEmail.toLowerCase() || !validPassword) {
    return NextResponse.json({ error: "ایمیل یا رمز عبور اشتباه است" }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  createAdminCookie(response);
  return response;
}
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  clearAdminCookie(response);
  return response;
}
