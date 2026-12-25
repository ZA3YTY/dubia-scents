"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { Product } from "@/db/schema";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/format";

const questions = [
  {
    key: "mood", title: "أي مزاج يشبهك اليوم؟", subtitle: "اختر الإحساس الذي تريد أن يتركه عطرك.",
    options: [
      { value: "oriental", title: "دفء وشرق", note: "عنبر، فانيلا وتوابل", icon: "✦" },
      { value: "woody", title: "حضور واثق", note: "عود، خشب وجلد", icon: "◇" },
      { value: "floral", title: "رقة وأناقة", note: "ورد، ياسمين ومسك", icon: "❋" },
      { value: "fresh", title: "انتعاش وحيوية", note: "حمضيات، بحر وشاي", icon: "≈" },
    ],
  },
  {
    key: "gender", title: "لمن تختار العطر؟", subtitle: "لا قواعد صارمة؛ الرائحة الجيدة تناسب الجميع.",
    options: [
      { value: "women", title: "لي", note: "تركيبة حريمي", icon: "○" },
      { value: "men", title: "له", note: "تركيبة رجالي", icon: "□" },
      { value: "unisex", title: "نشاركها", note: "عطر للجنسين", icon: "∞" },
    ],
  },
  {
    key: "occasion", title: "أين ستكون رائحتكم معًا؟", subtitle: "آخر خطوة قبل أن نقترح عطرك الأقرب.",
    options: [
      { value: "daily", title: "كل يوم", note: "العمل والجامعة والخروج السريع", icon: "☀" },
      { value: "evening", title: "سهرة مميزة", note: "مناسبة أو موعد خاص", icon: "☾" },
      { value: "gift", title: "هدية", note: "أريد اختيارًا آمنًا ومميزًا", icon: "▱" },
    ],
  },
] as const;

export function FinderDialog() {
  const { finderOpen, setFinderOpen, addItem } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!finderOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setFinderOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finderOpen, setFinderOpen]);

  async function choose(value: string) {
    const key = questions[step].key;
    const nextAnswers = { ...answers, [key]: value };
    setAnswers(nextAnswers);
    if (step < questions.length - 1) { setStep(step + 1); return; }
    setLoading(true);
    try {
      const category = nextAnswers.mood;
      const gender = nextAnswers.gender;
      const response = await fetch(`/api/products?category=${category}&gender=${gender}&sort=rating&stock=1&limit=6`);
      const data = await response.json();
      const products: Product[] = data.products || [];
      const fallbackResponse = products.length ? null : await fetch(`/api/products?category=${category}&sort=rating&stock=1&limit=6`);
      const fallbackData = fallbackResponse ? await fallbackResponse.json() : null;
      setResult(products[0] || fallbackData?.products?.[0] || null);
      setStep(3);
    } catch { setResult(null); setStep(3); }
    finally { setLoading(false); }
  }

  function reset() { setStep(0); setAnswers({}); setResult(null); }
  function close() { setFinderOpen(false); window.setTimeout(reset, 300); }
  if (!finderOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-ink/65 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="مساعد اختيار العطر">
      <button className="fixed inset-0 cursor-default" onClick={close} aria-label="إغلاق المساعد" />
      <div className="scale-in relative my-auto w-full max-w-2xl overflow-hidden bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={17} className="text-gold" /> مستشار Dubai Scents</div>
          <button onClick={close} className="grid size-9 place-items-center rounded-full hover:bg-ivory" aria-label="إغلاق"><X size={19} /></button>
        </div>
        {step < 3 ? (
          <div className="p-6 sm:p-10">
            <div className="mb-8 flex gap-2" dir="ltr">{questions.map((_, index) => <div key={index} className={`h-1 flex-1 rounded-full transition-colors ${index <= step ? "bg-gold" : "bg-line"}`} />)}</div>
            {loading ? <div className="py-20 text-center"><Sparkles className="mx-auto animate-pulse text-gold" size={35} /><p className="font-display mt-5 text-2xl">نختار لك الرائحة الأقرب…</p></div> : (
              <div key={step} className="fade-in">
                <p className="eyebrow text-gold">سؤال {step + 1} من ٣</p>
                <h2 className="font-display mt-3 text-3xl font-semibold sm:text-4xl">{questions[step].title}</h2>
                <p className="mt-2 text-sm text-ink/50">{questions[step].subtitle}</p>
                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  {questions[step].options.map((option) => (
                    <button key={option.value} onClick={() => choose(option.value)} className="group flex items-center gap-4 border border-line bg-white/35 p-4 text-right transition hover:border-gold hover:bg-ivory">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-ivory font-display text-2xl text-gold transition group-hover:bg-forest group-hover:text-white">{option.icon}</span>
                      <span className="flex-1"><strong className="block text-sm">{option.title}</strong><span className="mt-1 block text-xs text-ink/45">{option.note}</span></span>
                      <ArrowLeft size={16} className="text-gold opacity-0 transition group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
                {step > 0 && <button onClick={() => setStep(step - 1)} className="mt-6 flex items-center gap-2 text-xs text-ink/50 hover:text-ink"><ArrowRight size={14} /> السؤال السابق</button>}
              </div>
            )}
          </div>
        ) : (
          <div className="fade-in p-6 sm:p-9">
            <div className="text-center"><span className="mx-auto grid size-10 place-items-center rounded-full bg-forest text-white"><Check size={19} /></span><p className="eyebrow mt-4 text-gold">اختيارنا الأقرب لك</p><h2 className="font-display mt-2 text-3xl font-semibold">وجدناه!</h2></div>
            {result ? (
              <div className="mt-6 grid items-center gap-6 sm:grid-cols-[180px_1fr]">
                <Link href={`/product/${result.slug}`} onClick={close} className="relative mx-auto block h-60 w-44 overflow-hidden bg-ivory"><Image src={result.image} alt={result.name} fill sizes="180px" className="object-contain bg-white p-2" /></Link>
                <div className="text-center sm:text-right"><p className="font-brand text-[10px] text-gold">{result.brand}</p><h3 className="mt-1 text-2xl font-bold" dir="ltr">{result.name}</h3><p className="mt-3 text-sm leading-6 text-ink/60" dir="ltr">{result.notes.slice(0, 5).join(" · ")}</p><p className="mt-3 text-lg font-semibold">{formatPrice(result.price)}</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2 sm:justify-start"><button onClick={() => { addItem({ productId: result.id, slug: result.slug, name: result.name, nameEn: result.brand, price: result.price, image: result.image, size: result.size }); close(); }} className="btn-primary min-h-11 px-5">أضف إلى السلة</button><Link href={`/product/${result.slug}`} onClick={close} className="btn-outline min-h-11 px-5">التفاصيل</Link></div>
                </div>
              </div>
            ) : <p className="py-10 text-center text-sm text-ink/55">تعذر الاتصال الآن. يمكنك تصفح المجموعة كاملة واختيار ما يناسبك.</p>}
            <button onClick={reset} className="mx-auto mt-7 flex items-center gap-2 text-xs text-ink/50 hover:text-gold"><RotateCcw size={14} /> جرّب اختيارات أخرى</button>
          </div>
        )}
      </div>
    </div>
  );
}
