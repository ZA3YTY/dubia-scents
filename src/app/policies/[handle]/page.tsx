import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page";
import { getContentPageLive, pageTitlesAr } from "@/lib/pages";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { title: pageTitlesAr[handle] ?? "السياسات" };
}

export default async function PolicyPage({ params }: Props) {
  const { handle } = await params;
  const page = await getContentPageLive(handle, "policy");
  if (!page) notFound();
  return <ContentPageView page={page} />;
}
