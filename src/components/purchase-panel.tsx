"use client";

import { Heart, Minus, Plus, ShoppingBag, Truck, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/db/schema";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buildProductMessage, whatsappLink } from "@/lib/brand";
import { WhatsAppIcon } from "@/components/social-icons";

export function PurchasePanel({ product }: { product: Product }) {
  const router = useRouter();
  const { addItem, wishlist, toggleWishlist, setCartOpen } = useStore();
  const [quantity, setQuantity] = useState(1);
  const liked = wishlist.includes(product.id);
  const discount = product.compareAt && product.compareAt > product.price ? product.compareAt - product.price : 0;
  const maxQty = Math.max(1, Math.min(10, product.stock));
  const cartItem = { productId: product.id, slug: product.slug, name: product.name, nameEn: product.brand, price: product.price, image: product.image, size: product.size };

  function buyNow() {
    addItem(cartItem, quantity);
    setCartOpen(false);
    router.push("/checkout");
  }

  return (
    <div className="mt-6 border-t border-line pt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3"><span className="text-3xl font-bold text-forest">{formatPrice(product.price)}</span>{discount > 0 && <span className="text-base text-ink/35 line-through">{formatPrice(product.compareAt!)}</span>}</div>
          {discount > 0 && <p className="mt-2 inline-block bg-copper px-3 py-1 text-xs font-semibold text-white">وفّرت {formatPrice(discount)}</p>}
        </div>
        <div className="text-left"><p className="text-[11px] text-ink/45">الحجم</p><p className="mt-1 border border-forest bg-forest px-4 py-2 text-xs font-semibold text-white">{product.size}</p></div>
      </div>
      <div className="mt-6 flex gap-3">
        <div className="flex h-[52px] shrink-0 items-center border border-line bg-paper"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} className="grid h-full w-10 place-items-center disabled:opacity-25" aria-label="تقليل الكمية"><Minus size={15} /></button><span className="w-8 text-center font-latin text-sm">{quantity}</span><button onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} disabled={quantity >= maxQty} className="grid h-full w-10 place-items-center disabled:opacity-25" aria-label="زيادة الكمية"><Plus size={15} /></button></div>
        <button onClick={() => addItem(cartItem, quantity)} disabled={product.stock === 0} className="btn-outline h-[52px] flex-1 disabled:cursor-not-allowed disabled:opacity-50"><ShoppingBag size={17} />{product.stock === 0 ? "نفد المخزون" : "أضف إلى السلة"}</button>
        <button onClick={() => toggleWishlist(product.id)} className={cn("grid h-[52px] w-[52px] shrink-0 place-items-center border transition", liked ? "border-red-200 bg-red-50 text-red-700" : "border-line bg-paper hover:border-gold hover:text-gold")} aria-label="إضافة إلى المفضلة"><Heart size={19} fill={liked ? "currentColor" : "none"} /></button>
      </div>
      <button onClick={buyNow} disabled={product.stock === 0} className="btn-primary mt-3 h-[52px] w-full disabled:opacity-50"><Zap size={17} /> اشترِ الآن</button>
      <button type="button" onClick={() => window.open(whatsappLink(buildProductMessage(product, product.size, quantity, product.price, window.location.origin)), "_blank", "noopener,noreferrer")} className="btn-primary btn-whatsapp mt-3 h-[52px] w-full"><WhatsAppIcon size={19} /> اطلب مباشرة عبر واتساب</button>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className={cn("flex items-center gap-1.5", product.stock > 0 ? "text-green-700" : "text-red-700")}><span className={cn("size-1.5 rounded-full", product.stock > 0 ? "bg-green-600" : "bg-red-600")} />{product.stock > 8 ? "متوفر في المخزون" : product.stock > 0 ? `متبقي ${product.stock} قطع فقط` : "غير متوفر حاليًا"}</span>
        <span className="flex items-center gap-1.5 text-ink/50"><Truck size={14} className="text-gold" />يصل خلال ٢–٤ أيام عمل</span>
      </div>
    </div>
  );
}
