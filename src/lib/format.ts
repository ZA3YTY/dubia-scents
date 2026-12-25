export function formatPrice(value: number) {
  return new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(value);
}

export const categoryLabels: Record<string, string> = {
  oriental: "شرقي",
  woody: "خشبي",
  floral: "زهري",
  fresh: "منعش",
};

export const orderStatusLabels: Record<string, { label: string; className: string; step: number }> = {
  pending: { label: "بانتظار التأكيد", className: "bg-[#f3e0cf] text-[#8d5232]", step: 1 },
  confirmed: { label: "تم التأكيد", className: "bg-blue-50 text-blue-700", step: 2 },
  shipped: { label: "في الطريق إليك", className: "bg-violet-50 text-violet-700", step: 3 },
  delivered: { label: "تم التسليم", className: "bg-green-50 text-green-700", step: 4 },
  cancelled: { label: "ملغي", className: "bg-red-50 text-red-700", step: 0 },
};

export function brandSlug(brand: string) {
  return encodeURIComponent(brand);
}

export function titleCase(value: string) {
  return value.toLowerCase().replace(/(^|\s|-)\S/g, (match) => match.toUpperCase());
}

export const genderLabels: Record<string, string> = {
  men: "رجالي",
  women: "حريمي",
  unisex: "للجنسين",
};
