import { NextRequest, NextResponse } from "next/server";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders, products } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { getOrder } from "@/db/queries";

export const dynamic = "force-dynamic";

type IncomingItem = { productId?: number; quantity?: number; size?: string };
type IncomingOrder = {
  customerName?: string; email?: string; phone?: string; address?: string; city?: string; notes?: string;
  items?: IncomingItem[];
};

export async function POST(request: NextRequest) {
  try {
    await ensureSeed();
    const body = await request.json() as IncomingOrder;
    const customerName = body.customerName?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const phone = body.phone?.trim() || "";
    const address = body.address?.trim() || "";
    const city = body.city?.trim() || "";
    if (customerName.length < 3 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.replace(/\D/g, "").length < 8 || address.length < 8 || !city) {
      return NextResponse.json({ message: "يرجى مراجعة بيانات التوصيل وإدخالها كاملة" }, { status: 400 });
    }
    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 30) {
      return NextResponse.json({ message: "السلة فارغة أو تحتوي بيانات غير صالحة" }, { status: 400 });
    }
    const requested = body.items.map((item) => ({
      productId: Number(item.productId), quantity: Number(item.quantity),
    }));
    if (requested.some((item) => !Number.isInteger(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10)) {
      return NextResponse.json({ message: "بيانات الكميات غير صالحة" }, { status: 400 });
    }
    const ids = Array.from(new Set(requested.map((item) => item.productId)));
    const available = await db.select().from(products).where(inArray(products.id, ids));
    if (available.length !== ids.length) return NextResponse.json({ message: "أحد المنتجات لم يعد متاحًا" }, { status: 409 });

    const detailed = requested.map((item) => {
      const product = available.find((entry) => entry.id === item.productId)!;
      return { ...item, size: product.size, product, price: product.price };
    });
    const insufficient = detailed.find((item) => item.product.stock < item.quantity);
    if (insufficient) return NextResponse.json({ message: `الكمية المتاحة من ${insufficient.product.name} أقل من المطلوبة` }, { status: 409 });
    const subtotal = detailed.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = subtotal >= 1500 ? 0 : 60;
    const total = subtotal + shipping;

    const orderId = await db.transaction(async (tx) => {
      const created = await tx.insert(orders).values({ customerName, email, phone, address, city, notes: body.notes?.trim() || null, subtotal, shipping, total }).returning({ id: orders.id });
      const id = created[0].id;
      await tx.insert(orderItems).values(detailed.map((item) => ({ orderId: id, productId: item.productId, productName: item.product.name, price: item.price, quantity: item.quantity, size: item.size })));
      for (const item of detailed) {
        await tx.update(products).set({ stock: sql`greatest(${products.stock} - ${item.quantity}, 0)` }).where(and(eq(products.id, item.productId), sql`${products.stock} >= ${item.quantity}`));
      }
      return id;
    });
    return NextResponse.json({
      orderId, subtotal, shipping, total, message: "تم استلام طلبك بنجاح",
      items: detailed.map((item) => ({ productName: item.product.name, size: item.size, quantity: item.quantity, price: item.price })),
    }, { status: 201 });
  } catch (error) {
    console.error("Order API error", error);
    return NextResponse.json({ message: "تعذر إنشاء الطلب، يرجى المحاولة مرة أخرى" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id")?.trim() || "";
  const phone = request.nextUrl.searchParams.get("phone")?.trim() || "";
  if (!id || !phone) return NextResponse.json({ message: "أدخل رقم الطلب ورقم الهاتف" }, { status: 400 });
  try {
    const order = await getOrder(id);
    if (!order || order.phone.replace(/\D/g, "") !== phone.replace(/\D/g, "")) {
      return NextResponse.json({ message: "لم نجد طلبًا مطابقًا. راجع الرقمين وحاول مرة أخرى." }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (error) {
    console.error("Order tracking error", error);
    return NextResponse.json({ message: "تعذر البحث عن الطلب" }, { status: 500 });
  }
}
