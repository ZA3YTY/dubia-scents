import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";

const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  const { id } = await params;
  const body = await request.json().catch(() => ({})) as { status?: string };
  if (!body.status || !allowed.includes(body.status)) return NextResponse.json({ message: "حالة غير صالحة" }, { status: 400 });
  const updated = await db.update(orders).set({ status: body.status }).where(eq(orders.id, id)).returning({ id: orders.id, status: orders.status });
  if (!updated.length) return NextResponse.json({ message: "الطلب غير موجود" }, { status: 404 });
  return NextResponse.json({ order: updated[0] });
}
