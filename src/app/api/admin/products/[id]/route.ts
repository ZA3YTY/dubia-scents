import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, products } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";
import { parseProductInput, type ProductInput } from "@/lib/product-input";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  const id = Number((await params).id);
  const body = await request.json().catch(() => ({})) as ProductInput;
  const { data, error } = parseProductInput(body, true);
  if (error || !data) return NextResponse.json({ message: error }, { status: 400 });
  if (data.image || data.secondaryImage !== undefined) {
    const [current] = await db.select({ image: products.image, secondaryImage: products.secondaryImage, images: products.images }).from(products).where(eq(products.id, id)).limit(1);
    if (current) {
      const gallery = current.images.filter((image) => image !== current.image && image !== current.secondaryImage);
      const main = data.image ?? current.image;
      const second = data.secondaryImage !== undefined ? data.secondaryImage : current.secondaryImage;
      data.images = [main, ...(second ? [second] : []), ...gallery];
    }
  }
  const updated = await db.update(products).set(data).where(eq(products.id, id)).returning();
  if (!updated.length) return NextResponse.json({ message: "المنتج غير موجود" }, { status: 404 });
  return NextResponse.json({ product: updated[0] });
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  const id = Number((await params).id);
  await db.update(orderItems).set({ productId: null }).where(eq(orderItems.productId, id));
  const deleted = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
  if (!deleted.length) return NextResponse.json({ message: "المنتج غير موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
