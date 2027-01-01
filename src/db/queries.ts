import { and, asc, count, desc, eq, ilike, inArray, lte, or, sql, sum, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { collectionProducts, collections, orderItems, orders, products } from "@/db/schema";
import { ensureSeed } from "@/db/seed";
import { ensureExtra } from "@/db/extra";

export type ProductFilters = {
  q?: string;
  category?: string;
  gender?: string;
  brand?: string;
  maxPrice?: number;
  sort?: string;
  deals?: boolean;
  inStock?: boolean;
  collection?: string;
  ids?: number[];
  page?: number;
  pageSize?: number;
  includeHidden?: boolean;
};

const discountExpr = sql`coalesce(${products.compareAt} - ${products.price}, 0)::float / greatest(coalesce(${products.compareAt}, ${products.price}), 1)`;

const inCollection = (handle: string) =>
  sql`exists (select 1 from ${collectionProducts} cp where cp.product_id = ${products.id} and cp.collection_handle = ${handle})`;

const collectionPosition = (handle: string) =>
  sql`(select cp.position from ${collectionProducts} cp where cp.product_id = ${products.id} and cp.collection_handle = ${handle} limit 1)`;

// المنتج يظهر بس لو هو نفسه مش مخفي، والبراند بتاعه كمان مش مخفي
const brandVisible = sql`NOT EXISTS (SELECT 1 FROM brands b WHERE b.slug = ${products.brandHandle} AND b.active = false)`;

function buildConditions(filters: ProductFilters) {
  const conditions: SQL[] = [];
  if (!filters.includeHidden) {
    conditions.push(eq(products.active, true));
    conditions.push(brandVisible);
  }
  if (filters.q) {
    const term = `%${filters.q.trim()}%`;
    conditions.push(or(ilike(products.name, term), ilike(products.brand, term), ilike(products.slug, term))!);
  }
  if (filters.collection && filters.collection !== "all") conditions.push(inCollection(filters.collection));
  if (filters.category && filters.category !== "all") conditions.push(eq(products.category, filters.category));
  if (filters.gender && filters.gender !== "all") conditions.push(eq(products.gender, filters.gender));
  if (filters.brand && filters.brand !== "all") conditions.push(eq(products.brandHandle, filters.brand));
  if (filters.maxPrice && filters.maxPrice > 0) conditions.push(lte(products.price, filters.maxPrice));
  if (filters.deals) conditions.push(sql`${products.compareAt} > ${products.price}`);
  if (filters.inStock) conditions.push(sql`${products.stock} > 0`);
  if (filters.ids) conditions.push(filters.ids.length ? inArray(products.id, filters.ids) : sql`false`);
  return conditions;
}

function orderFor(filters: ProductFilters): SQL[] {
  switch (filters.sort) {
    case "price-asc":
      return [asc(products.price)];
    case "price-desc":
      return [desc(products.price)];
    case "rating":
      return [desc(products.rating), desc(products.reviews)];
    case "newest":
      return [desc(products.createdAt)];
    case "discount":
      return [desc(discountExpr)];
    case "name":
      return [asc(products.name)];
    default:
      return filters.collection && filters.collection !== "all"
        ? [sql`${products.stock} = 0`, asc(collectionPosition(filters.collection))]
        : [sql`${products.stock} = 0`, desc(products.bestseller), desc(products.isNew), desc(products.createdAt)];
  }
}

export async function getProducts(filters: ProductFilters = {}) {
  await ensureSeed();
  await ensureExtra();
  const conditions = buildConditions(filters);
  const where = conditions.length ? and(...conditions) : undefined;
  const pageSize = Math.min(Math.max(filters.pageSize ?? 24, 1), 200);
  const page = Math.max(filters.page ?? 1, 1);
  const [items, totalRow] = await Promise.all([
    db
      .select()
      .from(products)
      .where(where)
      .orderBy(...orderFor(filters), asc(products.id))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(products).where(where),
  ]);
  const total = Number(totalRow[0]?.value ?? 0);
  return { items, total, page, pageSize, pages: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getCollectionProducts(handle: string, limit = 12) {
  const { items } = await getProducts({ collection: handle, pageSize: limit });
  return items;
}

export async function getCollection(handle: string) {
  await ensureSeed();
  await ensureExtra();
  const result = await db.select().from(collections).where(eq(collections.handle, handle)).limit(1);
  if (result[0]) return result[0];
  const r: any = await db.execute(
    sql`SELECT slug AS handle, name AS title, description, image, true AS "isBrand", position FROM brands WHERE slug = ${handle} AND active = true LIMIT 1`
  );
  return (r.rows ?? r)[0] ?? null;
}

export async function getBrands() {
  await ensureSeed();
  await ensureExtra();
  const r: any = await db.execute(sql`
    SELECT b.slug AS handle, b.name AS title, nullif(b.image, '') AS image,
      (SELECT count(*)::int FROM products p WHERE p.brand_handle = b.slug AND p.active = true) AS total,
      (SELECT p.image FROM products p WHERE p.brand_handle = b.slug AND p.active = true ORDER BY p.bestseller DESC, p.id LIMIT 1) AS sample
    FROM brands b
    WHERE coalesce(b.active, true) = true
    ORDER BY b.position, b.name`);
  return (r.rows ?? r) as Array<{ handle: string; title: string; image: string | null; total: number; sample: string | null }>;
}

export async function getBrandOptions(filters: ProductFilters) {
  await ensureSeed();
  await ensureExtra();
  const conditions = buildConditions({ ...filters, brand: undefined });
  return db
    .select({ handle: products.brandHandle, title: products.brand, total: count() })
    .from(products)
    .where(conditions.length ? and(...conditions) : undefined)
    .groupBy(products.brandHandle, products.brand)
    .orderBy(asc(products.brand));
}

export async function getProductBySlug(slug: string, includeHidden = false) {
  await ensureSeed();
  await ensureExtra();
  const where = includeHidden
    ? eq(products.slug, slug)
    : and(eq(products.slug, slug), eq(products.active, true), brandVisible);
  const result = await db.select().from(products).where(where).limit(1);
  return result[0] ?? null;
}

export async function getRelatedProducts(productId: number, brandHandle: string, category: string) {
  await ensureSeed();
  await ensureExtra();
  return db
    .select()
    .from(products)
    .where(
      and(
        eq(products.active, true),
        brandVisible,
        or(eq(products.brandHandle, brandHandle), eq(products.category, category)),
        sql`${products.id} <> ${productId}`,
        sql`${products.stock} > 0`
      )
    )
    .orderBy(desc(sql`${products.brandHandle} = ${brandHandle}`), desc(products.bestseller), desc(products.rating))
    .limit(8);
}

export async function getOrder(orderId: string) {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(orderId);
  const condition = isUuid ? eq(orders.id, orderId) : sql`${orders.id}::text like ${`${orderId.toLowerCase()}%`}`;
  const orderResult = await db.select().from(orders).where(condition).limit(1);
  if (!orderResult[0]) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderResult[0].id));
  return { ...orderResult[0], items };
}

export async function getAdminDashboard() {
  await ensureSeed();
  const [orderStats] = await db
    .select({ totalOrders: count(orders.id), revenue: sum(orders.total) })
    .from(orders)
    .where(sql`${orders.status} <> 'cancelled'`);
  const [pending] = await db.select({ value: count(orders.id) }).from(orders).where(eq(orders.status, "pending"));
  const [productCount] = await db.select({ value: count() }).from(products);
  const [lowStock] = await db.select({ value: count() }).from(products).where(sql`${products.stock} <= 5`);
  const recentOrders = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100);
  const items = recentOrders.length
    ? await db.select().from(orderItems).where(inArray(orderItems.orderId, recentOrders.map((order) => order.id)))
    : [];
  return {
    totalOrders: Number(orderStats?.totalOrders ?? 0),
    revenue: Number(orderStats?.revenue ?? 0),
    pendingOrders: Number(pending?.value ?? 0),
    productCount: Number(productCount?.value ?? 0),
    lowStock: Number(lowStock?.value ?? 0),
    orders: recentOrders.map((order) => ({ ...order, items: items.filter((item) => item.orderId === order.id) })),
  };
}
