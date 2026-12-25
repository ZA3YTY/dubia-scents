import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page";
import { getContentPage, pageTitlesAr } from "@/lib/pages";

type Props = { params: Promise<{ handle: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  return { title: pageTitlesAr[handle] ?? "السياسات" };
}

export default async function PolicyPage({ params }: Props) {
  const { handle } = await params;
  const page = getContentPage(handle, "policy");
  if (!page) notFound();
  return <ContentPageView page={page} />;
}
