import { sql } from "drizzle-orm";
import pagesData from '../../data/pages.json';
import { rows } from "@/db/extra";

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

const defaultBodies: Record<string, string> = {
  "about-us": "<p>دوبيا سينتس علامة عطور مصرية، بنختار عطورنا بعناية عشان توصلك تجربة فخمة تليق بيك.</p><p>للاستفسار تواصل معنا على واتساب في أي وقت.</p>",
  "return-policy": "<p>يمكنك الاستبدال أو الإرجاع خلال ١٤ يوم من الاستلام بشرط أن يكون المنتج بحالته الأصلية ولم يتم فتحه.</p><p>للطلب تواصل معنا على واتساب.</p>",
  "shipping-policy": "<p>نشحن لجميع محافظات مصر، ومدة التوصيل من يومين إلى خمسة أيام عمل حسب المحافظة.</p>",
};

export function getContentPage(handle: string, kind?: "page" | "policy") {
  return pages.find((page) => page.handle === handle && (!kind || page.kind === kind)) ?? null;
}

export async function getContentPageLive(handle: string, kind?: "page" | "policy"): Promise<ContentPage | null> {
  try {
    const found = await rows(sql`SELECT slug, title, content FROM pages WHERE slug = ${handle} AND published = true LIMIT 1`);
    const data = found[0];
    if (data?.content) {
      const raw = String(data.content);
      const body = raw.includes('<') ? raw : raw.split(/\n+/).filter(Boolean).map((l) => `<p>${l}</p>`).join('');
      return { handle, title: data.title || pageTitlesAr[handle] || handle, body, kind: kind ?? 'page' };
    }
  } catch {}
  const fromFile = getContentPage(handle, kind) ?? getContentPage(handle);
  if (fromFile) return fromFile;
  if (defaultBodies[handle]) return { handle, title: pageTitlesAr[handle] ?? handle, body: defaultBodies[handle], kind: kind ?? 'page' };
  return null;
}

export function listPolicies() {
  return pages.filter((page) => page.kind === "policy");
}
