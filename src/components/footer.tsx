"use client";

import Link from "next/link";
import { ArrowLeft, Clock3, MapPin } from "lucide-react";
import { FormEvent, useState } from "react";
import { Logo } from "@/components/header";
import { FacebookIcon, InstagramIcon, SocialLinks, TikTokIcon, WhatsAppIcon } from "@/components/social-icons";
import { BRAND, whatsappLink } from "@/lib/brand";

export function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function subscribe(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
      });
      const data = await response.json();
      setMessage(data.message || (response.ok ? "تم الاشتراك بنجاح" : "تعذر الاشتراك"));
      if (response.ok) setEmail("");
    } catch {
      setMessage("حدث خطأ، حاول مرة أخرى");
    } finally { setLoading(false); }
  }

  return (
    <footer className="relative overflow-hidden bg-forest text-ivory">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-copper opacity-70" />
      <div className="container-ds grid gap-10 border-b border-white/10 py-14 md:grid-cols-2 md:items-center">
        <div>
          <p className="font-brand text-[11px] text-gold-light">STAY IN THE SCENT</p>
          <h2 className="font-display mt-3 text-3xl md:text-4xl">كن أول من يعرف عن الإصدارات الجديدة</h2>
          <p className="mt-3 text-sm font-light text-ivory/65">اشترك ليصلك جديد Dubai Scents وعروضنا الحصرية، دون رسائل مزعجة.</p>
        </div>
        <div>
          <form onSubmit={subscribe} className="flex border-b border-ivory/35 pb-2">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="بريدك الإلكتروني" className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-white outline-none placeholder:text-ivory/45" aria-label="البريد الإلكتروني" />
            <button disabled={loading} className="bg-copper grid size-11 place-items-center rounded-full text-white transition hover:scale-105 disabled:opacity-50" aria-label="اشتراك"><ArrowLeft size={19} /></button>
          </form>
          {message && <p className="mt-3 text-xs text-gold-light" role="status">{message}</p>}
        </div>
      </div>
      <div className="container-ds grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="marble-bg inline-flex rounded-sm px-5 py-3"><Logo /></div>
          <p className="mt-5 max-w-xs text-sm font-light leading-7 text-ivory/60">{BRAND.taglineAr}. نختار لك عطورًا فاخرة تجمع دفء الشرق وأناقة العالم، بجودة تستحقها كل رشة.</p>
          <SocialLinks className="mt-5" itemClassName="border-white/20 text-ivory hover:border-gold hover:bg-gold hover:text-white" />
        </div>
        <div>
          <h3 className="mb-5 text-sm font-semibold text-gold-light">تسوّق</h3>
          <ul className="space-y-3 text-sm font-light text-ivory/65">
            <li><Link className="hover:text-white" href="/collections/all">كل المنتجات</Link></li>
            <li><Link className="hover:text-white" href="/collections">كل الماركات</Link></li>
            <li><Link className="hover:text-white" href="/collections/men">عطور رجالي</Link></li>
            <li><Link className="hover:text-white" href="/collections/women">عطور حريمي</Link></li>
            <li><Link className="hover:text-white" href="/collections/unisex">عطور للجنسين</Link></li>
            <li><Link className="hover:text-white" href="/collections/new-in">وصل حديثًا</Link></li>
            <li><Link className="hover:text-white" href="/collections/best-sellers">الأكثر مبيعًا</Link></li>
            <li><Link className="hover:text-white" href="/collections/insane-deals">عروض مجنونة</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-sm font-semibold text-gold-light">تابعنا</h3>
          <ul className="space-y-3 text-sm font-light text-ivory/65">
            <li><a className="flex items-center gap-2 hover:text-white" href={BRAND.socials.tiktok} target="_blank" rel="noopener noreferrer"><TikTokIcon size={15} className="text-gold" /> TikTok <span dir="ltr" className="text-[11px] text-ivory/40">@dubaiscents4</span></a></li>
            <li><a className="flex items-center gap-2 hover:text-white" href={BRAND.socials.instagram} target="_blank" rel="noopener noreferrer"><InstagramIcon size={15} className="text-gold" /> Instagram <span dir="ltr" className="text-[11px] text-ivory/40">@_dubai_scents</span></a></li>
            <li><a className="flex items-center gap-2 hover:text-white" href={BRAND.socials.facebook} target="_blank" rel="noopener noreferrer"><FacebookIcon size={15} className="text-gold" /> Facebook</a></li>
            <li><Link className="hover:text-white" href="/pages/about-us">من نحن</Link></li>
            <li><Link className="hover:text-white" href="/pages/contact">تواصل معنا</Link></li>
            <li><Link className="hover:text-white" href="/orders">تتبع طلبك</Link></li>
            <li><Link className="hover:text-white" href="/pages/return-policy">سياسة الاستبدال والإرجاع</Link></li>
            <li><Link className="hover:text-white" href="/policies/privacy-policy">سياسة الخصوصية</Link></li>
            <li><Link className="hover:text-white" href="/policies/terms-of-service">الشروط والأحكام</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-5 text-sm font-semibold text-gold-light">تواصل معنا</h3>
          <div className="space-y-4 text-sm font-light leading-6 text-ivory/65">
            <a href={whatsappLink(`مرحبًا ${BRAND.name}`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-sm border border-[#25D366]/40 bg-[#25D366]/10 p-3 transition hover:bg-[#25D366]/20">
              <WhatsAppIcon size={22} className="shrink-0 text-[#25D366]" />
              <span><span className="block text-[11px] text-ivory/50">اطلب أو استفسر عبر واتساب</span><span className="font-latin font-semibold text-white" dir="ltr">{BRAND.whatsappDisplay}</span></span>
            </a>
            <p className="flex gap-3"><MapPin className="mt-1 shrink-0 text-gold" size={17} /> مصر — توصيل لكل المحافظات</p>
            <p className="flex gap-3"><Clock3 className="mt-1 shrink-0 text-gold" size={17} /> يوميًا من ١٢ ظهرًا حتى ١٢ منتصف الليل</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-[11px] font-light text-ivory/45">© {new Date().getFullYear()} <span className="font-brand">Dubai Scents</span> — When scent becomes a masterpiece.</div>
    </footer>
  );
}
