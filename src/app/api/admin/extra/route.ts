import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rows } from "@/db/extra";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `item-${Date.now()}`;

const DEFAULT_PAGES: Array<[string, string]> = [
  ["من نحن", "about-us"],
  ["سياسة الشحن", "shipping-policy"],
  ["سياسة الخصوصية", "privacy-policy"],
  ["سياسة الاستبدال والاسترجاع", "returns-policy"],
  ["الشروط والأحكام", "terms"],
  ["تواصل معنا", "contact-us"],
];

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await rows(sql`UPDATE collections SET is_brand = true WHERE handle IN (SELECT slug FROM brands)`);
  for (const [title, slug] of DEFAULT_PAGES) {
    await db.execute(sql`INSERT INTO pages (title, slug, content, published) SELECT ${title}, ${slug}, ${`محتوى صفحة ${title}`}, true WHERE NOT EXISTS (SELECT 1 FROM pages WHERE slug = ${slug})`);
  }
  const [brands, pages, paymentMethods, coupons, texts, collections] = await Promise.all([
    rows(sql`SELECT b.*, (SELECT count(*)::int FROM products p WHERE p.brand_handle = b.slug) AS products_count FROM brands b ORDER BY b.position, b.id`),
    rows(sql`SELECT * FROM pages ORDER BY id`),
    rows(sql`SELECT * FROM payment_methods ORDER BY position, id`),
    rows(sql`SELECT * FROM coupons ORDER BY id`),
    rows(sql`SELECT key, value FROM site_texts`),
    rows(sql`SELECT c.handle AS id, c.handle, c.title, c.description, c.image, c.position, (SELECT count(*)::int FROM collection_products cp WHERE cp.collection_handle = c.handle) AS products_count FROM collections c WHERE coalesce(c.is_brand, false) = false AND c.handle NOT IN (SELECT slug FROM brands) ORDER BY c.position, c.title`),
  ]);
  return NextResponse.json({ brands, pages, paymentMethods, coupons, collections, texts: Object.fromEntries(texts.map((t: any) => [t.key, t.value])) });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { entity, action, id, data = {} } = await req.json();
  await rows(sql`SELECT 1`);
  const tables: Record<string, string> = { brands: "brands", pages: "pages", paymentMethods: "payment_methods", coupons: "coupons" };
  if (entity === "texts") {
    for (const [key, value] of Object.entries(data)) {
      await db.execute(sql`INSERT INTO site_texts (key, value) VALUES (${key}, ${String(value)}) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`);
    }
    return NextResponse.json({ ok: true });
  }
  if (entity === "collections") {
    if (!id) return NextResponse.json({ error: "bad collection" }, { status: 400 });
    await db.execute(sql`UPDATE collections SET title=${data.title}, description=${data.description || ""}, image=${data.image || null}, position=${Number(data.position) || 0} WHERE handle=${String(id)} AND coalesce(is_brand, false) = false`);
    return NextResponse.json({ ok: true });
  }
  const table = tables[entity];
  if (!table) return NextResponse.json({ error: "bad entity" }, { status: 400 });
  if (action === "delete") {
    await db.execute(sql`DELETE FROM ${sql.raw(table)} WHERE id = ${Number(id)}`);
    return NextResponse.json({ ok: true });
  }
  if (entity === "brands") {
    if (id) {
      const found = await rows(sql`SELECT slug FROM brands WHERE id = ${Number(id)} LIMIT 1`);
      const slug = found[0]?.slug || slugify(data.name || "");
      await db.execute(sql`UPDATE brands SET name=${data.name}, image=${data.image || ""}, description=${data.description || ""}, position=${Number(data.position) || 0}, active=${data.active !== false} WHERE id=${Number(id)}`);
      await db.execute(sql`UPDATE products SET brand=${data.name} WHERE brand_handle=${slug}`);
      await db.execute(sql`UPDATE collections SET title=${data.name}, image=${data.image || null}, description=${data.description || ""}, position=${Number(data.position) || 0} WHERE handle=${slug}`);
    } else {
      const slug = data.slug || slugify(data.name || "");
      await db.execute(sql`INSERT INTO brands (name, slug, image, description, position, active) VALUES (${data.name}, ${slug}, ${data.image || ""}, ${data.description || ""}, ${Number(data.position) || 0}, ${data.active !== false}) ON CONFLICT (slug) DO UPDATE SET name=EXCLUDED.name, image=EXCLUDED.image, description=EXCLUDED.description, position=EXCLUDED.position, active=EXCLUDED.active`);
      await db.execute(sql`INSERT INTO collections (handle, title, description, image, is_brand, position) VALUES (${slug}, ${data.name}, ${data.description || ""}, ${data.image || null}, true, ${Number(data.position) || 0}) ON CONFLICT (handle) DO UPDATE SET title=EXCLUDED.title, description=EXCLUDED.description, image=EXCLUDED.image, is_brand=true, position=EXCLUDED.position`);
    }
  }
  if (entity === "pages") {
    const slug = data.slug || slugify(data.title || "");
    if (id) await db.execute(sql`UPDATE pages SET title=${data.title}, slug=${slug}, content=${data.content || ""}, published=${data.published !== false} WHERE id=${Number(id)}`);
    else await db.execute(sql`INSERT INTO pages (title, slug, content, published) VALUES (${data.title}, ${slug}, ${data.content || ""}, ${data.published !== false})`);
  }
  if (entity === "paymentMethods") {
    if (id) await db.execute(sql`UPDATE payment_methods SET name=${data.name}, details=${data.details || ""}, active=${data.active !== false}, position=${Number(data.position) || 0} WHERE id=${Number(id)}`);
    else await db.execute(sql`INSERT INTO payment_methods (name, details, active, position) VALUES (${data.name}, ${data.details || ""}, ${data.active !== false}, ${Number(data.position) || 0})`);
  }
  if (entity === "coupons") {
    const code = String(data.code || "").trim().toUpperCase();
    if (id) await db.execute(sql`UPDATE coupons SET code=${code}, type=${data.type || "percent"}, value=${Number(data.value) || 0}, min_total=${Number(data.min_total) || 0}, active=${data.active !== false}, usage_limit=${Number(data.usage_limit) || 0} WHERE id=${Number(id)}`);
    else await db.execute(sql`INSERT INTO coupons (code, type, value, min_total, active, usage_limit) VALUES (${code}, ${data.type || "percent"}, ${Number(data.value) || 0}, ${Number(data.min_total) || 0}, ${data.active !== false}, ${Number(data.usage_limit) || 0})`);
  }
  return NextResponse.json({ ok: true });
}
