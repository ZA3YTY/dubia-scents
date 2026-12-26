import { readFile } from "node:fs/promises";
import path from "node:path";
import { count, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { collectionProducts, collections, orderItems, products, type NewProduct, type Pyramid } from "@/db/schema";

type CatalogProduct = {
  slug: string; name: string; brand: string; brandHandle: string; description: string; price: number; compareAt: number | null;
  images: string[]; available: boolean; gender: string; category: string; size: string; pyramid: Pyramid; notes: string[];
  collections: string[]; bestseller: boolean; isNew: boolean; isDeal: boolean; createdAt: string;
};
type CatalogCollection = { handle: string; title: string; description: string; image: string | null; isBrand: boolean; position: number; productHandles: string[] };

const familyText: Record<string, string> = {
  oriental: "تركيبة شرقية دافئة غنية بالحضور",
  woody: "تركيبة خشبية فاخرة عميقة الأثر",
  floral: "باقة زهرية راقية بلمسة ناعمة",
  fresh: "تركيبة منعشة نظيفة مليئة بالحيوية",
};
const genderText: Record<string, string> = { men: "للرجال", women: "للنساء", unisex: "للجنسين" };

export function describe(item: { name: string; brand: string; category: string; gender: string; notes: string[]; size: string }) {
  const [top, heart, base] = item.notes;
  return `${item.name} من ${item.brand} — ${familyText[item.category] ?? "تركيبة مميزة"} ${genderText[item.gender] ?? ""}.${top ? ` يفتتح بنفحات من ${top}${heart ? `، ثم يتفتح قلبه على ${heart}` : ""}${base ? `، ليستقر على قاعدة من ${base}` : ""}.` : ""} الحجم: ${item.size}. منتج أصلي 100٪.`;
}

function hashNumber(value: string, min: number, max: number) {
  let hash = 0;
  for (const char of value) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return min + (hash % (max - min + 1));
}

const PLACEHOLDER = "/images/brand/logo-mark.jpg";
let seedPromise: Promise<void> | null = null;

async function seed() {
  const [existing] = await db.select({ value: count() }).from(collections);
  if (Number(existing?.value ?? 0) > 0) return;

  const file = await readFile(path.join(process.cwd(),"static-src", "data", "catalog.json"), "utf8");
  const catalog = JSON.parse(file) as { products: CatalogProduct[]; collections: CatalogCollection[] };

  await db.transaction(async (tx) => {
    // Replace any earlier demo catalog while keeping order history (items are detached).
    await tx.update(orderItems).set({ productId: null }).where(isNotNull(orderItems.productId));
    await tx.delete(products);

    const rows: NewProduct[] = catalog.products.map((item) => ({
      slug: item.slug,
      name: item.name,
      nameEn: item.brand,
      brand: item.brand,
      brandHandle: item.brandHandle,
      description: item.description || describe(item),
      category: item.category,
      gender: item.gender,
      price: item.price,
      compareAt: item.compareAt,
      image: item.images[0] ?? PLACEHOLDER,
      secondaryImage: item.images[1] ?? null,
      images: item.images.length ? item.images : [PLACEHOLDER],
      notes: item.notes,
      pyramid: item.pyramid,
      collections: item.collections,
      size: item.size,
      stock: item.available ? hashNumber(item.slug, 8, 40) : 0,
      rating: (4.5 + hashNumber(item.slug + "r", 0, 5) / 10).toFixed(1),
      reviews: hashNumber(item.slug + "v", 6, 240),
      featured: item.bestseller,
      bestseller: item.bestseller,
      isNew: item.isNew,
      isDeal: item.isDeal,
      createdAt: new Date(item.createdAt),
    }));

    const idBySlug = new Map<string, number>();
    for (let i = 0; i < rows.length; i += 200) {
      const inserted = await tx.insert(products).values(rows.slice(i, i + 200)).onConflictDoNothing().returning({ id: products.id, slug: products.slug });
      inserted.forEach((row) => idBySlug.set(row.slug, row.id));
    }

    await tx.insert(collections).values(catalog.collections.map(({ handle, title, description, image, isBrand, position }) => ({ handle, title, description, image, isBrand, position })));

    const links = catalog.collections.flatMap((collection) => collection.productHandles
      .map((handle, position) => ({ collectionHandle: collection.handle, productId: idBySlug.get(handle), position }))
      .filter((link): link is { collectionHandle: string; productId: number; position: number } => typeof link.productId === "number"));
    for (let i = 0; i < links.length; i += 1000) {
      await tx.insert(collectionProducts).values(links.slice(i, i + 1000)).onConflictDoNothing();
    }
  });
  await db.execute(sql`analyze products`);
}

export function ensureSeed() {
  if (!seedPromise) {
    seedPromise = seed().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}
