"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Check,
  LoaderCircle,
  LockKeyhole,
  PackageCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/format";
import { buildOrderMessage, whatsappLink } from "@/lib/brand";
import { WhatsAppIcon } from "@/components/social-icons";

const initialForm = {
  customerName: "",
  email: "",
  phone: "",
  city: "",
  address: "",
  notes: "",
};

type PaymentMethod = { id: number; name: string; details: string };

export function CheckoutForm() {
  const router = useRouter();
  const { items, subtotal, hydrated, clearCart } = useStore();
  const [form, setForm] = useState(initialForm);
  const [gift, setGift] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [coupon, setCoupon] = useState("");
  const [appliedCode, setAppliedCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [checking, setChecking] = useState(false);
  const [methods, setMethods] = useState<PaymentMethod[]>([
    {
      id: 0,
      name: "الدفع نقدًا عند الاستلام",
      details: "ادفع لمندوب التوصيل عند وصول طلبك.",
    },
  ]);
  const [payment, setPayment] = useState("الدفع نقدًا عند الاستلام");

  const shipping = subtotal >= 1500 || subtotal === 0 ? 0 : 60;

  useEffect(() => {
    fetch("/api/payment-methods")
      .then((r) => r.json())
      .then((data) => {
        if (data.methods?.length) {
          setMethods(data.methods);
          setPayment(data.methods[0].name);
        }
      })
      .catch(() => {});
  }, []);

  function update(key: keyof typeof initialForm, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function applyCoupon() {
    if (!coupon.trim()) return;
    setChecking(true);
    setCouponMsg("");
    try {
      const res = await fetch(
        `/api/coupons?code=${encodeURIComponent(coupon.trim())}&subtotal=${subtotal}`
      );
      const data = await res.json();
      if (!res.ok) {
        setDiscount(0);
        setAppliedCode("");
        setCouponMsg(data.message || "كود الخصم غير صحيح");
        return;
      }
      setDiscount(data.discount);
      setAppliedCode(data.code);
      setCouponMsg(`تم تطبيق الكود ✅ خصم ${formatPrice(data.discount)}`);
    } catch {
      setCouponMsg("تعذر التحقق من الكود، حاول مرة أخرى");
    } finally {
      setChecking(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const waWindow = window.open("", "_blank");
    if (waWindow)
      waWindow.document.write(
        "<p style='font-family:sans-serif;text-align:center;margin-top:40vh;color:#8d5232'>جارٍ تحويلك إلى واتساب…</p>"
      );
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          couponCode: appliedCode,
          paymentMethod: payment,
          notes: `${form.notes}${gift ? `${form.notes ? " · " : ""}تغليف هدية` : ""} · الدفع: ${payment}`,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            size: item.size,
          })),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        waWindow?.close();
        setError(data.message || "تعذر إتمام الطلب");
        return;
      }
      const notes = `${form.notes}${gift ? `${form.notes ? " · " : ""}تغليف هدية` : ""}${appliedCode ? ` · كود خصم: ${appliedCode} (-${data.discount} ج.م)` : ""}`;
      const url = whatsappLink(
        buildOrderMessage({
          id: data.orderId,
          ...form,
          notes,
          paymentMethod: payment,
          subtotal: data.subtotal,
          shipping: data.shipping,
          total: data.total,
          items: data.items,
        })
      );
      clearCart();
      if (waWindow && !waWindow.closed) {
        waWindow.location.href = url;
        router.push(`/orders/${data.orderId}?new=1`);
      } else {
        window.location.href = url;
      }
    } catch {
      waWindow?.close();
      setError("تعذر الاتصال بالخادم. تحقق من اتصالك وحاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  if (!hydrated)
    return (
      <div className="container-ds grid min-h-[60vh] place-items-center">
        <LoaderCircle className="animate-spin text-gold" size={30} />
      </div>
    );

  if (items.length === 0)
    return (
      <div className="container-ds grid min-h-[65vh] place-items-center py-16 text-center">
        <div>
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-paper text-gold">
            <ShoppingBag size={30} />
          </span>
          <h1 className="font-display mt-6 text-4xl font-semibold">
            لا يوجد شيء لإتمامه بعد
          </h1>
          <p className="mt-3 text-sm text-ink/50">
            أضف عطرًا إلى سلتك أولًا، ثم عد لإتمام طلبك.
          </p>
          <Link href="/collections/all" className="btn-primary mt-7">
            تصفح العطور <ArrowLeft size={16} />
          </Link>
        </div>
      </div>
    );

  return (
    <div className="container-ds py-10 md:py-14">
      <div className="mb-9">
        <Link
          href="/collections/all"
          className="text-xs text-ink/45 hover:text-gold"
        >
          ← متابعة التسوق
        </Link>
        <h1 className="font-display mt-4 text-4xl font-semibold md:text-5xl">
          إتمام الطلب
        </h1>
        <p className="mt-3 text-sm text-ink/50">
          خطوة واحدة تفصلك عن رائحتك الجديدة.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="grid items-start gap-10 lg:grid-cols-[1fr_400px]"
      >
        <div className="space-y-7">
          <section className="border border-line bg-paper p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-forest font-latin text-xs text-white">
                1
              </span>
              <h2 className="font-display text-2xl font-semibold">
                بيانات التواصل
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Label text="الاسم بالكامل *">
                <input
                  required
                  minLength={3}
                  value={form.customerName}
                  onChange={(e) => update("customerName", e.target.value)}
                  className="field"
                  placeholder="مثال: مريم أحمد"
                  autoComplete="name"
                />
              </Label>
              <Label text="رقم الهاتف *">
                <input
                  required
                  type="tel"
                  minLength={8}
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  className="field text-right"
                  placeholder="01xxxxxxxxx"
                  dir="ltr"
                  autoComplete="tel"
                />
              </Label>
              <Label text="البريد الإلكتروني *">
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  className="field text-right"
                  placeholder="name@example.com"
                  dir="ltr"
                  autoComplete="email"
                />
              </Label>
              <Label text="المحافظة *">
                <select
                  required
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  className="field"
                >
                  <option value="" disabled>
                    اختر المحافظة
                  </option>
                  {[
                    "القاهرة",
                    "الجيزة",
                    "الإسكندرية",
                    "القليوبية",
                    "الشرقية",
                    "الدقهلية",
                    "البحر الأحمر",
                    "أسوان",
                    "الأقصر",
                    "الغربية",
                    "المنوفية",
                    "كفر الشيخ",
                    "البحيرة",
                    "دمياط",
                    "بورسعيد",
                    "الإسماعيلية",
                    "السويس",
                    "الفيوم",
                    "بني سويف",
                    "المنيا",
                    "أسيوط",
                    "سوهاج",
                    "قنا",
                    "الوادي الجديد",
                    "مطروح",
                    "شمال سيناء",
                    "جنوب سيناء",
                    "محافظة أخرى",
                  ].map((city) => (
                    <option key={city}>{city}</option>
                  ))}
                </select>
              </Label>
            </div>
          </section>

          <section className="border border-line bg-paper p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-forest font-latin text-xs text-white">
                2
              </span>
              <h2 className="font-display text-2xl font-semibold">
                عنوان التوصيل
              </h2>
            </div>
            <Label text="العنوان بالتفصيل *">
              <textarea
                required
                minLength={8}
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                className="field min-h-28 resize-y"
                placeholder="الشارع، رقم العمارة، الدور والشقة، وأقرب علامة مميزة"
                autoComplete="street-address"
              />
            </Label>
            <Label text="ملاحظات للتوصيل (اختياري)">
              <input
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                className="field mt-4"
                placeholder="مثال: الاتصال قبل الوصول"
              />
            </Label>
            <label className="mt-5 flex cursor-pointer items-center gap-3 border border-line bg-ivory/60 p-4 text-xs">
              <input
                type="checkbox"
                checked={gift}
                onChange={(e) => setGift(e.target.checked)}
                className="size-4 accent-[#b8754d]"
              />
              <span className="flex-1">أريد تغليف الطلب كهدية مجانًا</span>
              <PackageCheck size={18} className="text-gold" />
            </label>
          </section>

          <section className="border border-line bg-paper p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-forest font-latin text-xs text-white">
                3
              </span>
              <h2 className="font-display text-2xl font-semibold">
                طريقة الدفع
              </h2>
            </div>
            <div className="space-y-3">
              {methods.map((method) => {
                const selected = payment === method.name;
                return (
                  <button
                    type="button"
                    key={method.id}
                    onClick={() => setPayment(method.name)}
                    className={`flex w-full items-center gap-4 border-2 p-5 text-right transition ${selected ? "border-forest bg-ivory/60" : "border-line bg-white hover:border-gold"}`}
                  >
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-full ${selected ? "bg-forest text-white" : "bg-ivory text-gold"}`}
                    >
                      <Banknote size={21} />
                    </span>
                    <span className="flex-1">
                      <span className="block text-sm font-semibold">
                        {method.name}
                      </span>
                      {method.details && (
                        <span className="mt-1 block text-xs leading-5 text-ink/45">
                          {method.details}
                        </span>
                      )}
                    </span>
                    {selected && (
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-forest text-white">
                        <Check size={12} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="border border-line bg-paper p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl font-semibold">ملخص طلبك</h2>
          <div className="mt-5 max-h-72 space-y-4 overflow-y-auto border-b border-line pb-5 thin-scroll">
            {items.map((item) => (
              <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                <div className="relative h-20 w-16 shrink-0 bg-ivory">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                  <span className="font-latin absolute -left-2 -top-2 grid size-5 place-items-center rounded-full bg-forest text-[9px] text-white">
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-semibold">
                    {item.name}
                  </h3>
                  <p className="mt-1 text-[10px] text-ink/45">{item.size}</p>
                  <p className="mt-2 text-xs font-semibold">
                    {formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-b border-line py-5">
            <div className="flex gap-2">
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                className="field flex-1"
                placeholder="كود الخصم"
                dir="ltr"
              />
              <button
                type="button"
                onClick={applyCoupon}
                disabled={checking}
                className="btn-primary shrink-0 disabled:opacity-60"
              >
                {checking ? "…" : "تطبيق"}
              </button>
            </div>
            {couponMsg && (
              <p
                className={`mt-2 text-xs ${discount ? "text-forest" : "text-red-700"}`}
              >
                {couponMsg}
              </p>
            )}
          </div>

          <div className="space-y-3 border-b border-line py-5 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/50">المجموع الفرعي</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-forest">
                <span>خصم {appliedCode}</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-ink/50">التوصيل</span>
              <span>{shipping ? formatPrice(shipping) : "مجاني"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/50">تغليف الهدية</span>
              <span className="text-forest">مجاني</span>
            </div>
          </div>

          <div className="flex justify-between py-5 text-lg font-semibold">
            <span>الإجمالي</span>
            <span>
              {formatPrice(Math.max(subtotal - discount, 0) + shipping)}
            </span>
          </div>

          {error && (
            <p
              className="mb-4 border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="btn-primary btn-whatsapp w-full disabled:opacity-60"
          >
            {loading ? (
              <>
                <LoaderCircle className="animate-spin" size={18} />
                جارٍ تأكيد الطلب…
              </>
            ) : (
              <>
                <WhatsAppIcon size={19} />
                تأكيد الطلب وإرساله على واتساب
              </>
            )}
          </button>

          <p className="mt-3 text-center text-[10px] leading-5 text-ink/45">
            بعد التأكيد سيتم تحويلك إلى واتساب برسالة جاهزة بكل بيانات طلبك —
            فقط اضغط «إرسال».
          </p>
          <p className="mt-4 flex items-center justify-center gap-2 text-[10px] text-ink/45">
            <LockKeyhole size={13} className="text-gold" />
            بياناتك محفوظة وتُستخدم لتوصيل طلبك فقط
          </p>
          <div className="mt-5 flex items-center gap-3 border-t border-line pt-5 text-[11px] text-ink/50">
            <Truck size={18} className="text-gold" />
            التوصيل المتوقع خلال ٢–٤ أيام عمل
          </div>
        </aside>
      </form>
    </div>
  );
}

function Label({
  text,
  children,
}: {
  text: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-medium">
      {text}
      <div className="mt-2">{children}</div>
    </label>
  );
}
