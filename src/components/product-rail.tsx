"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { Product } from "@/db/schema";
import { ProductCard } from "@/components/product-card";

export function ProductRail({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth * 0.85, behavior: "smooth" });
  };
  return (
    <div className="group/rail relative">
      <div ref={ref} className="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-2 sm:gap-5">
        {products.map((product, index) => (
          <div key={product.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[19%]"><ProductCard product={product} priority={index < 2} /></div>
        ))}
      </div>
      <button onClick={() => scroll(1)} className="absolute -left-3 top-[38%] z-10 hidden size-10 place-items-center rounded-full border border-line bg-paper shadow-lg transition hover:bg-gold hover:text-white group-hover/rail:grid" aria-label="التالي"><ChevronLeft size={18} /></button>
      <button onClick={() => scroll(-1)} className="absolute -right-3 top-[38%] z-10 hidden size-10 place-items-center rounded-full border border-line bg-paper shadow-lg transition hover:bg-gold hover:text-white group-hover/rail:grid" aria-label="السابق"><ChevronRight size={18} /></button>
    </div>
  );
}
