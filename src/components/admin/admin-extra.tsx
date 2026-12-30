"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";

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
    ["image", "رابط الصورة"],
    ["description", "الوصف", "area"],
    ["position", "الترتيب", "number"],
    ["active", "ظاهرة في المتجر", "check"],
  ],
  collections: [
    ["title", "عنوان الصفحة *"],
    ["description", "وصف الصفحة", "area"],
    ["image", "رابط صورة الصفحة"],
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

export function AdminExtra() {
  const [tab, setTab] = useState<string>("brands");
  const [data, setData] = useState<any>(null);
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [error, setError] = useState("");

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

  const items: Item[] = data?.[tab] ?? [];

  return (
    <div className="container-ds pb-16">
      <h2 className="font-display text-2xl font-semibold">إدارة إضافية</h2>

      <div className="mt-4 flex flex-wrap gap-2 border-b border-line">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-3 text-sm font-semibold ${
              tab === key
                ? "border-gold text-gold"
                : "border-transparent text-ink/50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </p>
      )}

      {!data && !error && (
        <p className="mt-6 flex items-center gap-2 text-sm text-ink/50">
          <LoaderCircle className="animate-spin" size={16} /> جارٍ التحميل…
        </p>
      )}

      {data && tab !== "texts" && (
        <div className="pt-6">
          {tab !== "collections" && (
            <button
              onClick={() => setEditing("new")}
              className="btn-primary min-h-10 px-5 text-xs"
            >
              <Plus size={15} /> إضافة جديد
            </button>
          )}

          {tab === "brands" ? (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 border border-line bg-paper p-3 text-sm"
                >
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.name ?? ""}
                      className="size-14 shrink-0 border border-line bg-white object-contain p-1"
                    />
                  ) : (
                    <span className="grid size-14 shrink-0 place-items-center border border-line bg-ivory text-[10px] text-ink/40">
                      بدون صورة
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold" dir="auto">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink/50">
                      {item.active ? "ظاهرة في المتجر" : "مخفية"}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      onClick={() => setEditing(item)}
                      className="grid size-8 place-items-center border border-line hover:border-gold hover:text-gold"
                      aria-label="تعديل"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => remove(item)}
                      className="grid size-8 place-items-center border border-line text-red-700 hover:border-red-700"
                      aria-label="حذف"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {!items.length && (
                <p className="col-span-full border border-line bg-paper p-8 text-center text-sm text-ink/45">
                  لا يوجد شيء هنا بعد.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-4 divide-y divide-line border border-line bg-paper">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-4 text-sm"
                >
                  <div>
                    <p className="font-semibold" dir="auto">
                      {item[TITLE[tab]]}
                    </p>
                    <p className="mt-0.5 text-xs text-ink/50" dir="auto">
                      {tab === "collections"
                        ? `${item.handle} — ${item.products_count ?? 0} منتج`
                        : item.slug ||
                          item.details ||
                          (tab === "coupons"
                            ? `${item.value}${item.type === "percent" ? "%" : " ج.م"}`
                            : "")}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setEditing(item)}
                      className="grid size-8 place-items-center border border-line hover:border-gold hover:text-gold"
                      aria-label="تعديل"
                    >
                      <Pencil size={14} />
                    </button>
                    {tab !== "collections" && (
                      <button
                        onClick={() => remove(item)}
                        className="grid size-8 place-items-center border border-line text-red-700 hover:border-red-700"
                        aria-label="حذف"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {!items.length && (
                <p className="p-8 text-center text-sm text-ink/45">
                  لا يوجد شيء هنا بعد.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {data && tab === "texts" && (
        <TextsPanel
          texts={data.texts ?? {}}
          onSave={(texts) => post({ entity: "texts", data: texts })}
        />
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
      init[key] =
        item?.[key] ??
        (kind === "check"
          ? true
          : kind === "number"
            ? 0
            : key === "type"
              ? "percent"
              : "");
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
          <h3 className="font-display text-xl font-semibold">
            {item ? "تعديل" : "إضافة جديد"}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full hover:bg-ivory"
            aria-label="إغلاق"
          >
            <X size={19} />
          </button>
        </div>

        <div className="grid gap-4 p-6">
          {FIELDS[entity].map(([key, label, kind]) =>
            kind === "check" ? (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2 text-xs"
              >
                <input
                  type="checkbox"
                  checked={!!form[key]}
                  onChange={(e) =>
                    setForm({ ...form, [key]: e.target.checked })
                  }
                  className="size-4 accent-[#b8754d]"
                />
                {label}
              </label>
            ) : (
              <label key={key} className="block text-xs font-medium">
                {label}
                <div className="mt-1.5">
                  {kind === "area" ? (
                    <textarea
                      value={form[key] ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
                      className="field min-h-24"
                      dir="auto"
                    />
                  ) : (
                    <input
                      required={label.includes("*")}
                      type={kind === "number" ? "number" : "text"}
                      value={form[key] ?? ""}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.value })
                      }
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
          <button
            type="button"
            onClick={onClose}
            className="btn-outline min-h-10 px-5 text-xs"
          >
            إلغاء
          </button>
          <button
            disabled={saving}
            className="btn-primary min-h-10 px-6 text-xs"
          >
            {saving ? (
              <LoaderCircle className="animate-spin" size={16} />
            ) : (
              "حفظ"
            )}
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
        {!Object.keys(form).length && (
          <p className="text-sm text-ink/45">لا توجد نصوص محفوظة بعد.</p>
        )}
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
          className="btn-outline min-h-10 px-4 text-xs"
        >
          <Plus size={14} /> إضافة نص
        </button>
        <button
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            if (await onSave(form)) alert("اتحفظ ✅");
            setSaving(false);
          }}
          className="btn-primary min-h-10 px-6 text-xs"
        >
          {saving ? (
            <LoaderCircle className="animate-spin" size={16} />
          ) : (
            "حفظ النصوص"
          )}
        </button>
      </div>
    </div>
  );
}
