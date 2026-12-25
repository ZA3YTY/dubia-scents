import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCollection } from "@/db/queries";
import { CollectionView, collectionTitlesAr, type SearchParams } from "@/components/collection-view";
import { titleCase } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ handle: string }>; searchParams: Promise<SearchParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const collection = await getCollection(decodeURIComponent(handle));
  const title = collectionTitlesAr[handle] ?? titleCase(collection?.title ?? handle);
  return { title, description: `تسوق ${title} من Dubai Scents — عطور أصلية 100٪ بأفضل الأسعار وتوصيل لكل محافظات مصر.` };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [{ handle: rawHandle }, query] = await Promise.all([params, searchParams]);
  const handle = decodeURIComponent(rawHandle);
  const collection = await getCollection(handle);
  if (!collection && handle !== "all") notFound();
  return <CollectionView collection={collection} handle={handle} searchParams={query} />;
}
