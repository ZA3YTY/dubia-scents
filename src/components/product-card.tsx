"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Plus, Star } from "lucide-react";
import type { Product } from "@/db/schema";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addItem, wishlist, toggleWishlist } = useStore();
  const liked = wishlist.includes(product.id);
  const discount = product.compareAt && product.compareAt > product.price ? Math.round((1 - product.price / product.compareAt) * 100) : 0;

  function quickAdd() {
    addItem({
      productId: product.id, slug: product.slug, name: product.name, nameEn: product.brand,
      price: product.price, image: product.image, size: product.size,
    });
  }

  return (
    <article className="product-card group min-w-0">
      <div className="relative aspect-square overflow-hidden border border-line/70 bg-white">
        <Link href={`/product/${product.slug}`} className="absolute inset-0" aria-label={`عرض ${product.name}`}>
          <Image src={product.image} alt={`${product.name} - ${product.brand}`} fill priority={priority} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className={cn("image-zoom object-contain p-2", product.secondaryImage && "primary-image")} />
          {product.secondaryImage && <Image src={product.secondaryImage} alt="" fill sizes="(max-width: 640px) 50vw, 25vw" className="secondary-image image-zoom object-contain p-2" />}
        </Link>
        <div className="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-start gap-1.5">
          {discount > 0 && <span className="bg-copper px-2.5 py-1 text-[10px] font-semibold text-white">وفّر {discount}%</span>}
          {product.isNew && <span className="bg-forest px-2.5 py-1 text-[10px] font-medium text-white">جديد</span>}
          {product.stock === 0 ? <span className="bg-ink/80 px-2.5 py-1 text-[10px] font-medium text-white">نفدت الكمية</span> : product.stock <= 8 && <span className="bg-white/90 px-2.5 py-1 text-[10px] font-medium text-red-700">كمية محدودة</span>}
        </div>
        <button onClick={() => toggleWishlist(product.id)} className={cn("absolute left-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-paper/95 shadow-sm transition hover:scale-110", liked ? "text-red-700" : "text-ink/60 hover:text-gold")} aria-label={liked ? `إزالة ${product.name} من المفضلة` : `إضافة ${product.name} إلى المفضلة`}>
          <Heart size={17} fill={liked ? "currentColor" : "none"} strokeWidth={1.6} />
        </button>
        <button onClick={quickAdd} disabled={product.stock === 0} className="absolute bottom-0 right-0 left-0 flex h-11 translate-y-full items-center justify-center gap-2 bg-forest/95 text-xs font-medium text-white transition-transform duration-300 hover:bg-gold group-hover:translate-y-0 focus:translate-y-0 disabled:opacity-50 max-md:h-9 max-md:translate-y-0 max-md:bg-forest/90">
          <Plus size={15} /> {product.stock === 0 ? "نفد المخزون" : "أضف للسلة"}
        </button>
      </div>
      <div className="pt-3.5 text-center">
        <Link href={`/collections/${product.brandHandle}`} className="font-brand text-[10px] font-semibold text-gold hover:underline">{product.brand}</Link>
        <Link href={`/product/${product.slug}`}><h3 className="mt-1 line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug tracking-wide transition-colors hover:text-gold" dir="ltr">{product.name}</h3></Link>
        <div className="mt-1.5 flex items-center justify-center gap-1 text-[11px] text-ink/50"><Star size={12} className="fill-gold text-gold" /><span className="font-latin" dir="ltr">{Number(product.rating).toFixed(1)}</span><span>({product.reviews})</span><span className="mx-1 text-line">|</span><span>{product.size}</span></div>
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2">
          <span className="text-[15px] font-bold text-forest">{formatPrice(product.price)}</span>
          {discount > 0 && <span className="text-xs text-ink/35 line-through">{formatPrice(product.compareAt!)}</span>}
        </div>
      </div>
    </article>
  );
}
