import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page";
import { ContactPage } from "@/components/contact-page";
import { getContentPageLive, pageTitlesAr } from "@/lib/pages";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { title: pageTitlesAr[handle] ?? (await getContentPageLive(handle))?.title ?? "صفحة" };
}

export default async function Page({ params }: Props) {
  const { handle } = await params;
  if (handle === "contact") return <ContactPage />;
  const page = await getContentPageLive(handle);
  if (!page) notFound();
  return <ContentPageView page={page} />;
}
