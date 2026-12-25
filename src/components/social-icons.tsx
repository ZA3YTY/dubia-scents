import type { SVGProps } from "react";
import { BRAND, whatsappLink } from "@/lib/brand";
import { cn } from "@/lib/utils";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

export function TikTokIcon({ size = 18, ...props }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-2.59-2.6c.27 0 .53.04.77.12V9.77a5.69 5.69 0 0 0-.77-.05A5.69 5.69 0 1 0 15.54 15.4V9.06a7.34 7.34 0 0 0 4.3 1.38V7.35a4.29 4.29 0 0 1-3.24-1.53Z" /></svg>;
}
export function FacebookIcon({ size = 18, ...props }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M13.5 21v-7.6h2.56l.38-2.97H13.5v-1.9c0-.86.24-1.44 1.47-1.44h1.57V4.43A21 21 0 0 0 14.25 4.3c-2.27 0-3.82 1.38-3.82 3.93v2.2H7.86v2.97h2.57V21h3.07Z" /></svg>;
}
export function InstagramIcon({ size = 18, ...props }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" /></svg>;
}
export function WhatsAppIcon({ size = 18, ...props }: IconProps) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}><path d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2a9.94 9.94 0 0 0-8.6 14.9L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22A9.93 9.93 0 0 0 19.05 4.9Zm-7 15.25a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 1 1 7 3.86Zm4.53-6.18c-.25-.13-1.47-.73-1.7-.81-.22-.08-.39-.12-.55.13-.17.25-.64.8-.78.97-.15.16-.29.18-.54.06a6.77 6.77 0 0 1-3.36-2.94c-.25-.44.25-.4.72-1.34.08-.16.04-.3-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 0 0-.65.3 2.74 2.74 0 0 0-.86 2.04 4.77 4.77 0 0 0 1 2.53 10.9 10.9 0 0 0 4.18 3.69c1.55.67 2.16.73 2.94.61.47-.07 1.47-.6 1.68-1.18.2-.58.2-1.08.14-1.18-.06-.1-.23-.17-.48-.29Z" /></svg>;
}

export function SocialLinks({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  const items = [
    { href: BRAND.socials.tiktok, label: "تيك توك", Icon: TikTokIcon },
    { href: BRAND.socials.instagram, label: "إنستجرام", Icon: InstagramIcon },
    { href: BRAND.socials.facebook, label: "فيسبوك", Icon: FacebookIcon },
    { href: whatsappLink(), label: "واتساب", Icon: WhatsAppIcon },
  ];
  return <div className={cn("flex items-center gap-3", className)}>{items.map(({ href, label, Icon }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={cn("grid size-9 place-items-center rounded-full border transition", itemClassName)}><Icon size={16} /></a>)}</div>;
}

export function WhatsAppFloat() {
  return <a href={whatsappLink(`مرحبًا ${BRAND.name}، أريد الاستفسار عن العطور`)} target="_blank" rel="noopener noreferrer" aria-label="تواصل معنا على واتساب" className="group fixed bottom-5 left-5 z-[55] flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-[0_12px_30px_rgba(37,211,102,.35)] transition hover:scale-105"><WhatsAppIcon size={26} /><span className="hidden max-w-0 overflow-hidden whitespace-nowrap text-xs font-semibold transition-all duration-300 group-hover:max-w-40 sm:inline">اطلب عبر واتساب</span></a>;
}
