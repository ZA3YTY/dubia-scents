import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, CheckCircle2, Clock3, PackageCheck, Truck } from "lucide-react";
import { getOrder } from "@/db/queries";
import { formatPrice, orderStatusLabels } from "@/lib/format";
import { BRAND, buildOrderMessage, whatsappLink } from "@/lib/brand";
import { WhatsAppIcon } from "@/components/social-icons";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تأكيد الطلب" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> };

export default async function OrderConfirmationPage({ params, searchParams }: Props) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const order = await getOrder(id);
  if (!order) notFound();
  const isNew = query.new === "1";
  const status = orderStatusLabels[order.status] ?? orderStatusLabels.pending;
  const date = new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeStyle: "short" }).format(new Date(order.createdAt));

  return (
    <div className="container-ds max-w-4xl py-12 md:py-16">
      <div className="text-center">{isNew && <span className="mx-auto grid size-16 place-items-center rounded-full bg-forest text-white"><Check size={30} /></span>}<p className="eyebrow mt-5 text-gold">{isNew ? "شكرًا لثقتك بنا" : "تفاصيل الطلب"}</p><h1 className="font-display mt-3 text-4xl font-semibold md:text-5xl">{isNew ? "وصلنا طلبك بنجاح!" : `طلبك #${order.id.slice(0, 8).toUpperCase()}`}</h1><p className="mx-auto mt-4 max-w-lg text-sm font-light leading-7 text-ink/55">{isNew ? "سنجهز عطرك بعناية ونتواصل معك لتأكيد التوصيل. احتفظ برقم الطلب لتتمكن من متابعته." : "هذه آخر بيانات طلبك وحالة توصيله."}</p></div>
      <div className="mt-10 border border-line bg-paper p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6"><div><p className="text-[11px] text-ink/45">رقم الطلب</p><p className="font-latin mt-1 text-sm font-semibold" dir="ltr">#{order.id.slice(0, 8).toUpperCase()}</p></div><div><p className="text-[11px] text-ink/45">تاريخ الطلب</p><p className="mt-1 text-xs">{date}</p></div><div><p className="text-[11px] text-ink/45">الحالة</p><span className={`mt-1 inline-block px-3 py-1 text-[11px] font-semibold ${status.className}`}>{status.label}</span></div></div>
        <div className="grid gap-8 py-7 sm:grid-cols-[1fr_240px]"><div><h2 className="mb-4 text-sm font-semibold">العطور المطلوبة</h2><div className="space-y-3">{order.items.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 border-b border-line/70 pb-3 text-sm"><div><p className="font-display text-lg font-semibold">{item.productName}</p><p className="mt-1 text-[11px] text-ink/45">{item.size} · الكمية: {item.quantity}</p></div><span className="text-xs font-semibold">{formatPrice(item.price * item.quantity)}</span></div>)}</div></div><div className="bg-ivory p-5 text-sm"><h2 className="mb-4 font-semibold">ملخص الدفع</h2><div className="space-y-3 text-xs"><p className="flex justify-between"><span className="text-ink/50">المجموع</span><span>{formatPrice(order.subtotal)}</span></p><p className="flex justify-between"><span className="text-ink/50">التوصيل</span><span>{order.shipping ? formatPrice(order.shipping) : "مجاني"}</span></p><p className="flex justify-between border-t border-line pt-3 text-base font-semibold"><span>الإجمالي</span><span>{formatPrice(order.total)}</span></p><p className="pt-2 text-[11px] text-ink/45">الدفع عند الاستلام</p></div></div></div>
        <div className="grid gap-5 border-t border-line pt-6 text-xs sm:grid-cols-2"><div><h3 className="mb-2 font-semibold">بيانات التوصيل</h3><p className="leading-6 text-ink/55">{order.customerName}<br />{order.city} — {order.address}<br /><span dir="ltr">{order.phone}</span></p></div><div><h3 className="mb-2 font-semibold">ماذا بعد؟</h3><p className="leading-6 text-ink/55">سنراجع الطلب ونتواصل معك هاتفيًا للتأكيد. يمكنك متابعته في أي وقت باستخدام رقم الطلب ورقم الهاتف.</p></div></div>
      </div>
      <div className="my-10 grid grid-cols-4 gap-2">{[[CheckCircle2, "تم الاستلام", status.step >= 1], [PackageCheck, "تم التأكيد", status.step >= 2], [Truck, "في الطريق إليك", status.step >= 3], [Check, "تم التسليم", status.step >= 4]].map(([Icon, label, active], index) => { const I = Icon as typeof Truck; return <div key={label as string} className="text-center"><span className={`mx-auto grid size-11 place-items-center rounded-full ${active ? "bg-forest text-white" : "bg-line text-ink/35"}`}><I size={19} /></span><p className={`mt-2 text-[10px] sm:text-xs ${active ? "font-semibold" : "text-ink/35"}`}>{label as string}</p>{index < 3 && <span className="sr-only">ثم</span>}</div>; })}</div>
      <div className="mb-8 border border-[#25D366]/30 bg-[#25D366]/5 p-6 text-center"><p className="text-sm font-semibold">لم تُفتح رسالة واتساب أو لم ترسلها بعد؟</p><p className="mt-2 text-xs text-ink/50">أرسل تفاصيل طلبك إلينا الآن على واتساب <span dir="ltr" className="font-latin">{BRAND.whatsappDisplay}</span> لتأكيده بسرعة.</p><a href={whatsappLink(buildOrderMessage(order))} target="_blank" rel="noopener noreferrer" className="btn-primary btn-whatsapp mt-5"><WhatsAppIcon size={19} /> إرسال الطلب على واتساب</a></div>
      <div className="flex flex-wrap justify-center gap-3"><Link href="/orders" className="btn-outline">تتبع طلب آخر</Link><Link href="/collections/all" className="btn-primary">متابعة التسوق</Link></div>
      <p className="mt-8 flex items-center justify-center gap-2 text-center text-[11px] text-ink/40"><Clock3 size={14} className="text-gold" />التوصيل المتوقع خلال ٢–٤ أيام عمل</p>
    </div>
  );
}
