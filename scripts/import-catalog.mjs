// Imports the full public catalog (products, collections/brands, menu, policies) from the
// reference Shopify storefront via the tokenless Storefront API into data/catalog.json.
// Usage: node scripts/import-catalog.mjs
import { mkdir, writeFile } from "node:fs/promises";

const ENDPOINT = "https://emaratiscents.com/api/2025-01/graphql.json";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36";

async function gql(query, variables = {}, attempt = 1) {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": UA, Accept: "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json || json.errors) {
    if (attempt < 4) { await new Promise((r) => setTimeout(r, 1500 * attempt)); return gql(query, variables, attempt + 1); }
    throw new Error(`GraphQL error ${response.status}: ${JSON.stringify(json?.errors ?? json).slice(0, 500)}`);
  }
  return json.data;
}

const PRODUCT_FIELDS = `
  handle title vendor productType tags createdAt availableForSale descriptionHtml
  priceRange { minVariantPrice { amount } }
  compareAtPriceRange { maxVariantPrice { amount } }
  images(first: 8) { nodes { url altText width height } }
  variants(first: 15) { nodes { id title availableForSale price { amount } compareAtPrice { amount } } }
  collections(first: 25) { nodes { handle } }
`;

async function allProducts() {
  const out = [];
  let after = null;
  do {
    const data = await gql(`query($after: String) { products(first: 60, after: $after) { pageInfo { hasNextPage endCursor } nodes { ${PRODUCT_FIELDS} } } }`, { after });
    out.push(...data.products.nodes);
    after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null;
    process.stdout.write(`\rproducts: ${out.length}`);
  } while (after);
  process.stdout.write("\n");
  return out;
}

async function allCollections() {
  const out = [];
  let after = null;
  do {
    const data = await gql(`query($after: String) { collections(first: 100, after: $after) { pageInfo { hasNextPage endCursor } nodes { handle title description image { url } updatedAt } } }`, { after });
    out.push(...data.collections.nodes);
    after = data.collections.pageInfo.hasNextPage ? data.collections.pageInfo.endCursor : null;
  } while (after);
  // Ordered product handles per collection (keeps the store's manual sort order).
  for (const [index, collection] of out.entries()) {
    const handles = [];
    let cursor = null;
    do {
      const data = await gql(`query($h: String!, $after: String) { collection(handle: $h) { products(first: 250, after: $after) { pageInfo { hasNextPage endCursor } nodes { handle } } } }`, { h: collection.handle, after: cursor });
      const connection = data.collection?.products;
      if (!connection) break;
      handles.push(...connection.nodes.map((node) => node.handle));
      cursor = connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null;
    } while (cursor);
    collection.productHandles = handles;
    process.stdout.write(`\rcollections: ${index + 1}/${out.length}`);
  }
  process.stdout.write("\n");
  return out;
}

async function menu(handle) {
  try {
    const data = await gql(`query($h: String!) { menu(handle: $h) { title items { title url type items { title url type items { title url } } } } }`, { h: handle });
    return data.menu;
  } catch (error) { console.warn("menu failed", handle, error.message); return null; }
}

async function shopInfo() {
  try {
    const data = await gql(`{ shop { name description privacyPolicy { title body } refundPolicy { title body } shippingPolicy { title body } termsOfService { title body } } }`);
    return data.shop;
  } catch (error) { console.warn("shop failed", error.message); return null; }
}

async function pages() {
  try {
    const data = await gql(`{ pages(first: 50) { nodes { handle title body } } }`);
    return data.pages.nodes;
  } catch (error) { console.warn("pages failed", error.message); return []; }
}

const [products, collections, mainMenu, footerMenu, shop, pageList] = await Promise.all([
  allProducts(), allCollections(), menu("main-menu"), menu("footer"), shopInfo(), pages(),
]);

await mkdir("data", { recursive: true });
await writeFile("data/source-catalog.json", JSON.stringify({ fetchedAt: new Date().toISOString(), shop, mainMenu, footerMenu, pages: pageList, collections, products }));
console.log(`saved: ${products.length} products, ${collections.length} collections, ${pageList.length} pages`);
