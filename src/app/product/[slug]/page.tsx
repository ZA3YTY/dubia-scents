import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock3, Droplets, Leaf, PackageCheck, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import { getProductBySlug, getRelatedProducts } from "@/db/queries";
import { categoryLabels, genderLabels, titleCase } from "@/lib/format";
import { ProductGallery } from "@/components/product-gallery";
import { PurchasePanel } from "@/components/purchase-panel";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "العطر غير موجود" };
  return { title: `${product.name} | ${titleCase(product.brand)}`, description: product.description, openGraph: { images: [product.image] } };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product.id, product.brandHandle, product.category);
  const pyramid = product.pyramid ?? { top: [], heart: [], base: [] };
  const hasPyramid = pyramid.top.length + pyramid.heart.length + pyramid.base.length > 0;
  const noteGroups = [
    { title: "النوتات العليا", en: "TOP NOTES", subtitle: "الانطباع الأول · ٠–١٥ دقيقة", note: (product.pyramid?.top ?? []).join(" · "), icon: Droplets },
    { title: "نوتات القلب", en: "HEART NOTES", subtitle: "شخصية العطر · حتى ٣ ساعات", note: (product.pyramid?.heart ?? []).join(" · "), icon: Leaf },
    { title: "النوتات الأساسية", en: "BASE NOTES", subtitle: "الأثر الباقي · ٣–١٢ ساعة", note: (product.pyramid?.base ?? []).join(" · "), icon: Clock3 },
  ];

  return (
    <>
      <div className="container-ds py-5"><div className="flex flex-wrap items-center gap-2 text-[11px] text-ink/45"><Link href="/" className="hover:text-gold">الرئيسية</Link><ChevronLeft size={12} /><Link href="/collections" className="hover:text-gold">الماركات</Link><ChevronLeft size={12} /><Link href={`/collections/${product.brandHandle}`} className="hover:text-gold">{titleCase(product.brand)}</Link><ChevronLeft size={12} /><span className="text-ink/75" dir="ltr">{product.name}</span></div></div>
      <section className="container-ds grid gap-10 pb-16 lg:grid-cols-2 lg:gap-14 lg:pb-20">
        <ProductGallery product={product} />
        <div className="lg:py-2">
          <div className="flex items-center justify-between gap-3"><Link href={`/collections/${product.brandHandle}`} className="font-brand text-xs font-semibold text-gold hover:underline">{product.brand}</Link><div className="flex gap-2">{product.isNew && <span className="bg-forest px-3 py-1 text-[10px] text-white">وصل حديثًا</span>}{product.bestseller && <span className="bg-copper px-3 py-1 text-[10px] text-white">الأكثر مبيعًا</span>}</div></div>
          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-wide md:text-5xl" dir="ltr" style={{ textAlign: "right" }}>{product.name}</h1>
          <p className="mt-2 text-xs text-ink/45">Eau de Parfum · {product.size} · {genderLabels[product.gender]} · {categoryLabels[product.category]}</p>
          <a href="#notes" className="mt-4 flex w-fit items-center gap-2 text-xs text-ink/50 hover:text-gold"><span className="flex gap-0.5 text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={13} className="fill-current" />)}</span><span className="font-latin" dir="ltr">{Number(product.rating).toFixed(1)}</span><span className="underline underline-offset-4">{product.reviews} تقييمًا</span></a>
          <PurchasePanel product={product} />
          <div className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-line border-y border-line py-5 text-center">{[[Truck, "شحن لكل المحافظات"], [RotateCcw, "استبدال ١٤ يومًا"], [ShieldCheck, "أصلي ١٠٠٪"]].map(([Icon, label]) => { const I = Icon as typeof Truck; return <div key={label as string} className="px-2"><I className="mx-auto text-gold" size={20} strokeWidth={1.5} /><p className="mt-2 text-[10px] text-ink/55 sm:text-xs">{label as string}</p></div>; })}</div>
          <div className="mt-4 divide-y divide-line border-b border-line">
            <details className="group py-4" open><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">الوصف <span className="text-lg font-light transition group-open:rotate-45">+</span></summary><p className="whitespace-pre-line pt-3 text-sm font-light leading-7 text-ink/70" dir="auto">{product.description}</p></details>
            {product.notes.length > 0 && <details className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">النوتات العطرية <span className="text-lg font-light transition group-open:rotate-45">+</span></summary><div className="flex flex-wrap gap-2 pt-3" dir="ltr">{product.notes.map((note) => <span key={note} className="rounded-full border border-line bg-paper px-4 py-1.5 text-xs text-ink/65">{note}</span>)}</div></details>}
            <details className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">الشحن والدفع <span className="text-lg font-light transition group-open:rotate-45">+</span></summary><p className="pt-3 text-xs font-light leading-6 text-ink/60">التوصيل خلال ٢–٤ أيام عمل لكل محافظات مصر، والشحن مجاني للطلبات فوق ١٬٥٠٠ ج.م. الدفع نقدًا عند الاستلام، ويتم تأكيد كل طلب عبر واتساب.</p></details>
            <details className="group py-4"><summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">طريقة الاستخدام <span className="text-lg font-light transition group-open:rotate-45">+</span></summary><p className="pt-3 text-xs font-light leading-6 text-ink/60">رشّ من مسافة ١٥–٢٠ سم على نقاط النبض: المعصمين، خلف الأذنين والرقبة. لا تفرك العطر بعد الرش للحفاظ على تطور نوتاته.</p></details>
          </div>
        </div>
      </section>

      {hasPyramid && <section id="notes" className="scroll-mt-28 border-y border-line bg-paper py-16"><div className="container-ds"><div className="mb-10 text-center"><p className="font-brand text-[11px] text-gold">FRAGRANCE PYRAMID</p><h2 className="font-display mt-3 text-4xl font-semibold">هرم العطر</h2></div><div className="relative grid gap-5 md:grid-cols-3"><div className="absolute right-[16%] left-[16%] top-10 hidden border-t border-dashed border-gold/40 md:block" />{noteGroups.filter((group) => group.note).map(({ title, en, subtitle, note, icon: Icon }, index) => <article key={title} className="relative bg-ivory p-7 text-center"><span className="relative mx-auto grid size-20 place-items-center rounded-full border border-gold/35 bg-paper text-gold"><Icon size={27} strokeWidth={1.3} /><span className="font-latin absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-copper text-[10px] text-white">0{index + 1}</span></span><p className="font-brand mt-5 text-[10px] text-gold">{en}</p><h3 className="font-display mt-1 text-2xl font-semibold">{title}</h3><p className="mt-1 text-[10px] text-ink/40">{subtitle}</p><p className="mt-4 text-sm font-medium leading-6 text-ink/75" dir="ltr">{note}</p></article>)}</div></div></section>}

      <section className="container-ds grid grid-cols-2 gap-4 py-12 md:grid-cols-4">{[[ShieldCheck, "منتجات أصلية", "مضمونة ١٠٠٪"], [PackageCheck, "تغليف آمن", "يحمي العبوة أثناء الشحن"], [Truck, "شحن سريع", "لكل المحافظات"], [RotateCcw, "استبدال سهل", "خلال ١٤ يومًا"]].map(([Icon, title, note]) => { const I = Icon as typeof Truck; return <div key={title as string} className="border border-line bg-paper p-5 text-center"><I className="mx-auto text-gold" size={24} strokeWidth={1.4} /><h3 className="mt-3 text-sm font-semibold">{title as string}</h3><p className="mt-1 text-xs text-ink/45">{note as string}</p></div>; })}</section>

      {related.length > 0 && <section className="container-ds pb-20"><div className="mb-8 flex items-end justify-between"><div><p className="font-brand text-[11px] text-gold">YOU MAY ALSO LIKE</p><h2 className="font-display mt-2 text-3xl font-semibold">قد يعجبك أيضًا</h2></div><Link href={`/collections/${product.brandHandle}`} className="text-xs hover:text-gold">المزيد من {titleCase(product.brand)} ←</Link></div><div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section>}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: product.name, brand: product.brand, image: product.image, description: product.description, offers: { "@type": "Offer", priceCurrency: "EGP", price: product.price, availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } }) }} />
    </>
  );
}
