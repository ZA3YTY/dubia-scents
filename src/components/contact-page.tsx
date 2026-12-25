"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ChevronLeft, Clock3, MapPin, Send } from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/components/social-icons";
import { BRAND, whatsappLink } from "@/lib/brand";

export function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = `مرحبًا ${BRAND.name} 👋\nالاسم: ${form.name}\nالهاتف: ${form.phone}\n\n${form.message}`;
    window.open(whatsappLink(text), "_blank", "noopener,noreferrer");
  }

  const channels = [
    { href: whatsappLink(), label: "واتساب", value: BRAND.whatsappDisplay, Icon: WhatsAppIcon, color: "text-[#25D366]" },
    { href: BRAND.socials.instagram, label: "إنستجرام", value: "@_dubai_scents", Icon: InstagramIcon, color: "text-[#E1306C]" },
    { href: BRAND.socials.tiktok, label: "تيك توك", value: "@dubaiscents4", Icon: TikTokIcon, color: "text-ink" },
    { href: BRAND.socials.facebook, label: "فيسبوك", value: "Dubai Scents", Icon: FacebookIcon, color: "text-[#1877F2]" },
  ];

  return (
    <>
      <section className="marble-bg border-b border-line">
        <div className="container-ds py-12 text-center">
          <div className="flex items-center justify-center gap-2 text-[11px] text-ink/45"><Link href="/" className="hover:text-gold">الرئيسية</Link><ChevronLeft size={12} /><span>تواصل معنا</span></div>
          <p className="font-brand mt-6 text-[11px] font-semibold text-gold">CONTACT US</p>
          <h1 className="font-display mt-2 text-4xl font-semibold md:text-5xl">تواصل معنا</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm font-light text-ink/55">فريق Dubai Scents جاهز يساعدك في اختيار عطرك، متابعة طلبك أو أي استفسار.</p>
        </div>
      </section>
      <div className="container-ds grid gap-8 py-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          {channels.map(({ href, label, value, Icon, color }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 border border-line bg-paper p-5 transition hover:-translate-y-0.5 hover:border-gold hover:shadow-lg">
              <span className={`grid size-12 place-items-center rounded-full bg-ivory ${color}`}><Icon size={22} /></span>
              <span className="flex-1"><span className="block text-sm font-semibold">{label}</span><span className="mt-0.5 block text-xs text-ink/55" dir="ltr" style={{ textAlign: "right" }}>{value}</span></span>
              <ChevronLeft size={16} className="text-gold" />
            </a>
          ))}
          <div className="grid gap-3 border border-line bg-paper p-5 text-xs text-ink/60 sm:grid-cols-2">
            <p className="flex gap-2"><MapPin size={16} className="shrink-0 text-gold" /> مصر — توصيل لكل المحافظات</p>
            <p className="flex gap-2"><Clock3 size={16} className="shrink-0 text-gold" /> يوميًا ١٢ ظهرًا – ١٢ منتصف الليل</p>
          </div>
        </div>
        <form onSubmit={submit} className="border border-line bg-paper p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold">أرسل رسالتك</h2>
          <p className="mt-1 text-xs text-ink/50">ستُفتح رسالتك جاهزة على واتساب لنرد عليك بسرعة.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-medium">الاسم *<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="field mt-2" /></label>
            <label className="text-xs font-medium">رقم الهاتف *<input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="field mt-2 text-right" dir="ltr" placeholder="01xxxxxxxxx" /></label>
            <label className="text-xs font-medium sm:col-span-2">رسالتك *<textarea required minLength={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="field mt-2 min-h-36" placeholder="اكتب استفسارك أو اسم العطر الذي تبحث عنه…" /></label>
          </div>
          <button className="btn-primary btn-whatsapp mt-6 w-full"><Send size={17} /> إرسال عبر واتساب</button>
        </form>
      </div>
    </>
  );
}
