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
window.DSShared = DSShared;

/* Dubai Scents — static storefront logic (no build step, no backend). Requires shared.js + data.js. */
(function () {
  "use strict";
  var S = window.DSShared;
  var D = window.DS_DATA || { products: [], collections: {} };
  var ROOT = document.documentElement.getAttribute("data-root") || "";
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  /* ---------- data ---------- */
  var PRODUCTS = D.products.map(function (r, index) {
    return { index: index, slug: r[0], name: r[1], brand: r[2], brandHandle: r[3], price: r[4], compareAt: r[5], image: r[6], image2: r[7], gender: r[8], category: r[9], size: r[10], available: !!r[11], bestseller: !!(r[12] & 1), isNew: !!(r[12] & 2), isDeal: !!(r[12] & 4), rating: r[13], reviews: r[14], created: r[15] };
  });
  var BY_SLUG = {};
  PRODUCTS.forEach(function (p) { BY_SLUG[p.slug] = p; });

  /* ---------- storage ---------- */
  function load(key, fallback) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ } }
  var cart = load("ds-static-cart", []);
  var wishlist = load("ds-static-wishlist", []);

  function cartCount() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function cartSubtotal() { return cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0); }
  function shippingFor(subtotal) { return subtotal === 0 || subtotal >= S.BRAND.freeShipping ? 0 : S.BRAND.shippingFee; }

  function updateBadges() {
    $$("[data-cart-count]").forEach(function (el) { var c = cartCount(); el.textContent = c; el.classList.toggle("ds-hide", c === 0); });
    $$("[data-wish-count]").forEach(function (el) { el.textContent = wishlist.length; el.classList.toggle("ds-hide", wishlist.length === 0); });
    $$("[data-wish]").forEach(function (btn) {
      var on = wishlist.indexOf(btn.getAttribute("data-wish")) > -1;
      btn.classList.toggle("text-red-700", on);
      var svg = btn.querySelector("svg"); if (svg) svg.setAttribute("fill", on ? "currentColor" : "none");
    });
  }

  function addToCart(slug, qty) {
    var p = BY_SLUG[slug]; if (!p || !p.available) return;
    qty = qty || 1;
    var existing = cart.filter(function (i) { return i.slug === slug; })[0];
    if (existing) existing.qty = Math.min(existing.qty + qty, 10);
    else cart.push({ slug: slug, name: p.name, brand: p.brand, price: p.price, image: p.image, size: p.size, qty: Math.min(qty, 10) });
    save("ds-static-cart", cart); updateBadges(); renderCart(); openCart();
  }
  function setQty(slug, qty) {
    cart = cart.map(function (i) { if (i.slug === slug) i.qty = Math.max(1, Math.min(10, qty)); return i; });
    save("ds-static-cart", cart); updateBadges(); renderCart();
  }
  function removeFromCart(slug) { cart = cart.filter(function (i) { return i.slug !== slug; }); save("ds-static-cart", cart); updateBadges(); renderCart(); }
  function toggleWish(slug) {
    var i = wishlist.indexOf(slug);
    if (i > -1) wishlist.splice(i, 1); else wishlist.push(slug);
    save("ds-static-wishlist", wishlist); updateBadges();
    if ($("#wishlist-app")) renderWishlist();
  }

  /* ---------- overlays ---------- */
  function lockScroll(on) { document.body.style.overflow = on ? "hidden" : ""; }
  function openCart() { var el = $("#cart-drawer"); if (!el) return; renderCart(); el.classList.remove("ds-hide"); lockScroll(true); }
  function closeCart() { var el = $("#cart-drawer"); if (el) el.classList.add("ds-hide"); lockScroll(false); }

  function renderCart() {
    var panel = $("#cart-panel"); if (!panel) return;
    var subtotal = cartSubtotal(), shipping = shippingFor(subtotal), remaining = Math.max(0, S.BRAND.freeShipping - subtotal);
    var head = '<div class="flex items-center justify-between border-b border-line px-6 py-5"><div><h2 class="font-display text-2xl font-semibold">سلة التسوق</h2><p class="mt-1 text-xs text-ink/50">' + cartCount() + ' قطعة</p></div><button type="button" data-close-cart class="grid size-10 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق">' + S.icon("x", 21) + "</button></div>";
    if (!cart.length) {
      panel.innerHTML = head + '<div class="flex flex-1 flex-col items-center justify-center px-8 text-center"><div class="grid size-20 place-items-center rounded-full bg-ivory text-gold">' + S.icon("shopping-bag", 30) + '</div><h3 class="font-display mt-6 text-2xl">سلتك فاضية</h3><p class="mt-3 text-sm leading-6 text-ink/55">اكتشف مجموعتنا واختر العطر اللي يشبهك.</p><a href="' + ROOT + 'collections/all.html" class="btn-primary mt-7">تسوّق العطور ' + S.icon("arrow-left", 17) + "</a></div>";
      return;
    }
    var items = cart.map(function (i) {
      return '<div class="flex gap-4 border-b border-line py-5"><a href="' + ROOT + "products/" + i.slug + '.html" class="relative h-24 w-20 shrink-0 overflow-hidden border border-line bg-white"><img src="' + ROOT + i.image + '" alt="" class="absolute inset-0 h-full w-full object-contain p-1"></a>' +
        '<div class="min-w-0 flex-1"><div class="flex items-start justify-between gap-2"><div class="min-w-0"><p class="font-brand text-[10px] text-gold">' + S.esc(i.brand) + '</p><a href="' + ROOT + "products/" + i.slug + '.html" class="line-clamp-2 text-sm font-semibold hover:text-gold" dir="ltr">' + S.esc(i.name) + '</a></div><button type="button" data-remove="' + i.slug + '" class="p-1 text-ink/40 hover:text-red-700" aria-label="حذف">' + S.icon("trash-2", 15) + "</button></div>" +
        '<p class="mt-1 text-[11px] text-ink/50">' + S.esc(i.size) + '</p><div class="mt-2 flex items-center justify-between"><div class="flex items-center border border-line"><button type="button" data-qty="' + i.slug + '" data-delta="-1" class="grid size-8 place-items-center" aria-label="تقليل">' + S.icon("minus", 13) + '</button><span class="w-7 text-center font-latin text-xs">' + i.qty + '</span><button type="button" data-qty="' + i.slug + '" data-delta="1" class="grid size-8 place-items-center" aria-label="زيادة">' + S.icon("plus", 13) + '</button></div><span class="text-sm font-semibold">' + S.formatPrice(i.price * i.qty) + "</span></div></div></div>";
    }).join("");
    panel.innerHTML = head +
      '<div class="border-b border-line bg-ivory/60 px-6 py-4"><p class="text-xs">' + (remaining > 0 ? "أضف <strong>" + S.formatPrice(remaining) + "</strong> للحصول على شحن مجاني" : '<strong class="text-forest">رائع! حصلت على شحن مجاني</strong>') + '</p><div class="mt-2 h-1 overflow-hidden rounded-full bg-line"><div class="h-full rounded-full bg-gold" style="width:' + Math.min(100, subtotal / S.BRAND.freeShipping * 100) + '%"></div></div></div>' +
      '<div class="thin-scroll flex-1 overflow-y-auto px-6">' + items + "</div>" +
      '<div class="border-t border-line bg-white/45 p-6"><div class="space-y-2 text-sm"><div class="flex justify-between"><span class="text-ink/55">المجموع الفرعي</span><span>' + S.formatPrice(subtotal) + '</span></div><div class="flex justify-between"><span class="text-ink/55">الشحن</span><span>' + (shipping ? S.formatPrice(shipping) : "مجاني") + '</span></div></div><div class="my-4 flex justify-between border-t border-line pt-4 text-base font-semibold"><span>الإجمالي</span><span>' + S.formatPrice(subtotal + shipping) + '</span></div><a href="' + ROOT + 'checkout.html" class="btn-primary w-full">إتمام الطلب ' + S.icon("arrow-left", 17) + '</a><p class="mt-3 text-center text-[10px] text-ink/45">الدفع عند الاستلام · التأكيد عبر واتساب</p></div>';
  }

  /* ---------- search ---------- */
  function searchProducts(q, limit) {
    q = q.trim().toLowerCase();
    if (!q) return [];
    var words = q.split(/\s+/);
    return PRODUCTS.filter(function (p) {
      var hay = (p.name + " " + p.brand + " " + p.slug).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    }).sort(function (a, b) { return (b.available - a.available) || (b.bestseller - a.bestseller); }).slice(0, limit || 8);
  }
  function openSearch() {
    var el = $("#search-overlay"); if (!el) return;
    el.classList.remove("ds-hide"); lockScroll(true);
    var input = $("#search-input"); setTimeout(function () { input && input.focus(); }, 50);
    renderSearch(input ? input.value : "");
  }
  function closeSearch() { var el = $("#search-overlay"); if (el) el.classList.add("ds-hide"); lockScroll(false); }
  function renderSearch(q) {
    var box = $("#search-results"); if (!box) return;
    var list = q.trim() ? searchProducts(q, 8) : PRODUCTS.filter(function (p) { return p.bestseller && p.available; }).slice(0, 6);
    var label = q.trim() ? "نتائج البحث عن «" + S.esc(q) + "»" : "الأكثر مبيعًا";
    if (!list.length) { box.innerHTML = '<div class="py-12 text-center"><p class="font-display text-2xl">لم نجد نتائج</p><p class="mt-2 text-sm text-ink/50">جرّب اسم عطر أو ماركة مثل «Khamrah» أو «Lattafa».</p></div>'; return; }
    box.innerHTML = '<p class="eyebrow mb-3 text-ink/45">' + label + '</p><div class="divide-y divide-line">' + list.map(function (p) {
      return '<a href="' + ROOT + "products/" + p.slug + '.html" class="group flex items-center gap-4 py-3"><span class="relative size-16 shrink-0 overflow-hidden border border-line bg-white"><img src="' + ROOT + p.image + '" alt="" class="absolute inset-0 h-full w-full object-contain p-1"></span><span class="min-w-0 flex-1"><span class="font-brand block text-[10px] text-gold">' + S.esc(p.brand) + '</span><span class="block truncate text-sm font-semibold group-hover:text-gold" dir="ltr">' + S.esc(p.name) + '</span><span class="block text-[11px] text-ink/45">' + S.esc(p.size) + (p.available ? "" : " · غير متوفر") + '</span></span><span class="whitespace-nowrap text-sm font-semibold">' + S.formatPrice(p.price) + "</span></a>";
    }).join("") + "</div>" + (q.trim() ? '<a href="' + ROOT + "collections/all.html?q=" + encodeURIComponent(q.trim()) + '" class="btn-outline mt-5 w-full">عرض كل النتائج</a>' : "");
  }

  /* ---------- collection page ---------- */
  var CATEGORIES = [["", "كل العائلات"], ["oriental", "شرقي / جورماند"], ["woody", "خشبي / عود"], ["floral", "زهري"], ["fresh", "منعش"]];
  var GENDERS = [["", "الكل"], ["women", "حريمي"], ["men", "رجالي"], ["unisex", "للجنسين"]];
  var PRICES = [["", "كل الأسعار"], ["1000", "حتى ١٬٠٠٠ ج.م"], ["1500", "حتى ١٬٥٠٠ ج.م"], ["2000", "حتى ٢٬٠٠٠ ج.م"], ["3000", "حتى ٣٬٠٠٠ ج.م"], ["5000", "حتى ٥٬٠٠٠ ج.م"]];
  var LABELS = { oriental: "شرقي", woody: "خشبي", floral: "زهري", fresh: "منعش", men: "رجالي", women: "حريمي", unisex: "للجنسين" };
  var PAGE_SIZE = 24;

  function readParams() {
    var p = new URLSearchParams(location.search);
    return { q: p.get("q") || "", brand: p.get("brand") || "", gender: p.get("gender") || "", category: p.get("category") || "", maxPrice: p.get("maxPrice") || "", deals: p.get("deals") || "", stock: p.get("stock") || "", sort: p.get("sort") || "", page: Math.max(1, parseInt(p.get("page") || "1", 10) || 1) };
  }
  function writeParams(state) {
    var p = new URLSearchParams();
    ["q", "brand", "gender", "category", "maxPrice", "deals", "stock", "sort"].forEach(function (k) { if (state[k]) p.set(k, state[k]); });
    if (state.page > 1) p.set("page", state.page);
    history.pushState(null, "", location.pathname + (p.toString() ? "?" + p.toString() : ""));
  }

  function collectionBase(handle) {
    var col = D.collections[handle];
    if (handle === "all" || !col) {
      var order = col ? col.p.slice() : [];
      var seen = {}; order.forEach(function (i) { seen[i] = 1; });
      PRODUCTS.forEach(function (p) { if (!seen[p.index]) order.push(p.index); });
      return order.map(function (i) { return PRODUCTS[i]; });
    }
    return col.p.map(function (i) { return PRODUCTS[i]; });
  }

  function applyFilters(list, st, ignoreBrand) {
    var q = st.q.trim().toLowerCase();
    return list.filter(function (p) {
      if (q && (p.name + " " + p.brand).toLowerCase().indexOf(q) === -1) return false;
      if (!ignoreBrand && st.brand && p.brandHandle !== st.brand) return false;
      if (st.gender && p.gender !== st.gender) return false;
      if (st.category && p.category !== st.category) return false;
      if (st.maxPrice && p.price > Number(st.maxPrice)) return false;
      if (st.deals && !(p.compareAt && p.compareAt > p.price)) return false;
      if (st.stock && !p.available) return false;
      return true;
    });
  }
  function sortList(list, sort) {
    var arr = list.map(function (p, i) { return { p: p, i: i }; });
    var disc = function (p) { return p.compareAt && p.compareAt > p.price ? (p.compareAt - p.price) / p.compareAt : 0; };
    var cmp = {
      "price-asc": function (a, b) { return a.p.price - b.p.price; },
      "price-desc": function (a, b) { return b.p.price - a.p.price; },
      newest: function (a, b) { return b.p.created - a.p.created; },
      discount: function (a, b) { return disc(b.p) - disc(a.p); },
      rating: function (a, b) { return b.p.rating - a.p.rating || b.p.reviews - a.p.reviews; },
      name: function (a, b) { return a.p.name.localeCompare(b.p.name); }
    }[sort] || function (a, b) { return (b.p.available - a.p.available) || (a.i - b.i); };
    return arr.sort(function (a, b) { return cmp(a, b) || a.i - b.i; }).map(function (x) { return x.p; });
  }

  function sidebarHTML(st, brandOptions, hideBrand) {
    var btn = function (key, value, label, count, active) {
      return '<button type="button" data-filter="' + key + '" data-value="' + S.esc(value) + '" class="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-right text-xs transition ' + (active ? "bg-ivory font-semibold text-forest" : "text-ink/60 hover:bg-ivory/60 hover:text-ink") + '"><span dir="auto">' + label + '</span><span class="flex items-center gap-1.5">' + (count != null ? '<span class="text-[10px] text-ink/35">' + count + "</span>" : "") + (active ? S.icon("check", 13, "text-gold") : "") + "</span></button>";
    };
    var toggle = function (key, label, ic) {
      var on = !!st[key];
      return '<button type="button" data-filter="' + key + '" data-value="' + (on ? "" : "1") + '" class="flex w-full items-center justify-between border px-3 py-2.5 text-xs font-semibold transition ' + (on ? "border-gold bg-copper text-white" : "border-gold/40 text-gold hover:bg-gold/5") + '"><span class="flex items-center gap-2">' + S.icon(ic, 15) + " " + label + "</span>" + (on ? S.icon("check", 14) : "") + "</button>";
    };
    var group = function (title, inner) { return '<div class="border-b border-line pb-5"><h3 class="mb-3 text-xs font-semibold">' + title + '</h3><div class="space-y-0.5">' + inner + "</div></div>"; };
    var html = '<form data-col-search class="relative">' + S.icon("search", 16, "absolute right-3 top-1/2 -translate-y-1/2 text-ink/35") + '<input name="q" value="' + S.esc(st.q) + '" class="field py-2.5 pr-10 text-xs" placeholder="ابحث في هذا القسم…" aria-label="بحث"></form>' +
      '<div class="grid gap-2">' + toggle("deals", "العروض والخصومات فقط", "flame") + toggle("stock", "المتوفر فقط", "package-check") + "</div>";
    if (!hideBrand && brandOptions.length > 1) {
      html += group("الماركة (" + brandOptions.length + ")", btn("brand", "", "كل الماركات", null, !st.brand) + brandOptions.map(function (b) { return btn("brand", b.handle, S.titleCase(b.title), b.count, st.brand === b.handle); }).join(""));
    }
    html += group("النوع", '<div class="grid grid-cols-2 gap-2">' + GENDERS.map(function (g) { var on = st.gender === g[0]; return '<button type="button" data-filter="gender" data-value="' + g[0] + '" class="border px-2 py-2 text-[11px] transition ' + (on ? "border-forest bg-forest text-white" : "border-line hover:border-gold") + '">' + g[1] + "</button>"; }).join("") + "</div>");
    html += group("عائلة العطر", CATEGORIES.map(function (c) { return btn("category", c[0], c[1], null, st.category === c[0]); }).join(""));
    html += group("الميزانية", PRICES.map(function (c) { return btn("maxPrice", c[0], c[1], null, st.maxPrice === c[0]); }).join(""));
    return '<div class="space-y-5">' + html + "</div>";
  }

  function initCollection() {
    var app = $("#collection-app"); if (!app) return;
    var handle = app.getAttribute("data-handle");
    var hideBrand = app.getAttribute("data-brand") === "1";
    var base = collectionBase(handle);
    var st = readParams();
    var sortSelect = $("#col-sort");

    function render(scrollTop) {
      var brandScope = applyFilters(base, st, true);
      var counts = {};
      brandScope.forEach(function (p) { counts[p.brandHandle] = counts[p.brandHandle] || { handle: p.brandHandle, title: p.brand, count: 0 }; counts[p.brandHandle].count++; });
      var brandOptions = Object.keys(counts).map(function (k) { return counts[k]; }).sort(function (a, b) { return a.title.localeCompare(b.title); });
      var list = sortList(applyFilters(base, st, false), st.sort);
      var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      if (st.page > pages) st.page = pages;
      var slice = list.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);

      var side = sidebarHTML(st, brandOptions, hideBrand);
      $$("[data-col-sidebar]").forEach(function (el) { el.innerHTML = side; });
      $("#col-count").textContent = list.length;
      $("#col-range").textContent = list.length ? "عرض " + ((st.page - 1) * PAGE_SIZE + 1) + "–" + ((st.page - 1) * PAGE_SIZE + slice.length) + " من " + list.length : "لا توجد نتائج";
      if (sortSelect) sortSelect.value = st.sort || "";

      var chips = [];
      if (st.q) chips.push(["q", "بحث: " + st.q]);
      if (st.brand && counts[st.brand]) chips.push(["brand", S.titleCase(counts[st.brand].title)]);
      else if (st.brand) chips.push(["brand", st.brand]);
      if (st.deals) chips.push(["deals", "العروض"]);
      if (st.stock) chips.push(["stock", "المتوفر"]);
      if (st.gender) chips.push(["gender", LABELS[st.gender]]);
      if (st.category) chips.push(["category", LABELS[st.category]]);
      if (st.maxPrice) chips.push(["maxPrice", "حتى " + st.maxPrice + " ج.م"]);
      var activeCount = chips.length;
      var badge = $("#col-filter-count"); if (badge) { badge.textContent = activeCount; badge.classList.toggle("ds-hide", !activeCount); }
      $("#col-chips").innerHTML = chips.length ? '<div class="mb-6 flex flex-wrap items-center gap-2"><span class="text-[11px] text-ink/45">التصفية النشطة:</span>' + chips.map(function (c) { return '<button type="button" data-filter="' + c[0] + '" data-value="" class="border border-line bg-paper px-3 py-1.5 text-[11px] hover:border-gold" dir="auto">' + S.esc(c[1]) + " ×</button>"; }).join("") + '<button type="button" data-clear-filters class="mr-2 text-[11px] text-gold underline underline-offset-4">مسح الكل</button></div>' : "";

      $("#col-grid").innerHTML = slice.length
        ? '<div class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4">' + slice.map(function (p, i) { return S.cardHTML(p, ROOT, { eager: i < 4 }); }).join("") + "</div>"
        : '<div class="grid min-h-[420px] place-items-center border border-dashed border-line bg-paper/50 p-8 text-center"><div><h2 class="font-display mt-5 text-3xl font-semibold">لا توجد منتجات مطابقة</h2><p class="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink/50">جرّب إزالة بعض عوامل التصفية، أو راسلنا على واتساب وسنوفر لك العطر الذي تبحث عنه.</p><button type="button" data-clear-filters class="btn-primary mt-6">مسح التصفية</button></div></div>';

      var pag = "";
      if (pages > 1) {
        var nums = [1, st.page - 2, st.page - 1, st.page, st.page + 1, st.page + 2, pages].filter(function (n, i, a) { return n >= 1 && n <= pages && a.indexOf(n) === i; }).sort(function (a, b) { return a - b; });
        pag = '<nav class="mt-12 flex flex-wrap items-center justify-center gap-1.5" aria-label="الصفحات">' +
          (st.page > 1 ? '<button type="button" data-page="' + (st.page - 1) + '" class="grid size-10 place-items-center border border-line bg-paper hover:border-gold" aria-label="السابق">' + S.icon("chevron-right", 16) + "</button>" : "") +
          nums.map(function (n, i) { return (i > 0 && n - nums[i - 1] > 1 ? '<span class="px-1 text-ink/35">…</span>' : "") + '<button type="button" data-page="' + n + '" class="grid size-10 place-items-center border font-latin text-sm ' + (n === st.page ? "border-forest bg-forest text-white" : "border-line bg-paper hover:border-gold") + '">' + n + "</button>"; }).join("") +
          (st.page < pages ? '<button type="button" data-page="' + (st.page + 1) + '" class="grid size-10 place-items-center border border-line bg-paper hover:border-gold" aria-label="التالي">' + S.icon("chevron-left", 16) + "</button>" : "") + "</nav>";
      }
      $("#col-pagination").innerHTML = pag;
      updateBadges();
      if (scrollTop) { var top = app.getBoundingClientRect().top + window.scrollY - 140; window.scrollTo({ top: top, behavior: "smooth" }); }
    }

    app.addEventListener("click", function (e) {
      var f = e.target.closest("[data-filter]");
      if (f) { st[f.getAttribute("data-filter")] = f.getAttribute("data-value"); st.page = 1; writeParams(st); render(false); closeFilters(); return; }
      var pg = e.target.closest("[data-page]");
      if (pg) { st.page = parseInt(pg.getAttribute("data-page"), 10); writeParams(st); render(true); return; }
      if (e.target.closest("[data-clear-filters]")) { st = { q: "", brand: "", gender: "", category: "", maxPrice: "", deals: "", stock: "", sort: st.sort, page: 1 }; writeParams(st); render(false); }
    });
    app.addEventListener("submit", function (e) {
      var form = e.target.closest("[data-col-search]"); if (!form) return;
      e.preventDefault(); st.q = form.q.value.trim(); st.page = 1; writeParams(st); render(false); closeFilters();
    });
    if (sortSelect) sortSelect.addEventListener("change", function () { st.sort = sortSelect.value; st.page = 1; writeParams(st); render(false); });
    window.addEventListener("popstate", function () { st = readParams(); render(false); });
    var openBtn = $("#col-filter-btn"), drawer = $("#col-filter-drawer");
    function closeFilters() { if (drawer) { drawer.classList.add("ds-hide"); lockScroll(false); } }
    if (openBtn && drawer) {
      openBtn.addEventListener("click", function () { drawer.classList.remove("ds-hide"); lockScroll(true); });
      $$("[data-close-filters]", drawer).forEach(function (b) { b.addEventListener("click", closeFilters); });
    }
    render(false);
  }

  /* ---------- product page ---------- */
  function initProduct() {
    var page = $("#product-app"); if (!page) return;
    var slug = page.getAttribute("data-slug"), p = BY_SLUG[slug];
    var images = JSON.parse(page.getAttribute("data-images") || "[]");
    var main = $("#gallery-main"), counter = $("#gallery-counter"), current = 0;
    function show(i) {
      current = (i + images.length) % images.length;
      main.src = ROOT + images[current];
      if (counter) counter.textContent = (current + 1) + " / " + images.length;
      $$("[data-thumb]").forEach(function (t) { var on = Number(t.getAttribute("data-thumb")) === current; t.classList.toggle("border-gold", on); t.classList.toggle("border-line", !on); t.classList.toggle("opacity-70", !on); });
    }
    $$("[data-thumb]").forEach(function (t) { t.addEventListener("click", function () { show(Number(t.getAttribute("data-thumb"))); }); });
    var next = $("#gallery-next"), prev = $("#gallery-prev");
    if (next) next.addEventListener("click", function () { show(current + 1); });
    if (prev) prev.addEventListener("click", function () { show(current - 1); });
    var frame = $("#gallery-frame");
    if (frame && main) {
      frame.addEventListener("mousemove", function (e) { var r = frame.getBoundingClientRect(); main.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%"; main.style.transform = "scale(1.8)"; });
      frame.addEventListener("mouseleave", function () { main.style.transform = ""; });
    }
    var qty = 1, qtyEl = $("#qty-value");
    $$("[data-qty-step]").forEach(function (b) { b.addEventListener("click", function () { qty = Math.max(1, Math.min(10, qty + Number(b.getAttribute("data-qty-step")))); qtyEl.textContent = qty; }); });
    var add = $("#add-to-cart"); if (add) add.addEventListener("click", function () { addToCart(slug, qty); });
    var buy = $("#buy-now"); if (buy) buy.addEventListener("click", function () { addToCart(slug, qty); location.href = ROOT + "checkout.html"; });
    var wa = $("#order-whatsapp"); if (wa && p) wa.addEventListener("click", function () { window.open(S.whatsappLink(S.buildProductMessage(p, qty, location.href)), "_blank", "noopener"); });
  }

  /* ---------- related products (product pages) ---------- */
  function initRelated() {
    $$("[data-related]").forEach(function (el, n) {
      var items = el.getAttribute("data-related").split(",").map(function (s) { return BY_SLUG[s]; }).filter(Boolean);
      el.innerHTML = items.length ? S.railHTML(items, ROOT, "related-" + n) : "";
    });
  }

  /* ---------- checkout ---------- */
  function initCheckout() {
    var app = $("#checkout-app"); if (!app) return;
    var summary = $("#checkout-summary"), form = $("#checkout-form"), empty = $("#checkout-empty"), done = $("#checkout-done");
    function renderSummary() {
      if (!cart.length) { app.classList.add("ds-hide"); if (!done || done.classList.contains("ds-hide")) empty.classList.remove("ds-hide"); return; }
      var subtotal = cartSubtotal(), shipping = shippingFor(subtotal);
      summary.innerHTML = '<div class="thin-scroll max-h-72 space-y-4 overflow-y-auto border-b border-line pb-5">' + cart.map(function (i) {
        return '<div class="flex gap-3"><div class="relative h-20 w-16 shrink-0 border border-line bg-white"><img src="' + ROOT + i.image + '" alt="" class="absolute inset-0 h-full w-full object-contain p-1"><span class="font-latin absolute -left-2 -top-2 grid size-5 place-items-center rounded-full bg-forest text-[9px] text-white">' + i.qty + '</span></div><div class="min-w-0 flex-1"><p class="font-brand text-[10px] text-gold">' + S.esc(i.brand) + '</p><h3 class="line-clamp-2 text-sm font-semibold" dir="ltr">' + S.esc(i.name) + '</h3><p class="mt-1 text-xs font-semibold">' + S.formatPrice(i.price * i.qty) + "</p></div></div>";
      }).join("") + '</div><div class="space-y-3 border-b border-line py-5 text-sm"><div class="flex justify-between"><span class="text-ink/50">المجموع الفرعي</span><span>' + S.formatPrice(subtotal) + '</span></div><div class="flex justify-between"><span class="text-ink/50">التوصيل</span><span>' + (shipping ? S.formatPrice(shipping) : "مجاني") + '</span></div></div><div class="flex justify-between py-5 text-lg font-semibold"><span>الإجمالي</span><span>' + S.formatPrice(subtotal + shipping) + "</span></div>";
    }
    renderSummary();
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!cart.length) return;
      var data = new FormData(form);
      var subtotal = cartSubtotal(), shipping = shippingFor(subtotal);
      var now = new Date();
      var id = "DS" + String(now.getFullYear()).slice(2) + String(now.getMonth() + 1).padStart(2, "0") + String(now.getDate()).padStart(2, "0") + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
      var notes = String(data.get("notes") || "").trim();
      if (data.get("gift")) notes = (notes ? notes + " · " : "") + "تغليف هدية";
      var order = { id: id, name: String(data.get("name")).trim(), phone: String(data.get("phone")).trim(), email: String(data.get("email") || "").trim(), city: String(data.get("city")), address: String(data.get("address")).trim(), notes: notes, items: cart.slice(), subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
      var url = S.whatsappLink(S.buildOrderMessage(order));
      save("ds-static-last-order", { id: id, url: url, total: order.total });
      cart = []; save("ds-static-cart", cart); updateBadges();
      app.classList.add("ds-hide");
      if (done) {
        done.classList.remove("ds-hide");
        $("#done-order-id").textContent = "#" + id;
        $("#done-whatsapp").setAttribute("href", url);
      }
      window.open(url, "_blank", "noopener") || (location.href = url);
    });
  }

  /* ---------- wishlist ---------- */
  function renderWishlist() {
    var app = $("#wishlist-app"); if (!app) return;
    var list = wishlist.map(function (s) { return BY_SLUG[s]; }).filter(Boolean);
    app.innerHTML = list.length
      ? '<p class="my-7 text-xs text-ink/45">' + list.length + ' عطر في قائمتك</p><div class="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">' + list.map(function (p) { return S.cardHTML(p, ROOT); }).join("") + "</div>"
      : '<div class="grid min-h-80 place-items-center py-14 text-center"><div><span class="mx-auto grid size-20 place-items-center rounded-full bg-paper text-gold">' + S.icon("heart", 30) + '</span><h2 class="font-display mt-6 text-3xl font-semibold">قائمتك ما زالت فاضية</h2><p class="mx-auto mt-3 max-w-sm text-sm leading-6 text-ink/50">اضغط على القلب بجانب أي عطر يعجبك ليظهر هنا.</p><a href="' + ROOT + 'collections/all.html" class="btn-primary mt-7">اكتشف العطور</a></div></div>';
    updateBadges();
  }

  /* ---------- contact ---------- */
  function initContact() {
    var form = $("#contact-form"); if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var text = "مرحبًا " + S.BRAND.name + " 👋\nالاسم: " + d.get("name") + "\nالهاتف: " + d.get("phone") + "\n\n" + d.get("message");
      window.open(S.whatsappLink(text), "_blank", "noopener");
    });
  }

  /* ---------- global events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target;
    var add = t.closest("[data-add]"); if (add) { e.preventDefault(); addToCart(add.getAttribute("data-add"), 1); return; }
    var wish = t.closest("[data-wish]"); if (wish) { e.preventDefault(); toggleWish(wish.getAttribute("data-wish")); return; }
    if (t.closest("[data-open-cart]")) { e.preventDefault(); openCart(); return; }
    if (t.closest("[data-close-cart]")) { closeCart(); return; }
    if (t.closest("[data-open-search]")) { e.preventDefault(); openSearch(); return; }
    if (t.closest("[data-close-search]")) { closeSearch(); return; }
    var rm = t.closest("[data-remove]"); if (rm) { removeFromCart(rm.getAttribute("data-remove")); return; }
    var q = t.closest("[data-qty]"); if (q) { var item = cart.filter(function (i) { return i.slug === q.getAttribute("data-qty"); })[0]; if (item) setQty(item.slug, item.qty + Number(q.getAttribute("data-delta"))); return; }
    if (t.closest("[data-open-menu]")) { var m = $("#mobile-menu"); if (m) { m.classList.remove("ds-hide"); lockScroll(true); } return; }
    if (t.closest("[data-close-menu]")) { var mm = $("#mobile-menu"); if (mm) { mm.classList.add("ds-hide"); lockScroll(false); } return; }
    var rail = t.closest("[data-rail]"); if (rail) { var track = document.getElementById(rail.getAttribute("data-rail")); if (track) track.scrollBy({ left: Number(rail.getAttribute("data-dir")) * track.clientWidth * 0.85, behavior: "smooth" }); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeCart(); closeSearch(); var m = $("#mobile-menu"); if (m) m.classList.add("ds-hide"); lockScroll(false); } });
  var searchInput = $("#search-input");
  if (searchInput) {
    searchInput.addEventListener("input", function () { renderSearch(searchInput.value); });
    searchInput.addEventListener("keydown", function (e) { if (e.key === "Enter" && searchInput.value.trim()) location.href = ROOT + "collections/all.html?q=" + encodeURIComponent(searchInput.value.trim()); });
  }

  initCollection();
  initProduct();
  initRelated();
  initCheckout();
  renderWishlist();
  initContact();
  updateBadges();
})();
