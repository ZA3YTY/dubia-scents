"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import type { Product } from "@/db/schema";
import { useStore } from "@/components/store-provider";
import { ProductCard } from "@/components/product-card";

export function WishlistView() {
  const { wishlist, hydrated } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!hydrated) return;
    if (!wishlist.length) { Promise.resolve().then(() => { setProducts([]); setLoading(false); }); return; }
    fetch(`/api/products?ids=${wishlist.join(",")}&limit=200`).then((response) => response.json()).then((data) => setProducts(data.products || [])).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [hydrated, wishlist]);
  const visible = products.filter((product) => wishlist.includes(product.id));

  return (
    <div className="container-ds min-h-[65vh] py-12 md:py-16">
      <div className="border-b border-line pb-8"><p className="eyebrow text-gold">مختاراتك الخاصة</p><h1 className="font-display mt-3 text-4xl font-semibold md:text-5xl">عطورك المفضلة</h1><p className="mt-3 text-sm text-ink/50">كل ما أحببته في مكان واحد، محفوظ على هذا الجهاز.</p></div>
      {!hydrated || loading ? <div className="grid min-h-72 place-items-center"><LoaderCircle className="animate-spin text-gold" size={28} /></div> : visible.length ? <><p className="my-7 text-xs text-ink/45">{visible.length} عطر في قائمتك</p><div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">{visible.map((product) => <ProductCard key={product.id} product={product} />)}</div></> : <div className="grid min-h-80 place-items-center py-14 text-center"><div><span className="mx-auto grid size-20 place-items-center rounded-full bg-paper text-gold"><Heart size={30} strokeWidth={1.3} /></span><h2 className="font-display mt-6 text-3xl font-semibold">قائمتك ما زالت تنتظر لمستك</h2><p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink/50">اضغط على القلب بجانب أي عطر يعجبك ليظهر هنا وتعود إليه بسهولة.</p><Link href="/collections/all" className="btn-primary mt-7">اكتشف العطور</Link></div></div>}
    </div>
  );
}
