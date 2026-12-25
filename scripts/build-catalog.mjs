// Transforms data/source-catalog.json into the compact data/catalog.json + data/pages.json used by the app.
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";

const source = JSON.parse(await readFile("data/source-catalog.json", "utf8"));

export const BRAND_HANDLES = ["lattafa", "ibrahim-al-qurashi", "gissah", "abdulsamad-al-qurashi", "afnan", "ajmal", "al-ezz-lel-oud", "al-majed-oud", "al-rasasi", "al-rawnaq-incense", "almas-perfumes", "amouage", "arabian-oud", "arabiyat-prestige", "ard-al-zaafaran", "armaf", "assaf", "ateej", "dkhoon-emirates", "faan-perfumes", "french-avenue", "ghalati", "gulf-orchid", "iven", "jean-antoine", "khadlaj", "laverne", "la-bonheur", "le-falcone", "maison-alhambra", "matin-martin", "mishary-al-afasy", "mykonos", "oman-luxury", "osma", "otoori", "paris-corner", "rayhaan", "reef", "riffs", "samam", "sedra", "swiss-arabian", "volare", "zimaya"];
const BRAND_TITLES = { "ibrahim-al-qurashi": "IBRAQ (IBRAHIM AL QURASHI)", "la-bonheur": "LE BONHEUR", "le-falcone": "LE FALCONE & AMARAN & CAMARA", riffs: "RIIFFS", "al-rawnaq-incense": "AL RAWNAQ" };

const OWN = {
  phoneIntl: "+201274241747",
  phoneLocal: "01274241747",
  instagram: "https://www.instagram.com/_dubai_scents",
  facebook: "https://www.facebook.com/share/1JZR7tYthc/",
  tiktok: "https://www.tiktok.com/@dubaiscents4",
};
const rebrand = (text) => text
  .replace(/[\w.+-]+@(?:www\.)?emaratiscents?\.com/gi, `واتساب ${OWN.phoneIntl}`)
  .replace(/https?:\/\/(?:www\.)?instagram\.com\/[^"'\s<]*/gi, OWN.instagram)
  .replace(/https?:\/\/(?:www\.)?(?:facebook|fb)\.com\/[^"'\s<]*/gi, OWN.facebook)
  .replace(/https?:\/\/(?:www\.)?tiktok\.com\/[^"'\s<]*/gi, OWN.tiktok)
  .replace(/https?:\/\/(?:www\.)?emaratiscents\.com\/?/gi, "/")
  .replace(/@emarati[._]?scents?/gi, "@_dubai_scents")
  .replace(/\+?\s?20\s?10\s?4457\s?5233/g, OWN.phoneIntl)
  .replace(/0?10\s?4457\s?5233/g, OWN.phoneLocal)
  .replace(/emarati\s*scents?/gi, "Dubai Scents")
  .replace(/emaratiscents/gi, "dubaiscents");

const decode = (text) => text
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;|&#x27;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&rsquo;/g, "’").replace(/&lsquo;/g, "‘");

function htmlToText(html) {
  return rebrand(decode((html || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")))
    .split("\n").map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line) => line && !/^[━─=_\-*]{3,}$/.test(line) && !/^barcode/i.test(line))
    .join("\n");
}

function sanitizeHtml(html) {
  return rebrand((html || "")
    .replace(/<(script|style|iframe|form|object|embed|noscript)[\s\S]*?<\/\1>/gi, "")
    .replace(/<(meta|link|input|button)[^>]*>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\sstyle="[^"]*"/gi, "")
    .replace(/\sdata-[\w-]+="[^"]*"/gi, "")
    .replace(/<!--[\s\S]*?-->/g, ""));
}

const splitNotes = (value) => value.replace(/\.$/, "").split(/,|،|\band\b|&|\//i).map((note) => note.replace(/^[•\-–\s]+/, "").replace(/notes?$/i, "").trim()).filter((note) => note && note.length < 40);

function parsePyramid(text) {
  const pyramid = { top: [], heart: [], base: [] };
  let current = null;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const match = line.match(/^(top|head|opening|heart|middle|mid|base|dry\s*down)(?:\s*notes?)?\s*(?:are|is|:|-|–)\s*(.*)$/i);
    if (match) {
      const key = /^(top|head|opening)/i.test(match[1]) ? "top" : /^(heart|middle|mid)/i.test(match[1]) ? "heart" : "base";
      current = key;
      if (match[2]) pyramid[key].push(...splitNotes(match[2]));
      continue;
    }
    if (current && /^[•\-–]/.test(line)) { pyramid[current].push(...splitNotes(line)); continue; }
    current = null;
  }
  for (const key of Object.keys(pyramid)) pyramid[key] = [...new Set(pyramid[key])].slice(0, 8);
  return pyramid;
}

function detectGender(text, title, collections) {
  const t = `${title}\n${text}`.toLowerCase();
  const explicit = t.match(/shop for men\s*\/\s*women\s*:\s*(\w+)/i) || t.match(/gender\s*:\s*(?:for\s*)?(\w+)/i);
  const word = explicit?.[1]?.toLowerCase();
  if (word) { if (word.startsWith("uni")) return "unisex"; if (word.startsWith("wom") || word.startsWith("her") || word.startsWith("fem")) return "women"; if (word.startsWith("men") || word.startsWith("him") || word.startsWith("hom")) return "men"; }
  if (/\bunisex\b/.test(t)) return "unisex";
  const women = /\b(for women|women|pour femme|for her|feminine|woman)\b/.test(t);
  const men = /\b(for men|men|pour homme|for him|masculine|man)\b/.test(t);
  if (women && !men) return "women";
  if (men && !women) return "men";
  if (men && women) return "unisex";
  const inMen = collections.includes("men"), inWomen = collections.includes("women");
  if (inMen && !inWomen) return "men";
  if (inWomen && !inMen) return "women";
  return "unisex";
}

function detectCategory(text) {
  const t = text.toLowerCase();
  const score = (words) => words.reduce((sum, word) => sum + (t.match(new RegExp(`\\b${word}`, "g"))?.length ?? 0), 0);
  const scores = {
    woody: score(["oud", "wood", "leather", "cedar", "sandal", "vetiver", "agarwood", "patchouli", "incense", "bakhoor", "bakhur", "smoky"]),
    floral: score(["rose", "jasmine", "floral", "flower", "peony", "iris", "tuberose", "lily", "orchid", "violet", "freesia", "magnolia"]),
    fresh: score(["citrus", "marine", "aquatic", "fresh", "bergamot", "lemon", "sea", "mint", "ocean", "grapefruit", "aqua"]),
    oriental: score(["vanilla", "amber", "oriental", "spic", "caramel", "tonka", "saffron", "praline", "honey", "gourmand", "tobacco", "coffee", "sweet"]),
  };
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][1] > 0 ? Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0] : "oriental";
}

function detectSize(title, text) {
  if (/\b(set|bundle|collection|kit)\b/i.test(title)) return "طقم";
  const m = `${title}\n${text}`.match(/(\d{1,3}(?:\.\d)?)\s?(ml|g|gm)\b/i);
  if (!m) return "100 مل";
  return m[2].toLowerCase() === "ml" ? `${m[1]} مل` : `${m[1]} جم`;
}

const collectionSize = Object.fromEntries(source.collections.map((c) => [c.handle, c.productHandles.length]));
const products = source.products.map((p) => {
  const description = htmlToText(p.descriptionHtml);
  const collections = p.collections.nodes.map((c) => c.handle);
  const brandHandle = collections.filter((h) => BRAND_HANDLES.includes(h)).sort((a, b) => collectionSize[a] - collectionSize[b])[0] ?? "other-brands";
  const brandCollection = source.collections.find((c) => c.handle === brandHandle);
  const variant = p.variants.nodes[0];
  const price = Math.round(Number(variant?.price?.amount ?? p.priceRange.minVariantPrice.amount));
  const compare = Math.round(Number(variant?.compareAtPrice?.amount ?? 0));
  const images = p.images.nodes.slice(0, 8).map((_, i) => `/images/p/${p.handle}-${i + 1}.webp`).filter((path) => existsSync(`public${path}`));
  const pyramid = parsePyramid(description);
  const title = rebrand(decode(p.title)).trim();
  return {
    slug: p.handle,
    name: title,
    brand: (BRAND_TITLES[brandHandle] ?? brandCollection?.title ?? "MORE BRANDS").toUpperCase(),
    brandHandle,
    description,
    price,
    compareAt: compare > price ? compare : null,
    images,
    available: Boolean(p.availableForSale),
    gender: detectGender(description, title, collections),
    category: detectCategory(`${title}\n${description}`),
    size: detectSize(title, description),
    pyramid,
    notes: [...pyramid.top, ...pyramid.heart, ...pyramid.base].slice(0, 10),
    collections,
    bestseller: collections.includes("best-sellers") || p.tags.includes("best"),
    isNew: collections.includes("new-in") || p.tags.includes("new"),
    isDeal: collections.includes("insane-deals"),
    createdAt: p.createdAt,
  };
}).filter((p) => p.price > 0);

const collections = source.collections.map((c, index) => ({
  handle: c.handle,
  title: (BRAND_TITLES[c.handle] ?? rebrand(decode(c.title))).trim(),
  description: htmlToText(c.description || ""),
  image: c.image?.url && existsSync(`public/images/c/${c.handle}.webp`) ? `/images/c/${c.handle}.webp` : null,
  isBrand: BRAND_HANDLES.includes(c.handle),
  position: BRAND_HANDLES.includes(c.handle) ? BRAND_HANDLES.indexOf(c.handle) : 100 + index,
  productHandles: c.productHandles,
}));
const orphanBrand = products.filter((p) => p.brandHandle === "other-brands").map((p) => p.slug);
if (orphanBrand.length) collections.push({ handle: "other-brands", title: "MORE BRANDS", description: "", image: null, isBrand: true, position: 999, productHandles: orphanBrand });

const policyMap = { privacyPolicy: "privacy-policy", refundPolicy: "refund-policy", shippingPolicy: "shipping-policy", termsOfService: "terms-of-service" };
const pages = [
  ...source.pages.filter((p) => !["wishlist", "delete"].includes(p.handle)).map((p) => ({ handle: p.handle, title: rebrand(p.title), body: sanitizeHtml(p.body), kind: "page" })),
  ...Object.entries(policyMap).filter(([key]) => source.shop?.[key]?.body).map(([key, handle]) => ({ handle, title: rebrand(source.shop[key].title), body: sanitizeHtml(source.shop[key].body), kind: "policy" })),
];

await writeFile("data/catalog.json", JSON.stringify({ products, collections }));
await writeFile("data/pages.json", JSON.stringify(pages, null, 1));
const noImage = products.filter((p) => !p.images.length).length;
const genders = products.reduce((acc, p) => ({ ...acc, [p.gender]: (acc[p.gender] || 0) + 1 }), {});
const withNotes = products.filter((p) => p.notes.length).length;
console.log(`products ${products.length} (no image: ${noImage}, with notes: ${withNotes}), collections ${collections.length}, brands ${collections.filter((c) => c.isBrand).length}, orphan ${orphanBrand.length}, pages ${pages.length}`, genders);
