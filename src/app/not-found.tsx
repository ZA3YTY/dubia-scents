import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <div className="container-ds grid min-h-[65vh] place-items-center py-16 text-center"><div><p className="font-display text-[110px] leading-none text-gold/30">٤٠٤</p><p className="eyebrow mt-3 text-gold">يبدو أن الرائحة تبخرت</p><h1 className="font-display mt-4 text-4xl font-semibold">هذه الصفحة غير موجودة</h1><p className="mt-4 text-sm text-ink/50">لكن مجموعتنا ما زالت مليئة بروائح تستحق الاكتشاف.</p><Link href="/collections/all" className="btn-primary mt-7">العودة إلى المتجر <ArrowLeft size={16} /></Link></div></div>;
}
