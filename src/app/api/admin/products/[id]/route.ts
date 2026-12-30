import { NextRequest, NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, products } from "@/db/schema";
import { ensureExtra, rows } from "@/db/extra";
import { isAdmin } from "@/lib/admin-auth";
import { parseProductInput, slugify, type ProductInput } from "@/lib/product-input";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  await ensureExtra();
  const id = Number((await params).id);
  const body = await request.json().catch(() => ({})) as ProductInput & { collections?: string[] };
  const { data, error } = parseProductInput(body, true);
  if (error || !data) return NextResponse.json({ message: error }, { status: 400 });
  if (data.brand) {
    const brandRows = await rows(sql`SELECT slug FROM brands WHERE lower(name) = lower(${data.brand}) LIMIT 1`);
    data.brandHandle = brandRows[0]?.slug || slugify(data.brand);
  }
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
  await db.execute(sql`UPDATE collections SET is_brand = true WHERE handle IN (SELECT slug FROM brands)`);
  if (data.brandHandle) {
    await db.execute(sql`INSERT INTO collections (handle, title, description, image, is_brand, position) SELECT slug, name, description, nullif(image, ''), true, position FROM brands WHERE slug = ${data.brandHandle} ON CONFLICT (handle) DO UPDATE SET title = EXCLUDED.title, is_brand = true`);
    await db.execute(sql`DELETE FROM collection_products WHERE product_id = ${id} AND collection_handle IN (SELECT handle FROM collections WHERE coalesce(is_brand, false) = true)`);
    await db.execute(sql`INSERT INTO collection_products (collection_handle, product_id, position) SELECT ${data.brandHandle}, ${id}, 0 WHERE EXISTS (SELECT 1 FROM collections WHERE handle = ${data.brandHandle}) ON CONFLICT DO NOTHING`);
  }
  if (Array.isArray(body.collections)) {
    await db.execute(sql`DELETE FROM collection_products WHERE product_id = ${id} AND collection_handle IN (SELECT handle FROM collections WHERE coalesce(is_brand, false) = false)`);
    for (const [index, handle] of body.collections.filter(Boolean).entries()) {
      await db.execute(sql`INSERT INTO collection_products (collection_handle, product_id, position) SELECT ${handle}, ${id}, ${index} WHERE EXISTS (SELECT 1 FROM collections WHERE handle = ${handle} AND coalesce(is_brand, false) = false) ON CONFLICT DO NOTHING`);
    }
  }
  return NextResponse.json({ product: updated[0] });
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  const id = Number((await params).id);
  await db.update(orderItems).set({ productId: null }).where(eq(orderItems.productId, id));
  await db.execute(sql`DELETE FROM collection_products WHERE product_id = ${id}`);
  const deleted = await db.delete(products).where(eq(products.id, id)).returning({ id: products.id });
  if (!deleted.length) return NextResponse.json({ message: "المنتج غير موجود" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
