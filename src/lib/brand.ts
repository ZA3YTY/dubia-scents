export const BRAND = {
  name: "Dubai Scents",
  nameAr: "دبي سنتس",
  tagline: "When scent becomes a masterpiece",
  taglineAr: "حين يصبح العطر تحفة فنية",
  whatsappDisplay: "01274241747",
  whatsappNumber: "201274241747",
  socials: {
    tiktok: "https://www.tiktok.com/@dubaiscents4",
    facebook: "https://www.facebook.com/share/1JZR7tYthc/",
    instagram: "https://www.instagram.com/_dubai_scents?dmpr=MWp2eDVlNTZ0N3JmMw==",
  },
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${BRAND.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

const egp = (value: number) => `${new Intl.NumberFormat("en-US").format(value)} ج.م`;

export type WhatsAppOrder = {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes?: string | null;
  paymentMethod?: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  items: Array<{ productName: string; size: string; quantity: number; price: number }>;
};

export function buildOrderMessage(order: WhatsAppOrder) {
  const lines = [
    `✨ طلب جديد من موقع ${BRAND.name}`,
    `رقم الطلب: #${order.id.slice(0, 8).toUpperCase()}`,
    "",
    "👤 بيانات العميل",
    `الاسم: ${order.customerName}`,
    `الهاتف: ${order.phone}`,
    `البريد: ${order.email}`,
    `المحافظة: ${order.city}`,
    `العنوان: ${order.address}`,
    order.notes ? `ملاحظات: ${order.notes}` : null,
    "",
    "🛍️ تفاصيل المنتجات",
    ...order.items.map((item, index) => `${index + 1}) ${item.productName} — ${item.size} × ${item.quantity} = ${egp(item.price * item.quantity)}`),
    "",
    `المجموع: ${egp(order.subtotal)}`,
    `الشحن: ${order.shipping ? egp(order.shipping) : "مجاني"}`,
    `الإجمالي: ${egp(order.total)}`,
    `طريقة الدفع: ${order.paymentMethod || "الدفع عند الاستلام"}`,
  ];
  return lines.filter((line) => line !== null).join("\n");
}

export function buildProductMessage(product: { name: string; nameEn: string; slug: string }, size: string, quantity: number, price: number, origin?: string) {
  return [
    `مرحبًا ${BRAND.name} 👋`,
    "أرغب في طلب المنتج التالي:",
    `العطر: ${product.name} (${product.nameEn})`,
    `الحجم: ${size}`,
    `الكمية: ${quantity}`,
    `السعر: ${egp(price * quantity)}`,
    origin ? `الرابط: ${origin}/product/${product.slug}` : null,
  ].filter(Boolean).join("\n");
}
