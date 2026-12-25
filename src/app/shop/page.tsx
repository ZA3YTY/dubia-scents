import { redirect } from "next/navigation";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ShopRedirect({ searchParams }: Props) {
  const params = new URLSearchParams();
  Object.entries(await searchParams).forEach(([key, value]) => { const v = Array.isArray(value) ? value[0] : value; if (v) params.set(key, v); });
  redirect(`/collections/all${params.size ? `?${params.toString()}` : ""}`);
}
