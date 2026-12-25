"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/db/schema";
import { cn } from "@/lib/utils";

export function ProductGallery({ product }: { product: Product }) {
  const images = Array.from(new Set([product.image, ...(product.images ?? []), product.secondaryImage].filter(Boolean))) as string[];
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const go = (delta: number) => setActive((current) => (current + delta + images.length) % images.length);

  return (
    <div className={cn("grid gap-3", images.length > 1 && "sm:grid-cols-[84px_1fr]")}>
      {images.length > 1 && (
        <div className="no-scrollbar order-2 flex gap-2.5 overflow-x-auto sm:order-1 sm:max-h-[560px] sm:flex-col sm:overflow-y-auto">
          {images.map((image, index) => <button key={image} onClick={() => setActive(index)} className={cn("relative size-20 shrink-0 overflow-hidden border-2 bg-white transition", active === index ? "border-gold" : "border-line opacity-70 hover:opacity-100")} aria-label={`صورة ${index + 1} من ${product.name}`}><Image src={image} alt="" fill sizes="80px" className="object-contain p-1" /></button>)}
        </div>
      )}
      <div
        className="group relative order-1 aspect-square cursor-zoom-in overflow-hidden border border-line bg-white sm:order-2"
        onMouseMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setZoom({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 }); }}
        onMouseLeave={() => setZoom(null)}
      >
        <Image key={images[active]} src={images[active]} alt={`${product.name} - ${product.brand}`} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="fade-in object-contain p-4 transition-transform duration-200" style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
        {images.length > 1 && <>
          <button onClick={() => go(1)} className="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 shadow transition hover:bg-gold hover:text-white" aria-label="الصورة التالية"><ChevronLeft size={18} /></button>
          <button onClick={() => go(-1)} className="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 shadow transition hover:bg-gold hover:text-white" aria-label="الصورة السابقة"><ChevronRight size={18} /></button>
          <span className="absolute bottom-3 left-3 bg-paper/90 px-2.5 py-1 font-latin text-[10px]" dir="ltr">{active + 1} / {images.length}</span>
        </>}
        <span className="font-brand absolute bottom-3 right-3 bg-paper/90 px-3 py-1.5 text-[9px] text-gold">DUBAI SCENTS · ORIGINAL</span>
      </div>
    </div>
  );
}
