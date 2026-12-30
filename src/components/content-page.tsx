import { Facebook, Globe, Instagram, Music2 } from "lucide-react";

const linkCls = "font-semibold text-gold underline decoration-gold/40 underline-offset-4 hover:decoration-gold";

function linkify(text: string, keyPrefix: string) {
  const parts = text.split(/(https?:\/\/[^\s]+|@[A-Za-z0-9_.]+)/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (/^https?:\/\//.test(part)) {
      return <a key={key} href={part} target="_blank" rel="noreferrer" dir="ltr" className={linkCls}>{part.replace(/^https?:\/\//, "")}</a>;
    }
    if (/^@[A-Za-z0-9_.]+$/.test(part)) {
      const handle = part.slice(1);
      const href = /تيك ?توك|tiktok/i.test(text) ? `https://www.tiktok.com/@${handle}` : `https://www.instagram.com/${handle}`;
      return <a key={key} href={href} target="_blank" rel="noreferrer" dir="ltr" className={linkCls}>{part}</a>;
    }
    return <span key={key}>{part}</span>;
  });
}

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-bold text-ink">{linkify(part.slice(2, -2), `s${i}`)}</strong>
    ) : (
      <span key={i}>{linkify(part, `t${i}`)}</span>
    )
  );
}

function platformIcon(label: string, url: string) {
  const s = `${label} ${url}`.toLowerCase();
  if (s.includes("instagram") || label.includes("إنستغرام")) return <Instagram size={22} />;
  if (s.includes("facebook") || label.includes("فيسبوك")) return <Facebook size={22} />;
  if (s.includes("tiktok") || label.includes("تيك")) return <Music2 size={22} />;
  return <Globe size={22} />;
}

function toText(raw: string) {
  return raw
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<h[12][^>]*>/gi, "\n# ")
    .replace(/<h[3-6][^>]*>/gi, "\n## ")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function Content({ text }: { text: string }) {
  const lines = toText(text).split("\n").map((l) => l.trim());
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let links: Array<[string, string]> = [];
  const flushList = (key: string) => {
    if (!list.length) return;
    const items = list; list = [];
    blocks.push(
      <ul key={key} className="my-5 grid gap-3">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-3 text-lg leading-9 text-ink/75">
            <span className="mt-1 text-gold">✦</span>
            <span>{inline(item)}</span>
          </li>
        ))}
      </ul>
    );
  };
  const flushLinks = (key: string) => {
    if (!links.length) return;
    const items = links; links = [];
    blocks.push(
      <div key={key} className="my-8 grid gap-3">
        {items.map(([label, url], i) => (
          <a key={i} href={url} target="_blank" rel="noreferrer" className="group flex items-center gap-4 border border-line bg-ivory/60 px-5 py-4 transition hover:border-gold hover:bg-ink">
            <span className="grid size-12 shrink-0 place-items-center rounded-full border border-gold/50 text-gold">{platformIcon(label, url)}</span>
            <span className="min-w-0 flex-1 truncate font-display text-lg font-semibold group-hover:text-paper" dir="auto">{label}</span>
            <span className="text-gold">↗</span>
          </a>
        ))}
      </div>
    );
  };
  const flush = (key: string) => { flushList(key + "l"); flushLinks(key + "k"); };
  lines.forEach((line, i) => {
    const key = `b${i}`;
    if (!line) { flush(key); return; }
    const link = line.match(/^\[(?:رابط|QR):\s*(.+?)\s*\|\s*(https?:\/\/[^\]]+)\]$/i);
    if (link) { flushList(key); links.push([link[1], link[2].trim()]); return; }
    const img = line.match(/^!\[(.*?)\]\((.*?)\)$/) || line.match(/^\[صورة:\s*(.*?)\]$/);
    if (img) {
      flush(key);
      const src = img[2] || img[1];
      const alt = img[2] ? img[1] : "";
      blocks.push(
        <figure key={key} className="my-8 overflow-hidden border border-line bg-ivory">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} className="max-h-[480px] w-full object-cover" />
          {alt && <figcaption className="px-4 py-3 text-center text-xs text-ink/55">{alt}</figcaption>}
        </figure>
      );
      return;
    }
    if (line.startsWith("# ")) {
      flush(key);
      blocks.push(
        <div key={key} className="mb-5 mt-14 border-t border-line pt-10 first:mt-0 first:border-0 first:pt-0">
          <h2 className="font-display text-4xl font-semibold leading-snug">{inline(line.slice(2))}</h2>
          <div className="mt-3 flex items-center gap-2">
            <span className="h-px w-14 bg-gold" />
            <span className="text-gold">✦</span>
            <span className="h-px w-6 bg-gold/50" />
          </div>
        </div>
      );
      return;
    }
    if (line.startsWith("## ")) {
      flush(key);
      blocks.push(<h3 key={key} className="mb-3 mt-9 font-display text-2xl font-semibold text-gold">{inline(line.slice(3))}</h3>);
      return;
    }
    if (line.startsWith("- ") || line.startsWith("* ") || line.startsWith("✦ ")) { flushLinks(key); list.push(line.slice(2)); return; }
    flush(key);
    blocks.push(<p key={key} className="my-4 text-lg leading-10 text-ink/75">{inline(line)}</p>);
  });
  flush("end");
  return <div>{blocks}</div>;
}

export function ContentPageView({ page }: { page: any }) {
  const title = page?.titleAr || page?.title || page?.name || "";
  const content = page?.contentAr || page?.content || page?.bodyAr || page?.body || page?.html || page?.text || "";
  return (
    <main className="bg-ivory/60">
      <section className="border-b border-line bg-paper">
        <div className="container-ds py-14 text-center md:py-20">
          <p className="text-xs font-bold tracking-[0.35em] text-gold">DUBAI SCENTS</p>
          <h1 className="mt-4 font-display text-4xl font-semibold md:text-5xl">{title}</h1>
          <div className="mt-6 flex items-center justify-center gap-2">
            <span className="h-px w-16 bg-gold" />
            <span className="text-gold">✦</span>
            <span className="h-px w-16 bg-gold" />
          </div>
        </div>
      </section>
      <section className="container-ds py-10 md:py-14">
        <article className="mx-auto max-w-3xl border border-line bg-paper px-6 py-10 shadow-sm md:px-12 md:py-14">
          <Content text={String(content)} />
        </article>
      </section>
    </main>
  );
}

export default ContentPageView;
