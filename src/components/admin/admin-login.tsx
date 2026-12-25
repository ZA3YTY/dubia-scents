"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, LockKeyhole } from "lucide-react";

export function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      const data = await response.json();
      if (!response.ok) setError(data.message || "تعذر تسجيل الدخول");
      else router.refresh();
    } catch { setError("تعذر الاتصال بالخادم"); }
    finally { setLoading(false); }
  }

  return (
    <div className="marble-bg grid min-h-[70vh] place-items-center px-4 py-16">
      <form onSubmit={submit} className="w-full max-w-sm border border-line bg-paper p-8 shadow-xl">
        <span className="bg-copper mx-auto grid size-14 place-items-center rounded-full text-white"><LockKeyhole size={24} /></span>
        <p className="font-brand mt-5 text-center text-[11px] font-semibold text-gold">DUBAI SCENTS ADMIN</p>
        <h1 className="font-display mt-2 text-center text-3xl font-semibold">لوحة الإدارة</h1>
        <label className="mt-7 block text-xs font-medium">كلمة المرور<input type="password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className="field mt-2" placeholder="••••••••" /></label>
        {error && <p className="mt-3 text-xs text-red-700" role="alert">{error}</p>}
        <button disabled={loading} className="btn-primary mt-6 w-full">{loading ? <LoaderCircle className="animate-spin" size={18} /> : "دخول"}</button>
      </form>
    </div>
  );
}
