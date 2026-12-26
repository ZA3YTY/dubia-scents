import pagesData from '../../data/pages.json';

export type ContentPage = { handle: string; title: string; body: string; kind: "page" | "policy" };

const pages = pagesData as ContentPage[];

export const pageTitlesAr: Record<string, string> = {
  "about-us": "من نحن",
  "return-policy": "سياسة الاستبدال والإرجاع",
  "privacy-policy": "سياسة الخصوصية",
  "refund-policy": "سياسة الاسترداد",
  "terms-of-service": "الشروط والأحكام",
  "shipping-policy": "سياسة الشحن",
  contact: "تواصل معنا",
};

export function getContentPage(handle: string, kind?: "page" | "policy") {
  return pages.find((page) => page.handle === handle && (!kind || page.kind === kind)) ?? null;
}

export function listPolicies() {
  return pages.filter((page) => page.kind === "policy");
}
