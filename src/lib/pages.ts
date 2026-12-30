import { sql } from "drizzle-orm";
import pagesData from "../../data/pages.json";
import { rows } from "@/db/extra";

export type ContentPage = {
  handle: string;
  title: string;
  body: string;
  kind: "page" | "policy";
};

const pages = pagesData as ContentPage[];

export const pageTitlesAr: Record<string, string> = {
  "about-us": "من نحن",
  "return-policy": "سياسة الاستبدال والإرجاع",
  "returns-policy": "سياسة الاستبدال والإرجاع",
  "privacy-policy": "سياسة الخصوصية",
  "refund-policy": "سياسة الاسترداد",
  "terms-of-service": "الشروط والأحكام",
  terms: "الشروط والأحكام",
  "shipping-policy": "سياسة الشحن",
  contact: "تواصل معنا",
};

const aliases: Record<string, string[]> = {
  "terms-of-service": ["terms-of-service", "terms"],
  terms: ["terms", "terms-of-service"],
  "return-policy": ["return-policy", "returns-policy", "refund-policy"],
  "returns-policy": ["returns-policy", "return-policy"],
  "refund-policy": ["refund-policy", "return-policy", "returns-policy"],
};

const defaultBodies: Record<string, string> = {
  "about-us":
    "# دوبيا سينتس\nعلامة عطور مصرية، بنختار عطورنا بعناية عشان توصلك تجربة فخمة تليق بيك.\nللاستفسار تواصل معنا على واتساب في أي وقت.",
  "return-policy":
    "# سياسة الاستبدال والإرجاع\nيمكنك الاستبدال أو الإرجاع خلال ١٤ يوم من الاستلام بشرط أن يكون المنتج بحالته الأصلية ولم يتم فتحه.\nللطلب تواصل معنا على واتساب.",
  "shipping-policy":
    "# سياسة الشحن\nنشحن لجميع محافظات مصر، ومدة التوصيل من يومين إلى خمسة أيام عمل حسب المحافظة.",
  "privacy-policy":
    "# سياسة الخصوصية\nخصوصيتك تهمنا. نجمع فقط المعلومات اللازمة لمعالجة وتسليم طلبك.\n## المعلومات التي نجمعها:\n- الاسم، رقم الهاتف، العنوان، البريد الإلكتروني، وتفاصيل الطلب.\n- لا نخزن أو نستخدم تفاصيل بطاقات الائتمان/الخصم.\n## كيف نستخدم بياناتك:\n- لمعالجة الطلبات، وترتيب التوصيل، وتقديم دعم العملاء.\n## حماية البيانات:\n- نحن لا نبيع أو نشارك معلوماتك مع أطراف ثالثة لأغراض التسويق.\n- جميع البيانات الحساسة مشفرة ومعالجة بأمان.\n## حقوقك:\n- يمكنك طلب الوصول أو التصحيح أو الإزالة من الاتصالات التسويقية في أي وقت.",
  "terms-of-service":
    "# الشروط والأحكام\nباستخدامك موقع Dubai Scents وإتمامك أي طلب، فأنت توافق على الشروط التالية.\n## المنتجات:\n- جميع العطور المعروضة أصلية 100%.\n- قد تختلف ألوان العبوات قليلًا عن الصور المعروضة بسبب إضاءة التصوير.\n## الأسعار والدفع:\n- جميع الأسعار بالجنيه المصري وتشمل الضريبة ما لم يذكر غير ذلك.\n- الدفع عند الاستلام أو بالوسائل المتاحة على الموقع وقت الطلب.\n## الطلبات:\n- يعتبر الطلب مؤكدًا بعد تواصل فريقنا معك للتأكيد.\n- نحتفظ بحق إلغاء أي طلب في حال عدم توفر المنتج أو وجود خطأ في السعر، مع إبلاغك فورًا.\n## الشحن والتوصيل:\n- يتم التوصيل خلال المدة الموضحة عند إتمام الطلب حسب المحافظة.\n- يرجى التأكد من صحة العنوان ورقم الهاتف لتجنب تأخير التوصيل.\n## الإرجاع والاستبدال:\n- تخضع عمليات الإرجاع والاستبدال لسياسة الاستبدال والاسترجاع المنشورة على الموقع.\n## الخصوصية:\n- بياناتك محمية وفق سياسة الخصوصية المنشورة على الموقع.",
};

export function getContentPage(handle: string, kind?: "page" | "policy") {
  const candidates = aliases[handle] ?? [handle];
  for (const candidate of candidates) {
    const found = pages.find(
      (page) => page.handle === candidate && (!kind || page.kind === kind)
    );
    if (found) return found;
  }
  return null;
}

export async function getContentPageLive(
  handle: string,
  kind?: "page" | "policy"
): Promise<ContentPage | null> {
  const candidates = aliases[handle] ?? [handle];
  for (const candidate of candidates) {
    try {
      const found = await rows(
        sql`SELECT slug, title, content FROM pages WHERE slug = ${candidate} AND published = true LIMIT 1`
      );
      const data = found[0];
      if (data?.content) {
        return {
          handle,
          title: data.title || pageTitlesAr[handle] || handle,
          body: String(data.content),
          kind: kind ?? "page",
        };
      }
    } catch {}
  }
  const fromFile = getContentPage(handle);
  if (fromFile) return { ...fromFile, handle };
  const fallback = defaultBodies[handle] ?? defaultBodies[candidates[0]];
  if (fallback) {
    return {
      handle,
      title: pageTitlesAr[handle] ?? handle,
      body: fallback,
      kind: kind ?? "page",
    };
  }
  return null;
}

export function listPolicies() {
  return pages.filter((page) => page.kind === "policy");
}
