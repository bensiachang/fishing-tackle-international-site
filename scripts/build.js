import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../src/data/site.js";
import { categories } from "../src/data/categories.js";
import { products } from "../src/data/products.js";
import { guides } from "../src/data/guides.js";
import {
  escapeHtml,
  pageUrl,
  renderBreadcrumb,
  renderCtaBand,
  renderLayout
} from "../src/lib/render.js";

const root = new URL("../", import.meta.url);
const publicDir = new URL("public/", root);
const outDir = new URL("dist/", root);
const routes = [];

async function writePage(path, html) {
  if (!path.startsWith("/") || path.includes("..")) {
    throw new Error(`Unsafe route path: ${path}`);
  }

  const normalizedPath = path.endsWith("/") ? path : `${path}/`;
  const outputPath =
    normalizedPath === "/"
      ? new URL("index.html", outDir)
      : new URL(`${normalizedPath.replace(/^\/+/, "")}index.html`, outDir);
  const outputFilePath = fileURLToPath(outputPath);
  const outDirPath = fileURLToPath(outDir);

  if (!outputFilePath.startsWith(outDirPath)) {
    throw new Error(`Route path escapes output directory: ${path}`);
  }

  await mkdir(dirname(outputFilePath), { recursive: true });
  await writeFile(outputPath, html);
  routes.push(normalizedPath);
}

function productPath(product) {
  return `/products/${product.categorySlug}/${product.slug}/`;
}

function categoryProducts(slug) {
  return products.filter((product) => product.categorySlug === slug);
}

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

try {
  await cp(publicDir, outDir, { recursive: true });
} catch (error) {
  if (error.code !== "ENOENT") {
    throw error;
  }
}

const featuredProduct = products.find((product) => product.featured) || products[0];
const featuredCategory = categories.find((category) => category.slug === featuredProduct.categorySlug);
const featuredGuide = guides[0];
const temporaryHome = renderLayout({
  path: "/",
  title: site.defaultTitle,
  description: site.defaultDescription,
  children: `<section class="hero">
  <p class="eyebrow">Wholesale fishing tackle supplier</p>
  <h1>${escapeHtml(site.name)}</h1>
  <p>${escapeHtml(site.defaultDescription)}</p>
  <a class="button" href="/request-quote/">Request Quote</a>
</section>
<section class="temporary-home">
  <h2>Product data ready for page generation</h2>
  <p>${escapeHtml(categories.length)} categories, ${escapeHtml(products.length)} products and ${escapeHtml(guides.length)} guides are loaded for the next build task.</p>
  <p>Featured category: <a href="/products/${escapeHtml(featuredCategory.slug)}/">${escapeHtml(featuredCategory.name)}</a></p>
  <p>Featured product route: <a href="${escapeHtml(productPath(featuredProduct))}">${escapeHtml(featuredProduct.name)}</a></p>
  <p>First category product count: ${escapeHtml(categoryProducts(featuredCategory.slug).length)}</p>
  <p>Featured guide queued: ${escapeHtml(featuredGuide.title)}</p>
  <p>Canonical preview: ${escapeHtml(pageUrl("/"))}</p>
</section>
${renderCtaBand({
    title: "Send your bulk tackle RFQ",
    copy: "Share target categories, packaging needs and market requirements for a practical sourcing reply."
  })}`
});

await writePage("/", temporaryHome);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${escapeHtml(pageUrl(route))}</loc></url>`).join("\n")}
</urlset>
`;

await writeFile(new URL("sitemap.xml", outDir), sitemap);
await writeFile(
  new URL("robots.txt", outDir),
  `User-agent: *
Allow: /
Sitemap: ${site.baseUrl}/sitemap.xml
`
);

void renderBreadcrumb;

console.log(`Built ${routes.length} routes to dist/`);
