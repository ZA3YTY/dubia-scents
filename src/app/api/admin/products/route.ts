import { NextRequest, NextResponse } from "next/server";
import { asc, count, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { products, type NewProduct } from "@/db/schema";
import { describe } from "@/db/seed";
import { ensureExtra } from "@/db/extra";
import { isAdmin } from "@/lib/admin-auth";
import { parseProductInput, slugify, type ProductInput } from "@/lib/product-input";

export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ message: "غير مصرح" }, { status: 401 });
  await ensureExtra();
  const body = await request.json().catch(() => ({})) as ProductInput;
  const { data, error } = parseProductInput(body);
  if (error || !data) return NextResponse.json({ message: error }, { status: 400 });

  let slug = slugify(body.slug || `${data.name}-${data.brand}`);
  const exists = await db.select({ id: products.id }).from(products).where(eq(products.slug, slug)).limit(1);
  if (exists.length) slug = `${slug}-${Date.now().toString(36)}`;
  const notes = data.notes?.length ? data.notes : ["عنبر", "مسك", "أخشاب"];
  const record: NewProduct = {
    ...(data as NewProduct),
    slug,
    notes,
    images: [data.image!, ...(data.secondaryImage ? [data.secondaryImage] : [])],
    brandHandle: slugify(data.brand!),
    description: data.description || describe({ name: data.name!, brand: data.brand!, category: data.category!, gender: data.gender!, notes, size: data.size! }),
  };
  const created = await db.insert(products).values(record).returning();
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
  const total = Number(totalRow[0]?.value ?? 0);
  return NextResponse.json({ products: items, total, page, pages: Math.max(1, Math.ceil(total / pageSize)) });
}
