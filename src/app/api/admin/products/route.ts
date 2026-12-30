import { NextRequest, NextResponse } from "next/server";
import { asc, count, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { products, type NewProduct } from "@/db/schema";
import { describe } from "@/db/seed";
import { ensureExtra, rows } from "@/db/extra";
import { isAdmin } from "@/lib/admin-auth";
import { parseProductInput, slugify, type ProductInput } from "@/lib/product-input";

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  await ensureExtra();
  const body = await request.json().catch(() => ({})) as ProductInput & { collections?: string[] };
  const { data, error } = parseProductInput(body);
  if (error || !data) return NextResponse.json({ message: error }, { status: 400 });
  let slug = slugify(body.slug || `${data.name}-${data.brand}`);
  const exists = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
  if (exists.length) slug = `${slug}-${Date.now().toString(36)}`;
  const notes = data.notes?.length ? data.notes : ["عنبر", "مسك", "أخشاب"];
  const brandRows = await rows(sql`SELECT slug FROM brands WHERE lower(name) = lower(${data.brand}) LIMIT 1`);
  const record: NewProduct = {
    ...(data as NewProduct),
    slug,
    notes,
    images: [data.image!, ...(data.secondaryImage ? [data.secondaryImage] : [])],
    brandHandle: brandRows[0]?.slug || slugify(data.brand!),
    description: data.description || describe({ name: data.name!, brand: data.brand!, category: data.category!, gender: data.gender!, notes, size: data.size! }),
  };
  const created = await db.insert(products).values(record).returning();
  const handles = Array.isArray(body.collections) ? body.collections.filter(Boolean) : [];
  for (const [index, handle] of handles.entries()) {
    await db.execute(sql`INSERT INTO collection_products (collection_handle, product_id, position) SELECT ${handle}, ${created[0].id}, ${index} WHERE EXISTS (SELECT 1 FROM collections WHERE handle = ${handle}) ON CONFLICT DO NOTHING`);
  }
  return NextResponse.json({ product: created[0] }, { status: 201 });
}

export async function GET(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  await ensureExtra();
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const page = Math.max(1, Number(request.nextUrl.searchParams.get("page")) || 1);
  const pageSize = 40;
  const where = q ? or(ilike(products.name, `%${q}%`), ilike(products.brand, `%${q}%`), ilike(products.slug, `%${q}%`)) : undefined;
  const [items, totalRow] = await Promise.all([
    db.select().from(products).where(where).orderBy(asc(products.brand), asc(products.name)).limit(pageSize).offset((page - 1) * pageSize),
    db.select({ value: count() }).from(products).where(where),
  ]);
  const links = items.length ? await rows(sql`SELECT product_id, collection_handle FROM collection_products WHERE product_id IN (${sql.join(items.map((item) => sql`${item.id}`), sql`, `)})`) : [];
  const total = Number(totalRow[0]?.value ?? 0);
  return NextResponse.json({
    products: items.map((item) => ({ ...item, collections: links.filter((link: any) => Number(link.product_id) === item.id).map((link: any) => link.collection_handle) })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
