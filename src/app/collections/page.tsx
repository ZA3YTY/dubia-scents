import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getBrands } from "@/db/queries";
import { titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الماركات",
  description:
    "كل ماركات العطور في Dubai Scents: Lattafa، Al Rasasi، Gissah، Amouage، Armaf، French Avenue والمزيد.",
};

export default async function BrandsPage() {
  const brands = await getBrands();
  const total = brands.reduce((sum, brand) => sum + Number(brand.total), 0);
  const letters = Array.from(
    new Set(brands.map((brand) => brand.title[0]?.toUpperCase() ?? "#"))
  ).sort();

  return (
    <>
      <section className="marble-bg border-b border-line">
        <div className="container-ds py-12 text-center">
          <div className="flex items-center justify-center gap-2 text-[11px] text-ink/45">
            <Link href="/" className="hover:text-gold">
              الرئيسية
            </Link>
            <ChevronLeft size={12} />
            <span>الماركات</span>
          </div>
          <p className="font-brand mt-6 text-[11px] font-semibold text-gold">
            BRANDS
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold md:text-5xl">
            كل الماركات
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm font-light text-ink/55">
            {brands.length} ماركة و{total.toLocaleString("ar-EG")} منتج — كلها
            أصلية ١٠٠٪.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-1.5" dir="ltr">
            {letters.map((letter) => (
              <a
                key={letter}
                href={`#letter-${letter}`}
                className="font-brand grid size-9 place-items-center border border-line bg-white text-xs font-semibold text-copper transition hover:border-gold hover:bg-gold hover:text-white"
              >
                {letter}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="container-ds py-12">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {brands.map((brand, index) => {
            const letter = brand.title[0]?.toUpperCase() ?? "#";
            const firstOfLetter =
              index ===
              brands.findIndex(
                (b) => (b.title[0]?.toUpperCase() ?? "#") === letter
              );

            return (
              <Link
                key={brand.handle}
                id={firstOfLetter ? `letter-${letter}` : undefined}
                href={`/collections/${brand.handle}`}
                className="group scroll-mt-40 border border-line bg-white transition hover:-translate-y-1 hover:border-gold hover:shadow-xl"
              >
                <span className="relative block aspect-[3/2] border-b border-line">
                  <Image
                    src={
                      brand.image ??
                      brand.sample ??
                      "/images/brand/logo-mark.jpg"
                    }
                    alt={brand.title}
                    fill
                    sizes="(max-width: 640px) 50vw, 20vw"
                    className="object-contain p-5 transition group-hover:scale-105"
                  />
                </span>
                <span className="block p-3 text-center">
                  <span className="font-brand block truncate text-[11px] font-semibold text-copper">
                    {brand.title}
                  </span>
                  <span className="mt-1 block text-[10px] text-ink/45">
                    {Number(brand.total)} منتج · {titleCase(brand.title)}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
