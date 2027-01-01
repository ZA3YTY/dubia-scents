import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, PackageSearch } from "lucide-react";
import { getBrandOptions, getProducts } from "@/db/queries";
import type { Collection } from "@/db/schema";
import { categoryLabels, genderLabels, titleCase } from "@/lib/format";
import { ProductCard } from "@/components/product-card";
import { MobileFilterButton, ShopControls, SortSelect, type ShopFilterValues } from "@/components/shop-controls";

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] || "" : value || "";

export const collectionTitlesAr: Record<string, string> = {
  all: "كل المنتجات",
  men: "عطور رجالي",
  women: "عطور حريمي",
  unisex: "عطور للجنسين",
  "new-in": "وصل حديثًا",
  "best-sellers": "الأكثر مبيعًا",
  "insane-deals": "عروض مجنونة 🔥",
  sale: "التخفيضات",
  bundles: "البكجات والهدايا",
  incense: "البخور",
};

export async function CollectionView({
  collection,
  handle,
  searchParams,
}: {
  collection: Collection | null;
  handle: string;
  searchParams: SearchParams;
}) {
  const values: ShopFilterValues = {
    q: first(searchParams.q),
    category: first(searchParams.category),
    gender: first(searchParams.gender),
    brand: first(searchParams.brand),
    maxPrice: first(searchParams.maxPrice),
    sort: first(searchParams.sort) || "featured",
    deals: first(searchParams.deals),
    stock: first(searchParams.stock),
  };

  const page = Math.max(1, Number(first(searchParams.page)) || 1);
  const isBrand = Boolean((collection as any)?.isBrand);

  const filters = {
    collection: isBrand ? undefined : handle,
    q: values.q,
    category: values.category,
    gender: values.gender,
    brand: isBrand ? handle : values.brand,
    maxPrice: values.maxPrice ? Number(values.maxPrice) : undefined,
    sort: values.sort,
    deals: Boolean(values.deals),
    inStock: Boolean(values.stock),
  };

  const [result, brandOptions] = await Promise.all([
    getProducts({ ...filters, page, pageSize: 24 }),
    getBrandOptions(filters),
  ]);

  const title = collectionTitlesAr[handle] ?? titleCase(collection?.title ?? handle);
  const basePath = `/collections/${handle}`;

  const chips: Array<[string, string]> = [];
  if (values.q) chips.push(["q", `بحث: ${values.q}`]);
  if (!isBrand && values.brand)
    chips.push(["brand", titleCase(brandOptions.find((b) => b.handle === values.brand)?.title ?? values.brand)]);
  if (values.deals) chips.push(["deals", "العروض"]);
  if (values.stock) chips.push(["stock", "المتوفر"]);
  if (values.category) chips.push(["category", categoryLabels[values.category]]);
  if (values.gender) chips.push(["gender", genderLabels[values.gender]]);
  if (values.maxPrice) chips.push(["maxPrice", `حتى ${values.maxPrice} ج.م`]);

  const linkWith = (overrides: Record<string, string>) => {
    const params = new URLSearchParams();
    Object.entries({ ...values, page: String(page), ...overrides }).forEach(([key, value]) => {
      if (value && !(key === "sort" && value === "featured") && !(key === "page" && value === "1"))
        params.set(key, value);
    });
    return `${basePath}${params.size ? `?${params.toString()}` : ""}`;
  };

  return (
    <>
      <section className="marble-bg border-b border-line">
        <div className="container-ds py-9 md:py-11">
          <div className="flex items-center gap-2 text-[11px] text-ink/45">
            <Link href="/" className="hover:text-gold">الرئيسية</Link>
            <ChevronLeft size={12} />
            {isBrand && (
              <>
                <Link href="/brands" className="hover:text-gold">الماركات</Link>
                <ChevronLeft size={12} />
              </>
            )}
            <span className="text-ink/70" dir="auto">{title}</span>
          </div>

          <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div className="flex items-center gap-5">
              {isBrand && collection?.image && (
                <span className="relative hidden h-20 w-32 shrink-0 border border-line bg-white sm:block">
                  <Image src={collection.image} alt={collection.title} fill sizes="128px" className="object-contain p-2" />
                </span>
              )}
              <div>
                <p className="font-brand text-[11px] text-gold">
                  {isBrand ? "BRAND" : "COLLECTION"} · {collection?.title ?? handle.toUpperCase()}
                </p>
                <h1 className="font-display mt-2 text-3xl font-semibold md:text-5xl" dir="auto">{title}</h1>
                {collection?.description && (
                  <p className="mt-3 max-w-2xl text-sm font-light leading-7 text-ink/60">{collection.description}</p>
                )}
              </div>
            </div>
            <p className="shrink-0 text-xs text-ink/45">
              <span className="font-latin text-lg font-bold text-forest">{result.total}</span> منتج
            </p>
          </div>
        </div>
      </section>

      <div className="container-ds grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="thin-scroll sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pl-2">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-sm font-semibold">تصفية النتائج</h2>
              {chips.length > 0 && (
                <Link href={basePath} className="text-[10px] text-gold underline underline-offset-4">مسح الكل</Link>
              )}
            </div>
            <ShopControls key={values.q} values={values} brands={brandOptions} hideBrand={isBrand} />
          </div>
        </aside>

        <div>
          <div className="mb-6 flex items-center justify-between gap-3 border-b border-line pb-5">
            <MobileFilterButton values={values} brands={brandOptions} hideBrand={isBrand} />
            <p className="hidden text-xs text-ink/45 lg:block">
              عرض {result.items.length ? (page - 1) * result.pageSize + 1 : 0}–
              {(page - 1) * result.pageSize + result.items.length} من {result.total}
            </p>
            <SortSelect value={values.sort} />
          </div>

          {chips.length > 0 && (
            <div className="mb-6 flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-ink/45">التصفية النشطة:</span>
              {chips.map(([param, label]) => (
                <Link key={param} href={linkWith({ [param]: "", page: "1" })} className="border border-line bg-paper px-3 py-1.5 text-[11px] hover:border-gold" dir="auto">
                  {label} ×
                </Link>
              ))}
              <Link href={basePath} className="mr-2 text-[11px] text-gold underline underline-offset-4">مسح الكل</Link>
            </div>
          )}

          {result.items.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">
                {result.items.map((product, index) => (
                  <ProductCard key={product.id} product={product} priority={index < 4} />
                ))}
              </div>
              {result.pages > 1 && (
                <Pagination page={page} pages={result.pages} linkFor={(p) => linkWith({ page: String(p) })} />
              )}
            </>
          ) : (
            <div className="grid min-h-[420px] place-items-center border border-dashed border-line bg-paper/50 p-8 text-center">
              <div>
                <PackageSearch className="mx-auto text-gold" size={45} strokeWidth={1.2} />
                <h2 className="font-display mt-5 text-3xl font-semibold">لا توجد منتجات مطابقة</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink/50">
                  جرّب إزالة بعض عوامل التصفية، أو راسلنا على واتساب وسنوفر لك العطر الذي تبحث عنه.
                </p>
                <Link href="/collections/all" className="btn-primary mt-6">
                  كل المنتجات <ArrowLeft size={16} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function Pagination({
  page,
  pages,
  linkFor,
}: {
  page: number;
  pages: number;
  linkFor: (page: number) => string;
}) {
  const numbers = Array.from(new Set([1, page - 2, page - 1, page, page + 1, page + 2, pages]))
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);

  return (
    <nav className="mt-12 flex flex-wrap items-center justify-center gap-1.5" aria-label="الصفحات">
      {page > 1 && (
        <Link href={linkFor(page - 1)} className="grid size-10 place-items-center border border-line bg-paper hover:border-gold" aria-label="السابق">
          <ChevronRight size={16} />
        </Link>
      )}
      {numbers.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - numbers[i - 1] > 1 && <span className="px-1 text-ink/35">…</span>}
          <Link
            href={linkFor(n)}
            className={`grid size-10 place-items-center border font-latin text-sm ${n === page ? "border-forest bg-forest text-white" : "border-line bg-paper hover:border-gold"}`}
            aria-current={n === page ? "page" : undefined}
          >
            {n}
          </Link>
        </span>
      ))}
      {page < pages && (
        <Link href={linkFor(page + 1)} className="grid size-10 place-items-center border border-line bg-paper hover:border-gold" aria-label="التالي">
          <ChevronLeft size={16} />
        </Link>
      )}
    </nav>
  );
}
