// Downloads every product image and brand logo from data/source-catalog.json into public/.
// Products -> public/images/p/<handle>-<n>.webp ; brand/collection images -> public/images/c/<handle>.webp
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = JSON.parse(await readFile("data/source-catalog.json", "utf8"));
await mkdir("public/images/p", { recursive: true });
await mkdir("public/images/c", { recursive: true });

const jobs = [];
for (const product of source.products) {
  product.images.nodes.slice(0, 8).forEach((image, index) => jobs.push({ url: image.url, file: `public/images/p/${product.handle}-${index + 1}.webp`, kind: "product" }));
}
for (const collection of source.collections) {
  if (collection.image?.url) jobs.push({ url: collection.image.url, file: `public/images/c/${collection.handle}.webp`, kind: "logo" });
}

const failures = [];
let done = 0;
async function run(job) {
  try { await access(job.file); done++; return; } catch {}
  const url = job.url.includes("?") ? `${job.url}&width=1200` : `${job.url}?width=1200`;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const buffer = Buffer.from(await response.arrayBuffer());
      const image = sharp(buffer, { failOn: "none" });
      if (job.kind === "product") {
        await image.resize(900, 900, { fit: "contain", background: "#ffffff" }).flatten({ background: "#ffffff" }).webp({ quality: 78 }).toFile(job.file);
      } else {
        await image.resize(480, 240, { fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).toFile(job.file);
      }
      done++;
      return;
    } catch (error) {
      if (attempt === 3) failures.push({ ...job, error: String(error.message || error) });
      else await new Promise((r) => setTimeout(r, 800 * attempt));
    }
  }
}

const queue = [...jobs];
const workers = Array.from({ length: 16 }, async () => {
  while (queue.length) {
    await run(queue.shift());
    if (done % 100 === 0) process.stdout.write(`\r${done}/${jobs.length}`);
  }
});
await Promise.all(workers);
await writeFile("data/image-failures.json", JSON.stringify(failures, null, 1));
console.log(`\nfinished ${done}/${jobs.length}, failures: ${failures.length}`);
