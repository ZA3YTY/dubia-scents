"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { LoaderCircle, PackageCheck, Search, Truck } from "lucide-react";
import type { Order, orderItems } from "@/db/schema";
import { formatPrice, orderStatusLabels } from "@/lib/format";
import { BRAND, whatsappLink } from "@/lib/brand";

type TrackedOrder = Order & { items: Array<typeof orderItems.$inferSelect> };

export function OrderTracker() {
  const [id, setId] = useState("");
  const [phone, setPhone] = useState("");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function track(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setOrder(null);
    try {
      const response = await fetch(`/api/orders?id=${encodeURIComponent(id)}&phone=${encodeURIComponent(phone)}`);
      const data = await response.json();
      if (!response.ok) setError(data.message); else setOrder(data.order);
    } catch { setError("تعذر الاتصال، حاول مرة أخرى."); }
    finally { setLoading(false); }
  }

  return (
    <div className="container-ds max-w-4xl py-12 md:py-20">
      <div className="text-center"><span className="mx-auto grid size-16 place-items-center rounded-full bg-paper text-gold"><PackageCheck size={28} strokeWidth={1.4} /></span><p className="eyebrow mt-5 text-gold">نحن معك في كل خطوة</p><h1 className="font-display mt-3 text-4xl font-semibold md:text-5xl">تتبع طلبك</h1><p className="mx-auto mt-4 max-w-md text-sm font-light leading-7 text-ink/50">أدخل رقم الطلب الكامل ورقم الهاتف المستخدم عند الشراء لعرض حالة طلبك.</p></div>
      <form onSubmit={track} className="mx-auto mt-9 grid max-w-2xl gap-4 border border-line bg-paper p-6 sm:grid-cols-2 sm:p-8"><label className="text-xs font-medium">رقم الطلب<input required value={id} onChange={(e) => setId(e.target.value)} className="field mt-2 text-right font-latin" placeholder="الرقم القصير أو الكامل" dir="ltr" /></label><label className="text-xs font-medium">رقم الهاتف<input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="field mt-2 text-right" placeholder="01xxxxxxxxx" dir="ltr" /></label><button disabled={loading} className="btn-primary sm:col-span-2">{loading ? <LoaderCircle className="animate-spin" size={18} /> : <Search size={17} />}بحث عن الطلب</button>{error && <p className="border border-red-200 bg-red-50 p-3 text-center text-xs text-red-700 sm:col-span-2" role="alert">{error}</p>}</form>
      {order && <div className="scale-in mt-8 border border-line bg-paper p-6 sm:p-8"><div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5"><div><p className="text-[11px] text-ink/45">طلب رقم</p><p className="font-latin mt-1 text-sm font-semibold" dir="ltr">#{order.id.slice(0, 8).toUpperCase()}</p></div><span className={`px-4 py-2 text-xs font-semibold ${(orderStatusLabels[order.status] ?? orderStatusLabels.pending).className}`}>{(orderStatusLabels[order.status] ?? orderStatusLabels.pending).label}</span></div><div className="my-7 grid grid-cols-4">{["تم الاستلام", "تم التأكيد", "في الطريق", "تم التسليم"].map((label, index) => { const step = (orderStatusLabels[order.status] ?? orderStatusLabels.pending).step; return <div key={label} className="relative text-center">{index < 3 && <span className={`absolute right-1/2 top-4 h-px w-full ${index + 1 < step ? "bg-forest" : "bg-line"}`} />}<span className={`relative mx-auto grid size-8 place-items-center rounded-full text-[11px] ${index < step ? "bg-forest text-white" : "bg-line text-ink/40"}`}>{index + 1}</span><p className="mt-2 text-[10px] sm:text-xs">{label}</p></div>; })}</div><div className="space-y-3">{order.items.map((item) => <div key={item.id} className="flex justify-between border-b border-line/70 pb-3 text-sm"><span>{item.productName} <small className="text-ink/45">· {item.size} × {item.quantity}</small></span><span className="text-xs font-semibold">{formatPrice(item.price * item.quantity)}</span></div>)}</div><div className="mt-5 flex items-center justify-between"><span className="flex items-center gap-2 text-xs text-ink/50"><Truck size={17} className="text-gold" />التوصيل خلال ٢–٤ أيام عمل</span><Link href={`/orders/${order.id}`} className="text-xs font-semibold text-gold underline underline-offset-4">كل التفاصيل</Link></div></div>}
      <p className="mt-8 text-center text-xs leading-6 text-ink/45">تواجه مشكلة في طلبك؟ راسلنا على واتساب <a className="font-latin text-gold underline" dir="ltr" target="_blank" rel="noopener noreferrer" href={whatsappLink("مرحبًا Dubai Scents، أريد الاستفسار عن طلبي")}>{BRAND.whatsappDisplay}</a></p>
    </div>
  );
}
