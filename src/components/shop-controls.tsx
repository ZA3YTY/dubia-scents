"use client";

import { FormEvent, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Flame, PackageCheck, Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { titleCase } from "@/lib/format";

export type ShopFilterValues = { q: string; category: string; gender: string; brand: string; maxPrice: string; sort: string; deals: string; stock: string };
export type BrandOption = { handle: string; title: string; total: number };

const categories = [{ value: "all", label: "كل العائلات" }, { value: "oriental", label: "شرقي / جورماند" }, { value: "woody", label: "خشبي / عود" }, { value: "floral", label: "زهري" }, { value: "fresh", label: "منعش" }];
const genders = [{ value: "all", label: "الكل" }, { value: "women", label: "حريمي" }, { value: "men", label: "رجالي" }, { value: "unisex", label: "للجنسين" }];
const prices = [{ value: "", label: "كل الأسعار" }, { value: "1000", label: "حتى ١٬٠٠٠ ج.م" }, { value: "1500", label: "حتى ١٬٥٠٠ ج.م" }, { value: "2000", label: "حتى ٢٬٠٠٠ ج.م" }, { value: "3000", label: "حتى ٣٬٠٠٠ ج.م" }, { value: "5000", label: "حتى ٥٬٠٠٠ ج.م" }];

function useParamUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  return (key: string, value: string) => {
    const params = new URLSearchParams(window.location.search);
    if (!value || value === "all") params.delete(key); else params.set(key, value);
    params.delete("page");
    router.push(`${pathname}${params.size ? `?${params.toString()}` : ""}`);
  };
}

export function ShopControls({ values, brands, hideBrand = false, mobile = false, onClose }: { values: ShopFilterValues; brands: BrandOption[]; hideBrand?: boolean; mobile?: boolean; onClose?: () => void }) {
  const setParam = useParamUpdater();
  const [query, setQuery] = useState(values.q);
  const [brandSearch, setBrandSearch] = useState("");
  const [showAllBrands, setShowAllBrands] = useState(false);
  const filteredBrands = brands.filter((item) => item.title.toLowerCase().includes(brandSearch.toLowerCase()));
  const visibleBrands = showAllBrands || brandSearch ? filteredBrands : filteredBrands.slice(0, 10);

  function update(key: string, value: string) {
    setParam(key, value);
    if (mobile) onClose?.();
  }
  function submit(event: FormEvent) { event.preventDefault(); update("q", query.trim()); }

  return (
    <div className={cn(mobile && "flex h-full flex-col bg-paper")}>
      {mobile && <div className="flex items-center justify-between border-b border-line p-5"><h2 className="font-display text-2xl font-semibold">تصفية النتائج</h2><button onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق"><X size={20} /></button></div>}
      <div className={cn("space-y-5", mobile ? "flex-1 overflow-y-auto p-5" : "")}>
        <form onSubmit={submit} className="relative"><Search className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/35" size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} className="field py-2.5 pr-10 text-xs" placeholder="ابحث في هذا القسم…" aria-label="بحث" /><button className="sr-only" type="submit">بحث</button></form>
        <div className="grid gap-2">
          <ToggleButton active={Boolean(values.deals)} onClick={() => update("deals", values.deals ? "" : "1")} icon={<Flame size={15} />} label="العروض والخصومات فقط" />
          <ToggleButton active={Boolean(values.stock)} onClick={() => update("stock", values.stock ? "" : "1")} icon={<PackageCheck size={15} />} label="المتوفر فقط" />
        </div>
        {!hideBrand && brands.length > 1 && (
          <FilterGroup title={`الماركة (${brands.length})`}>
            {brands.length > 10 && <input value={brandSearch} onChange={(e) => setBrandSearch(e.target.value)} className="field mb-2 py-2 text-[11px]" placeholder="ابحث عن ماركة…" />}
            <FilterButton active={!values.brand} onClick={() => update("brand", "")} label="كل الماركات" />
            {visibleBrands.map((item) => <FilterButton key={item.handle} active={values.brand === item.handle} onClick={() => update("brand", item.handle)} label={titleCase(item.title)} count={item.total} />)}
            {!brandSearch && filteredBrands.length > 10 && <button onClick={() => setShowAllBrands(!showAllBrands)} className="mt-1 px-2 text-[11px] font-semibold text-gold underline underline-offset-4">{showAllBrands ? "عرض أقل" : `عرض كل الماركات`}</button>}
          </FilterGroup>
        )}
        <FilterGroup title="النوع">
          <div className="grid grid-cols-2 gap-2">{genders.map((item) => <button key={item.value} onClick={() => update("gender", item.value)} className={cn("border px-2 py-2 text-[11px] transition", (values.gender === item.value || (!values.gender && item.value === "all")) ? "border-forest bg-forest text-white" : "border-line hover:border-gold")}>{item.label}</button>)}</div>
        </FilterGroup>
        <FilterGroup title="عائلة العطر">
          {categories.map((item) => <FilterButton key={item.value} active={values.category === item.value || (!values.category && item.value === "all")} onClick={() => update("category", item.value)} label={item.label} />)}
        </FilterGroup>
        <FilterGroup title="الميزانية">
          {prices.map((item) => <FilterButton key={item.label} active={values.maxPrice === item.value} onClick={() => update("maxPrice", item.value)} label={item.label} />)}
        </FilterGroup>
      </div>
      {mobile && <div className="border-t border-line p-5"><button onClick={onClose} className="btn-primary w-full">عرض النتائج</button></div>}
    </div>
  );
}

function ToggleButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return <button onClick={onClick} className={cn("flex w-full items-center justify-between border px-3 py-2.5 text-xs font-semibold transition", active ? "border-gold bg-copper text-white" : "border-gold/40 text-gold hover:bg-gold/5")}><span className="flex items-center gap-2">{icon} {label}</span>{active && <Check size={14} />}</button>;
}
function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="border-b border-line pb-5"><h3 className="mb-3 text-xs font-semibold">{title}</h3><div className="space-y-0.5">{children}</div></div>;
}
function FilterButton({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return <button onClick={onClick} className={cn("flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-right text-xs transition", active ? "bg-ivory font-semibold text-forest" : "text-ink/60 hover:bg-ivory/60 hover:text-ink")}><span dir="auto">{label}</span><span className="flex items-center gap-1.5">{count !== undefined && <span className="text-[10px] text-ink/35">{count}</span>}{active && <Check size={13} className="text-gold" />}</span></button>;
}

export function SortSelect({ value }: { value: string }) {
  const setParam = useParamUpdater();
  return <label className="relative flex items-center gap-2 text-xs text-ink/50"><span className="hidden sm:inline">ترتيب حسب:</span><select value={value} onChange={(e) => setParam("sort", e.target.value === "featured" ? "" : e.target.value)} className="appearance-none border border-line bg-paper py-2.5 pl-8 pr-3 text-xs font-medium text-ink outline-none"><option value="featured">المميزة</option><option value="newest">الأحدث</option><option value="discount">أكبر خصم</option><option value="price-asc">السعر: الأقل أولًا</option><option value="price-desc">السعر: الأعلى أولًا</option><option value="rating">الأعلى تقييمًا</option><option value="name">أبجديًا A–Z</option></select><ChevronDown className="pointer-events-none absolute left-2 text-ink/45" size={14} /></label>;
}

export function MobileFilterButton({ values, brands, hideBrand = false }: { values: ShopFilterValues; brands: BrandOption[]; hideBrand?: boolean }) {
  const [open, setOpen] = useState(false);
  const activeCount = [values.category, values.gender, values.brand, values.maxPrice, values.q, values.deals, values.stock].filter(Boolean).length;
  return <>
    <button onClick={() => setOpen(true)} className="flex items-center gap-2 border border-line bg-paper px-4 py-2.5 text-xs lg:hidden"><SlidersHorizontal size={15} /> تصفية {activeCount > 0 && <span className="grid size-4 place-items-center rounded-full bg-gold font-latin text-[9px] text-white">{activeCount}</span>}</button>
    {open && <div className="fixed inset-0 z-[60] lg:hidden"><button className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-label="إغلاق التصفية" /><aside className="slide-in absolute bottom-0 left-0 top-0 w-[88%] max-w-sm shadow-2xl"><ShopControls key={values.q} values={values} brands={brands} hideBrand={hideBrand} mobile onClose={() => setOpen(false)} /></aside></div>}
  </>;
}
