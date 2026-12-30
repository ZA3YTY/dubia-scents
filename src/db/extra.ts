import { sql } from "drizzle-orm";
import { db } from "./index";

let ready: Promise<void> | null = null;

export function ensureExtra() {
  if (!ready) {
    ready = (async () => {
      await db.execute(sql`CREATE TABLE IF NOT EXISTS brands (id serial PRIMARY KEY, name text NOT NULL, slug text NOT NULL UNIQUE, image text NOT NULL DEFAULT '', description text NOT NULL DEFAULT '', position integer NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now())`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS pages (id serial PRIMARY KEY, title text NOT NULL, slug text NOT NULL UNIQUE, content text NOT NULL DEFAULT '', published boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now())`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS site_texts (key text PRIMARY KEY, value text NOT NULL DEFAULT '')`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS payment_methods (id serial PRIMARY KEY, name text NOT NULL, details text NOT NULL DEFAULT '', active boolean NOT NULL DEFAULT true, position integer NOT NULL DEFAULT 0)`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS coupons (id serial PRIMARY KEY, code text NOT NULL UNIQUE, type text NOT NULL DEFAULT 'percent', value integer NOT NULL DEFAULT 0, min_total integer NOT NULL DEFAULT 0, active boolean NOT NULL DEFAULT true, usage_limit integer NOT NULL DEFAULT 0, used_count integer NOT NULL DEFAULT 0)`);
      await db.execute(sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method text NOT NULL DEFAULT ''`);
      await db.execute(sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code text NOT NULL DEFAULT ''`);
      await db.execute(sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount integer NOT NULL DEFAULT 0`);
      await db.execute(sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true`);
      await db.execute(sql`ALTER TABLE brands ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true`);
      await db.execute(sql`INSERT INTO brands (name, slug, image, description, position)
        SELECT title, handle, coalesce(image, ''), description, position FROM collections WHERE is_brand = true
        ON CONFLICT (slug) DO NOTHING`);
    })().catch((e) => { ready = null; throw e; });
  }
  return ready;
}

export async function rows(query: any): Promise<any[]> {
  await ensureExtra();
  const r: any = await db.execute(query);
  return r.rows ?? r;
}

export async function getTexts(): Promise<Record<string, string>> {
  const list = await rows(sql`SELECT key, value FROM site_texts`);
  return Object.fromEntries(list.map((r: any) => [r.key, r.value]));
}
