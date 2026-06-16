# B2B Fishing Tackle Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a SEO-friendly static B2B fishing tackle international site with real routes, procurement-focused content, RFQ cart behavior, and SEO files.

**Architecture:** Use a zero-dependency static site generator written in Node.js. Structured data modules feed reusable render helpers that generate HTML pages, sitemap, robots, and client-side RFQ behavior.

**Tech Stack:** Node.js, vanilla HTML/CSS/JavaScript, static JSON-LD, browser localStorage, Vercel-compatible static output.

---

## File Structure

- Create: `package.json`
  - Defines scripts for building and serving the static site without framework dependencies.
- Create: `src/data/site.js`
  - Stores company settings, navigation labels, CTA labels, and SEO base URL.
- Create: `src/data/categories.js`
  - Stores category landing page content, SEO metadata, buyer-fit notes, FAQs, and category slugs.
- Create: `src/data/products.js`
  - Stores product records, specs, MOQ, packaging, OEM options, featured flags, and SEO metadata.
- Create: `src/data/guides.js`
  - Stores procurement guide titles, slugs, descriptions, keyword tags, sections, and CTAs.
- Create: `src/lib/render.js`
  - Contains HTML escaping, layout rendering, card rendering, breadcrumbs, JSON-LD helpers, and page shell rendering.
- Create: `scripts/build.js`
  - Generates the `dist` folder, all public pages, `sitemap.xml`, `robots.txt`, and static assets.
- Create: `public/styles.css`
  - Defines the full visual system and responsive layout.
- Create: `public/app.js`
  - Implements RFQ cart, product add/remove/update behavior, quote form validation, and local inquiry confirmation.
- Create: `public/catalog-placeholder.pdf`
  - Optional static catalog path target. If no real PDF is available, use a small text-backed PDF or omit file and keep CTA clearly marked.
- Create: `dist/`
  - Generated output only. Do not edit manually.

---

### Task 1: Project Skeleton and Scripts

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `src/data/site.js`
- Create: `scripts/build.js`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "b2b-fishing-tackle-site",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "build": "node scripts/build.js",
    "serve": "npx serve dist"
  }
}
```

- [ ] **Step 2: Create `.gitignore`**

```gitignore
dist/
node_modules/
.vercel/
.DS_Store
Thumbs.db
```

- [ ] **Step 3: Create the site settings module**

Create `src/data/site.js`:

```js
export const site = {
  name: "BlueHarbor Tackle Supply",
  legalName: "BlueHarbor Tackle Supply",
  tagline: "OEM, wholesale and private label fishing tackle supplier",
  baseUrl: "https://fishing-tackle-international-site-8.vercel.app",
  email: "sales@blueharbortackle.example",
  whatsapp: "+86 138 0000 0000",
  phone: "+86 755 0000 0000",
  address: "Shenzhen, Guangdong, China",
  catalogUrl: "/catalog-placeholder.pdf",
  defaultTitle: "BlueHarbor Tackle Supply | OEM Fishing Tackle Supplier",
  defaultDescription:
    "Source OEM, wholesale and private label fishing rods, reels, lures, lines, hooks, tackle boxes and fishing combo kits.",
  nav: [
    { label: "Products", href: "/products/" },
    { label: "OEM/ODM", href: "/oem-odm/" },
    { label: "Factory & QC", href: "/factory-quality-control/" },
    { label: "Guides", href: "/guides/" },
    { label: "About", href: "/about/" },
    { label: "Contact", href: "/contact/" }
  ]
};
```

- [ ] **Step 4: Create a minimal build script**

Create `scripts/build.js` with a temporary page so Task 1 produces a runnable build before Task 5 replaces it with full page rendering:

```js
import { mkdir, rm, writeFile } from "node:fs/promises";

const outDir = new URL("../dist/", import.meta.url);

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await writeFile(
  new URL("index.html", outDir),
  "<!doctype html><html><head><meta charset=\"utf-8\"><title>BlueHarbor Tackle Supply</title></head><body><h1>BlueHarbor Tackle Supply</h1></body></html>"
);

console.log("Built static site to dist/");
```

- [ ] **Step 5: Run build**

Run: `node scripts/build.js`

Expected: `Built static site to dist/`

---

### Task 2: Structured B2B Content Data

**Files:**
- Create: `src/data/categories.js`
- Create: `src/data/products.js`
- Create: `src/data/guides.js`

- [ ] **Step 1: Create category data**

Create `src/data/categories.js` with nine category records:

```js
export const categories = [
  {
    id: "rods",
    slug: "fishing-rods",
    name: "Fishing Rods",
    headline: "Wholesale Fishing Rods for OEM and Private Label Buyers",
    seoTitle: "Wholesale Fishing Rods | OEM Fishing Rod Supplier",
    seoDescription:
      "Source carbon, fiberglass and telescopic fishing rods with MOQ, packaging and private-label support for importers and distributors.",
    intro:
      "Build complete fishing rod ranges for freshwater, travel, combo kit and retail programs with flexible packaging and logo options.",
    buyerFit: ["Importers", "Retail chains", "Private-label brands", "Online sellers"],
    moqNote: "Typical MOQ starts from 300-500 pcs per model or color.",
    packagingNote: "Cloth bag, hang tag, color label, tube, blister or combo box options.",
    faqs: [
      ["Can we customize rod length and action?", "Yes. Length, power, handle material, guide set and colors can be adjusted by project."],
      ["Can rods be packed with reels and lures?", "Yes. Rods can be supplied as part of ready-to-sell fishing combo kits."]
    ]
  },
  {
    id: "reels",
    slug: "fishing-reels",
    name: "Fishing Reels",
    headline: "OEM Fishing Reels for Wholesale Tackle Programs",
    seoTitle: "OEM Fishing Reel Supplier | Wholesale Spinning and Baitcasting Reels",
    seoDescription:
      "Wholesale spinning reels and baitcasting reels with custom color, logo plate, spool color and retail packaging options.",
    intro:
      "Source reel platforms for starter combo kits, specialty lure ranges and private-label fishing brands.",
    buyerFit: ["Distributors", "Fishing brands", "Online sellers"],
    moqNote: "Typical MOQ starts from 300 pcs per size or model.",
    packagingNote: "Color box, blister, white box and private-label box options.",
    faqs: [
      ["Can reel colors be customized?", "Body, spool and handle knob colors can be customized for private-label programs."],
      ["Do you support reel combo packaging?", "Yes. Reels can be bundled with rods, line and lures."]
    ]
  },
  {
    id: "lures",
    slug: "fishing-lures",
    name: "Fishing Lures",
    headline: "OEM Fishing Lures with Custom Colors and Packaging",
    seoTitle: "OEM Fishing Lure Supplier | Wholesale Hard and Soft Baits",
    seoDescription:
      "Source hard baits, soft lures, spoons and jigs with custom color charts, hook options, scent and private-label packaging.",
    intro:
      "Develop lure assortments by species, region and retail price band with flexible packaging and color-card support.",
    buyerFit: ["Private-label brands", "Distributors", "Retailers"],
    moqNote: "MOQ varies by material and color, commonly 1,000-5,000 pcs per color.",
    packagingNote: "Blister card, clamshell, pouch, jar, paper box or bulk tray options.",
    faqs: [
      ["Can we request custom lure colors?", "Yes. Custom colors, glitter, finish and scent can be developed by sample or color chart."],
      ["Can hooks be upgraded?", "Hook specification can be adjusted based on target market and price level."]
    ]
  },
  {
    id: "lines",
    slug: "fishing-lines",
    name: "Fishing Lines",
    headline: "Wholesale Fishing Lines for Private Label Spool Programs",
    seoTitle: "Wholesale Fishing Line Supplier | OEM Braided and Fluorocarbon Lines",
    seoDescription:
      "Source braided, monofilament and fluorocarbon fishing lines with custom spool labels, box design and barcode support.",
    intro:
      "Create branded line programs with multiple strengths, spool lengths and retail-ready packaging.",
    buyerFit: ["Importers", "Fishing brands", "Online sellers"],
    moqNote: "Typical MOQ starts from 1,000 spools.",
    packagingNote: "Plastic spool, retail box, blister card or bulk spool options.",
    faqs: [
      ["Can line labels be customized?", "Yes. Spool label, box design, barcode and line color can be customized."],
      ["Can we mix strengths in one order?", "Mixed strengths can be planned based on production and packaging requirements."]
    ]
  },
  {
    id: "hooks",
    slug: "fishing-hooks",
    name: "Fishing Hooks",
    headline: "Fishing Hook Wholesale Supply for OEM Tackle Ranges",
    seoTitle: "Fishing Hook Wholesale Supplier | OEM Hook Assortments",
    seoDescription:
      "Wholesale high-carbon fishing hooks, treble hooks and hook assortments with custom finish, card layout and barcode options.",
    intro:
      "Build hook ranges and assortment kits for freshwater, saltwater, combo packs and retail displays.",
    buyerFit: ["Distributors", "Retailers", "Combo kit buyers"],
    moqNote: "MOQ commonly starts from 10,000 pcs per size.",
    packagingNote: "Bulk bag, small box, card pack or assortment box options.",
    faqs: [
      ["Can hook assortments be customized?", "Yes. Size mix, finish, card layout and kit quantity can be configured."],
      ["Which finishes are available?", "Common finishes include black nickel, bronze and tin."]
    ]
  },
  {
    id: "terminal",
    slug: "terminal-tackle",
    name: "Terminal Tackle",
    headline: "Terminal Tackle Kits for Retail and Wholesale Buyers",
    seoTitle: "Terminal Tackle Kit Supplier | Wholesale Swivels, Snaps and Sinkers",
    seoDescription:
      "Source swivels, snaps, sinkers, floats, sleeves and terminal tackle kits with custom component mixes and insert cards.",
    intro:
      "Create compact terminal tackle kits and replenishment ranges for retailers, online sellers and beginner fishing sets.",
    buyerFit: ["Online sellers", "Retailers", "Importers"],
    moqNote: "Typical MOQ starts from 500 sets for kits.",
    packagingNote: "Transparent tackle box, paper sleeve, color insert or bulk packaging options.",
    faqs: [
      ["Can we choose the component mix?", "Yes. Swivels, snaps, sinkers, beads and sleeves can be mixed for target markets."],
      ["Can boxes be branded?", "Box label and insert card design can be customized."]
    ]
  },
  {
    id: "boxes",
    slug: "tackle-boxes",
    name: "Tackle Boxes",
    headline: "Wholesale Tackle Boxes and Fishing Storage Solutions",
    seoTitle: "Wholesale Tackle Box Supplier | Private Label Fishing Storage",
    seoDescription:
      "Source waterproof tackle boxes, trays, bags and storage solutions with private-label color, insert card and carton mark support.",
    intro:
      "Offer practical storage products for lure anglers, combo kits and retail accessory ranges.",
    buyerFit: ["Retail chains", "Online sellers", "Private-label brands"],
    moqNote: "Typical MOQ starts from 500 pcs per size.",
    packagingNote: "Hang tag, sleeve card, shrink wrap or master carton options.",
    faqs: [
      ["Can compartments be adjusted?", "Many tackle boxes support adjustable dividers for different lure and terminal tackle layouts."],
      ["Can color be customized?", "Custom colors can be arranged based on MOQ and material availability."]
    ]
  },
  {
    id: "accessories",
    slug: "fishing-accessories",
    name: "Fishing Accessories",
    headline: "Fishing Accessories and Tool Sets for Retail Programs",
    seoTitle: "Wholesale Fishing Accessories Supplier | OEM Fishing Tool Sets",
    seoDescription:
      "Source fishing pliers, grips, nets, scales and tool sets with private-label packaging for retail and online buyers.",
    intro:
      "Build accessory ranges and tool kits for fishing retail channels, gift packs and online bundles.",
    buyerFit: ["Retailers", "Online sellers", "Gift kit buyers"],
    moqNote: "Typical MOQ starts from 500 sets or pcs.",
    packagingNote: "EVA case, color box, blister or gift box options.",
    faqs: [
      ["Can tools be packed as a set?", "Yes. Pliers, grips, cutters and scales can be combined into branded kits."],
      ["Can logos be added?", "Logo engraving, printing and label customization are available by item."]
    ]
  },
  {
    id: "combos",
    slug: "fishing-combos",
    name: "Fishing Combos",
    headline: "Fishing Combo Kits for Retail, Promotion and Beginner Programs",
    seoTitle: "Fishing Combo Kit Wholesale | OEM Beginner Fishing Sets",
    seoDescription:
      "Source rod, reel, line, lure and tackle box combo kits with retail packaging, manuals and barcode support.",
    intro:
      "Develop ready-to-sell fishing kits for supermarkets, outdoor chains, promotions and beginner market channels.",
    buyerFit: ["Retail chains", "Supermarkets", "Promotional buyers", "Online sellers"],
    moqNote: "Typical MOQ starts from 500 sets.",
    packagingNote: "Retail color box, carry bag, e-commerce carton or promotional packaging options.",
    faqs: [
      ["Can kit contents be customized?", "Yes. Rod, reel, line, lures, hooks, box and manual can be configured."],
      ["Can packaging include barcode and instructions?", "Yes. Barcode, warning labels, insert cards and manuals can be prepared for retail programs."]
    ]
  }
];
```

- [ ] **Step 2: Create product data**

Create `src/data/products.js` by adapting the previous live-site product set. Use this shape for every product:

```js
export const products = [
  {
    id: "carbon-spinning-rod-series",
    slug: "carbon-spinning-rod-series",
    categorySlug: "fishing-rods",
    name: "Carbon Spinning Rod Series",
    shortDescription: "Lightweight 24T carbon spinning rods for freshwater retail programs.",
    description:
      "A balanced spinning rod range built for bass, trout and general freshwater markets. Lengths, handle materials and guide sets can be adjusted for private-label orders.",
    specs: ["Length: 1.8m-2.7m", "Sections: 2", "Material: 24T carbon", "Power: UL-MH"],
    moq: "300 pcs per model",
    packaging: "Cloth bag, hang tag, color label or custom retail tube",
    oemOptions: "Logo printing, guide color, handle material and packaging design available",
    targetBuyers: ["Importers", "Private-label brands", "Retailers"],
    tags: ["rod", "carbon", "freshwater", "oem"],
    featured: true,
    image: "rod",
    seoTitle: "Wholesale Carbon Spinning Rod Manufacturer",
    seoDescription: "OEM carbon spinning rods for wholesale and private-label fishing tackle buyers."
  }
];
```

Then add the remaining products from the live data:

- Telescopic Travel Fishing Rod
- Smooth Spinning Reel 3000-5000
- Low Profile Baitcasting Reel
- Hard Minnow Lure Assortment
- Soft Paddle Tail Swimbait
- 8-Strand Braided Fishing Line
- Fluorocarbon Leader Line
- High Carbon Fishing Hook Assortment
- Terminal Tackle Kit
- Waterproof Tackle Box
- Fishing Tool Set
- Beginner Fishing Combo Kit

- [ ] **Step 3: Create guide data**

Create `src/data/guides.js`:

```js
export const guides = [
  {
    slug: "how-to-choose-fishing-tackle-supplier-china",
    title: "How to Choose a Fishing Tackle Supplier in China",
    description:
      "A practical sourcing checklist for importers comparing fishing tackle suppliers, MOQ, samples, packaging and communication speed.",
    keywords: ["supplier audit", "MOQ", "sampling", "delivery control"],
    sections: [
      ["Check category coverage", "A stronger supplier can coordinate rods, reels, lures, lines, terminal tackle and kits through one sourcing workflow."],
      ["Review MOQ and packaging early", "MOQ, barcode, retail packaging and carton marks should be discussed before sampling."],
      ["Ask about QC checkpoints", "Incoming material checks, assembly checks, packaging checks and final inspection reduce shipment risk."]
    ],
    cta: "Send your product list and target market for a sourcing suggestion."
  },
  {
    slug: "oem-fishing-lure-buying-guide",
    title: "OEM Fishing Lure Buying Guide",
    description:
      "How to compare custom colors, hooks, lure action, packaging and MOQ when sourcing OEM hard baits and soft lures.",
    keywords: ["custom color", "hook spec", "mold", "packaging"],
    sections: [
      ["Define the target species", "Color, action, hook strength and packaging should match the species and retail market."],
      ["Confirm color-card strategy", "Regional color charts help distributors and retailers build repeatable lure programs."],
      ["Compare packaging choices", "Blister cards, clamshells, pouches and bulk trays fit different retail channels."]
    ],
    cta: "Request a lure assortment quotation."
  },
  {
    slug: "wholesale-fishing-rod-sourcing-checklist",
    title: "Wholesale Fishing Rod Sourcing Checklist",
    description:
      "A buyer checklist for rod material, guide alignment, handle options, action, packaging and private-label requirements.",
    keywords: ["blank material", "guide set", "action", "private label"],
    sections: [
      ["Specify blank and action", "Material, power and action affect both performance and target price."],
      ["Review components", "Guide set, handle material, reel seat and section fit should be checked before bulk orders."],
      ["Plan retail packaging", "Hang tags, cloth bags, tubes and combo boxes should match the sales channel."]
    ],
    cta: "Send rod specifications for a quotation."
  },
  {
    slug: "private-label-fishing-tackle-packaging-guide",
    title: "Private Label Fishing Tackle Packaging Guide",
    description:
      "Plan barcode, blister card, color box, carton mark, warnings and insert cards for private-label fishing tackle orders.",
    keywords: ["barcode", "blister card", "color box", "carton mark"],
    sections: [
      ["Prepare brand assets", "Logo files, color references and model names should be ready before artwork confirmation."],
      ["Confirm retail information", "Barcode, warnings, language, size and material details should fit destination-market needs."],
      ["Align carton marks", "Carton labels and packing lists help importers manage receiving and distribution."]
    ],
    cta: "Ask for private-label packaging support."
  },
  {
    slug: "moq-guide-fishing-tackle-importers",
    title: "MOQ Guide for Fishing Tackle Importers",
    description:
      "Understand typical MOQ ranges for rods, reels, lures, lines, hooks, tackle boxes and fishing combo kits.",
    keywords: ["MOQ", "bulk order", "mixed categories", "sample order"],
    sections: [
      ["MOQ varies by process", "Molded, printed, packed and assembled products have different minimum quantities."],
      ["Packaging affects MOQ", "Custom boxes, barcode labels and insert cards can change the practical order quantity."],
      ["Mixed-category RFQs help", "A combined RFQ lets buyers compare MOQ across product families."]
    ],
    cta: "Build a multi-product RFQ."
  },
  {
    slug: "build-beginner-fishing-combo-kit-retail",
    title: "How to Build a Beginner Fishing Combo Kit for Retail",
    description:
      "Plan rod, reel, line, lure, hook, tackle box and manual combinations for beginner fishing kit retail programs.",
    keywords: ["combo kit", "beginner fishing set", "retail packaging", "private label"],
    sections: [
      ["Start with the target buyer", "Adult, youth, freshwater and travel kits require different rod length and accessory choices."],
      ["Balance value and usability", "A practical kit should include enough tackle for first use without overloading cost."],
      ["Design packaging for shelf or e-commerce", "Retail boxes, carry bags and e-commerce cartons each need different artwork and protection."]
    ],
    cta: "Request a beginner combo kit proposal."
  }
];
```

---

### Task 3: Static Renderer, Layout, and SEO Helpers

**Files:**
- Create: `src/lib/render.js`
- Modify: `scripts/build.js`

- [ ] **Step 1: Create reusable render helpers**

Create `src/lib/render.js`:

```js
import { site } from "../data/site.js";

export function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

export function pageUrl(path) {
  return `${site.baseUrl}${path}`;
}

export function renderJsonLd(data) {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

export function renderLayout({ path, title, description, children, jsonLd = [] }) {
  const nav = site.nav
    .map((item) => `<a href="${item.href}">${escapeHtml(item.label)}</a>`)
    .join("");
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: site.legalName,
      url: site.baseUrl,
      email: site.email,
      telephone: site.phone,
      address: site.address
    },
    ...jsonLd
  ]
    .map(renderJsonLd)
    .join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title || site.defaultTitle)}</title>
    <meta name="description" content="${escapeHtml(description || site.defaultDescription)}" />
    <link rel="canonical" href="${pageUrl(path)}" />
    <link rel="stylesheet" href="/styles.css" />
    ${schema}
  </head>
  <body>
    <div class="topbar">
      <div class="container topbar-inner">
        <span>OEM / ODM Fishing Tackle Supply</span>
        <span>${escapeHtml(site.email)} | WhatsApp ${escapeHtml(site.whatsapp)}</span>
      </div>
    </div>
    <header class="navbar">
      <div class="container nav-inner">
        <a class="brand" href="/"><span class="brand-mark">BH</span><span>${escapeHtml(site.name)}</span></a>
        <nav class="nav-links" aria-label="Main navigation">
          ${nav}
          <a class="cart-pill" href="/request-quote/">Request Quote <strong data-cart-count>0</strong></a>
        </nav>
      </div>
    </header>
    <main>${children}</main>
    <a class="whatsapp-float" href="https://wa.me/${site.whatsapp.replace(/\\D/g, "")}" aria-label="Contact on WhatsApp">WhatsApp</a>
    <footer class="footer">
      <div class="container footer-grid">
        <div>
          <h2>${escapeHtml(site.name)}</h2>
          <p>${escapeHtml(site.tagline)}</p>
          <a class="btn secondary" href="/request-quote/">Request Quote</a>
        </div>
        <div>
          <h3>Contact</h3>
          <p>${escapeHtml(site.email)}<br />${escapeHtml(site.whatsapp)}<br />${escapeHtml(site.address)}</p>
        </div>
        <div>
          <h3>Procurement</h3>
          <p><a href="/products/">Products</a><br /><a href="/oem-odm/">OEM/ODM</a><br /><a href="/guides/">Guides</a></p>
        </div>
      </div>
    </footer>
    <script src="/app.js" defer></script>
  </body>
</html>`;
}

export function renderBreadcrumb(items) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${items
    .map((item, index) =>
      index === items.length - 1
        ? `<span>${escapeHtml(item.label)}</span>`
        : `<a href="${item.href}">${escapeHtml(item.label)}</a>`
    )
    .join("<span>/</span>")}</nav>`;
}

export function renderCtaBand({ eyebrow = "Bulk buyer conversion", title, copy, href = "/request-quote/", label = "Request Quote" }) {
  return `<section class="section tight"><div class="container"><div class="rfq-band"><div><p class="eyebrow">${escapeHtml(eyebrow)}</p><h2>${escapeHtml(title)}</h2><p>${escapeHtml(copy)}</p></div><a class="btn" href="${href}">${escapeHtml(label)}</a></div></div></section>`;
}
```

- [ ] **Step 2: Replace temporary build script with page generator skeleton**

Modify `scripts/build.js`:

```js
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../src/data/site.js";
import { categories } from "../src/data/categories.js";
import { products } from "../src/data/products.js";
import { guides } from "../src/data/guides.js";
import { renderLayout, renderCtaBand, renderBreadcrumb, escapeHtml, pageUrl } from "../src/lib/render.js";

const root = new URL("../", import.meta.url);
const publicDir = new URL("public/", root);
const outDir = new URL("dist/", root);
const routes = [];

async function writePage(path, html) {
  const normalized = path.endsWith("/") ? `${path}index.html` : path;
  const file = new URL(`.${normalized}`, outDir);
  await mkdir(dirname(fileURLToPath(file)), { recursive: true });
  await writeFile(file, html);
  routes.push(path.endsWith("/") ? path : dirname(path));
}

function productPath(product) {
  return `/products/${product.categorySlug}/${product.slug}/`;
}

function categoryProducts(slug) {
  return products.filter((product) => product.categorySlug === slug);
}

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await cp(publicDir, outDir, { recursive: true });

// Task 5 replaces this temporary home page with full page generation functions.
await writePage("/", renderLayout({
  path: "/",
  title: site.defaultTitle,
  description: site.defaultDescription,
  children: `<section class="section"><div class="container"><h1>${escapeHtml(site.name)}</h1></div></section>${renderCtaBand({ title: "Send us your product list", copy: "We will prepare a practical sourcing quotation for your target market." })}`
}));

const sitemap = routes
  .map((path) => `<url><loc>${pageUrl(path)}</loc></url>`)
  .join("");
await writeFile(new URL("sitemap.xml", outDir), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemap}</urlset>`);
await writeFile(new URL("robots.txt", outDir), `User-agent: *\nAllow: /\nSitemap: ${site.baseUrl}/sitemap.xml\n`);

console.log(`Built ${routes.length} routes to dist/`);
```

- [ ] **Step 3: Run build**

Run: `node scripts/build.js`

Expected: `Built 1 routes to dist/`

---

### Task 4: Visual System and Client RFQ Behavior

**Files:**
- Create: `public/styles.css`
- Create: `public/app.js`

- [ ] **Step 1: Create CSS**

Create `public/styles.css` with these sections:

```css
:root {
  --ink: #17212b;
  --muted: #5d6b78;
  --line: #d9e1e8;
  --soft: #f4f7f8;
  --paper: #ffffff;
  --brand: #0f6b68;
  --brand-strong: #0a4d4b;
  --accent: #e7b34c;
  --danger: #b8473d;
  --success: #2f7d4f;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: var(--ink);
}

* { box-sizing: border-box; }
body { margin: 0; background: var(--soft); }
a { color: inherit; text-decoration: none; }
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
.container { width: min(1180px, calc(100% - 32px)); margin: 0 auto; }
.topbar { background: #10242d; color: #e8f0f2; font-size: 0.88rem; }
.topbar-inner, .nav-inner { display: flex; justify-content: space-between; gap: 16px; align-items: center; }
.topbar-inner { padding: 9px 0; }
.navbar { position: sticky; top: 0; z-index: 10; background: rgba(255,255,255,.96); border-bottom: 1px solid var(--line); }
.nav-inner { min-height: 72px; }
.brand { display: flex; align-items: center; gap: 12px; font-weight: 800; }
.brand-mark { display: grid; place-items: center; width: 42px; height: 42px; border-radius: 8px; background: var(--brand); color: white; }
.nav-links { display: flex; align-items: center; gap: 18px; color: var(--muted); font-weight: 650; }
.cart-pill, .btn { display: inline-flex; align-items: center; justify-content: center; min-height: 42px; padding: 0 16px; border-radius: 8px; background: var(--brand); color: white; font-weight: 800; border: 1px solid transparent; }
.btn.secondary { background: white; color: var(--brand); border-color: var(--line); }
.hero { background: linear-gradient(90deg, rgba(16,36,45,.94), rgba(16,36,45,.66)), linear-gradient(135deg, #123540, #0f6b68); color: white; }
.hero-inner { display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(320px, .75fr); gap: 40px; align-items: center; min-height: 560px; padding: 62px 0; }
.eyebrow { color: var(--accent); font-weight: 800; text-transform: uppercase; letter-spacing: 0; font-size: .82rem; }
h1, h2, h3, p { margin-top: 0; }
h1 { max-width: 820px; font-size: clamp(2.35rem, 5vw, 4.45rem); line-height: 1.03; letter-spacing: 0; margin-bottom: 18px; }
h2 { font-size: clamp(1.55rem, 3vw, 2.35rem); line-height: 1.12; }
.lead { max-width: 760px; color: #d7e4e6; font-size: 1.1rem; line-height: 1.7; }
.muted { color: var(--muted); }
.section { padding: 68px 0; }
.section.tight { padding: 38px 0; }
.section-head { display: flex; justify-content: space-between; align-items: end; gap: 22px; margin-bottom: 24px; }
.grid-2, .grid-3, .grid-4, .product-grid { display: grid; gap: 18px; }
.grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.grid-4, .product-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.card, .product-card, .quote-panel, .guide-card { background: var(--paper); border: 1px solid var(--line); border-radius: 8px; padding: 22px; box-shadow: 0 1px 0 rgba(23,33,43,.04); }
.product-card { display: flex; flex-direction: column; padding: 0; overflow: hidden; }
.product-art, .asset-panel { display: grid; place-items: center; min-height: 170px; background: linear-gradient(135deg, #d8e8e6, #f3efe3); color: var(--brand-strong); font-size: 2.8rem; font-weight: 900; }
.product-body { display: flex; flex: 1; flex-direction: column; gap: 10px; padding: 18px; }
.tag-list { display: flex; flex-wrap: wrap; gap: 8px; }
.tag, .badge { display: inline-flex; align-items: center; min-height: 26px; padding: 0 9px; border-radius: 8px; font-size: .78rem; font-weight: 800; }
.tag { background: #e9f3f2; color: var(--brand-strong); }
.badge { background: #fff2d3; color: #7a5411; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: auto; }
.rfq-band { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 28px; border-radius: 8px; background: #10242d; color: white; }
.rfq-band p { max-width: 780px; margin-bottom: 0; color: #d7e4e6; }
.breadcrumbs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; color: var(--muted); font-size: .92rem; }
.form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.field { display: grid; gap: 7px; }
.field label { font-weight: 750; font-size: .9rem; }
.field.full { grid-column: 1 / -1; }
.input, .select, .textarea { width: 100%; min-height: 42px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: white; color: var(--ink); }
.textarea { min-height: 116px; resize: vertical; }
.notice { padding: 14px; border-radius: 8px; background: #e7f5ec; color: var(--success); font-weight: 750; }
.error { padding: 12px; border-radius: 8px; background: #fae8e5; color: var(--danger); font-weight: 750; }
.whatsapp-float { position: fixed; right: 18px; bottom: 18px; z-index: 20; min-height: 42px; padding: 10px 14px; border-radius: 8px; background: #1f8f5f; color: white; font-weight: 800; box-shadow: 0 8px 28px rgba(23,33,43,.18); }
.footer { background: #10242d; color: #dbe6e8; padding: 38px 0; }
.footer-grid { display: grid; grid-template-columns: 1.2fr .8fr .8fr; gap: 24px; }

@media (max-width: 980px) {
  .hero-inner, .grid-3, .grid-4, .product-grid, .footer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .nav-inner { align-items: flex-start; flex-direction: column; padding: 14px 0; }
  .nav-links { width: 100%; overflow-x: auto; padding-bottom: 6px; }
}

@media (max-width: 640px) {
  .topbar-inner, .section-head, .rfq-band { align-items: flex-start; flex-direction: column; }
  .hero-inner, .grid-2, .grid-3, .grid-4, .product-grid, .form-grid, .footer-grid { grid-template-columns: 1fr; }
  .hero-inner { min-height: auto; padding: 44px 0; }
  h1 { font-size: 2.35rem; }
}
```

- [ ] **Step 2: Create client RFQ script**

Create `public/app.js`:

```js
const CART_KEY = "blueharbor:rfqCart";

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = readCart().reduce((total, item) => total + Number(item.quantity || 1), 0);
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = String(count);
  });
}

function addToCart(button) {
  const product = {
    id: button.dataset.productId,
    name: button.dataset.productName,
    category: button.dataset.productCategory,
    moq: button.dataset.productMoq,
    quantity: 1,
    note: ""
  };
  const cart = readCart();
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push(product);
  writeCart(cart);
  button.textContent = "Added to RFQ";
  window.setTimeout(() => {
    button.textContent = "Add to RFQ";
  }, 1200);
}

function renderQuoteCart() {
  const root = document.querySelector("[data-quote-cart]");
  if (!root) return;
  const cart = readCart();
  if (!cart.length) {
    root.innerHTML = `<p class="muted">Your inquiry cart is empty. You can still send a general request.</p><a class="btn secondary" href="/products/">Browse Products</a>`;
    return;
  }
  root.innerHTML = cart
    .map((item) => `<div class="card cart-item">
      <strong>${item.name}</strong>
      <span class="muted">${item.category} | ${item.moq}</span>
      <div class="form-grid">
        <input class="input" data-cart-quantity="${item.id}" type="number" min="1" value="${item.quantity || 1}" aria-label="Quantity" />
        <input class="input" data-cart-note="${item.id}" value="${item.note || ""}" placeholder="Quantity or packaging note" aria-label="Note" />
      </div>
      <button class="btn secondary" data-remove-cart-item="${item.id}" type="button">Remove</button>
    </div>`)
    .join("");
}

function updateCartItem(id, updates) {
  writeCart(readCart().map((item) => (item.id === id ? { ...item, ...updates } : item)));
  renderQuoteCart();
}

function removeCartItem(id) {
  writeCart(readCart().filter((item) => item.id !== id));
  renderQuoteCart();
}

function handleQuoteForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  const required = ["name", "country", "email", "buyerType", "message"];
  const missing = required.filter((field) => !String(data[field] || "").trim());
  form.querySelectorAll(".error").forEach((node) => node.remove());
  if (missing.length) {
    form.insertAdjacentHTML("afterbegin", `<div class="error">Please complete: ${missing.join(", ")}</div>`);
    return;
  }
  const number = `RFQ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  localStorage.removeItem(CART_KEY);
  updateCartCount();
  form.outerHTML = `<div class="notice"><strong>${number} received.</strong><br />Thank you. This demo stores the inquiry locally; connect email or CRM delivery in the next backend phase.</div>`;
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-product]");
  if (addButton) addToCart(addButton);
  const removeButton = event.target.closest("[data-remove-cart-item]");
  if (removeButton) removeCartItem(removeButton.dataset.removeCartItem);
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-cart-quantity]")) {
    updateCartItem(event.target.dataset.cartQuantity, { quantity: Math.max(1, Number(event.target.value || 1)) });
  }
  if (event.target.matches("[data-cart-note]")) {
    updateCartItem(event.target.dataset.cartNote, { note: event.target.value });
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.matches("[data-rfq-form]")) {
    event.preventDefault();
    handleQuoteForm(event.target);
  }
});

updateCartCount();
renderQuoteCart();
```

- [ ] **Step 3: Run build and inspect generated assets**

Run: `node scripts/build.js`

Expected:

- `dist/styles.css` exists.
- `dist/app.js` exists.
- Build logs route count.

---

### Task 5: Generate Public Pages

**Files:**
- Modify: `src/lib/render.js`
- Modify: `scripts/build.js`

- [ ] **Step 1: Add product card and guide card helpers**

Append to `src/lib/render.js`:

```js
const glyphs = {
  rod: "|/",
  reel: "@",
  lure: "<>",
  line: "O",
  hook: "J",
  terminal: "+",
  box: "[]",
  accessory: "*",
  combo: "#"
};

export function renderProductCard(product, category) {
  return `<article class="product-card">
    <a class="product-art" href="/products/${product.categorySlug}/${product.slug}/" aria-label="${escapeHtml(product.name)}">${escapeHtml(glyphs[product.image] || "BH")}</a>
    <div class="product-body">
      <div class="tag-list">${product.featured ? `<span class="badge">Featured</span>` : ""}<span class="tag">${escapeHtml(category.name)}</span></div>
      <h3><a href="/products/${product.categorySlug}/${product.slug}/">${escapeHtml(product.name)}</a></h3>
      <p class="muted">${escapeHtml(product.shortDescription)}</p>
      <p><strong>MOQ:</strong> ${escapeHtml(product.moq)}</p>
      <p class="muted"><strong>OEM:</strong> ${escapeHtml(product.oemOptions)}</p>
      <div class="actions">
        <a class="btn secondary" href="/products/${product.categorySlug}/${product.slug}/">Details</a>
        <button class="btn" data-add-product data-product-id="${product.id}" data-product-name="${escapeHtml(product.name)}" data-product-category="${escapeHtml(category.name)}" data-product-moq="${escapeHtml(product.moq)}" type="button">Add to RFQ</button>
      </div>
    </div>
  </article>`;
}

export function renderGuideCard(guide) {
  return `<article class="guide-card">
    <p class="eyebrow">Procurement guide</p>
    <h3><a href="/guides/${guide.slug}/">${escapeHtml(guide.title)}</a></h3>
    <p class="muted">${escapeHtml(guide.description)}</p>
    <div class="tag-list">${guide.keywords.map((keyword) => `<span class="tag">${escapeHtml(keyword)}</span>`).join("")}</div>
    <div class="actions"><a class="btn secondary" href="/guides/${guide.slug}/">Read Guide</a></div>
  </article>`;
}
```

- [ ] **Step 2: Implement all page render functions in `scripts/build.js`**

Replace the temporary page generation section with functions that generate:

```js
const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

function renderHome() {
  const featured = products.filter((product) => product.featured).slice(0, 4);
  return renderLayout({
    path: "/",
    title: "OEM, Wholesale & Private Label Fishing Tackle Supplier",
    description: site.defaultDescription,
    children: `
      <section class="hero"><div class="container hero-inner">
        <div>
          <p class="eyebrow">Factory supply | Wholesale | Private label</p>
          <h1>OEM, Wholesale & Private Label Fishing Tackle Supplier</h1>
          <p class="lead">Source rods, reels, lures, lines, hooks, tackle boxes and ready-to-sell fishing kits from one export-focused supply partner.</p>
          <div class="actions"><a class="btn" href="/request-quote/">Request Quote</a><a class="btn secondary" href="${site.catalogUrl}">Download Catalog</a></div>
        </div>
        <aside class="card">
          <p class="eyebrow">Built for procurement teams</p>
          <h2>One RFQ for full tackle ranges</h2>
          <p class="muted">Combine multiple SKUs, packaging notes and target quantities in one sourcing request.</p>
        </aside>
      </div></section>
      <section class="section"><div class="container">
        <div class="section-head"><div><p class="eyebrow">Buyer fit</p><h2>For importers, distributors and private-label brands</h2></div></div>
        <div class="grid-4">${["Importers", "Distributors", "Retail Chains", "Private-label Brands"].map((label) => `<div class="card"><h3>${label}</h3><p class="muted">MOQ, packaging, sampling and shipment support for B2B sourcing programs.</p></div>`).join("")}</div>
      </div></section>
      <section class="section tight"><div class="container">
        <div class="section-head"><div><p class="eyebrow">Product range</p><h2>Fishing tackle categories</h2></div><a class="btn secondary" href="/products/">View Products</a></div>
        <div class="grid-3">${categories.map((category) => `<a class="card" href="/products/${category.slug}/"><span class="badge">${escapeHtml(category.name)}</span><h3>${escapeHtml(category.headline)}</h3><p class="muted">${escapeHtml(category.intro)}</p></a>`).join("")}</div>
      </div></section>
      <section class="section"><div class="container">
        <div class="section-head"><div><p class="eyebrow">Featured products</p><h2>Popular wholesale and OEM items</h2></div></div>
        <div class="product-grid">${featured.map((product) => renderProductCard(product, categoryBySlug.get(product.categorySlug))).join("")}</div>
      </div></section>
      ${renderCtaBand({ title: "Send a multi-product RFQ", copy: "Tell us target products, quantities, packaging style and destination market. We will prepare a practical quotation path." })}`
  });
}
```

Then add similar concrete render functions for:

- `renderProductsPage()`: all products grid and category links.
- `renderCategoryPage(category)`: category intro, buyer fit, related products, FAQ.
- `renderProductPage(product)`: breadcrumb, specs, MOQ, packaging, OEM options, buyer checklist, related products, Product JSON-LD.
- `renderOemPage()`: OEM process cards and packaging support.
- `renderFactoryPage()`: QC process line and temporary visual panels.
- `renderGuidesPage()`: guide cards.
- `renderGuidePage(guide)`: guide sections and CTA.
- `renderQuotePage()`: quote cart container and form.
- `renderContactPage()`: contact details and short RFQ form.
- `renderAboutPage()`: company positioning and buyer support.

Use `writePage()` for each path:

```js
await writePage("/", renderHome());
await writePage("/products/", renderProductsPage());
for (const category of categories) await writePage(`/products/${category.slug}/`, renderCategoryPage(category));
for (const product of products) await writePage(productPath(product), renderProductPage(product));
await writePage("/oem-odm/", renderOemPage());
await writePage("/factory-quality-control/", renderFactoryPage());
await writePage("/guides/", renderGuidesPage());
for (const guide of guides) await writePage(`/guides/${guide.slug}/`, renderGuidePage(guide));
await writePage("/request-quote/", renderQuotePage());
await writePage("/contact/", renderContactPage());
await writePage("/about/", renderAboutPage());
```

- [ ] **Step 3: Run build**

Run: `node scripts/build.js`

Expected: route count equals `1 + 1 + 9 + 13 + 1 + 1 + 1 + 6 + 1 + 1 + 1 = 36`.

---

### Task 6: SEO Files and Validation Script

**Files:**
- Modify: `scripts/build.js`
- Create: `scripts/verify.js`
- Modify: `package.json`

- [ ] **Step 1: Ensure sitemap and robots are generated**

At the end of `scripts/build.js`, keep:

```js
const uniqueRoutes = [...new Set(routes)].sort();
const sitemap = uniqueRoutes
  .map((path) => `<url><loc>${pageUrl(path)}</loc></url>`)
  .join("");
await writeFile(
  new URL("sitemap.xml", outDir),
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemap}</urlset>`
);
await writeFile(
  new URL("robots.txt", outDir),
  `User-agent: *\nAllow: /\nSitemap: ${site.baseUrl}/sitemap.xml\n`
);
console.log(`Built ${uniqueRoutes.length} routes to dist/`);
```

- [ ] **Step 2: Create verifier**

Create `scripts/verify.js`:

```js
import { readFile, stat } from "node:fs/promises";
import { categories } from "../src/data/categories.js";
import { products } from "../src/data/products.js";
import { guides } from "../src/data/guides.js";

const requiredPaths = [
  "dist/index.html",
  "dist/products/index.html",
  "dist/oem-odm/index.html",
  "dist/factory-quality-control/index.html",
  "dist/guides/index.html",
  "dist/request-quote/index.html",
  "dist/contact/index.html",
  "dist/about/index.html",
  "dist/sitemap.xml",
  "dist/robots.txt",
  "dist/styles.css",
  "dist/app.js"
];

for (const category of categories) {
  requiredPaths.push(`dist/products/${category.slug}/index.html`);
}

for (const product of products) {
  requiredPaths.push(`dist/products/${product.categorySlug}/${product.slug}/index.html`);
}

for (const guide of guides) {
  requiredPaths.push(`dist/guides/${guide.slug}/index.html`);
}

for (const path of requiredPaths) {
  await stat(path);
}

const sitemap = await readFile("dist/sitemap.xml", "utf8");
for (const category of categories) {
  if (!sitemap.includes(`/products/${category.slug}/`)) throw new Error(`Missing category in sitemap: ${category.slug}`);
}
for (const product of products) {
  if (!sitemap.includes(`/products/${product.categorySlug}/${product.slug}/`)) throw new Error(`Missing product in sitemap: ${product.slug}`);
}

const home = await readFile("dist/index.html", "utf8");
for (const text of ["Request Quote", "OEM", "Wholesale", "Private Label"]) {
  if (!home.includes(text)) throw new Error(`Home page missing text: ${text}`);
}

console.log(`Verified ${requiredPaths.length} files and sitemap entries.`);
```

- [ ] **Step 3: Add verify script**

Modify `package.json`:

```json
{
  "scripts": {
    "build": "node scripts/build.js",
    "verify": "node scripts/verify.js",
    "serve": "npx serve dist"
  }
}
```

- [ ] **Step 4: Run verification**

Run:

```powershell
node scripts/build.js
node scripts/verify.js
```

Expected:

- Build prints `Built 36 routes to dist/`.
- Verify prints `Verified ... files and sitemap entries.`

---

### Task 7: Local QA and Commit

**Files:**
- Inspect generated `dist/**/*.html`
- Modify any files needed from earlier tasks

- [ ] **Step 1: Check generated pages contain unique titles**

Run:

```powershell
Select-String -Path "dist\**\index.html" -Pattern "<title>"
```

Expected: output includes titles for home, products, category pages, product pages, guides, RFQ, contact, and about.

- [ ] **Step 2: Check sitemap has all route types**

Run:

```powershell
Select-String -Path "dist\sitemap.xml" -Pattern "/products/fishing-rods/|/products/fishing-rods/carbon-spinning-rod-series/|/guides/oem-fishing-lure-buying-guide/|/request-quote/"
```

Expected: each pattern appears in `sitemap.xml`.

- [ ] **Step 3: Check no demo admin password remains**

Run:

```powershell
Select-String -Path "src\**\*.js","public\*.js","dist\**\*.html" -Pattern "admin123|ADMIN_PASSWORD"
```

Expected: no matches.

- [ ] **Step 4: Commit implementation**

Run:

```powershell
git status --short
git add package.json .gitignore src scripts public
git commit -m "feat: build b2b fishing tackle static site"
```

Expected: commit succeeds. If Git identity is not configured, use the local command form:

```powershell
git -c user.name="Codex" -c user.email="codex@example.local" commit -m "feat: build b2b fishing tackle static site"
```

---

## Self-Review Checklist

- The plan implements all approved design requirements for the standard international site phase.
- The plan deliberately avoids secure admin, database, CRM, and real email delivery because those are out of scope.
- The implementation does not depend on blocked `npm.ps1` execution.
- The implementation can be deployed as a static `dist` site.
- The verification script checks route generation, sitemap coverage, and critical home-page conversion copy.
