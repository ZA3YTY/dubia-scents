import { NextRequest, NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { rows } from "@/db/extra";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const code = (request.nextUrl.searchParams.get("code") || "").trim().toUpperCase();
  const subtotal = Number(request.nextUrl.searchParams.get("subtotal")) || 0;
  if (!code) return NextResponse.json({ message: "أدخل كود الخصم" }, { status: 400 });
  const found = await rows(sql`SELECT * FROM coupons WHERE UPPER(code) = ${code} LIMIT 1`);
  const coupon: any = found[0];
  if (!coupon || coupon.active === false) return NextResponse.json({ message: "كود الخصم غير صحيح" }, { status: 404 });
  if (subtotal < (Number(coupon.min_total) || 0)) return NextResponse.json({ message: `الكود يعمل لطلبات من ${coupon.min_total} ج.م` }, { status: 400 });
  const discount = coupon.type === "percent"
    ? Math.round(subtotal * Math.min(Number(coupon.value) || 0, 100) / 100)
    : Math.min(Number(coupon.value) || 0, subtotal);
  return NextResponse.json({ code, discount });
}
