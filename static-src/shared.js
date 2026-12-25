/* Dubai Scents — shared helpers used both by the static-site generator (Node) and in the browser. */
var DSShared = (function () {
  var BRAND = {
    name: "Dubai Scents",
    whatsappNumber: "201274241747",
    whatsappDisplay: "01274241747",
    tiktok: "https://www.tiktok.com/@dubaiscents4",
    facebook: "https://www.facebook.com/share/1JZR7tYthc/",
    instagram: "https://www.instagram.com/_dubai_scents?dmpr=MWp2eDVlNTZ0N3JmMw==",
    freeShipping: 1500,
    shippingFee: 60
  };

  var ICONS = {}; // filled by the generator (inline SVG markup per icon name)

  /* Icons reference an inline <svg> sprite injected once per page (works on any host and via file://). */
  function icon(name, size, extraClass) {
    size = size || 18;
    return '<svg width="' + size + '" height="' + size + '" class="' + (extraClass || "") + '" fill="none" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function railHTML(items, root, id) {
    return '<div class="group/rail relative"><div id="' + id + '" class="no-scrollbar -mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-1 pb-2 sm:gap-5">' +
      items.map(function (p, i) { return '<div class="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[19%]">' + cardHTML(p, root, { eager: i < 2 }) + "</div>"; }).join("") +
      '</div><button type="button" data-rail="' + id + '" data-dir="1" class="absolute -left-3 top-[38%] z-10 hidden size-10 place-items-center rounded-full border border-line bg-paper shadow-lg transition hover:bg-gold hover:text-white group-hover/rail:grid" aria-label="التالي">' + icon("chevron-left", 18) + '</button><button type="button" data-rail="' + id + '" data-dir="-1" class="absolute -right-3 top-[38%] z-10 hidden size-10 place-items-center rounded-full border border-line bg-paper shadow-lg transition hover:bg-gold hover:text-white group-hover/rail:grid" aria-label="السابق">' + icon("chevron-right", 18) + "</button></div>";
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function formatPrice(value) {
    try {
      return new Intl.NumberFormat("ar-EG", { style: "currency", currency: "EGP", maximumFractionDigits: 0 }).format(value);
    } catch (e) {
      return Math.round(value) + " ج.م";
    }
  }

  function titleCase(value) {
    return String(value).toLowerCase().replace(/(^|\s|-)\S/g, function (m) { return m.toUpperCase(); });
  }

  function whatsappLink(message) {
    var base = "https://wa.me/" + BRAND.whatsappNumber;
    return message ? base + "?text=" + encodeURIComponent(message) : base;
  }

  function egp(value) { return new Intl.NumberFormat("en-US").format(value) + " ج.م"; }

  function buildOrderMessage(order) {
    var lines = [
      "✨ طلب جديد من موقع " + BRAND.name,
      "رقم الطلب: #" + order.id,
      "",
      "👤 بيانات العميل",
      "الاسم: " + order.name,
      "الهاتف: " + order.phone,
      order.email ? "البريد: " + order.email : null,
      "المحافظة: " + order.city,
      "العنوان: " + order.address,
      order.notes ? "ملاحظات: " + order.notes : null,
      "",
      "🛍️ تفاصيل المنتجات"
    ];
    order.items.forEach(function (item, index) {
      lines.push((index + 1) + ") " + item.name + " (" + item.brand + ") — " + item.size + " × " + item.qty + " = " + egp(item.price * item.qty));
    });
    lines.push("", "المجموع: " + egp(order.subtotal), "الشحن: " + (order.shipping ? egp(order.shipping) : "مجاني"), "الإجمالي: " + egp(order.total), "طريقة الدفع: الدفع عند الاستلام");
    return lines.filter(function (l) { return l !== null; }).join("\n");
  }

  function buildProductMessage(p, qty, url) {
    return ["مرحبًا " + BRAND.name + " 👋", "أرغب في طلب المنتج التالي:", "العطر: " + p.name + " (" + p.brand + ")", "الحجم: " + p.size, "الكمية: " + qty, "السعر: " + egp(p.price * qty), url ? "الرابط: " + url : null].filter(Boolean).join("\n");
  }

  function discountOf(p) {
    return p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;
  }

  /* Product card — markup mirrors the React ProductCard component. */
  function cardHTML(p, root, opts) {
    opts = opts || {};
    var discount = discountOf(p);
    var url = root + "products/" + p.slug + ".html";
    var img = root + p.image;
    var badges = "";
    if (discount > 0) badges += '<span class="bg-copper px-2.5 py-1 text-[10px] font-semibold text-white">وفّر ' + discount + "%</span>";
    if (p.isNew) badges += '<span class="bg-forest px-2.5 py-1 text-[10px] font-medium text-white">جديد</span>';
    if (!p.available) badges += '<span class="bg-ink/80 px-2.5 py-1 text-[10px] font-medium text-white">نفدت الكمية</span>';
    return '<article class="product-card group min-w-0">' +
      '<div class="relative aspect-square overflow-hidden border border-line/70 bg-white">' +
        '<a href="' + url + '" class="absolute inset-0" aria-label="عرض ' + esc(p.name) + '">' +
          '<img src="' + img + '" alt="' + esc(p.name + " - " + p.brand) + '" loading="' + (opts.eager ? "eager" : "lazy") + '" decoding="async" class="' + (p.image2 ? "primary-image " : "") + 'image-zoom absolute inset-0 h-full w-full object-contain p-2">' +
          (p.image2 ? '<img src="' + root + p.image2 + '" alt="" loading="lazy" decoding="async" class="secondary-image image-zoom absolute inset-0 h-full w-full object-contain p-2">' : "") +
        "</a>" +
        '<div class="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-start gap-1.5">' + badges + "</div>" +
        '<button type="button" data-wish="' + p.slug + '" class="ds-wish absolute left-2.5 top-2.5 grid size-9 place-items-center rounded-full bg-paper/95 text-ink/60 shadow-sm transition hover:scale-110 hover:text-gold" aria-label="إضافة ' + esc(p.name) + ' إلى المفضلة">' + icon("heart", 17) + "</button>" +
        (p.available
          ? '<button type="button" data-add="' + p.slug + '" class="absolute bottom-0 right-0 left-0 flex h-11 translate-y-full items-center justify-center gap-2 bg-forest/95 text-xs font-medium text-white transition-transform duration-300 hover:bg-gold group-hover:translate-y-0 focus:translate-y-0 max-md:h-9 max-md:translate-y-0 max-md:bg-forest/90">' + icon("plus", 15) + " أضف للسلة</button>"
          : '<span class="absolute bottom-0 right-0 left-0 flex h-9 items-center justify-center bg-ink/70 text-xs text-white">غير متوفر حاليًا</span>') +
      "</div>" +
      '<div class="pt-3.5 text-center">' +
        '<a href="' + root + "collections/" + p.brandHandle + '.html" class="font-brand text-[10px] font-semibold text-gold hover:underline">' + esc(p.brand) + "</a>" +
        '<a href="' + url + '"><h3 class="mt-1 line-clamp-2 min-h-[2.6em] text-[14px] font-semibold leading-snug tracking-wide transition-colors hover:text-gold" dir="ltr">' + esc(p.name) + "</h3></a>" +
        '<div class="mt-1.5 flex items-center justify-center gap-1 text-[11px] text-ink/50">' + icon("star", 12, "fill-gold text-gold") + '<span class="font-latin" dir="ltr">' + p.rating + "</span><span>(" + p.reviews + ')</span><span class="mx-1 text-line">|</span><span>' + esc(p.size) + "</span></div>" +
        '<div class="mt-1.5 flex flex-wrap items-center justify-center gap-x-2"><span class="text-[15px] font-bold text-forest">' + formatPrice(p.price) + "</span>" +
          (discount > 0 ? '<span class="text-xs text-ink/35 line-through">' + formatPrice(p.compareAt) + "</span>" : "") + "</div>" +
      "</div></article>";
  }

  return { BRAND: BRAND, ICONS: ICONS, icon: icon, railHTML: railHTML, esc: esc, formatPrice: formatPrice, titleCase: titleCase, whatsappLink: whatsappLink, buildOrderMessage: buildOrderMessage, buildProductMessage: buildProductMessage, discountOf: discountOf, cardHTML: cardHTML };
})();
if (typeof module !== "undefined") module.exports = DSShared;
