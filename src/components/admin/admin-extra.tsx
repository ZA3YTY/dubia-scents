"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, ImagePlus, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";

type Item = Record<string, any>;

const TABS = [
  ["brands", "الماركات"],
  ["collections", "صفحات الموقع"],
  ["pages", "الصفحات"],
  ["paymentMethods", "طرق الدفع"],
  ["coupons", "الكوبونات"],
  ["texts", "نصوص الموقع"],
] as const;

const FIELDS: Record<string, Array<[string, string, string?]>> = {
  brands: [
    ["name", "اسم الماركة *"],
    ["image", "صورة الماركة", "image"],
    ["description", "الوصف", "area"],
    ["position", "الترتيب", "number"],
    ["active", "ظاهرة في المتجر", "check"],
  ],
  collections: [
    ["title", "عنوان الصفحة *"],
    ["description", "وصف الصفحة", "area"],
    ["image", "صورة الصفحة", "image"],
    ["position", "الترتيب", "number"],
  ],
  pages: [
    ["title", "عنوان الصفحة *"],
    ["slug", "الرابط (slug)"],
    ["content", "المحتوى", "area"],
    ["published", "منشورة", "check"],
  ],
  paymentMethods: [
    ["name", "الاسم *"],
    ["details", "التفاصيل (رقم المحفظة مثلًا)", "area"],
    ["position", "الترتيب", "number"],
    ["active", "مفعّلة", "check"],
  ],
  coupons: [
    ["code", "كود الخصم *"],
    ["type", "النوع: percent أو fixed"],
    ["value", "قيمة الخصم", "number"],
    ["min_total", "أقل إجمالي للطلب", "number"],
    ["usage_limit", "حد الاستخدام (0 = بلا حد)", "number"],
    ["active", "مفعّل", "check"],
  ],
};

const TITLE: Record<string, string> = {
  brands: "name",
  collections: "title",
  pages: "title",
  paymentMethods: "name",
  coupons: "code",
};

async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const max = 800;
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/webp", 0.9);
}

export function AdminExtra() {
  const [tab, setTab] = useState<string>("brands");
  const [data, setData] = useState<any>(null);
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "hidden">("all");
  const [toggling, setToggling] = useState<any>(null);

  const load = useCallback(() => {
    fetch("/api/admin/extra")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError("تعذر تحميل الأقسام الإضافية");
        else setData(d);
      })
      .catch(() => setError("تعذر تحميل الأقسام الإضافية"));
  }, []);

  useEffect(load, [load]);

  async function post(body: any) {
    const r = await fetch("/api/admin/extra", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) {
      alert("تعذر الحفظ");
      return false;
    }
    load();
    return true;
  }

  async function remove(item: Item) {
    if (!window.confirm("حذف نهائيًا؟")) return;
    await post({ entity: tab, action: "delete", id: item.id });
  }

  async function toggleActive(item: Item) {
    setToggling(item.id);
    const form: Item = {};
    for (const [key, , kind] of FIELDS[tab]) {
      form[key] = item[key] ?? (kind === "check" ? true : kind === "number" ? 0 : "");
    }
    form.active = !item.active;
    await post({ entity: tab, id: item.id, data: form });
    setToggling(null);
  }

  const allItems: Item[] = data?.[tab] ?? [];
  const items: Item[] =
    tab === "brands"
      ? allItems.filter((item) =>
          statusFilter === "all" ? true : statusFilter === "active" ? item.active : !item.active
        )
      : allItems;
  const activeCount = allItems.filter((item) => item.active).length;
  const hiddenCount = allItems.filter((item) => !item.active).length;

  const actions = (item: Item, showDelete = true) => (
    <div className="flex shrink-0 gap-1.5">
      {tab === "brands" && (
        <button
          onClick={() => toggleActive(item)}
          disabled={toggling === item.id}
          title={item.active ? "إخفاء الماركة" : "إظهار الماركة"}
          className={
            item.active
              ? "grid size-11 place-items-center border border-line bg-paper text-ink/70 shadow-sm hover:border-red-600 hover:bg-red-600 hover:text-white"
              : "grid size-11 place-items-center border border-red-600 bg-red-600 text-white shadow-sm hover:border-green-700 hover:bg-green-700"
          }
          aria-label={item.active ? "إخفاء" : "إظهار"}
        >
          {toggling === item.id ? (
            <LoaderCircle className="animate-spin" size={19} />
          ) : item.active ? (
            <Eye size={19} />
          ) : (
            <EyeOff size={19} />
          )}
        </button>
      )}
      <button
        onClick={() => setEditing(item)}
        title="تعديل"
        className="grid size-11 place-items-center border border-line bg-paper shadow-sm hover:border-gold hover:text-gold"
        aria-label="تعديل"
      >
        <Pencil size={19} />
      </button>
      {showDelete && (
        <button
          onClick={() => remove(item)}
          title="حذف"
          className="grid size-11 place-items-center border border-line bg-paper text-red-700 shadow-sm hover:border-red-700 hover:bg-red-700 hover:text-white"
          aria-label="حذف"
        >
          <Trash2 size={19} />
        </button>
      )}
    </div>
  );

  return (
    <div className="container-ds pb-16">
      <h2 className="font-display text-2xl font-semibold">إدارة إضافية</h2>
      <div className="mt-4 flex flex-wrap gap-2 border-b border-line">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => {
              setTab(key);
              setStatusFilter("all");
            }}
            className={`-mb-px border-b-2 px-5 py-3.5 text-base font-semibold ${
              tab === key ? "border-gold text-gold" : "border-transparent text-ink/50 hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</p>}

      {!data && !error && (
        <p className="mt-6 flex items-center gap-2 text-sm text-ink/50">
          <LoaderCircle className="animate-spin" size={18} /> جارٍ التحميل…
        </p>
      )}

      {data && tab !== "texts" && (
        <div className="pt-6">
          {tab === "brands" && (
            <div className="mb-5 flex flex-wrap gap-2">
              {(
                [
                  ["all", `الكل (${allItems.length})`],
                  ["active", `الظاهرة (${activeCount})`],
                  ["hidden", `المخفية (${hiddenCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setStatusFilter(key)}
                  className={`flex min-h-11 items-center gap-2 border px-5 text-sm font-semibold ${
                    statusFilter === key
                      ? key === "hidden"
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-forest bg-forest text-white"
                      : "border-line bg-paper hover:border-gold"
                  }`}
                >
                  {key === "active" && <Eye size={16} />}
                  {key === "hidden" && <EyeOff size={16} />}
                  {label}
                </button>
              ))}
            </div>
          )}

          {tab !== "collections" && (
            <button onClick={() => setEditing("new")} className="btn-primary min-h-11 px-6 text-sm">
              <Plus size={17} /> إضافة جديد
            </button>
          )}

          {tab === "brands" ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={`relative flex items-center gap-3 border bg-paper p-3 text-sm ${
                    item.active ? "border-line" : "border-red-300"
                  }`}
                >
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name ?? ""}
                      className={`size-16 shrink-0 border border-line bg-white object-contain p-1 ${
                        !item.active ? "opacity-40 grayscale" : ""
                      }`}
                    />
                  ) : (
                    <span
                      className={`grid size-16 shrink-0 place-items-center border border-line bg-ivory text-[10px] text-ink/40 ${
                        !item.active ? "opacity-40 grayscale" : ""
                      }`}
                    >
                      بدون صورة
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold" dir="auto">{item.name}</p>
                    {item.active ? (
                      <p className="mt-1 text-xs text-green-700">ظاهرة في المتجر</p>
                    ) : (
                      <span className="mt-1 inline-flex items-center gap-1 bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
                        <EyeOff size={12} /> مخفية
                      </span>
                    )}
                    <div className="mt-2">{actions(item)}</div>
                  </div>
                </div>
              ))}
              {!items.length && (
                <p className="col-span-full border border-dashed border-line bg-paper p-12 text-center text-sm text-ink/45">
                  {statusFilter === "hidden"
                    ? "لا توجد ماركات مخفية."
                    : statusFilter === "active"
                      ? "لا توجد ماركات ظاهرة."
                      : "لا يوجد شيء هنا بعد."}
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 divide-y divide-line border border-line bg-paper">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                  <div>
                    <p className="font-semibold" dir="auto">{item[TITLE[tab]]}</p>
                    <p className="mt-0.5 text-xs text-ink/50" dir="auto">
                      {tab === "collections"
                        ? `${item.handle} — ${item.products_count ?? 0} منتج`
                        : item.slug ||
                          item.details ||
                          (tab === "coupons" ? `${item.value}${item.type === "percent" ? "%" : " ج.م"}` : "")}
                    </p>
                  </div>
                  {actions(item, tab !== "collections")}
                </div>
              ))}
              {!items.length && <p className="p-8 text-center text-sm text-ink/45">لا يوجد شيء هنا بعد.</p>}
            </div>
          )}
        </div>
      )}

      {data && tab === "texts" && (
        <TextsPanel texts={data.texts ?? {}} onSave={(texts) => post({ entity: "texts", data: texts })} />
      )}

      {editing && tab !== "texts" && (
        <EditModal
          entity={tab}
          item={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={async (form) => {
            if (
              await post({
                entity: tab,
                id: editing === "new" ? undefined : (editing as Item).id,
                data: form,
              })
            )
              setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function EditModal({
  entity,
  item,
  onClose,
  onSave,
}: {
  entity: string;
  item: Item | null;
  onClose: () => void;
  onSave: (f: Item) => void;
}) {
  const [form, setForm] = useState<Item>(() => {
    const init: Item = {};
    for (const [key, , kind] of FIELDS[entity])
      init[key] = item?.[key] ?? (kind === "check" ? true : kind === "number" ? 0 : key === "type" ? "percent" : "");
    return init;
  });
  const [saving, setSaving] = useState(false);

  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-ink/60 p-4 backdrop-blur-sm">
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setSaving(true);
          await onSave(form);
          setSaving(false);
        }}
        className="relative mx-auto my-8 w-full max-w-lg bg-paper shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h3 className="font-display text-xl font-semibold">{item ? "تعديل" : "إضافة جديد"}</h3>
          <button type="button" onClick={onClose} className="grid size-11 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق">
            <X size={22} />
          </button>
        </div>

        <div className="grid gap-4 p-6">
          {FIELDS[entity].map(([key, label, kind]) =>
            kind === "check" ? (
              <label key={key} className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!!form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  className="size-5 accent-[#b8754d]"
                />
                {label}
              </label>
            ) : kind === "image" ? (
              <div key={key} className="block text-xs font-medium">
                {label}
                <div className="mt-1.5 grid gap-2">
                  {form[key] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={form[key]} alt="" className="h-32 w-full border border-line bg-white object-contain p-2" />
                  ) : (
                    <div className="grid h-32 place-items-center border border-dashed border-line bg-ivory text-ink/40">
                      بدون صورة
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <label className="btn-primary min-h-11 cursor-pointer px-5 text-sm">
                      <ImagePlus size={17} /> اختيار صورة من الجهاز
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) setForm({ ...form, [key]: await fileToDataUrl(file) });
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {form[key] && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, [key]: "" })}
                        className="btn-outline min-h-11 px-5 text-sm"
                      >
                        حذف الصورة
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={String(form[key] ?? "").startsWith("data:") ? "" : form[key] ?? ""}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="field"
                    dir="ltr"
                    placeholder="أو الصق رابط صورة (اختياري)"
                  />
                </div>
              </div>
            ) : (
              <label key={key} className="block text-xs font-medium">
                {label}
                <div className="mt-1.5">
                  {kind === "area" ? (
                    <textarea
                      value={form[key] ?? ""}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="field min-h-24"
                      dir="auto"
                    />
                  ) : (
                    <input
                      required={label.includes("*")}
                      type={kind === "number" ? "number" : "text"}
                      value={form[key] ?? ""}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="field"
                      dir="auto"
                    />
                  )}
                </div>
              </label>
            )
          )}
        </div>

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

function TextsPanel({
  texts,
  onSave,
}: {
  texts: Record<string, string>;
  onSave: (t: Record<string, string>) => Promise<boolean>;
}) {
  const [form, setForm] = useState(texts);
  const [newKey, setNewKey] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => setForm(texts), [texts]);

  return (
    <div className="pt-6">
      <div className="grid gap-4">
        {Object.entries(form).map(([key, value]) => (
          <label key={key} className="block text-xs font-medium">
            <span dir="ltr">{key}</span>
            <textarea
              value={value}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className="field mt-1.5 min-h-16"
              dir="auto"
            />
          </label>
        ))}
        {!Object.keys(form).length && <p className="text-sm text-ink/45">لا توجد نصوص محفوظة بعد.</p>}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <input
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
          className="field max-w-xs"
          dir="ltr"
          placeholder="new_text_key"
        />
        <button
          onClick={() => {
            const k = newKey.trim();
            if (k) {
              setForm({ ...form, [k]: "" });
              setNewKey("");
            }
          }}
          className="btn-outline min-h-11 px-5 text-sm"
        >
          <Plus size={16} /> إضافة نص
        </button>
        <button
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            if (await onSave(form)) alert("اتحفظ ✅");
            setSaving(false);
          }}
          className="btn-primary min-h-11 px-8 text-sm"
        >
          {saving ? <LoaderCircle className="animate-spin" size={18} /> : "حفظ النصوص"}
        </button>
      </div>
    </div>
  );
}
