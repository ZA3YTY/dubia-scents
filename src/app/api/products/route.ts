import { NextRequest, NextResponse } from "next/server";
import { getProducts } from "@/db/queries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const maxPrice = params.get("maxPrice");
    const ids = params.get("ids");
    const result = await getProducts({
      q: params.get("q") || "",
      category: params.get("category") || "",
      gender: params.get("gender") || "",
      brand: params.get("brand") || "",
      collection: params.get("collection") || "",
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort: params.get("sort") || "featured",
      deals: params.get("deals") === "1",
      inStock: params.get("stock") === "1",
      ids: ids ? ids.split(",").map(Number).filter(Number.isInteger).slice(0, 200) : undefined,
      page: Number(params.get("page")) || 1,
      pageSize: Number(params.get("limit")) || 24,
    });
    return NextResponse.json({ products: result.items, total: result.total, page: result.page, pages: result.pages });
  } catch (error) {
    console.error("Products API error", error);
    return NextResponse.json({ message: "تعذر تحميل المنتجات" }, { status: 500 });
  }
}
