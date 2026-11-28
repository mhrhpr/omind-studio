import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const COOKIE = "golnaghs_admin";
function signature(payload: string) {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET must contain at least 32 characters");
  return createHmac("sha256", secret).update(payload).digest("base64url");
}
export function verifyAdmin(request: NextRequest) {
  const token = request.cookies.get(COOKIE)?.value;
  if (!token) return false;
  const [payload, supplied] = token.split(".");
  if (!payload || !supplied) return false;
  try {
    const expected = signature(payload);
    const a = Buffer.from(expected);
    const b = Buffer.from(supplied);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.exp > Date.now() && data.email === process.env.ADMIN_EMAIL;
  } catch { return false; }
}
export function createAdminCookie(response: NextResponse) {
  const payload = Buffer.from(JSON.stringify({ email: process.env.ADMIN_EMAIL, exp: Date.now() + 12 * 60 * 60 * 1000 })).toString("base64url");
  response.cookies.set(COOKIE, payload + "." + signature(payload), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict",
    path: "/", maxAge: 12 * 60 * 60,
  });
}
export function clearAdminCookie(response: NextResponse) {
  response.cookies.set(COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 0 });
}
export function unauthorized() {
  return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 401 });
}
