import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cinzel, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic, Manrope } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { SearchDialog } from "@/components/search-dialog";
import { FinderDialog } from "@/components/finder-dialog";
import { WhatsAppFloat } from "@/components/social-icons";

const bodyFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const displayFont = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const latinFont = Manrope({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});

const brandFont = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Dubai Scents | When scent becomes a masterpiece",
    template: "%s | Dubai Scents",
  },
  description:
    "Dubai Scents، عطور شرقية وعصرية فاخرة مختارة بعناية، حين يصبح العطر تحفة فنية. اطلب الآن عبر واتساب والتوصيل لكل المحافظات.",
  openGraph: {
    title: "Dubai Scents",
    description: "When scent becomes a masterpiece",
    images: [
      {
        url: "/images/brand/logo-mark.png?v=2",
        width: 400,
        height: 400,
        alt: "Dubai Scents",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${bodyFont.variable} ${displayFont.variable} ${latinFont.variable} ${brandFont.variable}`}
    >
      <body className="antialiased">
        <StoreProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          <SearchDialog />
          <FinderDialog />
          <WhatsAppFloat />
        </StoreProvider>
      </body>
    </html>
  );
}
