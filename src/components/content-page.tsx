import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ContentPage } from "@/lib/pages";
import { pageTitlesAr } from "@/lib/pages";
import { WhatsAppIcon } from "@/components/social-icons";
import { BRAND, whatsappLink } from "@/lib/brand";

export function ContentPageView({ page }: { page: ContentPage }) {
  const titleAr = pageTitlesAr[page.handle] ?? page.title;
  return (
    <>
      <section className="marble-bg border-b border-line">
        <div className="container-ds py-12 text-center">
          <div className="flex items-center justify-center gap-2 text-[11px] text-ink/45"><Link href="/" className="hover:text-gold">الرئيسية</Link><ChevronLeft size={12} /><span>{titleAr}</span></div>
          <p className="font-brand mt-6 text-[11px] font-semibold text-gold">{page.title.toUpperCase()}</p>
          <h1 className="font-display mt-2 text-4xl font-semibold md:text-5xl">{titleAr}</h1>
        </div>
      </section>
      <div className="container-ds grid gap-10 py-12 lg:grid-cols-[1fr_280px]">
        <article className="rich-text border border-line bg-paper p-6 sm:p-10" dir="auto" dangerouslySetInnerHTML={{ __html: page.body }} />
        <aside className="space-y-4 lg:sticky lg:top-40 lg:self-start">
          <div className="border border-line bg-paper p-5">
            <h2 className="text-sm font-semibold">صفحات مهمة</h2>
            <ul className="mt-3 space-y-2 text-xs text-ink/65">
              <li><Link className="hover:text-gold" href="/pages/about-us">من نحن</Link></li>
              <li><Link className="hover:text-gold" href="/pages/return-policy">سياسة الاستبدال والإرجاع</Link></li>
              <li><Link className="hover:text-gold" href="/policies/privacy-policy">سياسة الخصوصية</Link></li>
              <li><Link className="hover:text-gold" href="/policies/refund-policy">سياسة الاسترداد</Link></li>
              <li><Link className="hover:text-gold" href="/policies/terms-of-service">الشروط والأحكام</Link></li>
              <li><Link className="hover:text-gold" href="/pages/contact">تواصل معنا</Link></li>
            </ul>
          </div>
          <a href={whatsappLink(`مرحبًا ${BRAND.name}، لدي استفسار`)} target="_blank" rel="noopener noreferrer" className="btn-primary btn-whatsapp w-full"><WhatsAppIcon size={18} /> اسألنا على واتساب</a>
        </aside>
      </div>
    </>
  );
}
