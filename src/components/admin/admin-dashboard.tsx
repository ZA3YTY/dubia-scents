"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Banknote,
  ExternalLink,
  Eye,
  EyeOff,
  LayoutGrid,
  List,
  LoaderCircle,
  LogOut,
  Package,
  Pencil,
  Phone,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from "lucide-react";
import type { Order, Product, orderItems } from "@/db/schema";
import {
  categoryLabels,
  formatPrice,
  genderLabels,
  orderStatusLabels,
} from "@/lib/format";
import { WhatsAppIcon } from "@/components/social-icons";
import { cn } from "@/lib/utils";

type AdminOrder = Order & { items: Array<typeof orderItems.$inferSelect> };

type DashboardData = {
  totalOrders: number;
  revenue: number;
  pendingOrders: number;
  productCount: number;
  lowStock: number;
  orders: AdminOrder[];
};

function customerWhatsApp(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  const intl = digits.startsWith("0")
    ? `2${digits}`
    : digits.startsWith("20")
      ? digits
      : `20${digits}`;
  return `https://wa.me/${intl}?text=${encodeURIComponent(text)}`;
}

export function AdminDashboard({ data }: { data: DashboardData }) {
  const router = useRouter();
  const [tab, setTab] = useState<"orders" | "products">("orders");

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  }

  return (
    <div className="container-ds py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-brand text-[11px] font-semibold text-gold">
            DUBAI SCENTS ADMIN
          </p>
          <h1 className="font-display mt-1 text-3xl font-semibold md:text-4xl">
            لوحة الإدارة
          </h1>
        </div>
        <div className="flex gap-2">
          <Link href="/" target="_blank" className="btn-outline min-h-11 px-5 text-sm">
            <ExternalLink size={16} /> عرض المتجر
          </Link>
          <button
            onClick={logout}
            className="btn-outline min-h-11 border-red-200 px-5 text-sm text-red-700 hover:border-red-700 hover:bg-red-700"
          >
            <LogOut size={16} /> خروج
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat icon={ShoppingCart} label="إجمالي الطلبات" value={String(data.totalOrders)} />
        <Stat icon={Banknote} label="المبيعات" value={formatPrice(data.revenue)} />
        <Stat
          icon={Package}
          label="طلبات بانتظار التأكيد"
          value={String(data.pendingOrders)}
          highlight={data.pendingOrders > 0}
        />
        <Stat
          icon={AlertTriangle}
          label="منتجات مخزونها منخفض"
          value={`${data.lowStock} / ${data.productCount}`}
          highlight={data.lowStock > 0}
        />
      </div>

      <div className="mt-10 flex gap-2 border-b border-line">
        {(
          [
            ["orders", `الطلبات (${data.orders.length})`],
            ["products", `المنتجات (${data.productCount})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "-mb-px border-b-2 px-6 py-3.5 text-base font-semibold transition",
              tab === key
                ? "border-gold text-gold"
                : "border-transparent text-ink/50 hover:text-ink"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="pt-6">
        {tab === "orders" ? <OrdersPanel orders={data.orders} /> : <ProductsPanel />}
      </div>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: typeof Package;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className={cn("border bg-paper p-5", highlight ? "border-gold" : "border-line")}>
      <Icon className="text-gold" size={22} />
      <p className="mt-3 text-xs text-ink/50">{label}</p>
      <p className="mt-1 text-xl font-bold text-forest">{value}</p>
    </div>
  );
}

function OrdersPanel({ orders }: { orders: AdminOrder[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [saving, setSaving] = useState<string | null>(null);
  const [statuses, setStatuses] = useState<Record<string, string>>({});

  const visible = orders.filter(
    (order) => filter === "all" || (statuses[order.id] ?? order.status) === filter
  );

  async function updateStatus(id: string, status: string) {
    setSaving(id);
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (response.ok) {
      setStatuses((current) => ({ ...current, [id]: status }));
      router.refresh();
    }
    setSaving(null);
  }

  if (!orders.length)
    return (
      <div className="border border-dashed border-line bg-paper p-12 text-center text-sm text-ink/50">
        لا توجد طلبات بعد. ستظهر هنا فور أن يطلب أي عميل من المتجر.
      </div>
    );

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          ["all", "الكل"],
          ...Object.entries(orderStatusLabels).map(([key, value]) => [key, value.label]),
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "min-h-10 border px-4 text-sm",
              filter === key
                ? "border-forest bg-forest text-white"
                : "border-line bg-paper hover:border-gold"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((order) => {
          const status = statuses[order.id] ?? order.status;
          const info = orderStatusLabels[status] ?? orderStatusLabels.pending;
          const shortId = order.id.slice(0, 8).toUpperCase();

          return (
            <article key={order.id} className="border border-line bg-paper p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-latin text-sm font-bold" dir="ltr">
                      #{shortId}
                    </span>
                    <span className={cn("px-2.5 py-1 text-[11px] font-semibold", info.className)}>
                      {info.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-ink/45">
                    {new Intl.DateTimeFormat("ar-EG", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(order.createdAt))}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={status}
                    disabled={saving === order.id}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className="min-h-11 border border-line bg-white px-3 text-sm outline-none focus:border-gold"
                  >
                    {Object.entries(orderStatusLabels).map(([key, value]) => (
                      <option key={key} value={key}>
                        {value.label}
                      </option>
                    ))}
                  </select>
                  {saving === order.id && (
                    <LoaderCircle className="animate-spin text-gold" size={18} />
                  )}
                  <a
                    href={customerWhatsApp(
                      order.phone,
                      `مرحبًا ${order.customerName} 👋\nبخصوص طلبك #${shortId} من Dubai Scents: حالة الطلب الآن «${info.label}».`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary btn-whatsapp min-h-11 px-4 text-sm"
                  >
                    <WhatsAppIcon size={17} /> مراسلة العميل
                  </a>
                  <a href={`tel:${order.phone}`} className="btn-outline min-h-11 px-4 text-sm">
                    <Phone size={16} /> اتصال
                  </a>
                </div>
              </div>

              <div className="mt-4 grid gap-4 border-t border-line pt-4 text-xs md:grid-cols-[1fr_1.3fr_auto]">
                <div className="leading-6">
                  <p className="font-semibold">{order.customerName}</p>
                  <p dir="ltr" className="text-right text-ink/60">
                    {order.phone}
                  </p>
                  <p className="text-ink/60">{order.email}</p>
                </div>
                <div className="leading-6 text-ink/60">
                  <p>
                    <span className="font-semibold text-ink">{order.city}</span> — {order.address}
                  </p>
                  {order.notes && <p className="text-gold">ملاحظات: {order.notes}</p>}
                  <ul className="mt-2 space-y-0.5">
                    {order.items.map((item) => (
                      <li key={item.id} dir="auto">
                        - {item.productName} — {item.size} × {item.quantity} ={" "}
                        {formatPrice(item.price * item.quantity)}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="text-left">
                  <p className="text-ink/45">الإجمالي</p>
                  <p className="text-lg font-bold text-forest">{formatPrice(order.total)}</p>
                  <p className="text-[10px] text-ink/40">
                    شحن: {order.shipping ? formatPrice(order.shipping) : "مجاني"}
                  </p>
                </div>
              </div>
            </article>
          );
        })}

        {!visible.length && (
          <p className="py-10 text-center text-sm text-ink/45">لا توجد طلبات بهذه الحالة.</p>
        )}
      </div>
    </div>
  );
}

const emptyForm = {
  name: "",
  brand: "",
  price: "",
  compareAt: "",
  stock: "20",
  size: "100 مل",
  category: "oriental",
  gender: "unisex",
  image: "",
  secondaryImage: "",
  notes: "",
  description: "",
  featured: false,
  bestseller: false,
  isNew: true,
  isDeal: false,
  active: true,
  collections: [] as string[],
};

type FormState = typeof emptyForm;

function ProductsPanel() {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "hidden">("all");
  const [result, setResult] = useState<{ products: Product[]; total: number; pages: number }>({
    products: [],
    total: 0,
    pages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [toggling, setToggling] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("admin-products-view");
    if (saved === "grid" || saved === "list") setView(saved);
  }, []);

  function changeView(next: "grid" | "list") {
    setView(next);
    localStorage.setItem("admin-products-view", next);
  }

  const load = useCallback(() => {
    return fetch(
      `/api/admin/products?q=${encodeURIComponent(search)}&page=${page}&status=${statusFilter}`
    )
      .then((r) => r.json())
      .then((data) => {
        setResult({
          products: data.products ?? [],
          total: data.total ?? 0,
          pages: data.pages ?? 1,
        });
        setLoading(false);
      });
  }, [search, page, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const visibleProducts = result.products.filter((product) =>
    statusFilter === "all"
      ? true
      : statusFilter === "active"
        ? product.active
        : !product.active
  );

  const activeCount = result.products.filter((p) => p.active).length;
  const hiddenCount = result.products.filter((p) => !p.active).length;

  async function remove(product: Product) {
    if (!window.confirm(`حذف ${product.name} نهائيًا؟`)) return;
    setDeleting(product.id);
    await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    setDeleting(null);
    load();
  }

  async function toggleActive(product: Product) {
    setToggling(product.id);
    const payload = {
      name: product.name,
      brand: product.brand,
      price: String(product.price),
      compareAt: product.compareAt ? String(product.compareAt) : null,
      stock: String(product.stock),
      size: product.size,
      category: product.category,
      gender: product.gender,
      image: product.image,
      secondaryImage: product.secondaryImage ?? "",
      notes: product.notes.join("، "),
      description: product.description || undefined,
      featured: product.featured,
      bestseller: product.bestseller,
      isNew: product.isNew,
      isDeal: product.isDeal,
      active: !product.active,
      collections: (product as any).collections ?? [],
    };
    const response = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setToggling(null);
    if (response.ok) {
      setResult((current) => ({
        ...current,
        products: current.products.map((p) =>
          p.id === product.id ? { ...p, active: !product.active } : p
        ),
      }));
    } else {
      window.alert("تعذر تغيير حالة المنتج، جرّب تاني");
    }
  }

  const actions = (product: Product) => (
    <div className="flex gap-1.5">
      <button
        onClick={() => toggleActive(product)}
        disabled={toggling === product.id}
        title={product.active ? "إخفاء المنتج" : "إظهار المنتج"}
        className={cn(
          "grid size-11 place-items-center border shadow-sm",
          product.active
            ? "border-line bg-paper text-ink/70 hover:border-red-600 hover:bg-red-600 hover:text-white"
            : "border-red-600 bg-red-600 text-white hover:border-green-700 hover:bg-green-700"
        )}
        aria-label={product.active ? "إخفاء" : "إظهار"}
      >
        {toggling === product.id ? (
          <LoaderCircle className="animate-spin" size={19} />
        ) : product.active ? (
          <Eye size={19} />
        ) : (
          <EyeOff size={19} />
        )}
      </button>
      <button
        onClick={() => setEditing(product)}
        title="تعديل"
        className="grid size-11 place-items-center border border-line bg-paper shadow-sm hover:border-gold hover:text-gold"
        aria-label="تعديل"
      >
        <Pencil size={19} />
      </button>
      <button
        onClick={() => remove(product)}
        disabled={deleting === product.id}
        title="حذف"
        className="grid size-11 place-items-center border border-line bg-paper text-red-700 shadow-sm hover:border-red-700 hover:bg-red-700 hover:text-white"
        aria-label="حذف"
      >
        {deleting === product.id ? (
          <LoaderCircle className="animate-spin" size={19} />
        ) : (
          <Trash2 size={19} />
        )}
      </button>
    </div>
  );

  const badges = (product: Product) => (
    <div className="flex flex-wrap gap-1">
      {product.featured && <Badge>مميز</Badge>}
      {product.bestseller && <Badge>الأكثر مبيعًا</Badge>}
      {product.isNew && <Badge>جديد</Badge>}
      {product.isDeal && <Badge>عرض</Badge>}
      {!product.active && (
        <span className="flex items-center gap-1 bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
          <EyeOff size={11} /> مخفي
        </span>
      )}
    </div>
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setLoading(true);
            setPage(1);
            setSearch(query.trim());
          }}
          className="relative w-full max-w-xs"
        >
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/35" size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="field py-3 pr-10 text-sm"
            placeholder="ابحث بالاسم أو الماركة ثم Enter…"
          />
        </form>

        <p className="text-sm text-ink/50">
          {loading ? "جارٍ التحميل…" : `${result.total} منتج`}
        </p>

        <div className="flex items-center gap-2">
          <div className="flex border border-line bg-paper">
            <button
              onClick={() => changeView("grid")}
              className={cn(
                "flex min-h-11 items-center gap-1.5 px-4 text-sm font-semibold",
                view === "grid" ? "bg-forest text-white" : "text-ink/55 hover:text-ink"
              )}
            >
              <LayoutGrid size={17} /> شبكة
            </button>
            <button
              onClick={() => changeView("list")}
              className={cn(
                "flex min-h-11 items-center gap-1.5 px-4 text-sm font-semibold",
                view === "list" ? "bg-forest text-white" : "text-ink/55 hover:text-ink"
              )}
            >
              <List size={17} /> قائمة
            </button>
          </div>
          <button onClick={() => setEditing("new")} className="btn-primary min-h-11 px-6 text-sm">
            <Plus size={17} /> إضافة منتج
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {(
          [
            ["all", `الكل (${result.products.length})`],
            ["active", `الظاهر (${activeCount})`],
            ["hidden", `المخفي (${hiddenCount})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setStatusFilter(key);
              setPage(1);
            }}
            className={cn(
              "flex min-h-11 items-center gap-2 border px-5 text-sm font-semibold",
              statusFilter === key
                ? key === "hidden"
                  ? "border-red-600 bg-red-600 text-white"
                  : "border-forest bg-forest text-white"
                : "border-line bg-paper hover:border-gold"
            )}
          >
            {key === "active" && <Eye size={16} />}
            {key === "hidden" && <EyeOff size={16} />}
            {label}
          </button>
        ))}
      </div>

      {view === "grid" ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {visibleProducts.map((product) => (
            <article
              key={product.id}
              className={cn("border bg-paper", product.active ? "border-line" : "border-red-300")}
            >
              <div className="relative aspect-square border-b border-line bg-white">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className={cn("object-contain p-4", !product.active && "opacity-40 grayscale")}
                />
                <div className="absolute left-2 top-2">{actions(product)}</div>
                {!product.active && (
                  <span className="absolute bottom-2 right-2 flex items-center gap-1 bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow">
                    <EyeOff size={13} /> مخفي
                  </span>
                )}
              </div>

              <div className="space-y-2 p-4">
                <div>
                  <Link
                    href={`/product/${product.slug}`}
                    target="_blank"
                    className="font-semibold hover:text-gold"
                    dir="ltr"
                  >
                    {product.name}
                  </Link>
                  <p className="font-brand mt-0.5 text-[10px] text-gold">{product.brand}</p>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-forest">{formatPrice(product.price)}</span>
                  {product.compareAt ? (
                    <span className="text-ink/45 line-through">
                      {formatPrice(product.compareAt)}
                    </span>
                  ) : null}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-ink/50">المخزون</span>
                  <span
                    className={cn(
                      "px-2 py-0.5 font-semibold",
                      product.stock === 0
                        ? "bg-red-50 text-red-700"
                        : product.stock <= 5
                          ? "bg-amber-50 text-amber-700"
                          : "text-green-700"
                    )}
                  >
                    {product.stock}
                  </span>
                </div>
                {badges(product)}
              </div>
            </article>
          ))}

          {!loading && !visibleProducts.length && (
            <p className="col-span-full border border-dashed border-line bg-paper p-12 text-center text-sm text-ink/50">
              {statusFilter === "hidden"
                ? "لا توجد منتجات مخفية في الصفحة دي."
                : statusFilter === "active"
                  ? "لا توجد منتجات ظاهرة في الصفحة دي."
                  : "لا توجد منتجات."}
            </p>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto border border-line bg-paper">
          <table className="w-full min-w-[760px] text-xs">
            <thead className="bg-ivory text-ink/60">
              <tr>
                <th className="p-3 text-right font-semibold">المنتج</th>
                <th className="p-3 text-right font-semibold">السعر</th>
                <th className="p-3 text-right font-semibold">قبل الخصم</th>
                <th className="p-3 text-right font-semibold">المخزون</th>
                <th className="p-3 text-right font-semibold">الشارات</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visibleProducts.map((product) => (
                <tr
                  key={product.id}
                  className={cn("hover:bg-ivory/50", !product.active && "bg-red-50/60")}
                >
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <span className="relative size-14 shrink-0 border border-line bg-white">
                        <Image
                          src={product.image}
                          alt=""
                          fill
                          sizes="56px"
                          className={cn(
                            "object-contain p-0.5",
                            !product.active && "opacity-40 grayscale"
                          )}
                        />
                        {!product.active && (
                          <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-red-600 text-white">
                            <EyeOff size={11} />
                          </span>
                        )}
                      </span>
                      <div>
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          className="font-semibold hover:text-gold"
                          dir="ltr"
                        >
                          {product.name}
                        </Link>
                        <p className="font-brand mt-0.5 text-[10px] text-gold">{product.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 font-semibold">{formatPrice(product.price)}</td>
                  <td className="p-3 text-ink/50">
                    {product.compareAt ? formatPrice(product.compareAt) : "—"}
                  </td>
                  <td className="p-3">
                    <span
                      className={cn(
                        "px-2 py-0.5 font-semibold",
                        product.stock === 0
                          ? "bg-red-50 text-red-700"
                          : product.stock <= 5
                            ? "bg-amber-50 text-amber-700"
                            : "text-green-700"
                      )}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-3">{badges(product)}</td>
                  <td className="p-3">
                    <div className="flex justify-end">{actions(product)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && !visibleProducts.length && (
            <p className="p-12 text-center text-sm text-ink/50">
              {statusFilter === "hidden"
                ? "لا توجد منتجات مخفية في الصفحة دي."
                : "لا توجد منتجات."}
            </p>
          )}
        </div>
      )}

      {result.pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => {
              setLoading(true);
              setPage(page - 1);
            }}
            className="btn-outline min-h-11 px-5 text-sm disabled:opacity-40"
          >
            السابق
          </button>
          <span>
            صفحة {page} من {result.pages}
          </span>
          <button
            disabled={page >= result.pages}
            onClick={() => {
              setLoading(true);
              setPage(page + 1);
            }}
            className="btn-outline min-h-11 px-5 text-sm disabled:opacity-40"
          >
            التالي
          </button>
        </div>
      )}

      {editing && (
        <ProductModal
          product={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="bg-ivory px-2 py-0.5 text-[10px] text-ink/65">{children}</span>;
}

function ProductModal({
  product,
  onClose,
  onSaved,
}: {
  product: Product | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<FormState>(() =>
    product
      ? {
          name: product.name,
          brand: product.brand,
          price: String(product.price),
          compareAt: product.compareAt ? String(product.compareAt) : "",
          stock: String(product.stock),
          size: product.size,
          category: product.category,
          gender: product.gender,
          image: product.image,
          secondaryImage: product.secondaryImage ?? "",
          notes: product.notes.join("، "),
          description: product.description,
          featured: product.featured,
          bestseller: product.bestseller,
          isNew: product.isNew,
          isDeal: product.isDeal,
          active: product.active ?? true,
          collections: (product as any).collections ?? [],
        }
      : emptyForm
  );
  const [brands, setBrands] = useState<Array<{ name: string }>>([]);
  const [collections, setCollections] = useState<Array<{ handle: string; title: string }>>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    fetch("/api/admin/extra")
      .then((r) => r.json())
      .then((d) => {
        setBrands(d.brands ?? []);
        setCollections(d.collections ?? []);
      })
      .catch(() => {});
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      ...form,
      compareAt: form.compareAt || null,
      description: form.description || undefined,
    };
    const response = await fetch(
      product ? `/api/admin/products/${product.id}` : "/api/admin/products",
      {
        method: product ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(data.message || "تعذر الحفظ");
      return;
    }
    onSaved();
  }

  return (
    <div
      className="fixed inset-0 z-[90] overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={submit}
        className="scale-in relative mx-auto my-8 w-full max-w-2xl bg-paper shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-display text-2xl font-semibold">
            {product ? "تعديل المنتج" : "إضافة منتج جديد"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="grid size-11 place-items-center rounded-full hover:bg-ivory"
            aria-label="إغلاق"
          >
            <X size={22} />
          </button>
        </div>

        <div className="grid gap-4 p-6 sm:grid-cols-2">
          <Field label="اسم العطر *">
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="field"
              placeholder="KHAMRAH"
              dir="auto"
            />
          </Field>

          <Field label="الماركة *">
            <select
              required
              value={form.brand}
              onChange={(e) => set("brand", e.target.value)}
              className="field"
            >
              <option value="">اختر الماركة…</option>
              {form.brand && !brands.some((b) => b.name === form.brand) && (
                <option value={form.brand}>{form.brand}</option>
              )}
              {brands.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </Field>

          <div className="sm:col-span-2">
            <Field label="يظهر في صفحات">
              <div className="flex flex-wrap gap-3 border border-line bg-white p-3">
                {collections.map((c) => (
                  <label key={c.handle} className="flex cursor-pointer items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={form.collections.includes(c.handle)}
                      onChange={(e) =>
                        set(
                          "collections",
                          e.target.checked
                            ? [...form.collections, c.handle]
                            : form.collections.filter((h) => h !== c.handle)
                        )
                      }
                      className="size-4 accent-[#b8754d]"
                    />
                    {c.title}
                  </label>
                ))}
                {!collections.length && (
                  <span className="text-xs text-ink/45">جارٍ تحميل الصفحات…</span>
                )}
              </div>
            </Field>
          </div>

          <Field label="السعر (ج.م) *">
            <input
              required
              type="number"
              min={1}
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              className="field"
            />
          </Field>

          <Field label="السعر قبل الخصم">
            <input
              type="number"
              min={1}
              value={form.compareAt}
              onChange={(e) => set("compareAt", e.target.value)}
              className="field"
              placeholder="اختياري"
            />
          </Field>

          <Field label="المخزون *">
            <input
              required
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => set("stock", e.target.value)}
              className="field"
            />
          </Field>

          <Field label="الحجم">
            <input
              value={form.size}
              onChange={(e) => set("size", e.target.value)}
              className="field"
              placeholder="100 مل"
            />
          </Field>

          <Field label="النوع">
            <select
              value={form.gender}
              onChange={(e) => set("gender", e.target.value)}
              className="field"
            >
              {Object.entries(genderLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="عائلة العطر">
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className="field"
            >
              {Object.entries(categoryLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </Field>

          <div className="sm:col-span-2">
            <Field label="رابط الصورة الرئيسية * (https://… أو /images/…)">
              <input
                required
                value={form.image}
                onChange={(e) => set("image", e.target.value)}
                className="field text-left"
                dir="ltr"
                placeholder="https://…/perfume.jpg"
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="رابط صورة ثانية (اختياري)">
              <input
                value={form.secondaryImage}
                onChange={(e) => set("secondaryImage", e.target.value)}
                className="field text-left"
                dir="ltr"
              />
            </Field>
          </div>

          {form.image && /^(https:\/\/|\/)/.test(form.image) && (
            <div className="relative size-24 border border-line bg-white sm:col-span-2">
              <Image src={form.image} alt="معاينة" fill sizes="96px" className="object-contain p-1" />
            </div>
          )}

          <div className="sm:col-span-2">
            <Field label="النوتات العطرية (افصل بفاصلة)">
              <input
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                className="field"
                placeholder="عود، زعفران، ورد، عنبر"
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="الوصف (يُكتب تلقائيًا إذا تُرك فارغًا)">
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                className="field min-h-24"
              />
            </Field>
          </div>

          <div className="flex flex-wrap gap-4 sm:col-span-2">
            {(
              [
                ["featured", "مميز"],
                ["bestseller", "الأكثر مبيعًا"],
                ["isNew", "وصل حديثًا"],
                ["isDeal", "ضمن العروض"],
                ["active", "ظاهر في المتجر"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => set(key, e.target.checked)}
                  className="size-5 accent-[#b8754d]"
                />
                {label}
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="mx-6 mb-2 border border-red-200 bg-red-50 p-3 text-xs text-red-700" role="alert">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button type="button" onClick={onClose} className="btn-outline min-h-11 px-6 text-sm">
            إلغاء
          </button>
          <button disabled={saving} className="btn-primary min-h-11 px-8 text-sm">
            {saving ? <LoaderCircle className="animate-spin" size={18} /> : "حفظ"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-xs font-medium">
      {label}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
