// Generates a fully static, build-free version of the storefront into ./static-site
// (plain HTML + one CSS file + one JS file + images). Upload the folder to any web host.
// Usage: node scripts/build-static.mjs   (after `npm run build` so the compiled CSS exists)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const S = require("../static-src/shared.js");
const OUT = "static-site";
const catalog = JSON.parse(readFileSync("data/catalog.json", "utf8"));
const pages = JSON.parse(readFileSync("data/pages.json", "utf8"));

/* ---------------- icons ---------------- */
const LUCIDE = ["heart", "plus", "star", "search", "shopping-bag", "menu", "x", "user", "chevron-left", "chevron-right", "chevron-down", "truck", "shield-check", "rotate-ccw", "gift", "flame", "arrow-left", "minus", "trash-2", "zap", "check", "package-check", "map-pin", "clock-3", "droplets", "leaf", "send", "sparkles", "lock-keyhole", "banknote", "circle-check", "sliders-horizontal"];
const toAttrs = (attrs) => Object.entries(attrs).filter(([k]) => k !== "key").map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}="${v}"`).join(" ");
for (const name of LUCIDE) {
  let src = readFileSync(`node_modules/lucide-react/dist/esm/icons/${name}.mjs`, "utf8");
  for (let hop = 0; hop < 3; hop++) {
    const alias = src.match(/export \{ default \} from '\.\/([\w-]+)\.mjs'/);
    if (!alias) break;
    src = readFileSync(`node_modules/lucide-react/dist/esm/icons/${alias[1]}.mjs`, "utf8");
  }
  const match = src.match(/const __iconData = (\{[\s\S]*?\n\});/);
  if (!match) throw new Error(`icon parse failed: ${name}`);
  const nodes = Function(`return ${match[1]}`)().node;
  S.ICONS[name] = `<symbol id="i-${name}" viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${nodes.map(([tag, attrs]) => `<${tag} ${toAttrs(attrs)}/>`).join("")}</g></symbol>`;
}
S.ICONS.whatsapp = '<symbol id="i-whatsapp" viewBox="0 0 24 24"><g fill="currentColor"><path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2a9.94 9.94 0 0 0-8.6 14.9L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22A9.93 9.93 0 0 0 19.05 4.9Zm-7 15.25a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 1 1 7 3.86Zm4.53-6.18c-.25-.13-1.47-.73-1.7-.81-.22-.08-.39-.12-.55.13-.17.25-.64.8-.78.97-.15.16-.29.18-.54.06a6.77 6.77 0 0 1-3.36-2.94c-.25-.44.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04 4.77 4.77 0 0 0 1 2.53 10.9 10.9 0 0 0 4.18 3.69c1.55.67 2.16.73 2.94.61.47-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z"/></g></symbol>';
S.ICONS.tiktok = '<symbol id="i-tiktok" viewBox="0 0 24 24"><g fill="currentColor"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.6c.27 0 .53.04.77.12V9.77a5.69 5.69 0 0 0-.77-.05A5.69 5.69 0 1 0 15.54 15.4V9.06a7.34 7.34 0 0 0 4.3 1.38V7.35a4.29 4.29 0 0 1-3.24-1.53Z"/></g></symbol>';
S.ICONS.facebook = '<symbol id="i-facebook" viewBox="0 0 24 24"><g fill="currentColor"><path d="M13.5 21v-7.6h2.56l.38-2.97H13.5v-1.9c0-.86.24-1.44 1.47-1.44h1.57V4.43A21 21 0 0 0 14.25 4.3c-2.27 0-3.82 1.38-3.82 3.93v2.2H7.86v2.97h2.57V21h3.07Z"/></g></symbol>';
S.ICONS.instagram = '<symbol id="i-instagram" viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" fill="none"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/></g><circle cx="17.4" cy="6.6" r="1" fill="currentColor"/></symbol>';
const SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">${Object.values(S.ICONS).join("")}</svg>`;
const I = S.icon, esc = S.esc, fp = S.formatPrice, tc = S.titleCase, B = S.BRAND;

/* ---------------- data ---------------- */
function hashNumber(value, min, max) { let h = 0; for (const c of value) h = (h * 31 + c.charCodeAt(0)) >>> 0; return min + (h % (max - min + 1)); }
const strip = (p) => p.replace(/^\//, "");
const products = catalog.products.map((p, index) => ({
  ...p, index,
  image: p.images[0] ? strip(p.images[0]) : "images/brand/logo-mark.jpg",
  image2: p.images[1] ? strip(p.images[1]) : null,
  gallery: (p.images.length ? p.images : ["/images/brand/logo-mark.jpg"]).map(strip),
  rating: (4.5 + hashNumber(p.slug + "r", 0, 5) / 10).toFixed(1),
  reviews: hashNumber(p.slug + "v", 6, 240),
  created: Math.round(Date.parse(p.createdAt) / 86400000),
}));
const bySlug = new Map(products.map((p) => [p.slug, p]));
const collections = catalog.collections;
const colByHandle = new Map(collections.map((c) => [c.handle, c]));
const brands = collections.filter((c) => c.isBrand).sort((a, b) => a.position - b.position).map((c) => ({ ...c, total: products.filter((p) => p.brandHandle === c.handle).length, image: c.image ? strip(c.image) : null }));
const colProducts = (handle) => (colByHandle.get(handle)?.productHandles ?? []).map((h) => bySlug.get(h)).filter(Boolean);
const TITLES_AR = { all: "كل المنتجات", men: "عطور رجالي", women: "عطور حريمي", unisex: "عطور للجنسين", "new-in": "وصل حديثًا", "best-sellers": "الأكثر مبيعًا", "insane-deals": "عروض مجنونة 🔥", sale: "التخفيضات", bundles: "البكجات والهدايا", incense: "البخور" };
const GENDER_AR = { men: "رجالي", women: "حريمي", unisex: "للجنسين" };
const CATEGORY_AR = { oriental: "شرقي", woody: "خشبي", floral: "زهري", fresh: "منعش" };

/* ---------------- layout ---------------- */
const NAV = [["", "الرئيسية"], ["collections/men.html", "رجالي"], ["collections/women.html", "حريمي"], ["collections/unisex.html", "للجنسين"], ["collections/new-in.html", "وصل حديثًا"], ["collections/best-sellers.html", "الأكثر مبيعًا"], ["collections/index.html", "الماركات", true], ["collections/insane-deals.html", "العروض 🔥"], ["collections/all.html", "كل المنتجات"], ["pages/about-us.html", "من نحن"]];
const TOP_BRANDS = ["lattafa", "al-rasasi", "gissah", "amouage", "armaf", "afnan", "french-avenue", "maison-alhambra", "khadlaj", "arabiyat-prestige", "assaf", "ibrahim-al-qurashi", "swiss-arabian", "laverne", "al-ezz-lel-oud", "gulf-orchid", "le-falcone", "sedra"];
const socialLinks = (cls) => [[B.tiktok, "tiktok", "تيك توك"], [B.instagram, "instagram", "إنستجرام"], [B.facebook, "facebook", "فيسبوك"], [S.whatsappLink(), "whatsapp", "واتساب"]].map(([href, ic, label]) => `<a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label}" title="${label}" class="grid size-9 place-items-center rounded-full border transition ${cls}">${I(ic, 16)}</a>`).join("");

function logo(r, compact = false) {
  return `<a href="${r}index.html" dir="ltr" class="group inline-flex items-center gap-2 leading-none" aria-label="Dubai Scents - الرئيسية"><span class="relative shrink-0 overflow-hidden ${compact ? "h-11 w-7" : "h-12 w-8 sm:h-14 sm:w-9"}"><img src="${r}images/brand/logo-bottle.jpg" alt="" class="absolute inset-0 h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110"></span><span class="flex flex-col items-center"><span class="font-brand font-semibold text-copper ${compact ? "text-lg" : "text-[19px] sm:text-[25px]"}">DUBAI SCENTS</span><span class="font-brand mt-1 hidden text-[6.5px] font-medium tracking-[.16em] text-gold sm:block">WHEN SCENT BECOMES A MASTERPIECE</span></span></a>`;
}

function header(r, active) {
  const navItems = NAV.map(([href, label, mega]) => {
    const on = active === href;
    const link = `<a href="${r}${href || "index.html"}" class="relative flex items-center gap-1 py-3 text-[13px] font-medium transition-colors hover:text-gold ${on ? "text-gold after:absolute after:bottom-0 after:right-0 after:h-0.5 after:w-full after:bg-gold" : ""}">${label}${mega ? I("chevron-down", 13) : ""}</a>`;
    if (!mega) return `<li>${link}</li>`;
    return `<li class="group/mega">${link}<div class="invisible absolute inset-x-0 top-full border-y border-line bg-paper opacity-0 shadow-xl transition group-hover/mega:visible group-hover/mega:opacity-100"><div class="container-ds grid grid-cols-6 gap-x-6 gap-y-2 py-6">${TOP_BRANDS.map((h) => `<a href="${r}collections/${h}.html" class="font-brand py-1 text-[11px] font-semibold text-ink/70 hover:text-gold">${esc(colByHandle.get(h)?.title ?? h)}</a>`).join("")}<a href="${r}collections/index.html" class="col-span-6 mt-2 border-t border-line pt-3 text-xs font-semibold text-gold">عرض كل الماركات ←</a></div></div></li>`;
  }).join("");
  return `<div class="bg-forest text-ivory"><div class="container-ds flex items-center justify-center gap-4 py-2 text-[11px] font-medium tracking-wide md:justify-between"><a href="${S.whatsappLink()}" target="_blank" rel="noopener noreferrer" class="hidden items-center gap-1.5 text-gold-light hover:text-white md:flex" dir="ltr">WhatsApp · ${B.whatsappDisplay}</a><p>توصيل لكل محافظات مصر <span class="mx-2 text-gold-light">◆</span> شحن مجاني فوق ١٬٥٠٠ ج.م <span class="mx-2 hidden text-gold-light sm:inline">◆</span><span class="hidden sm:inline"> عطور أصلية ١٠٠٪</span></p><div class="hidden items-center gap-1 md:flex">${socialLinks("size-6 border-transparent text-gold-light hover:text-white [&_svg]:size-3.5")}</div></div></div>
<header class="sticky top-0 z-40 border-b border-line/80 bg-paper/95 backdrop-blur-xl">
<div class="container-ds flex h-[72px] items-center justify-between gap-4">
<div class="flex flex-1 items-center gap-1"><button type="button" data-open-menu class="grid size-10 place-items-center lg:hidden" aria-label="فتح القائمة">${I("menu", 22)}</button><button type="button" data-open-search class="hidden h-10 w-64 items-center gap-2 border border-line bg-white px-3 text-xs text-ink/45 transition hover:border-gold lg:flex" aria-label="البحث">${I("search", 16)} ابحث عن عطر أو ماركة…</button></div>
${logo(r)}
<div class="flex flex-1 items-center justify-end gap-1 sm:gap-2"><button type="button" data-open-search class="grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold lg:hidden" aria-label="البحث">${I("search", 20)}</button><a href="${r}wishlist.html" class="relative hidden size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold sm:grid" aria-label="المفضلة">${I("heart", 20)}<span data-wish-count class="ds-hide absolute left-0 top-0 grid size-4 place-items-center rounded-full bg-gold font-latin text-[9px] text-white">0</span></a><button type="button" data-open-cart class="relative grid size-10 place-items-center rounded-full transition-colors hover:bg-ivory hover:text-gold" aria-label="سلة التسوق">${I("shopping-bag", 20)}<span data-cart-count class="ds-hide absolute left-0 top-0 grid min-w-4 place-items-center rounded-full bg-gold px-1 font-latin text-[9px] text-white">0</span></button></div>
</div>
<nav class="hidden border-t border-line/70 lg:block" aria-label="التنقل الرئيسي"><ul class="container-ds flex items-center justify-center gap-6 xl:gap-8">${navItems}</ul></nav>
</header>`;
}

function overlays(r) {
  const mobileLinks = NAV.map(([href, label]) => `<a href="${r}${href || "index.html"}" class="border-b border-line py-3.5 text-[15px] font-medium">${label}</a>`).join("");
  return `<div id="mobile-menu" class="ds-hide fixed inset-0 z-50 lg:hidden"><button type="button" data-close-menu class="absolute inset-0 bg-ink/45 backdrop-blur-sm" aria-label="إغلاق القائمة"></button><div class="slide-in-right thin-scroll absolute bottom-0 right-0 top-0 w-[86%] max-w-sm overflow-y-auto bg-paper p-6 shadow-2xl"><div class="flex items-center justify-between">${logo(r, true)}<button type="button" data-close-menu aria-label="إغلاق">${I("x", 24)}</button></div><button type="button" data-open-search class="mt-6 flex h-11 w-full items-center gap-2 border border-line bg-white px-3 text-xs text-ink/45">${I("search", 16)} ابحث عن عطر أو ماركة…</button><nav class="mt-4 flex flex-col">${mobileLinks}<a href="${r}wishlist.html" class="border-b border-line py-3.5 text-[15px] font-medium">المفضلة</a><a href="${r}pages/contact.html" class="border-b border-line py-3.5 text-[15px] font-medium">تواصل معنا</a></nav><p class="mt-6 text-center text-[11px] text-ink/45">تابعنا على</p><div class="mt-3 flex items-center justify-center gap-3">${socialLinks("border-line text-gold hover:border-gold hover:bg-gold hover:text-white")}</div></div></div>
<div id="cart-drawer" class="ds-hide fixed inset-0 z-[70]"><button type="button" data-close-cart class="fade-in absolute inset-0 bg-ink/50 backdrop-blur-[2px]" aria-label="إغلاق السلة"></button><aside id="cart-panel" class="slide-in absolute bottom-0 left-0 top-0 flex w-full max-w-[440px] flex-col bg-paper shadow-2xl" role="dialog" aria-modal="true" aria-label="سلة التسوق"></aside></div>
<div id="search-overlay" class="ds-hide fixed inset-0 z-[80] overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm sm:p-8" role="dialog" aria-modal="true" aria-label="البحث"><button type="button" data-close-search class="fixed inset-0 cursor-default" aria-label="إغلاق البحث"></button><div class="scale-in relative mx-auto mt-[5vh] w-full max-w-3xl bg-paper shadow-2xl"><div class="flex items-center gap-3 border-b border-line px-5 py-4 sm:px-7">${I("search", 22, "shrink-0 text-gold")}<input id="search-input" class="min-w-0 flex-1 bg-transparent py-2 text-lg outline-none placeholder:text-ink/35" placeholder="ابحث عن عطر أو ماركة… مثال: Khamrah، Lattafa" aria-label="كلمة البحث" autocomplete="off"><button type="button" data-close-search class="grid size-9 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق">${I("x", 20)}</button></div><div id="search-results" class="max-h-[65vh] overflow-y-auto p-5 sm:p-7"></div></div></div>
<a href="${S.whatsappLink(`مرحبًا ${B.name}، أريد الاستفسار عن العطور`)}" target="_blank" rel="noopener noreferrer" aria-label="تواصل معنا على واتساب" class="group fixed bottom-5 left-5 z-[55] flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_12px_30px_rgba(37,211,102,.35)] transition hover:scale-105">${I("whatsapp", 26)}<span class="hidden max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold transition-all duration-300 group-hover:max-w-40 sm:inline">اطلب عبر واتساب</span></a>`;
}

function footer(r) {
  const li = (href, label) => `<li><a class="hover:text-white" href="${r}${href}">${label}</a></li>`;
  return `<footer class="relative overflow-hidden bg-forest text-ivory"><div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-copper opacity-70"></div>
<div class="container-ds grid gap-10 border-b border-white/10 py-14 md:grid-cols-2 md:items-center"><div><p class="font-brand text-[11px] text-gold-light">STAY IN THE SCENT</p><h2 class="font-display mt-3 text-3xl md:text-4xl">كن أول من يعرف عن العروض والإصدارات الجديدة</h2><p class="mt-3 text-sm font-light text-ivory/65">تابعنا على حساباتنا أو راسلنا على واتساب ليصلك كل جديد.</p></div><div class="flex flex-wrap gap-3 md:justify-end"><a href="${S.whatsappLink(`مرحبًا ${B.name}، أريد متابعة العروض الجديدة`)}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-whatsapp">${I("whatsapp", 18)} تابع العروض على واتساب</a></div></div>
<div class="container-ds grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
<div><div class="marble-bg inline-flex rounded-sm px-5 py-3">${logo(r)}</div><p class="mt-5 max-w-xs text-sm font-light leading-7 text-ivory/60">حين يصبح العطر تحفة فنية. أشهر العطور العربية والعالمية الأصلية بأفضل الأسعار وتوصيل لكل محافظات مصر.</p><div class="mt-5 flex items-center gap-3">${socialLinks("border-white/20 text-ivory hover:border-gold hover:bg-gold hover:text-white")}</div></div>
<div><h3 class="mb-5 text-sm font-semibold text-gold-light">تسوّق</h3><ul class="space-y-3 text-sm font-light text-ivory/65">${li("collections/all.html", "كل المنتجات")}${li("collections/index.html", "كل الماركات")}${li("collections/men.html", "عطور رجالي")}${li("collections/women.html", "عطور حريمي")}${li("collections/unisex.html", "عطور للجنسين")}${li("collections/new-in.html", "وصل حديثًا")}${li("collections/best-sellers.html", "الأكثر مبيعًا")}${li("collections/insane-deals.html", "عروض مجنونة")}</ul></div>
<div><h3 class="mb-5 text-sm font-semibold text-gold-light">معلومات</h3><ul class="space-y-3 text-sm font-light text-ivory/65">${li("pages/about-us.html", "من نحن")}${li("pages/contact.html", "تواصل معنا")}${li("pages/return-policy.html", "سياسة الاستبدال والإرجاع")}${li("policies/privacy-policy.html", "سياسة الخصوصية")}${li("policies/refund-policy.html", "سياسة الاسترداد")}${li("policies/terms-of-service.html", "الشروط والأحكام")}${li("wishlist.html", "المفضلة")}</ul></div>
<div><h3 class="mb-5 text-sm font-semibold text-gold-light">تواصل معنا</h3><div class="space-y-4 text-sm font-light leading-6 text-ivory/65"><a href="${S.whatsappLink(`مرحبًا ${B.name}`)}" target="_blank" rel="noopener noreferrer" class="flex items-center gap-3 rounded-sm border border-[#25D366]/40 bg-[#25D366]/10 p-3 transition hover:bg-[#25D366]/20">${I("whatsapp", 22, "shrink-0 text-[#25D366]")}<span><span class="block text-[11px] text-ivory/50">اطلب أو استفسر عبر واتساب</span><span class="font-latin font-semibold text-white" dir="ltr">${B.whatsappDisplay}</span></span></a><p class="flex gap-3">${I("map-pin", 17, "mt-1 shrink-0 text-gold")} مصر — توصيل لكل المحافظات</p><p class="flex gap-3">${I("clock-3", 17, "mt-1 shrink-0 text-gold")} يوميًا من ١٢ ظهرًا حتى ١٢ منتصف الليل</p></div></div>
</div><div class="border-t border-white/10 py-5 text-center text-[11px] font-light text-ivory/45">© ${new Date().getFullYear()} <span class="font-brand">Dubai Scents</span> — When scent becomes a masterpiece.</div></footer>`;
}

function layout({ file, title, description, body, active = "", image, jsonLd }) {
  const depth = file.split("/").length - 1;
  const r = "../".repeat(depth);
  const fullTitle = title ? `${title} | Dubai Scents` : "Dubai Scents | When scent becomes a masterpiece";
  const html = `<!doctype html>
<html lang="ar" dir="rtl" data-root="${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || "Dubai Scents — عطور أصلية 100٪ من أشهر الماركات العربية والعالمية بأفضل الأسعار وتوصيل لكل محافظات مصر.")}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:image" content="${r}${image || "images/brand/hero.jpg"}">
<meta name="theme-color" content="#4b2f22">
<link rel="icon" href="${r}assets/img/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@300;400;500;600;700&family=Manrope:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="${r}assets/css/style.css">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body class="antialiased">
${SPRITE}
${header(r, active)}
<main>
${body(r)}
</main>
${footer(r)}
${overlays(r)}
<script src="${r}assets/js/data.js" defer></script>
<script src="${r}assets/js/app.js" defer></script>
</body>
</html>`;
  const target = path.join(OUT, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, html);
}

const breadcrumb = (r, items) => `<div class="flex flex-wrap items-center justify-center gap-2 text-[11px] text-ink/45 sm:justify-start">${items.map(([href, label], i) => (i ? I("chevron-left", 12) : "") + (href ? `<a href="${r}${href}" class="hover:text-gold">${label}</a>` : `<span class="text-ink/70" dir="auto">${label}</span>`)).join("")}</div>`;
const sectionHead = (eyebrow, title, href, r) => `<div class="mb-7 flex items-end justify-between gap-4"><div><p class="font-brand text-[11px] font-semibold text-gold">${eyebrow}</p><h2 class="font-display mt-1.5 text-2xl font-semibold md:text-3xl">${title}</h2></div>${href ? `<a href="${r}${href}" class="flex shrink-0 items-center gap-2 border-b border-ink/25 pb-1 text-xs hover:border-gold hover:text-gold">عرض الكل ${I("arrow-left", 14)}</a>` : ""}</div>`;
let railId = 0;
const rail = (items, r) => S.railHTML(items, r, `rail-${++railId}`);
const sortByAvailability = (list) => list.map((p, i) => [p, i]).sort((a, b) => (b[0].available - a[0].available) || a[1] - b[1]).map(([p]) => p);

/* ---------------- clean output ---------------- */
rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/assets/css`, { recursive: true });
mkdirSync(`${OUT}/assets/js`, { recursive: true });
mkdirSync(`${OUT}/assets/img`, { recursive: true });

/* ---------------- home ---------------- */
const SECTIONS = [["best-sellers", "BEST SELLERS", "الأكثر مبيعًا"], ["insane-deals", "INSANE DEALS", "عروض مجنونة 🔥"], ["new-in", "LATEST RELEASE", "وصل حديثًا"], ["sedra", "SEDRA", "سدرة"], ["mykonos", "MYKONOS", "ميكونوس"], ["laverne", "LAVERNE", "لافيرن"], ["khadlaj", "KHADLAJ", "خدلج"], ["french-avenue", "FRENCH AVENUE", "فرنش أفينيو"], ["assaf", "ASSAF", "عساف"], ["top-lattafas-items", "LATTAFA", "أفضل عطور لطافة"], ["give-me-gourmand", "GIVE ME GOURMAND", "عطور جورماند"], ["la-bonheur", "LE BONHEUR", "لو بونور"], ["gissah", "GISSAH", "قصة"], ["al-ezz-lel-oud", "AL EZZ LEL OUD", "العز للعود"], ["zeina-elnaggar-s-signature-bundles", "SIGNATURE BUNDLES", "بكجات زينة النجار"], ["ghalati", "GHALATI", "غلاتي"], ["al-rasasi", "AL RASASI", "الرصاصي"], ["amouage", "AMOUAGE", "أمواج"], ["bundles", "BUNDLES & GIFTS", "البكجات والهدايا"]];
layout({
  file: "index.html", active: "",
  body: (r) => `
<section class="marble-bg relative overflow-hidden"><div class="absolute inset-0"><img src="${r}images/brand/hero.jpg" alt="زجاجة عطر Dubai Scents النحاسية على رخام عاجي" class="absolute inset-0 h-full w-full -scale-x-100 object-cover object-[70%_center] max-lg:opacity-40 lg:object-center"><div class="absolute inset-0 bg-gradient-to-l from-[#f7f1e9] via-[#f7f1e9]/80 to-transparent lg:via-[#f7f1e9]/45"></div></div>
<div class="container-ds relative grid min-h-[540px] items-center py-14 lg:min-h-[600px] lg:grid-cols-2"><div class="reveal relative z-10 max-w-xl"><div class="flex items-center gap-3"><span class="gold-line"></span><p class="font-brand text-[10px] font-semibold text-gold sm:text-[11px]">WHEN SCENT BECOMES A MASTERPIECE</p></div><p class="font-brand mt-5 text-[42px] font-semibold leading-none text-copper sm:text-[60px] lg:text-[72px]" dir="ltr" style="text-align:right">DUBAI<br>SCENTS</p><h1 class="font-display mt-5 text-[30px] font-medium leading-[1.3] sm:text-[40px]">بيت العطور العربية <span class="text-gold">في مصر</span></h1><p class="mt-4 max-w-md text-[15px] font-light leading-8 text-ink/65">أكثر من ${products.length.toLocaleString("ar-EG")} عطر أصلي ١٠٠٪ من ${brands.length.toLocaleString("ar-EG")} ماركة — لطافة، الرصاصي، قصة، العز للعود، أمواج وغيرها، بأفضل الأسعار وتوصيل لكل المحافظات.</p><div class="mt-7 flex flex-wrap gap-3"><a href="${r}collections/all.html" class="btn-primary">تسوّق الآن ${I("arrow-left", 17)}</a><a href="${r}collections/insane-deals.html" class="btn-outline border-gold text-gold hover:border-gold hover:bg-gold">${I("flame", 17)} العروض</a><a href="${S.whatsappLink(`مرحبًا ${B.name}، أريد المساعدة في اختيار عطر`)}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-whatsapp">${I("whatsapp", 17)} واتساب</a></div></div></div></section>
<section class="border-b border-line bg-ivory"><div class="container-ds grid grid-cols-2 divide-x divide-x-reverse divide-line lg:grid-cols-4">${[["truck", "توصيل لكل المحافظات", "مجاني فوق ١٬٥٠٠ ج.م"], ["shield-check", "عطور أصلية ١٠٠٪", "من الوكلاء الرسميين"], ["rotate-ccw", "سياسة استبدال واضحة", "راجع سياسة الإرجاع"], ["gift", "تغليف هدايا", "لمسة تليق بمن تحب"]].map(([ic, t, n]) => `<div class="flex items-center justify-center gap-3 px-3 py-5 max-lg:border-b max-lg:border-line">${I(ic, 24, "shrink-0 text-gold")}<div><h3 class="text-xs font-semibold sm:text-sm">${t}</h3><p class="mt-0.5 text-[10px] text-ink/45 sm:text-xs">${n}</p></div></div>`).join("")}</div></section>
<section class="py-14"><div class="container-ds"><div class="mb-8 flex items-end justify-between"><div><p class="font-brand text-[11px] font-semibold text-gold">OUR BRANDS</p><h2 class="font-display mt-2 text-3xl font-semibold md:text-4xl">تسوّق حسب الماركة</h2></div><a href="${r}collections/index.html" class="flex items-center gap-2 border-b border-ink/25 pb-1 text-xs hover:border-gold hover:text-gold">كل الماركات ${I("arrow-left", 14)}</a></div><div class="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">${brands.filter((b) => b.handle !== "other-brands").map((b) => `<a href="${r}collections/${b.handle}.html" title="${esc(b.title)}" class="group flex aspect-[4/3] items-center justify-center border border-line bg-white p-3 transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md">${b.image ? `<img src="${r}${b.image}" alt="${esc(b.title)}" loading="lazy" class="h-full w-full object-contain transition group-hover:scale-105">` : `<span class="font-brand text-center text-[10px] font-semibold text-copper">${esc(b.title)}</span>`}</a>`).join("")}</div></div></section>
<section class="border-y border-line bg-paper py-14"><div class="container-ds grid gap-4 sm:grid-cols-3">${[["men", "رجالي", "MEN"], ["women", "حريمي", "WOMEN"], ["unisex", "للجنسين", "UNISEX"]].map(([h, t, en]) => { const c = colByHandle.get(h); return `<a href="${r}collections/${h}.html" class="group relative aspect-[16/10] overflow-hidden bg-forest">${c?.image ? `<img src="${r}${strip(c.image)}" alt="عطور ${t}" loading="lazy" class="image-zoom absolute inset-0 h-full w-full object-cover opacity-90">` : ""}<div class="absolute inset-0 bg-gradient-to-t from-forest/90 via-forest/30 to-transparent"></div><div class="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white"><div><p class="font-brand text-[11px] text-gold-light">${en}</p><h3 class="font-display mt-1 text-3xl font-semibold">عطور ${t}</h3></div><span class="grid size-11 place-items-center rounded-full border border-white/40 transition group-hover:border-gold group-hover:bg-gold">${I("arrow-left", 18)}</span></div></a>`; }).join("")}</div></section>
${SECTIONS.map(([h, en, t]) => [h, en, t, sortByAvailability(colProducts(h)).slice(0, 10)]).filter((s) => s[3].length).map(([h, en, t, list], i) => `<section class="${i % 2 ? "border-y border-line bg-paper py-12 md:py-14" : "py-12 md:py-14"}"><div class="container-ds">${sectionHead(en, t, `collections/${h}.html`, r)}${rail(list, r)}</div></section>`).join("\n")}
<section class="marble-bg border-y border-line py-14"><div class="container-ds grid items-center gap-8 md:grid-cols-[1fr_auto]"><div><div class="flex items-center gap-3">${I("sparkles", 20, "text-gold")}<p class="font-brand text-[11px] font-semibold text-gold">FIND YOUR SCENT</p></div><h2 class="font-display mt-3 text-3xl font-semibold md:text-4xl">محتار تختار إيه؟</h2><p class="mt-3 max-w-xl text-sm font-light leading-7 text-ink/60">كلمنا على واتساب وقولنا الروائح اللي بتحبها، وفريقنا يرشحلك العطر الأنسب لذوقك وميزانيتك.</p></div><div class="flex flex-wrap gap-3"><a href="${S.whatsappLink(`مرحبًا ${B.name}، محتاج مساعدة في اختيار عطر`)}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-whatsapp">${I("whatsapp", 18)} استشارة مجانية</a><a href="${r}collections/best-sellers.html" class="btn-outline">الأكثر مبيعًا</a></div></div></section>
<section class="bg-forest py-14 text-ivory"><div class="container-ds text-center"><p class="font-brand text-[11px] text-gold-light">FOLLOW US</p><h2 class="font-display mt-3 text-3xl md:text-4xl">تابع Dubai Scents</h2><p class="mx-auto mt-3 max-w-lg text-sm font-light text-ivory/60">أحدث العطور والعروض الحصرية أولًا بأول على حساباتنا.</p><div class="mt-7 flex flex-wrap justify-center gap-3">${[[B.tiktok, "tiktok", "TikTok"], [B.instagram, "instagram", "Instagram"], [B.facebook, "facebook", "Facebook"]].map(([href, ic, label]) => `<a href="${href}" target="_blank" rel="noopener noreferrer" class="btn-outline border-white/30 text-ivory hover:border-white hover:bg-white hover:text-ink">${I(ic, 17)} ${label}</a>`).join("")}</div></div></section>`,
});

/* ---------------- brands index ---------------- */
layout({
  file: "collections/index.html", title: "الماركات", active: "collections/index.html", description: "كل ماركات العطور في Dubai Scents.",
  body: (r) => `<section class="marble-bg border-b border-line"><div class="container-ds py-12 text-center">${breadcrumb(r, [["index.html", "الرئيسية"], [null, "الماركات"]])}<p class="font-brand mt-6 text-[11px] font-semibold text-gold">BRANDS</p><h1 class="font-display mt-2 text-4xl font-semibold md:text-5xl">كل الماركات</h1><p class="mx-auto mt-3 max-w-lg text-sm font-light text-ink/55">${brands.length} ماركة و${products.length.toLocaleString("ar-EG")} منتج — كلها أصلية ١٠٠٪.</p></div></section>
<div class="container-ds py-12"><div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">${[...brands].sort((a, b) => a.title.localeCompare(b.title)).map((b) => `<a href="${r}collections/${b.handle}.html" class="group border border-line bg-white transition hover:-translate-y-1 hover:border-gold hover:shadow-xl"><span class="relative block aspect-[3/2] border-b border-line"><img src="${r}${b.image ?? products.find((p) => p.brandHandle === b.handle)?.image ?? "images/brand/logo-mark.jpg"}" alt="${esc(b.title)}" loading="lazy" class="absolute inset-0 h-full w-full object-contain p-5 transition group-hover:scale-105"></span><span class="block p-3 text-center"><span class="font-brand block truncate text-[11px] font-semibold text-copper">${esc(b.title)}</span><span class="mt-1 block text-[10px] text-ink/45">${b.total} منتج</span></span></a>`).join("")}</div></div>`,
});

/* ---------------- collections ---------------- */
const SORTS = [["", "المميزة"], ["newest", "الأحدث"], ["discount", "أكبر خصم"], ["price-asc", "السعر: الأقل أولًا"], ["price-desc", "السعر: الأعلى أولًا"], ["rating", "الأعلى تقييمًا"], ["name", "أبجديًا A–Z"]];
const collectionList = [...collections.filter((c) => c.handle !== "all"), { handle: "all", title: "All Products", description: "", image: null, isBrand: false, productHandles: products.map((p) => p.slug) }];
for (const c of collectionList) {
  const list = sortByAvailability(c.handle === "all" ? products : colProducts(c.handle));
  if (!list.length && c.handle !== "all") continue;
  const title = TITLES_AR[c.handle] ?? tc(c.title);
  const navKey = `collections/${c.handle}.html`;
  layout({
    file: navKey, title, active: navKey, description: `تسوق ${title} من Dubai Scents — ${list.length} منتج أصلي 100٪ بأفضل الأسعار.`, image: list[0]?.image,
    body: (r) => `<section class="marble-bg border-b border-line"><div class="container-ds py-9 md:py-11">${breadcrumb(r, c.isBrand ? [["index.html", "الرئيسية"], ["collections/index.html", "الماركات"], [null, title]] : [["index.html", "الرئيسية"], [null, title]])}
<div class="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div class="flex items-center gap-5">${c.isBrand && c.image ? `<span class="relative hidden h-20 w-32 shrink-0 border border-line bg-white sm:block"><img src="${r}${strip(c.image)}" alt="${esc(c.title)}" class="absolute inset-0 h-full w-full object-contain p-2"></span>` : ""}<div><p class="font-brand text-[11px] text-gold">${c.isBrand ? "BRAND" : "COLLECTION"} · ${esc(c.title)}</p><h1 class="font-display mt-2 text-3xl font-semibold md:text-5xl" dir="auto">${esc(title)}</h1>${c.description ? `<p class="mt-3 max-w-2xl text-sm font-light leading-7 text-ink/60">${esc(c.description)}</p>` : ""}</div></div><p class="shrink-0 text-xs text-ink/45"><span id="col-count" class="font-latin text-lg font-bold text-forest">${list.length}</span> منتج</p></div></div></section>
<div id="collection-app" data-handle="${c.handle}" data-brand="${c.isBrand ? 1 : 0}" class="container-ds grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
<aside class="hidden lg:block"><div class="thin-scroll sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto pl-2"><div class="mb-5 flex items-center justify-between"><h2 class="text-sm font-semibold">تصفية النتائج</h2></div><div data-col-sidebar></div></div></aside>
<div><div class="mb-6 flex items-center justify-between gap-3 border-b border-line pb-5"><button type="button" id="col-filter-btn" class="flex items-center gap-2 border border-line bg-paper px-4 py-2.5 text-xs lg:hidden">${I("sliders-horizontal", 15)}تصفية <span id="col-filter-count" class="ds-hide grid size-4 place-items-center rounded-full bg-gold font-latin text-[9px] text-white">0</span></button><p id="col-range" class="hidden text-xs text-ink/45 lg:block">عرض 1–${Math.min(24, list.length)} من ${list.length}</p><label class="relative flex items-center gap-2 text-xs text-ink/50"><span class="hidden sm:inline">ترتيب حسب:</span><select id="col-sort" class="appearance-none border border-line bg-paper py-2.5 pl-8 pr-3 text-xs font-medium text-ink outline-none">${SORTS.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>${I("chevron-down", 14, "pointer-events-none absolute left-2 text-ink/45")}</label></div>
<div id="col-chips"></div>
<div id="col-grid"><div class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">${list.slice(0, 24).map((p, i) => S.cardHTML(p, r, { eager: i < 4 })).join("")}</div></div>
<div id="col-pagination"></div></div>
<div id="col-filter-drawer" class="ds-hide fixed inset-0 z-[60] lg:hidden"><button type="button" data-close-filters class="absolute inset-0 bg-ink/50" aria-label="إغلاق التصفية"></button><aside class="slide-in absolute bottom-0 left-0 top-0 flex w-[88%] max-w-sm flex-col bg-paper shadow-2xl"><div class="flex items-center justify-between border-b border-line p-5"><h2 class="font-display text-2xl font-semibold">تصفية النتائج</h2><button type="button" data-close-filters class="grid size-9 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق">${I("x", 20)}</button></div><div data-col-sidebar class="flex-1 overflow-y-auto p-5"></div><div class="border-t border-line p-5"><button type="button" data-close-filters class="btn-primary w-full">عرض النتائج</button></div></aside></div>
</div>`,
  });
}

/* ---------------- products ---------------- */
for (const p of products) {
  const discount = S.discountOf(p);
  const related = [...products.filter((x) => x.brandHandle === p.brandHandle && x.slug !== p.slug && x.available), ...products.filter((x) => x.category === p.category && x.brandHandle !== p.brandHandle && x.available && x.bestseller)].slice(0, 8);
  const pyr = p.pyramid || { top: [], heart: [], base: [] };
  const groups = [["النوتات العليا", "TOP NOTES", "الانطباع الأول · ٠–١٥ دقيقة", pyr.top, "droplets"], ["نوتات القلب", "HEART NOTES", "شخصية العطر · حتى ٣ ساعات", pyr.heart, "leaf"], ["النوتات الأساسية", "BASE NOTES", "الأثر الباقي · ٣–١٢ ساعة", pyr.base, "clock-3"]].filter((g) => g[3].length);
  const brandTitle = colByHandle.get(p.brandHandle)?.title ?? p.brand;
  layout({
    file: `products/${p.slug}.html`, title: `${p.name} | ${tc(p.brand)}`, image: p.image,
    description: `${p.name} من ${tc(p.brand)} — ${p.size} بسعر ${p.price} ج.م. عطر أصلي 100٪ مع توصيل لكل محافظات مصر.`,
    jsonLd: { "@context": "https://schema.org", "@type": "Product", name: p.name, brand: p.brand, image: p.gallery, description: p.description.slice(0, 500), offers: { "@type": "Offer", priceCurrency: "EGP", price: p.price, availability: p.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } },
    body: (r) => `<div class="container-ds py-5">${breadcrumb(r, [["index.html", "الرئيسية"], ["collections/index.html", "الماركات"], [`collections/${p.brandHandle}.html`, tc(brandTitle)], [null, esc(p.name)]])}</div>
<section id="product-app" data-slug="${p.slug}" data-images='${esc(JSON.stringify(p.gallery))}' class="container-ds grid gap-10 pb-16 lg:grid-cols-2 lg:gap-14 lg:pb-20">
<div class="grid gap-3 ${p.gallery.length > 1 ? "sm:grid-cols-[84px_1fr]" : ""}">${p.gallery.length > 1 ? `<div class="no-scrollbar order-2 flex gap-2.5 overflow-x-auto sm:order-1 sm:max-h-[560px] sm:flex-col sm:overflow-y-auto">${p.gallery.map((img, i) => `<button type="button" data-thumb="${i}" class="relative size-20 shrink-0 overflow-hidden border-2 bg-white transition ${i === 0 ? "border-gold" : "border-line opacity-70 hover:opacity-100"}" aria-label="صورة ${i + 1}"><img src="${r}${img}" alt="" loading="lazy" class="absolute inset-0 h-full w-full object-contain p-1"></button>`).join("")}</div>` : ""}
<div id="gallery-frame" class="group relative order-1 aspect-square cursor-zoom-in overflow-hidden border border-line bg-white sm:order-2"><img id="gallery-main" src="${r}${p.gallery[0]}" alt="${esc(p.name + " - " + p.brand)}" class="absolute inset-0 h-full w-full object-contain p-4 transition-transform duration-200">${p.gallery.length > 1 ? `<button type="button" id="gallery-next" class="absolute left-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 shadow transition hover:bg-gold hover:text-white" aria-label="الصورة التالية">${I("chevron-left", 18)}</button><button type="button" id="gallery-prev" class="absolute right-3 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-paper/90 shadow transition hover:bg-gold hover:text-white" aria-label="الصورة السابقة">${I("chevron-right", 18)}</button><span id="gallery-counter" class="absolute bottom-3 left-3 bg-paper/90 px-2.5 py-1 font-latin text-[10px]" dir="ltr">1 / ${p.gallery.length}</span>` : ""}<span class="font-brand absolute bottom-3 right-3 bg-paper/90 px-3 py-1.5 text-[9px] text-gold">DUBAI SCENTS · ORIGINAL</span></div></div>
<div class="lg:py-2">
<div class="flex items-center justify-between gap-3"><a href="${r}collections/${p.brandHandle}.html" class="font-brand text-xs font-semibold text-gold hover:underline">${esc(p.brand)}</a><div class="flex gap-2">${p.isNew ? '<span class="bg-forest px-3 py-1 text-[10px] text-white">وصل حديثًا</span>' : ""}${p.bestseller ? '<span class="bg-copper px-3 py-1 text-[10px] text-white">الأكثر مبيعًا</span>' : ""}</div></div>
<h1 class="mt-3 text-4xl font-bold leading-tight tracking-wide md:text-5xl" dir="ltr" style="text-align:right">${esc(p.name)}</h1>
<p class="mt-2 text-xs text-ink/45">Eau de Parfum · ${esc(p.size)} · ${GENDER_AR[p.gender] ?? ""} · ${CATEGORY_AR[p.category] ?? ""}</p>
<div class="mt-4 flex w-fit items-center gap-2 text-xs text-ink/50"><span class="flex gap-0.5 text-gold">${Array.from({ length: 5 }, () => I("star", 13, "fill-current")).join("")}</span><span class="font-latin" dir="ltr">${p.rating}</span><span>${p.reviews} تقييمًا</span></div>
<div class="mt-6 border-t border-line pt-6"><div class="flex flex-wrap items-end justify-between gap-4"><div><div class="flex flex-wrap items-center gap-3"><span class="text-3xl font-bold text-forest">${fp(p.price)}</span>${discount ? `<span class="text-base text-ink/35 line-through">${fp(p.compareAt)}</span>` : ""}</div>${discount ? `<p class="mt-2 inline-block bg-copper px-3 py-1 text-xs font-semibold text-white">وفّرت ${fp(p.compareAt - p.price)}</p>` : ""}</div><div class="text-left"><p class="text-[11px] text-ink/45">الحجم</p><p class="mt-1 border border-forest bg-forest px-4 py-2 text-xs font-semibold text-white">${esc(p.size)}</p></div></div>
${p.available ? `<div class="mt-6 flex gap-3"><div class="flex h-[52px] shrink-0 items-center border border-line bg-paper"><button type="button" data-qty-step="-1" class="grid h-full w-10 place-items-center" aria-label="تقليل الكمية">${I("minus", 15)}</button><span id="qty-value" class="w-8 text-center font-latin text-sm">1</span><button type="button" data-qty-step="1" class="grid h-full w-10 place-items-center" aria-label="زيادة الكمية">${I("plus", 15)}</button></div><button type="button" id="add-to-cart" class="btn-outline h-[52px] flex-1">${I("shopping-bag", 17)} أضف إلى السلة</button><button type="button" data-wish="${p.slug}" class="grid h-[52px] w-[52px] shrink-0 place-items-center border border-line bg-paper transition hover:border-gold hover:text-gold" aria-label="إضافة إلى المفضلة">${I("heart", 19)}</button></div><button type="button" id="buy-now" class="btn-primary mt-3 h-[52px] w-full">${I("zap", 17)} اشترِ الآن</button>` : `<div class="mt-6 border border-red-200 bg-red-50 p-4 text-sm text-red-700">هذا المنتج غير متوفر حاليًا — راسلنا على واتساب لنبلغك فور توفره.</div>`}
<button type="button" id="order-whatsapp" class="btn-primary btn-whatsapp mt-3 h-[52px] w-full">${I("whatsapp", 19)} ${p.available ? "اطلب مباشرة عبر واتساب" : "اسأل عن توفره عبر واتساب"}</button>
<div class="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px]"><span class="flex items-center gap-1.5 ${p.available ? "text-green-700" : "text-red-700"}"><span class="size-1.5 rounded-full ${p.available ? "bg-green-600" : "bg-red-600"}"></span>${p.available ? "متوفر في المخزون" : "غير متوفر حاليًا"}</span><span class="flex items-center gap-1.5 text-ink/50">${I("truck", 14, "text-gold")}يصل خلال ٢–٤ أيام عمل</span></div></div>
<div class="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-line border-y border-line py-5 text-center">${[["truck", "شحن لكل المحافظات"], ["rotate-ccw", "سياسة استبدال واضحة"], ["shield-check", "أصلي ١٠٠٪"]].map(([ic, l]) => `<div class="px-2">${I(ic, 20, "mx-auto text-gold")}<p class="mt-2 text-[10px] text-ink/55 sm:text-xs">${l}</p></div>`).join("")}</div>
<div class="mt-4 divide-y divide-line border-b border-line">
<details class="group py-4" open><summary class="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">الوصف <span class="text-lg font-light transition group-open:rotate-45">+</span></summary><p class="whitespace-pre-line pt-3 text-sm font-light leading-7 text-ink/70" dir="auto">${esc(p.description)}</p></details>
${p.notes.length ? `<details class="group py-4"><summary class="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">النوتات العطرية <span class="text-lg font-light transition group-open:rotate-45">+</span></summary><div class="flex flex-wrap gap-2 pt-3" dir="ltr">${p.notes.map((n) => `<span class="rounded-full border border-line bg-paper px-4 py-1.5 text-xs text-ink/65">${esc(n)}</span>`).join("")}</div></details>` : ""}
<details class="group py-4"><summary class="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">الشحن والدفع <span class="text-lg font-light transition group-open:rotate-45">+</span></summary><p class="pt-3 text-xs font-light leading-6 text-ink/60">التوصيل خلال ٢–٤ أيام عمل لكل محافظات مصر، والشحن مجاني للطلبات فوق ١٬٥٠٠ ج.م. الدفع نقدًا عند الاستلام، ويتم تأكيد كل طلب عبر واتساب.</p></details>
</div></div></section>
${groups.length ? `<section class="border-y border-line bg-paper py-16"><div class="container-ds"><div class="mb-10 text-center"><p class="font-brand text-[11px] text-gold">FRAGRANCE PYRAMID</p><h2 class="font-display mt-3 text-4xl font-semibold">هرم العطر</h2></div><div class="relative grid gap-5 md:grid-cols-3">${groups.map(([t, en, sub, notes, ic], i) => `<article class="relative bg-ivory p-7 text-center"><span class="relative mx-auto grid size-20 place-items-center rounded-full border border-gold/35 bg-paper text-gold">${I(ic, 27)}<span class="font-latin absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-copper text-[10px] text-white">0${i + 1}</span></span><p class="font-brand mt-5 text-[10px] text-gold">${en}</p><h3 class="font-display mt-1 text-2xl font-semibold">${t}</h3><p class="mt-1 text-[10px] text-ink/40">${sub}</p><p class="mt-4 text-sm font-medium leading-6 text-ink/75" dir="ltr">${esc(notes.join(" · "))}</p></article>`).join("")}</div></div></section>` : ""}
${related.length ? `<section class="container-ds py-16">${sectionHead("YOU MAY ALSO LIKE", "قد يعجبك أيضًا", `collections/${p.brandHandle}.html`, r)}<div data-related="${related.map((x) => x.slug).join(",")}"></div></section>` : ""}`,
  });
}

/* ---------------- content pages ---------------- */
const PAGE_TITLES = { "about-us": "من نحن", "return-policy": "سياسة الاستبدال والإرجاع", "privacy-policy": "سياسة الخصوصية", "refund-policy": "سياسة الاسترداد", "terms-of-service": "الشروط والأحكام", "shipping-policy": "سياسة الشحن" };
const fixLinks = (html, r) => html.replace(/href="\/(collections|products|pages|policies)\/([^"?#]+)"/g, (m, kind, slug) => `href="${r}${kind}/${slug}.html"`).replace(/href="\/"/g, `href="${r}index.html"`);
for (const page of pages.filter((p) => p.handle !== "contact")) {
  const folder = page.kind === "policy" ? "policies" : "pages";
  const titleAr = PAGE_TITLES[page.handle] ?? page.title;
  layout({
    file: `${folder}/${page.handle}.html`, title: titleAr, active: page.handle === "about-us" ? "pages/about-us.html" : "",
    body: (r) => `<section class="marble-bg border-b border-line"><div class="container-ds py-12 text-center">${breadcrumb(r, [["index.html", "الرئيسية"], [null, titleAr]])}<p class="font-brand mt-6 text-[11px] font-semibold text-gold">${esc(page.title.toUpperCase())}</p><h1 class="font-display mt-2 text-4xl font-semibold md:text-5xl">${titleAr}</h1></div></section>
<div class="container-ds grid gap-10 py-12 lg:grid-cols-[1fr_280px]"><article class="rich-text border border-line bg-paper p-6 sm:p-10" dir="auto">${fixLinks(page.body, r)}</article><aside class="space-y-4 lg:sticky lg:top-40 lg:self-start"><div class="border border-line bg-paper p-5"><h2 class="text-sm font-semibold">صفحات مهمة</h2><ul class="mt-3 space-y-2 text-xs text-ink/65">${[["pages/about-us.html", "من نحن"], ["pages/return-policy.html", "سياسة الاستبدال والإرجاع"], ["policies/privacy-policy.html", "سياسة الخصوصية"], ["policies/refund-policy.html", "سياسة الاسترداد"], ["policies/terms-of-service.html", "الشروط والأحكام"], ["pages/contact.html", "تواصل معنا"]].map(([h, l]) => `<li><a class="hover:text-gold" href="${r}${h}">${l}</a></li>`).join("")}</ul></div><a href="${S.whatsappLink(`مرحبًا ${B.name}، لدي استفسار`)}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-whatsapp w-full">${I("whatsapp", 18)} اسألنا على واتساب</a></aside></div>`,
  });
}

layout({
  file: "pages/contact.html", title: "تواصل معنا",
  body: (r) => `<section class="marble-bg border-b border-line"><div class="container-ds py-12 text-center">${breadcrumb(r, [["index.html", "الرئيسية"], [null, "تواصل معنا"]])}<p class="font-brand mt-6 text-[11px] font-semibold text-gold">CONTACT US</p><h1 class="font-display mt-2 text-4xl font-semibold md:text-5xl">تواصل معنا</h1><p class="mx-auto mt-3 max-w-lg text-sm font-light text-ink/55">فريق Dubai Scents جاهز يساعدك في اختيار عطرك، متابعة طلبك أو أي استفسار.</p></div></section>
<div class="container-ds grid gap-8 py-12 lg:grid-cols-[1fr_1.1fr]"><div class="space-y-4">${[[S.whatsappLink(), "واتساب", B.whatsappDisplay, "whatsapp", "text-[#25D366]"], [B.instagram, "إنستجرام", "@_dubai_scents", "instagram", "text-[#E1306C]"], [B.tiktok, "تيك توك", "@dubaiscents4", "tiktok", "text-ink"], [B.facebook, "فيسبوك", "Dubai Scents", "facebook", "text-[#1877F2]"]].map(([href, label, value, ic, color]) => `<a href="${href}" target="_blank" rel="noopener noreferrer" class="flex items-center gap-4 border border-line bg-paper p-5 transition hover:-translate-y-0.5 hover:border-gold hover:shadow-lg"><span class="grid size-12 place-items-center rounded-full bg-ivory ${color}">${I(ic, 22)}</span><span class="flex-1"><span class="block text-sm font-semibold">${label}</span><span class="mt-0.5 block text-xs text-ink/55" dir="ltr" style="text-align:right">${value}</span></span>${I("chevron-left", 16, "text-gold")}</a>`).join("")}<div class="grid gap-3 border border-line bg-paper p-5 text-xs text-ink/60 sm:grid-cols-2"><p class="flex gap-2">${I("map-pin", 16, "shrink-0 text-gold")} مصر — توصيل لكل المحافظات</p><p class="flex gap-2">${I("clock-3", 16, "shrink-0 text-gold")} يوميًا ١٢ ظهرًا – ١٢ منتصف الليل</p></div></div>
<form id="contact-form" class="border border-line bg-paper p-6 sm:p-8"><h2 class="font-display text-2xl font-semibold">أرسل رسالتك</h2><p class="mt-1 text-xs text-ink/50">ستُفتح رسالتك جاهزة على واتساب لنرد عليك بسرعة.</p><div class="mt-6 grid gap-4 sm:grid-cols-2"><label class="text-xs font-medium">الاسم *<input name="name" required class="field mt-2"></label><label class="text-xs font-medium">رقم الهاتف *<input name="phone" required type="tel" class="field mt-2 text-right" dir="ltr" placeholder="01xxxxxxxxx"></label><label class="text-xs font-medium sm:col-span-2">رسالتك *<textarea name="message" required minlength="5" class="field mt-2 min-h-36" placeholder="اكتب استفسارك أو اسم العطر الذي تبحث عنه…"></textarea></label></div><button class="btn-primary btn-whatsapp mt-6 w-full">${I("send", 17)} إرسال عبر واتساب</button></form></div>`,
});

/* ---------------- checkout / wishlist / 404 ---------------- */
const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الشرقية", "الدقهلية", "الغربية", "المنوفية", "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر", "مطروح", "شمال سيناء", "جنوب سيناء", "الوادي الجديد"];
const field = (label, input) => `<label class="block text-xs font-medium">${label}<div class="mt-2">${input}</div></label>`;
layout({
  file: "checkout.html", title: "إتمام الطلب",
  body: (r) => `<div class="container-ds py-10 md:py-14"><div class="mb-9"><a href="${r}collections/all.html" class="text-xs text-ink/45 hover:text-gold">← متابعة التسوق</a><h1 class="font-display mt-4 text-4xl font-semibold md:text-5xl">إتمام الطلب</h1><p class="mt-3 text-sm text-ink/50">أدخل بياناتك وسيتم إرسال طلبك كاملًا إلينا عبر واتساب للتأكيد.</p></div>
<div id="checkout-empty" class="ds-hide grid min-h-[45vh] place-items-center py-10 text-center"><div><span class="mx-auto grid size-20 place-items-center rounded-full bg-paper text-gold">${I("shopping-bag", 30)}</span><h2 class="font-display mt-6 text-3xl font-semibold">سلتك فاضية</h2><p class="mt-3 text-sm text-ink/50">أضف عطرًا إلى سلتك أولًا، ثم عد لإتمام طلبك.</p><a href="${r}collections/all.html" class="btn-primary mt-7">تصفح العطور ${I("arrow-left", 16)}</a></div></div>
<div id="checkout-done" class="ds-hide mx-auto max-w-xl border border-line bg-paper p-8 text-center"><span class="mx-auto grid size-16 place-items-center rounded-full bg-[#25D366] text-white">${I("check", 30)}</span><h2 class="font-display mt-5 text-3xl font-semibold">تم تجهيز طلبك!</h2><p class="mt-2 text-sm text-ink/55">رقم الطلب: <strong id="done-order-id" class="font-latin" dir="ltr"></strong></p><p class="mt-4 text-sm leading-7 text-ink/60">فتحنا لك واتساب برسالة فيها كل تفاصيل الطلب — <strong>اضغط «إرسال»</strong> لتأكيده. لو لم تُفتح الرسالة، استخدم الزر بالأسفل.</p><a id="done-whatsapp" href="${S.whatsappLink()}" target="_blank" rel="noopener noreferrer" class="btn-primary btn-whatsapp mt-6 w-full">${I("whatsapp", 19)} إرسال الطلب على واتساب</a><a href="${r}collections/all.html" class="btn-outline mt-3 w-full">متابعة التسوق</a></div>
<div id="checkout-app" class="grid items-start gap-10 lg:grid-cols-[1fr_400px]"><form id="checkout-form" class="space-y-7">
<section class="border border-line bg-paper p-6 sm:p-8"><div class="mb-6 flex items-center gap-3"><span class="grid size-8 place-items-center rounded-full bg-forest font-latin text-xs text-white">1</span><h2 class="font-display text-2xl font-semibold">بيانات التواصل</h2></div><div class="grid gap-5 sm:grid-cols-2">${field("الاسم بالكامل *", '<input name="name" required minlength="3" class="field" placeholder="مثال: مريم أحمد" autocomplete="name">')}${field("رقم الهاتف *", '<input name="phone" required type="tel" minlength="10" class="field text-right" placeholder="01xxxxxxxxx" dir="ltr" autocomplete="tel">')}${field("البريد الإلكتروني (اختياري)", '<input name="email" type="email" class="field text-right" placeholder="name@example.com" dir="ltr" autocomplete="email">')}${field("المحافظة *", `<select name="city" required class="field"><option value="" disabled selected>اختر المحافظة</option>${CITIES.map((c) => `<option>${c}</option>`).join("")}</select>`)}</div></section>
<section class="border border-line bg-paper p-6 sm:p-8"><div class="mb-6 flex items-center gap-3"><span class="grid size-8 place-items-center rounded-full bg-forest font-latin text-xs text-white">2</span><h2 class="font-display text-2xl font-semibold">عنوان التوصيل</h2></div>${field("العنوان بالتفصيل *", '<textarea name="address" required minlength="8" class="field min-h-28 resize-y" placeholder="الشارع، رقم العمارة، الدور والشقة، وأقرب علامة مميزة" autocomplete="street-address"></textarea>')}<div class="mt-4">${field("ملاحظات (اختياري)", '<input name="notes" class="field" placeholder="مثال: الاتصال قبل الوصول">')}</div><label class="mt-5 flex cursor-pointer items-center gap-3 border border-line bg-ivory/60 p-4 text-xs"><input type="checkbox" name="gift" value="1" class="size-4 accent-[#b8754d]"><span class="flex-1">أريد تغليف الطلب كهدية</span>${I("gift", 18, "text-gold")}</label></section>
<section class="border border-line bg-paper p-6 sm:p-8"><div class="mb-6 flex items-center gap-3"><span class="grid size-8 place-items-center rounded-full bg-forest font-latin text-xs text-white">3</span><h2 class="font-display text-2xl font-semibold">طريقة الدفع</h2></div><div class="flex items-center gap-4 border-2 border-forest bg-ivory/60 p-5"><span class="grid size-11 place-items-center rounded-full bg-forest text-white">${I("banknote", 21)}</span><div class="flex-1"><h3 class="text-sm font-semibold">الدفع نقدًا عند الاستلام</h3><p class="mt-1 text-xs text-ink/45">ادفع لمندوب التوصيل عند وصول طلبك.</p></div></div></section>
<button class="btn-primary btn-whatsapp w-full lg:hidden">${I("whatsapp", 19)} تأكيد الطلب وإرساله على واتساب</button>
</form>
<aside class="border border-line bg-paper p-6 lg:sticky lg:top-40"><h2 class="font-display text-2xl font-semibold">ملخص طلبك</h2><div id="checkout-summary" class="mt-5"></div><button form="checkout-form" class="btn-primary btn-whatsapp hidden w-full lg:flex">${I("whatsapp", 19)} تأكيد الطلب وإرساله على واتساب</button><p class="mt-3 text-center text-[10px] leading-5 text-ink/45">ستُفتح رسالة واتساب جاهزة بكل بيانات طلبك — فقط اضغط «إرسال».</p><p class="mt-4 flex items-center justify-center gap-2 text-[10px] text-ink/45">${I("lock-keyhole", 13, "text-gold")} بياناتك تُستخدم لتوصيل طلبك فقط</p></aside></div></div>`,
});
layout({
  file: "wishlist.html", title: "المفضلة",
  body: () => `<div class="container-ds min-h-[65vh] py-12 md:py-16"><div class="border-b border-line pb-8"><p class="font-brand text-[11px] text-gold">WISHLIST</p><h1 class="font-display mt-3 text-4xl font-semibold md:text-5xl">عطورك المفضلة</h1><p class="mt-3 text-sm text-ink/50">كل ما أحببته في مكان واحد، محفوظ على هذا الجهاز.</p></div><div id="wishlist-app"></div></div>`,
});
layout({
  file: "404.html", title: "الصفحة غير موجودة",
  body: (r) => `<div class="container-ds grid min-h-[65vh] place-items-center py-16 text-center"><div><p class="font-display text-[110px] leading-none text-gold/30">٤٠٤</p><h1 class="font-display mt-4 text-4xl font-semibold">هذه الصفحة غير موجودة</h1><p class="mt-4 text-sm text-ink/50">لكن مجموعتنا ما زالت مليئة بروائح تستحق الاكتشاف.</p><a href="${r}collections/all.html" class="btn-primary mt-7">العودة إلى المتجر ${I("arrow-left", 16)}</a></div></div>`,
});

/* ---------------- assets ---------------- */
const cssFile = readdirSync(".next/static/chunks").find((f) => f.endsWith(".css"));
if (!cssFile) throw new Error("Compiled CSS not found — run `npm run build` first.");
const compiled = readFileSync(`.next/static/chunks/${cssFile}`, "utf8").replace(/@font-face\{[^}]*\}/g, "");
writeFileSync(`${OUT}/assets/css/style.css`, `/* Dubai Scents — compiled stylesheet (Tailwind output + theme). No build step required. */\n${compiled}\n${readFileSync("static-src/extra.css", "utf8")}`);

const compactProducts = products.map((p) => [p.slug, p.name, p.brand, p.brandHandle, p.price, p.compareAt, p.image, p.image2, p.gender, p.category, p.size, p.available ? 1 : 0, (p.bestseller ? 1 : 0) | (p.isNew ? 2 : 0) | (p.isDeal ? 4 : 0), Number(p.rating), p.reviews, p.created]);
const indexBySlug = new Map(products.map((p) => [p.slug, p.index]));
const compactCollections = Object.fromEntries(collections.map((c) => [c.handle, { t: c.title, b: c.isBrand ? 1 : 0, p: c.productHandles.map((h) => indexBySlug.get(h)).filter((i) => i !== undefined) }]));
writeFileSync(`${OUT}/assets/js/data.js`, `/* Dubai Scents catalog — edit prices/availability here or regenerate. Row: [slug,name,brand,brandHandle,price,compareAt,image,image2,gender,category,size,available,flags(1=best,2=new,4=deal),rating,reviews,createdDay] */\nwindow.DS_DATA=${JSON.stringify({ products: compactProducts, collections: compactCollections })};\n`);

const sharedSrc = readFileSync("static-src/shared.js", "utf8").replace('if (typeof module !== "undefined") module.exports = DSShared;', "window.DSShared = DSShared;");
writeFileSync(`${OUT}/assets/js/app.js`, `${sharedSrc}\n${readFileSync("static-src/app.js", "utf8")}`);

cpSync("public/images", `${OUT}/images`, { recursive: true });
cpSync("src/app/icon.png", `${OUT}/assets/img/icon.png`);
writeFileSync(`${OUT}/robots.txt`, "User-agent: *\nAllow: /\n");
writeFileSync(`${OUT}/README.txt`, readFileSync("static-src/README.txt", "utf8"));

const count = (dir) => readdirSync(path.join(OUT, dir)).filter((f) => f.endsWith(".html")).length;
console.log(`static site ready in ./${OUT}: products ${count("products")}, collections ${count("collections")}, pages ${count("pages") + count("policies")}`);
if (!existsSync(`${OUT}/index.html`)) process.exitCode = 1;
