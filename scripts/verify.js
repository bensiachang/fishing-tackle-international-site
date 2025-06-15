import { readFile, stat } from "node:fs/promises";
import { categories } from "../src/data/categories.js";
import { products } from "../src/data/products.js";
import { guides } from "../src/data/guides.js";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function productPath(product) {
  return `/products/${product.categorySlug}/${product.slug}/`;
}

function categoryPath(category) {
  return `/products/${category.slug}/`;
}

function guidePath(guide) {
  return `/guides/${guide.slug}/`;
}

function staticRoutes() {
  return [
    "/",
    "/products/",
    "/oem-odm/",
    "/factory-quality-control/",
    "/guides/",
    "/request-quote/",
    "/contact/",
    "/about/"
  ];
}

function distPath(routePath) {
  return `dist${routePath}index.html`;
}

function findJsonLdBlocks(html) {
  const blocks = [];
  const scriptPattern = /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let match = scriptPattern.exec(html);

  while (match) {
    blocks.push(match[1]);
    match = scriptPattern.exec(html);
  }

  return blocks;
}

function hasKeyDeep(value, key) {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (Object.prototype.hasOwnProperty.call(value, key)) {
    return true;
  }

  return Object.values(value).some((item) => hasKeyDeep(item, key));
}

const requiredPaths = [
  "dist/sitemap.xml",
  "dist/robots.txt",
  "dist/styles.css",
  "dist/app.js",
  ...staticRoutes().map(distPath),
  ...categories.map((category) => distPath(categoryPath(category))),
  ...products.map((product) => distPath(productPath(product))),
  ...guides.map((guide) => distPath(guidePath(guide)))
];

await Promise.all(requiredPaths.map((path) => stat(path)));

const sitemap = await readFile("dist/sitemap.xml", "utf8");
const expectedRoutes = [
  ...staticRoutes(),
  ...categories.map(categoryPath),
  ...products.map(productPath),
  ...guides.map(guidePath)
].sort();
const sitemapRoutes = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]+)<\/loc>/g)]
  .map((match) => match[1])
  .sort();

assert(sitemapRoutes.length === expectedRoutes.length, `Expected ${expectedRoutes.length} sitemap routes, found ${sitemapRoutes.length}.`);

for (const path of expectedRoutes) {
  assert(sitemapRoutes.includes(path), `Missing sitemap path: ${path}`);
}

for (const path of sitemapRoutes) {
  assert(expectedRoutes.includes(path), `Unexpected sitemap path: ${path}`);
}

const homeHtml = await readFile("dist/index.html", "utf8");
for (const phrase of ["Request Quote", "OEM", "Wholesale", "Private Label"]) {
  assert(homeHtml.includes(phrase), `Home page missing phrase: ${phrase}`);
}

const quoteHtml = await readFile("dist/request-quote/index.html", "utf8");
for (const marker of ["data-quote-cart", "data-rfq-form"]) {
  assert(quoteHtml.includes(marker), `Request quote page missing marker: ${marker}`);
}

for (const product of products) {
  const productHtml = await readFile(distPath(productPath(product)), "utf8");
  assert(productHtml.includes("application/ld+json"), `Product page missing JSON-LD script: ${product.slug}`);
  assert(productHtml.includes("Product"), `Product page missing Product JSON-LD type: ${product.slug}`);
  assert(productHtml.includes("Add to RFQ"), `Product page missing Add to RFQ CTA: ${product.slug}`);

  const productJsonLd = findJsonLdBlocks(productHtml)
    .map((block) => JSON.parse(block))
    .find((block) => block["@type"] === "Product");

  assert(productJsonLd, `Product page missing Product JSON-LD block: ${product.slug}`);
  assert(!hasKeyDeep(productJsonLd, "price"), `Product JSON-LD must not include a price field: ${product.slug}`);
}

console.log(`Verified ${requiredPaths.length} files and sitemap entries.`);
