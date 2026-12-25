import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Flame, Gift, RotateCcw, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getBrands, getCollection, getCollectionProducts } from "@/db/queries";
import { ProductRail } from "@/components/product-rail";
import { FinderButton } from "@/components/finder-button";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/social-icons";
import { BRAND, whatsappLink } from "@/lib/brand";
import { titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";

// Same section order as the reference storefront home page.
const SECTIONS: Array<{ handle: string; eyebrow: string; title: string }> = [
  { handle: "best-sellers", eyebrow: "BEST SELLERS", title: "الأكثر مبيعًا" },
  { handle: "insane-deals", eyebrow: "INSANE DEALS", title: "عروض مجنونة 🔥" },
  { handle: "new-in", eyebrow: "LATEST RELEASE", title: "وصل حديثًا" },
  { handle: "sedra", eyebrow: "SEDRA", title: "سدرة" },
  { handle: "mykonos", eyebrow: "MYKONOS", title: "ميكونوس" },
  { handle: "laverne", eyebrow: "LAVERNE", title: "لافيرن" },
  { handle: "khadlaj", eyebrow: "KHADLAJ", title: "خدلج" },
  { handle: "french-avenue", eyebrow: "FRENCH AVENUE", title: "فرنش أفينيو" },
  { handle: "assaf", eyebrow: "ASSAF", title: "عساف" },
  { handle: "top-lattafas-items", eyebrow: "LATTAFA", title: "أفضل عطور لطافة" },
  { handle: "give-me-gourmand", eyebrow: "GIVE ME GOURMAND", title: "عطور جورماند" },
  { handle: "la-bonheur", eyebrow: "LE BONHEUR", title: "لو بونور" },
  { handle: "gissah", eyebrow: "GISSAH", title: "قصة" },
  { handle: "al-ezz-lel-oud", eyebrow: "AL EZZ LEL OUD", title: "العز للعود" },
  { handle: "zeina-elnaggar-s-signature-bundles", eyebrow: "SIGNATURE BUNDLES", title: "بكجات زينة النجار" },
  { handle: "ghalati", eyebrow: "GHALATI", title: "غلاتي" },
  { handle: "al-rasasi", eyebrow: "AL RASASI", title: "الرصاصي" },
  { handle: "amouage", eyebrow: "AMOUAGE", title: "أمواج" },
  { handle: "bundles", eyebrow: "BUNDLES & GIFTS", title: "البكجات والهدايا" },
];

const shopBy = [
  { handle: "men", title: "رجالي", en: "MEN" },
  { handle: "women", title: "حريمي", en: "WOMEN" },
  { handle: "unisex", title: "للجنسين", en: "UNISEX" },
];

export default async function HomePage() {
  const [brands, sections, genderCollections] = await Promise.all([
    getBrands(),
    Promise.all(SECTIONS.map(async (section) => ({ ...section, products: await getCollectionProducts(section.handle, 12) }))),
    Promise.all(shopBy.map(async (item) => ({ ...item, collection: await getCollection(item.handle) }))),
  ]);
  const totalProducts = brands.reduce((sum, brand) => sum + Number(brand.total), 0);

  return (
    <>
      <section className="marble-bg relative overflow-hidden">
        <div className="absolute inset-0">
          <Image src="/images/brand/hero.jpg" alt="زجاجة عطر Dubai Scents النحاسية على رخام عاجي" fill priority sizes="100vw" className="-scale-x-100 object-cover object-[70%_center] max-lg:opacity-40 lg:object-center" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#f7f1e9] via-[#f7f1e9]/80 to-transparent lg:via-[#f7f1e9]/45" />
        </div>
        <div className="container-ds relative grid min-h-[540px] items-center py-14 lg:min-h-[600px] lg:grid-cols-2">
          <div className="reveal relative z-10 max-w-xl">
            <div className="flex items-center gap-3"><span className="gold-line" /><p className="font-brand text-[10px] font-semibold text-gold sm:text-[11px]">WHEN SCENT BECOMES A MASTERPIECE</p></div>
            <p className="font-brand mt-5 text-[42px] font-semibold leading-none text-copper sm:text-[60px] lg:text-[72px]" dir="ltr" style={{ textAlign: "right" }}>DUBAI<br />SCENTS</p>
            <h1 className="font-display mt-5 text-[30px] font-medium leading-[1.3] sm:text-[40px]">بيت العطور العربية <span className="text-gold">في مصر</span></h1>
            <p className="mt-4 max-w-md text-[15px] font-light leading-8 text-ink/65">أكثر من {totalProducts.toLocaleString("ar-EG")} عطر أصلي ١٠٠٪ من {brands.length.toLocaleString("ar-EG")} ماركة — لطافة، الرصاصي، قصة، العز للعود، أمواج وغيرها، بأفضل الأسعار وتوصيل لكل المحافظات.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/collections/all" className="btn-primary">تسوّق الآن <ArrowLeft size={17} /></Link>
              <Link href="/collections/insane-deals" className="btn-outline border-gold text-gold hover:border-gold hover:bg-gold"><Flame size={17} /> العروض</Link>
              <a href={whatsappLink(`مرحبًا ${BRAND.name}، أريد المساعدة في اختيار عطر`)} target="_blank" rel="noopener noreferrer" className="btn-primary btn-whatsapp"><WhatsAppIcon size={17} /> واتساب</a>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-ivory">
        <div className="container-ds grid grid-cols-2 divide-x divide-x-reverse divide-line lg:grid-cols-4">
          {[{ icon: Truck, title: "توصيل لكل المحافظات", note: "مجاني فوق ١٬٥٠٠ ج.م" }, { icon: ShieldCheck, title: "عطور أصلية ١٠٠٪", note: "من الوكلاء الرسميين" }, { icon: RotateCcw, title: "سياسة استبدال واضحة", note: "راجع سياسة الإرجاع" }, { icon: Gift, title: "تغليف هدايا", note: "لمسة تليق بمن تحب" }].map(({ icon: Icon, title, note }) => <div key={title} className="flex items-center justify-center gap-3 px-3 py-5 max-lg:border-b max-lg:border-line"><Icon className="shrink-0 text-gold" size={24} strokeWidth={1.4} /><div><h3 className="text-xs font-semibold sm:text-sm">{title}</h3><p className="mt-0.5 text-[10px] text-ink/45 sm:text-xs">{note}</p></div></div>)}
        </div>
      </section>

      <section className="py-14">
        <div className="container-ds">
          <div className="mb-8 flex items-end justify-between"><div><p className="font-brand text-[11px] font-semibold text-gold">OUR BRANDS</p><h2 className="font-display mt-2 text-3xl font-semibold md:text-4xl">تسوّق حسب الماركة</h2></div><Link href="/collections" className="flex items-center gap-2 border-b border-ink/25 pb-1 text-xs hover:border-gold hover:text-gold">كل الماركات <ArrowLeft size={14} /></Link></div>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {brands.filter((brand) => brand.handle !== "other-brands").map((brand) => (
              <Link key={brand.handle} href={`/collections/${brand.handle}`} title={brand.title} className="group flex aspect-[4/3] items-center justify-center border border-line bg-white p-3 transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md">
                {brand.image ? <span className="relative h-full w-full"><Image src={brand.image} alt={brand.title} fill sizes="(max-width: 640px) 30vw, 10vw" className="object-contain transition group-hover:scale-105" /></span> : <span className="font-brand text-center text-[10px] font-semibold text-copper">{brand.title}</span>}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-14">
        <div className="container-ds grid gap-4 sm:grid-cols-3">
          {genderCollections.map((item) => (
            <Link key={item.handle} href={`/collections/${item.handle}`} className="group relative aspect-[16/10] overflow-hidden bg-forest">
              {item.collection?.image && <Image src={item.collection.image} alt={item.title} fill sizes="(max-width: 640px) 100vw, 33vw" className="image-zoom object-cover opacity-90" />}
              <div className="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white"><div><p className="font-brand text-[11px] text-gold-light">{item.en}</p><h3 className="font-display mt-1 text-3xl font-semibold">عطور {item.title}</h3></div><span className="grid size-11 place-items-center rounded-full border border-white/40 transition group-hover:border-gold group-hover:bg-gold"><ArrowLeft size={18} /></span></div>
            </Link>
          ))}
        </div>
      </section>

      {sections.filter((section) => section.products.length).map((section, index) => (
        <section key={section.handle} className={index % 2 === 1 ? "border-y border-line bg-paper py-12 md:py-14" : "py-12 md:py-14"}>
          <div className="container-ds">
            <div className="mb-7 flex items-end justify-between gap-4"><div><p className="font-brand text-[11px] font-semibold text-gold">{section.eyebrow}</p><h2 className="font-display mt-1.5 text-2xl font-semibold md:text-3xl">{section.title}</h2></div><Link href={`/collections/${section.handle}`} className="flex shrink-0 items-center gap-2 border-b border-ink/25 pb-1 text-xs hover:border-gold hover:text-gold">عرض الكل <ArrowLeft size={14} /></Link></div>
            <ProductRail products={section.products} />
          </div>
        </section>
      ))}

      <section className="marble-bg border-y border-line py-14">
        <div className="container-ds grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div><div className="flex items-center gap-3"><Sparkles className="text-gold" size={20} /><p className="font-brand text-[11px] font-semibold text-gold">FIND YOUR SCENT</p></div><h2 className="font-display mt-3 text-3xl font-semibold md:text-4xl">محتار تختار إيه؟</h2><p className="mt-3 max-w-xl text-sm font-light leading-7 text-ink/60">جاوب على ٣ أسئلة بسيطة ونرشحلك العطر الأنسب، أو كلمنا على واتساب وفريقنا يساعدك.</p></div>
          <div className="flex flex-wrap gap-3"><FinderButton className="btn-primary">ابدأ الاختبار</FinderButton><a href={whatsappLink(`مرحبًا ${BRAND.name}، محتاج مساعدة في اختيار عطر`)} target="_blank" rel="noopener noreferrer" className="btn-primary btn-whatsapp"><WhatsAppIcon size={18} /> استشارة مجانية</a></div>
        </div>
      </section>

      <section className="bg-forest py-14 text-ivory">
        <div className="container-ds text-center">
          <p className="font-brand text-[11px] text-gold-light">FOLLOW US</p>
          <h2 className="font-display mt-3 text-3xl md:text-4xl">تابع {titleCase(BRAND.name)}</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm font-light text-ivory/60">أحدث العطور والعروض الحصرية أولًا بأول على حساباتنا.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <a href={BRAND.socials.tiktok} target="_blank" rel="noopener noreferrer" className="btn-outline border-white/30 text-ivory hover:border-white hover:bg-white hover:text-ink"><TikTokIcon size={17} /> TikTok</a>
            <a href={BRAND.socials.instagram} target="_blank" rel="noopener noreferrer" className="btn-outline border-white/30 text-ivory hover:border-white hover:bg-white hover:text-ink"><InstagramIcon size={17} /> Instagram</a>
            <a href={BRAND.socials.facebook} target="_blank" rel="noopener noreferrer" className="btn-outline border-white/30 text-ivory hover:border-white hover:bg-white hover:text-ink"><FacebookIcon size={17} /> Facebook</a>
          </div>
        </div>
      </section>
    </>
  );
}
