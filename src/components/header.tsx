"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { SocialLinks } from "@/components/social-icons";
import { BRAND, whatsappLink } from "@/lib/brand";
import { cn } from "@/lib/utils";

// Mirrors the reference storefront main menu.
const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/collections/men", label: "رجالي" },
  { href: "/collections/women", label: "حريمي" },
  { href: "/collections/unisex", label: "للجنسين" },
  { href: "/collections/new-in", label: "وصل حديثًا" },
  { href: "/collections/best-sellers", label: "الأكثر مبيعًا" },
  { href: "/collections", label: "الماركات", mega: true },
  { href: "/collections/insane-deals", label: "العروض 🔥" },
  { href: "/collections/all", label: "كل المنتجات" },
  { href: "/pages/about-us", label: "من نحن" },
];

const topBrands = [
  ["lattafa", "LATTAFA"], ["al-rasasi", "AL RASASI"], ["gissah", "GISSAH"], ["amouage", "AMOUAGE"], ["armaf", "ARMAF"], ["afnan", "AFNAN"],
  ["french-avenue", "FRENCH AVENUE"], ["maison-alhambra", "MAISON ALHAMBRA"], ["khadlaj", "KHADLAJ"], ["arabiyat-prestige", "ARABIYAT PRESTIGE"], ["assaf", "ASSAF"], ["ibrahim-al-qurashi", "IBRAQ"],
  ["swiss-arabian", "SWISS ARABIAN"], ["laverne", "LAVERNE"], ["al-ezz-lel-oud", "AL EZZ LEL OUD"], ["gulf-orchid", "GULF ORCHID"], ["le-falcone", "LE FALCONE"], ["sedra", "SEDRA"],
];

export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" dir="ltr" className="group inline-flex items-center gap-2 leading-none" aria-label="Dubai Scents - الرئيسية">
      <span className={cn("relative shrink-0 overflow-hidden", compact ? "h-11 w-7" : "h-12 w-8 sm:h-14 sm:w-9")}>
        <Image src="/images/brand/logo-bottle.jpg" alt="" fill sizes="40px" className={cn("object-contain transition-transform duration-500 group-hover:scale-110", !light && "mix-blend-multiply")} priority />
      </span>
      <span className="flex flex-col items-center">
        <span className={cn("font-brand font-semibold text-copper", compact ? "text-lg" : "text-[19px] sm:text-[25px]")}>DUBAI SCENTS</span>
        <span className={cn("font-brand mt-1 hidden text-[6.5px] font-medium tracking-[.16em] sm:block", light ? "text-gold-light" : "text-gold")}>WHEN SCENT BECOMES A MASTERPIECE</span>
      </span>
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const { count, wishlist, setCartOpen, setSearchOpen } = useStore();
  const [mobileMenu, setMobileMenu] = useState({ open: false, path: pathname });
  const mobileOpen = mobileMenu.open && mobileMenu.path === pathname;
  const setMobileOpen = (open: boolean) => setMobileMenu({ open, path: pathname });
  const isActive = (href: string) => href === "/" ? pathname === "/" : href === "/collections" ? pathname === "/collections" : pathname === href;

  return (
    <>
      <div className="bg-forest text-ivory">
        <div className="container-ds flex items-center justify-center gap-4 py-2 text-[11px] font-medium tracking-wide md:justify-between">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1.5 text-gold-light hover:text-white md:flex" dir="ltr">WhatsApp · {BRAND.whatsappDisplay}</a>
          <p>توصيل لكل محافظات مصر <span className="mx-2 text-gold-light">◆</span> شحن مجاني فوق ١٬٥٠٠ ج.م <span className="mx-2 hidden text-gold-light sm:inline">◆</span><span className="hidden sm:inline"> عطور أصلية ١٠٠٪</span></p>
          <SocialLinks className="hidden gap-1 md:flex" itemClassName="size-6 border-transparent text-gold-light hover:text-white [&_svg]:size-3.5" />
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/95 backdrop-blur-xl">
        <div className="container-ds flex h-[72px] items-center justify-between gap-4">
          <div className="flex flex-1 items-center gap-1">
            <button className="grid size-10 place-items-center lg:hidden" onClick={() => setMobileOpen(true)} aria-label="فتح القائمة"><Menu size={22} /></button>
            <button onClick={() => setSearchOpen(true)} className="hidden h-10 w-64 items-center gap-2 border border-line bg-white px-3 text-xs text-ink/45 transition hover:border-gold lg:flex" aria-label="البحث"><Search size={16} /> ابحث عن عطر أو ماركة…</button>
          </div>
          <Logo />
          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
            <button onClick={() => setSearchOpen(true)} className="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold lg:hidden" aria-label="البحث"><Search size={20} strokeWidth={1.7} /></button>
            <Link href="/orders" className="hidden size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold sm:grid" aria-label="تتبع الطلب" title="تتبع طلبك"><User size={20} strokeWidth={1.7} /></Link>
            <Link href="/wishlist" className="relative hidden size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold sm:grid" aria-label="المفضلة">
              <Heart size={20} strokeWidth={1.7} />
              {wishlist.length > 0 && <span className="absolute left-0 top-0 grid size-4 place-items-center rounded-full bg-gold font-latin text-[9px] text-white">{wishlist.length}</span>}
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold" aria-label={`سلة التسوق، ${count} منتجات`}>
              <ShoppingBag size={20} strokeWidth={1.7} />
              {count > 0 && <span className="absolute left-0 top-0 grid min-w-4 place-items-center rounded-full bg-gold px-1 font-latin text-[9px] text-white">{count}</span>}
            </button>
          </div>
        </div>
        <nav className="hidden border-t border-line/70 lg:block" aria-label="التنقل الرئيسي">
          <ul className="container-ds flex items-center justify-center gap-6 xl:gap-8">
            {links.map((link) => (
              <li key={link.href} className={cn(link.mega && "group/mega")}>
                <Link href={link.href} className={cn("relative flex items-center gap-1 py-3 text-[13px] font-medium transition-colors hover:text-gold", isActive(link.href) && "text-gold after:absolute after:bottom-0 after:right-0 after:h-0.5 after:w-full after:bg-gold")}>{link.label}{link.mega && <ChevronDown size={13} />}</Link>
                {link.mega && (
                  <div className="invisible absolute inset-x-0 top-full border-y border-line bg-paper opacity-0 shadow-xl transition group-hover/mega:visible group-hover/mega:opacity-100">
                    <div className="container-ds grid grid-cols-6 gap-x-6 gap-y-2 py-6">
                      {topBrands.map(([handle, title]) => <Link key={handle} href={`/collections/${handle}`} className="font-brand py-1 text-[11px] font-semibold text-ink/70 hover:text-gold">{title}</Link>)}
                      <Link href="/collections" className="col-span-6 mt-2 border-t border-line pt-3 text-xs font-semibold text-gold">عرض كل الماركات ←</Link>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </header>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-ink/45 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="إغلاق القائمة" />
          <div className="slide-in-right thin-scroll absolute bottom-0 right-0 top-0 w-[86%] max-w-sm overflow-y-auto bg-paper p-6 shadow-2xl">
            <div className="flex items-center justify-between"><Logo compact /><button onClick={() => setMobileOpen(false)} aria-label="إغلاق"><X /></button></div>
            <button onClick={() => { setMobileOpen(false); setSearchOpen(true); }} className="mt-6 flex h-11 w-full items-center gap-2 border border-line bg-white px-3 text-xs text-ink/45"><Search size={16} /> ابحث عن عطر أو ماركة…</button>
            <nav className="mt-4 flex flex-col">
              {links.map((link) => <Link key={link.href} href={link.href} className={cn("border-b border-line py-3.5 text-[15px] font-medium", isActive(link.href) && "text-gold")}>{link.label}</Link>)}
              <Link href="/wishlist" className="border-b border-line py-3.5 text-[15px] font-medium">المفضلة</Link>
              <Link href="/orders" className="border-b border-line py-3.5 text-[15px] font-medium">تتبع طلبك</Link>
              <Link href="/pages/contact" className="border-b border-line py-3.5 text-[15px] font-medium">تواصل معنا</Link>
            </nav>
            <p className="mt-6 text-center text-[11px] text-ink/45">تابعنا على</p>
            <SocialLinks className="mt-3 justify-center" itemClassName="border-line text-gold hover:border-gold hover:bg-gold hover:text-white" />
          </div>
        </div>
      )}
    </>
  );
}
