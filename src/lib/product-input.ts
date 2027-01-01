import type { NewProduct } from "@/db/schema";

export type ProductInput = Partial<{
  name: string;
  brand: string;
  slug: string;
  description: string;
  category: string;
  gender: string;
  size: string;
  price: number | string;
  compareAt: number | string | null;
  stock: number | string;
  image: string;
  secondaryImage: string | null;
  notes: string[] | string;
  featured: boolean;
  bestseller: boolean;
  isNew: boolean;
  isDeal: boolean;
  active: boolean;
}>;

const categories = ["oriental", "woody", "floral", "fresh"];
const genders = ["men", "women", "unisex"];

export function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 150) || `product-${Date.now()}`
  );
}

export function parseProductInput(
  input: ProductInput,
  partial = false
): { data?: Partial<NewProduct>; error?: string } {
  const data: Partial<NewProduct> = {};
  const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

  if (!partial || input.name !== undefined) {
    const name = str(input.name);
    if (name.length < 2) return { error: "اسم المنتج مطلوب" };
    data.name = name;
  }

  if (!partial || input.brand !== undefined) {
    const brand = str(input.brand).toUpperCase();
    if (brand.length < 2) return { error: "الماركة مطلوبة" };
    data.brand = brand;
    data.nameEn = brand;
  }

  if (!partial || input.price !== undefined) {
    const price = Math.round(Number(input.price));
    if (!Number.isFinite(price) || price <= 0) return { error: "السعر غير صالح" };
    data.price = price;
  }

  if (input.compareAt !== undefined) {
    const raw =
      input.compareAt === null || input.compareAt === ""
        ? null
        : Math.round(Number(input.compareAt));
    if (raw !== null && (!Number.isFinite(raw) || raw <= 0))
      return { error: "السعر قبل الخصم غير صالح" };
    data.compareAt = raw;
  }

  if (!partial || input.stock !== undefined) {
    const stock = Math.round(Number(input.stock ?? 0));
    if (!Number.isFinite(stock) || stock < 0) return { error: "المخزون غير صالح" };
    data.stock = stock;
  }

  if (!partial || input.image !== undefined) {
    const image = str(input.image);
    if (!/^(https:\/\/|\/|data:image\/)/.test(image))
      return { error: "اختار صورة للمنتج أو الصق رابط صورة صحيح" };
    data.image = image;
  }

  if (input.secondaryImage !== undefined) {
    const image = str(input.secondaryImage);
    if (image && !/^(https:\/\/|\/|data:image\/)/.test(image))
      return { error: "الصورة الثانية غير صالحة" };
    data.secondaryImage = image || null;
  }

  if (!partial || input.category !== undefined)
    data.category = categories.includes(str(input.category)) ? str(input.category) : "oriental";

  if (!partial || input.gender !== undefined)
    data.gender = genders.includes(str(input.gender)) ? str(input.gender) : "unisex";

  if (!partial || input.size !== undefined) data.size = str(input.size) || "100 مل";

  if (input.notes !== undefined) {
    const notes = Array.isArray(input.notes)
      ? input.notes
      : String(input.notes).split(/[,،\n]/);
    data.notes = notes.map((note) => note.trim()).filter(Boolean).slice(0, 8);
  }

  if (input.description !== undefined) data.description = str(input.description);

  for (const flag of ["featured", "bestseller", "isNew", "isDeal", "active"] as const) {
    if (input[flag] !== undefined) data[flag] = Boolean(input[flag]);
  }

  return { data };
}
