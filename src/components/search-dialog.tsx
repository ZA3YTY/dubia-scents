"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/db/schema";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/format";

export function SearchDialog() {
  const { searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", onKey);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 100);
    return () => { window.removeEventListener("keydown", onKey); window.clearTimeout(timer); };
  }, [searchOpen, setSearchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/products?q=${encodeURIComponent(query)}&limit=8${query ? "" : "&collection=best-sellers"}`, { signal: controller.signal });
        const data = await response.json();
        setResults(data.products || []);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") setResults([]);
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }, 220);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm sm:p-8" role="dialog" aria-modal="true" aria-label="البحث في العطور">
      <button className="fixed inset-0 cursor-default" onClick={() => setSearchOpen(false)} aria-label="إغلاق البحث" />
      <div className="scale-in relative mx-auto mt-[5vh] w-full max-w-3xl bg-paper shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-7">
          <Search className="shrink-0 text-gold" size={22} />
          <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث عن عطر أو ماركة… مثال: Khamrah، Lattafa" className="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none placeholder:text-ink/35" aria-label="كلمة البحث" />
          {loading ? <LoaderCircle className="animate-spin text-gold" size={20} /> : <button onClick={() => setSearchOpen(false)} className="grid size-9 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق"><X size={20} /></button>}
        </div>
        <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-7">
          <div className="mb-4 flex items-center justify-between"><p className="eyebrow text-ink/45">{query ? `نتائج البحث عن «${query}»` : "الأكثر بحثًا"}</p><span className="font-latin text-[10px] text-ink/35">{results.length} RESULTS</span></div>
          {results.length > 0 ? (
            <div className="divide-y divide-line">
              {results.slice(0, 8).map((product) => (
                <Link key={product.id} href={`/product/${product.slug}`} onClick={() => setSearchOpen(false)} className="group flex items-center gap-4 py-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-ivory"><Image src={product.image} alt={product.name} fill sizes="64px" className="object-cover transition duration-500 group-hover:scale-105" /></div>
                  <div className="min-w-0 flex-1"><p className="font-brand text-[10px] text-gold">{product.brand}</p><h3 className="truncate text-base font-semibold group-hover:text-gold" dir="ltr">{product.name}</h3><p className="mt-2 truncate text-xs text-ink/55" dir="ltr">{product.notes.slice(0, 4).join(" · ") || product.size}</p></div>
                  <div className="text-left"><p className="whitespace-nowrap text-sm font-semibold">{formatPrice(product.price)}</p><ArrowLeft className="mr-auto mt-2 text-gold transition-transform group-hover:-translate-x-1" size={16} /></div>
                </Link>
              ))}
            </div>
          ) : !loading ? (
            <div className="py-12 text-center"><p className="font-display text-2xl">لم نجد هذه الرائحة بعد</p><p className="mt-2 text-sm text-ink/50">جرّب كلمة أخرى مثل «مسك» أو «منعش».</p><Link href={`/collections/all?q=${encodeURIComponent(query)}`} onClick={() => setSearchOpen(false)} className="btn-outline mt-6">تصفح كل العطور</Link></div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
