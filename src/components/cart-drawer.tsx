"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const { items, count, subtotal, cartOpen, setCartOpen, updateQuantity, removeItem, clearCart } = useStore();
  if (!cartOpen) return null;
  const shipping = subtotal >= 1500 || subtotal === 0 ? 0 : 60;
  const remaining = Math.max(0, 1500 - subtotal);

  return (
    <div className="fixed inset-0 z-[70]">
      <button className="fade-in absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={() => setCartOpen(false)} aria-label="إغلاق السلة" />
      <aside className="slide-in absolute bottom-0 left-0 top-0 flex w-full max-w-[440px] flex-col bg-paper shadow-2xl" role="dialog" aria-modal="true" aria-label="سلة التسوق">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div><h2 className="font-display text-2xl font-semibold">سلة التسوق</h2><p className="mt-1 text-xs text-ink/50">{count} {count === 1 ? "قطعة" : "قطع"} مختارة</p></div>
          <button onClick={() => setCartOpen(false)} className="grid size-10 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق"><X size={21} /></button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="grid size-20 place-items-center rounded-full bg-ivory text-gold"><ShoppingBag size={30} strokeWidth={1.4} /></div>
            <h3 className="font-display mt-6 text-2xl">سلتك تنتظر عطرك المميز</h3>
            <p className="mt-3 text-sm leading-6 text-ink/55">اكتشف مجموعتنا واختر الرائحة التي تشبهك.</p>
            <Link href="/collections/all" onClick={() => setCartOpen(false)} className="btn-primary mt-7">تسوّق العطور <ArrowLeft size={17} /></Link>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-ivory/60 px-6 py-4">
              <p className="text-xs">{remaining > 0 ? <>أضف <strong>{formatPrice(remaining)}</strong> للحصول على شحن مجاني</> : <strong className="text-forest">رائع! حصلت على شحن مجاني</strong>}</p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gold transition-all" style={{ width: `${Math.min(100, subtotal / 1500 * 100)}%` }} /></div>
            </div>
            <div className="thin-scroll flex-1 overflow-y-auto px-6">
              {items.map((item) => (
                <div key={`${item.productId}-${item.size}`} className="flex gap-4 border-b border-line py-5">
                  <Link href={`/product/${item.slug}`} onClick={() => setCartOpen(false)} className="relative h-28 w-24 shrink-0 overflow-hidden bg-ivory">
                    <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div><Link href={`/product/${item.slug}`} onClick={() => setCartOpen(false)} className="font-display text-lg font-semibold hover:text-gold">{item.name}</Link><p className="font-latin mt-0.5 text-[10px] tracking-wider text-ink/45">{item.nameEn}</p></div>
                      <button onClick={() => removeItem(item.productId, item.size)} className="p-1 text-ink/40 hover:text-red-700" aria-label={`حذف ${item.name}`}><Trash2 size={15} /></button>
                    </div>
                    <p className="mt-2 text-[11px] text-ink/50">{item.size}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-line">
                        <button onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)} disabled={item.quantity <= 1} className="grid size-8 place-items-center disabled:opacity-30" aria-label="تقليل الكمية"><Minus size={13} /></button>
                        <span className="w-7 text-center font-latin text-xs">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)} disabled={item.quantity >= 10} className="grid size-8 place-items-center disabled:opacity-30" aria-label="زيادة الكمية"><Plus size={13} /></button>
                      </div>
                      <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </div>
              ))}
              <button onClick={clearCart} className="my-4 text-xs text-ink/45 underline underline-offset-4 hover:text-red-700">إفراغ السلة</button>
            </div>
            <div className="border-t border-line bg-white/45 p-6">
              <div className="space-y-2 text-sm"><div className="flex justify-between"><span className="text-ink/55">المجموع الفرعي</span><span>{formatPrice(subtotal)}</span></div><div className="flex justify-between"><span className="text-ink/55">الشحن</span><span>{shipping === 0 ? "مجاني" : formatPrice(shipping)}</span></div></div>
              <div className="my-4 flex justify-between border-t border-line pt-4 text-base font-semibold"><span>الإجمالي</span><span>{formatPrice(subtotal + shipping)}</span></div>
              <Link href="/checkout" onClick={() => setCartOpen(false)} className="btn-primary w-full">إتمام الطلب <ArrowLeft size={17} /></Link>
              <p className="mt-3 text-center text-[10px] text-ink/45">الدفع عند الاستلام متاح · تغليف آمن ومجاني</p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
