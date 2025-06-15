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
  renderGuideCard,
  renderLayout,
  renderProductCard
} from "../src/lib/render.js";

const root = new URL("../", import.meta.url);
const publicDir = new URL("public/", root);
const outDir = new URL("dist/", root);
const routes = [];
const categoryBySlug = new Map(categories.map((category) => [category.slug, category]));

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

function categoryPath(category) {
  return `/products/${category.slug}/`;
}

function guidePath(guide) {
  return `/guides/${guide.slug}/`;
}

function productCategory(product) {
  return categoryBySlug.get(product.categorySlug);
}

function categoryProducts(slug) {
  return products.filter((product) => product.categorySlug === slug);
}

function renderList(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function renderTags(items) {
  return `<div class="tag-list">${items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}</div>`;
}

function renderCategoryGrid() {
  return `<div class="grid-3">
${categories
  .map(
    (category) => `<article class="card">
  <p class="eyebrow">${escapeHtml(category.name)}</p>
  <h3><a href="${escapeHtml(categoryPath(category))}">${escapeHtml(category.headline)}</a></h3>
  <p>${escapeHtml(category.intro)}</p>
  <p class="muted">${escapeHtml(category.moqNote)}</p>
</article>`
  )
  .join("")}
</div>`;
}

function renderProductGrid(productList) {
  return `<div class="product-grid">
${productList.map((product) => renderProductCard(product, productCategory(product))).join("")}
</div>`;
}

function renderGuideGrid(guideList) {
  return `<div class="grid-3">
${guideList.map((guide) => renderGuideCard(guide)).join("")}
</div>`;
}

function renderAddToRfqButton(product, category) {
  const categoryName = category?.name || product.categorySlug || "Fishing tackle";

  return `<button class="button" type="button" data-add-product data-product-id="${escapeHtml(product.id)}" data-product-name="${escapeHtml(product.name)}" data-product-category="${escapeHtml(categoryName)}" data-product-moq="${escapeHtml(product.moq)}">Add to RFQ</button>`;
}

function renderRfqForm({ compact = false } = {}) {
  const optionalFields = compact
    ? `<label class="field">
        <span>Company</span>
        <input class="input" name="company" autocomplete="organization">
      </label>
      <label class="field">
        <span>Phone / WhatsApp</span>
        <input class="input" name="phone" autocomplete="tel">
      </label>`
    : `<label class="field">
        <span>Company</span>
        <input class="input" name="company" autocomplete="organization">
      </label>
      <label class="field">
        <span>Phone / WhatsApp</span>
        <input class="input" name="phone" autocomplete="tel">
      </label>
      <label class="field full">
        <span>Target products</span>
        <input class="input" name="targetProducts" placeholder="Rods, reels, lures, combo kits...">
      </label>
      <label class="field">
        <span>Estimated quantity</span>
        <input class="input" name="estimatedQuantity" placeholder="Example: 500 pcs per model">
      </label>
      <label class="field">
        <span>Target market</span>
        <input class="input" name="targetMarket" placeholder="Country, channel or retail market">
      </label>
      <label class="field full">
        <span>Packaging requirement</span>
        <textarea class="textarea" name="packagingRequirement" placeholder="Private-label box, barcode, blister card, carton mark..."></textarea>
      </label>`;

  return `<form class="quote-panel" data-rfq-form>
  <div class="form-grid">
    <label class="field">
      <span>Name *</span>
      <input class="input" name="name" autocomplete="name" required>
    </label>
    <label class="field">
      <span>Country *</span>
      <input class="input" name="country" autocomplete="country-name" required>
    </label>
    <label class="field">
      <span>Email *</span>
      <input class="input" name="email" type="email" autocomplete="email" required>
    </label>
    <label class="field">
      <span>Buyer type *</span>
      <select class="select" name="buyerType" required>
        <option value="">Select buyer type</option>
        <option value="Importer">Importer</option>
        <option value="Distributor">Distributor</option>
        <option value="Retail chain">Retail chain</option>
        <option value="Private-label brand">Private-label brand</option>
        <option value="Online seller">Online seller</option>
      </select>
    </label>
    ${optionalFields}
    <label class="field full">
      <span>Message *</span>
      <textarea class="textarea" name="message" required placeholder="Share categories, MOQ target, packaging needs and delivery schedule."></textarea>
    </label>
  </div>
  <button class="button" type="submit">Submit Inquiry</button>
</form>`;
}

function renderHome() {
  const featuredProducts = products.filter((product) => product.featured);
  const buyerFits = [
    ["Importers", "Coordinate mixed-category RFQs, MOQ planning and shipment-ready documentation."],
    ["Distributors", "Build repeatable ranges for rods, reels, lures, line, hooks and storage."],
    ["Retail Chains", "Prepare retail packaging, barcodes, carton marks and replenishment programs."],
    ["Private-label Brands", "Match logo, color, packaging and product positioning for target channels."],
    ["Online Sellers", "Source e-commerce-ready kits, accessory bundles and compact packaging."]
  ];
  const confidenceCards = [
    ["OEM / ODM workflow", "Logo, color, material, packaging, barcode and manual support for private-label fishing tackle."],
    ["Factory QC checkpoints", "Incoming inspection, in-process checks, final inspection and packing review before shipment."],
    ["Export buyer support", "Category selection, sample alignment, carton marks and export document coordination."]
  ];

  return renderLayout({
    path: "/",
    title: "OEM, Wholesale & Private Label Fishing Tackle Supplier",
    description:
      "Source OEM fishing tackle, wholesale product ranges and private-label packaging support for importers, distributors and retail buyers.",
    children: `<section class="hero">
  <div class="container hero-inner">
    <div>
      <p class="eyebrow">Wholesale fishing tackle supplier</p>
      <h1>OEM, Wholesale & Private Label Fishing Tackle Supplier</h1>
      <p class="lead">Build complete product programs across rods, reels, lures, lines, hooks, tackle boxes and fishing combo kits with practical MOQ and packaging support.</p>
      <div class="actions">
        <a class="button" href="/request-quote/">Request Quote</a>
        <a class="button secondary" href="/products/">Browse Products</a>
      </div>
    </div>
    <div class="asset-panel">B2B</div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Buyer fit</p>
        <h2>Built for sourcing teams that need dependable tackle supply</h2>
      </div>
      <p class="muted">Use one RFQ workflow to compare category options, packaging needs and project quantities.</p>
    </div>
    <div class="grid-3">
      ${buyerFits
        .map(
          ([title, copy]) => `<article class="card">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(copy)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Product categories</p>
        <h2>Source complete fishing tackle ranges</h2>
      </div>
      <a class="button secondary" href="/products/">View Catalog</a>
    </div>
    ${renderCategoryGrid()}
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Featured products</p>
        <h2>Starting points for wholesale and OEM programs</h2>
      </div>
    </div>
    ${renderProductGrid(featuredProducts)}
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Procurement guides</p>
        <h2>Practical buying notes before sampling</h2>
      </div>
      <a class="button secondary" href="/guides/">All Guides</a>
    </div>
    ${renderGuideGrid(guides.slice(0, 3))}
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Factory confidence</p>
        <h2>OEM planning, quality control and export support</h2>
      </div>
    </div>
    <div class="grid-3">
      ${confidenceCards
        .map(
          ([title, copy]) => `<article class="card">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(copy)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
${renderCtaBand({
  title: "Send your bulk fishing tackle RFQ",
  copy: "Share target products, quantities, packaging needs and market requirements for a practical sourcing reply."
})}`
  });
}

function renderProductsPage() {
  return renderLayout({
    path: "/products/",
    title: "Wholesale OEM Fishing Tackle Product Catalog",
    description:
      "Browse wholesale fishing tackle categories and OEM-ready product examples for rods, reels, lures, lines, hooks, boxes and combo kits.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Products" }
    ])}
    <p class="eyebrow">Product catalog</p>
    <h1>Wholesale and OEM Fishing Tackle Product Catalog</h1>
    <p class="muted">Review category programs and add products to a multi-product RFQ for MOQ, packaging and private-label discussion.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Categories</p>
        <h2>Choose a sourcing category</h2>
      </div>
    </div>
    ${renderCategoryGrid()}
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">All products</p>
        <h2>OEM-ready product examples</h2>
      </div>
    </div>
    ${renderProductGrid(products)}
  </div>
</section>
${renderCtaBand({
  title: "Build a multi-product RFQ",
  copy: "Add products to your RFQ list or send a general category request for MOQ, packaging and lead time."
})}`
  });
}

function renderCategoryPage(category) {
  const relatedProducts = categoryProducts(category.slug);

  return renderLayout({
    path: categoryPath(category),
    title: category.seoTitle,
    description: category.seoDescription,
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Products", href: "/products/" },
      { label: category.name }
    ])}
    <p class="eyebrow">${escapeHtml(category.name)}</p>
    <h1>${escapeHtml(category.headline)}</h1>
    <p class="muted">${escapeHtml(category.intro)}</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-3">
      <article class="card">
        <h3>Buyer fit</h3>
        ${renderTags(category.buyerFit)}
      </article>
      <article class="card">
        <h3>MOQ note</h3>
        <p>${escapeHtml(category.moqNote)}</p>
      </article>
      <article class="card">
        <h3>Packaging note</h3>
        <p>${escapeHtml(category.packagingNote)}</p>
      </article>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Related products</p>
        <h2>${escapeHtml(category.name)} for wholesale and OEM buyers</h2>
      </div>
    </div>
    ${renderProductGrid(relatedProducts)}
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">FAQ</p>
        <h2>Common sourcing questions</h2>
      </div>
    </div>
    <div class="grid-2">
      ${category.faqs
        .map(
          ([question, answer]) => `<article class="card">
        <h3>${escapeHtml(question)}</h3>
        <p>${escapeHtml(answer)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
${renderCtaBand({
  title: `Request ${category.name} pricing and MOQ`,
  copy: "Share model targets, packaging needs and estimated quantity for a focused quotation."
})}`
  });
}

function renderProductPage(product) {
  const category = productCategory(product);
  const categoryName = category?.name || product.categorySlug;
  const relatedProducts = categoryProducts(product.categorySlug).filter((item) => item.id !== product.id);
  const path = productPath(product);
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: categoryName,
    brand: {
      "@type": "Brand",
      name: site.name
    },
    offers: {
      "@type": "Offer",
      url: pageUrl(path),
      availability: "https://schema.org/InStock"
    }
  };
  const relatedMarkup = relatedProducts.length
    ? renderProductGrid(relatedProducts)
    : `<p class="muted">This category currently has one listed product example. Send an RFQ for adjacent specifications or custom packaging.</p>`;

  return renderLayout({
    path,
    title: product.seoTitle,
    description: product.seoDescription,
    jsonLd: [productJsonLd],
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Products", href: "/products/" },
      { label: categoryName, href: category ? categoryPath(category) : "/products/" },
      { label: product.name }
    ])}
    <div class="grid-2">
      <div>
        <p class="eyebrow">${escapeHtml(categoryName)}</p>
        <h1>${escapeHtml(product.name)}</h1>
        <p class="muted">${escapeHtml(product.description)}</p>
        <div class="actions">
          ${renderAddToRfqButton(product, category)}
          <a class="button secondary" href="/request-quote/">Request Quote</a>
        </div>
      </div>
      <div class="asset-panel">${escapeHtml(product.name)}</div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-3">
      <article class="card">
        <h3>Specifications</h3>
        ${renderList(product.specs)}
      </article>
      <article class="card">
        <h3>MOQ and packaging</h3>
        <p><strong>MOQ:</strong> ${escapeHtml(product.moq)}</p>
        <p><strong>Packaging:</strong> ${escapeHtml(product.packaging)}</p>
      </article>
      <article class="card">
        <h3>OEM options</h3>
        <p>${escapeHtml(product.oemOptions)}</p>
      </article>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-2">
      <article class="card">
        <h3>Target buyers</h3>
        ${renderTags(product.targetBuyers)}
      </article>
      <article class="card">
        <h3>Buyer checklist</h3>
        ${renderList([
          "Confirm model, size or assortment requirements.",
          "Share target MOQ and delivery schedule.",
          "Define logo, color, barcode and retail packaging needs.",
          "Request samples before bulk production approval."
        ])}
      </article>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="section-head">
      <div>
        <p class="eyebrow">Related products</p>
        <h2>More from ${escapeHtml(categoryName)}</h2>
      </div>
    </div>
    ${relatedMarkup}
  </div>
</section>
${renderCtaBand({
  title: `Request a quotation for ${product.name}`,
  copy: "Add this item to your RFQ list or send quantity, packaging and private-label requirements directly."
})}`
  });
}

function renderOemPage() {
  const serviceCards = [
    ["Custom logo and color", "Logo printing, engraving, color matching and model naming for private-label product lines."],
    ["Packaging and barcode", "Color box, blister card, pouch, insert card, manual, barcode and carton mark coordination."],
    ["Sampling", "Sample planning helps confirm material, finish, action, packaging and buyer approval details."],
    ["Production and QC", "Bulk production is supported with incoming checks, in-process checks and final inspection."],
    ["Shipment support", "Packing lists, carton details and export document support help importers manage receiving."],
    ["Project checklist", "Share category, target market, MOQ, artwork files, packaging and delivery needs for a clear quote."]
  ];

  return renderLayout({
    path: "/oem-odm/",
    title: "OEM and ODM Fishing Tackle Services",
    description:
      "Plan custom logo, color, packaging, sampling, production QC and shipment support for OEM and ODM fishing tackle programs.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "OEM / ODM" }
    ])}
    <p class="eyebrow">OEM / ODM service</p>
    <h1>OEM and ODM fishing tackle support from concept to shipment</h1>
    <p class="muted">Coordinate product selection, brand details, packaging and production checkpoints for wholesale fishing tackle programs.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-3">
      ${serviceCards
        .map(
          ([title, copy]) => `<article class="card">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(copy)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
${renderCtaBand({
  title: "Start an OEM tackle project checklist",
  copy: "Send your target category, packaging type, logo files, market and quantity so we can map a practical quotation.",
  label: "Start OEM RFQ"
})}`
  });
}

function renderFactoryPage() {
  const qcCards = [
    ["Incoming inspection", "Materials, components, labels and packaging materials are checked before production use."],
    ["In-process checks", "Assembly, finish, color, action and fit are reviewed during production for early correction."],
    ["Final inspection", "Finished goods are checked against approved samples, quantities and buyer requirements."],
    ["Packaging checks", "Retail packs, barcodes, manuals, carton marks and master carton condition are reviewed."],
    ["Export documentation", "Packing list, carton details and document coordination support smoother importer receiving."]
  ];

  return renderLayout({
    path: "/factory-quality-control/",
    title: "Fishing Tackle Factory and Quality Control",
    description:
      "Review fishing tackle factory support, QC checkpoints, packaging checks, carton mark review and export documentation support.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Factory & QC" }
    ])}
    <p class="eyebrow">Factory and quality control</p>
    <h1>Quality checkpoints for export fishing tackle orders</h1>
    <p class="muted">A clear QC workflow helps importers reduce mismatch risk between approved samples, retail packaging and shipped goods.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-3">
      <div class="asset-panel">IQC</div>
      <div class="asset-panel">QC</div>
      <div class="asset-panel">PACK</div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-3">
      ${qcCards
        .map(
          ([title, copy]) => `<article class="card">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(copy)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
${renderCtaBand({
  title: "Share your QC and packaging requirements",
  copy: "Add inspection notes, carton mark requirements and destination-market packaging needs to your RFQ."
})}`
  });
}

function renderGuidesPage() {
  return renderLayout({
    path: "/guides/",
    title: "Fishing Tackle Procurement Guides",
    description:
      "Read sourcing guides for fishing tackle suppliers, OEM lures, wholesale rods, private-label packaging, MOQ and combo kits.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Guides" }
    ])}
    <p class="eyebrow">Procurement guides</p>
    <h1>Fishing tackle buying guides for importers and brand buyers</h1>
    <p class="muted">Use these short guides to prepare supplier questions, packaging notes, MOQ planning and sampling requirements.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    ${renderGuideGrid(guides)}
  </div>
</section>
${renderCtaBand({
  title: "Turn guide notes into a sourcing request",
  copy: "Send your product list, target market and packaging needs for a practical RFQ reply."
})}`
  });
}

function renderGuidePage(guide) {
  return renderLayout({
    path: guidePath(guide),
    title: guide.title,
    description: guide.description,
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Guides", href: "/guides/" },
      { label: guide.title }
    ])}
    <p class="eyebrow">Buying guide</p>
    <h1>${escapeHtml(guide.title)}</h1>
    <p class="muted">${escapeHtml(guide.description)}</p>
    ${renderTags(guide.keywords)}
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-3">
      ${guide.sections
        .map(
          ([heading, copy]) => `<article class="card">
        <h2>${escapeHtml(heading)}</h2>
        <p>${escapeHtml(copy)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
${renderCtaBand({
  title: guide.cta,
  copy: "Use the RFQ form to share target products, packaging notes, MOQ range and destination market.",
  href: "/request-quote/",
  label: "Request Quote"
})}`
  });
}

function renderQuotePage() {
  return renderLayout({
    path: "/request-quote/",
    title: "Submit a Multi-Product Fishing Tackle Inquiry",
    description:
      "Submit a fishing tackle RFQ with selected products, buyer details, estimated quantities, packaging requirements and target market.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Request Quote" }
    ])}
    <p class="eyebrow">Request quote</p>
    <h1>Submit a multi-product inquiry</h1>
    <p class="muted">Review selected products from your RFQ cart, then share buyer details, quantities and packaging requirements.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-2">
      <section>
        <h2>RFQ cart</h2>
        <div data-quote-cart></div>
      </section>
      <section>
        <h2>Inquiry details</h2>
        ${renderRfqForm()}
      </section>
    </div>
  </div>
</section>`
  });
}

function renderContactPage() {
  const whatsappDigits = site.whatsapp.replace(/\D/g, "");

  return renderLayout({
    path: "/contact/",
    title: "Contact BlueHarbor Tackle Supply",
    description:
      "Contact BlueHarbor Tackle Supply for OEM fishing tackle quotations, product sourcing, packaging support and wholesale inquiries.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "Contact" }
    ])}
    <p class="eyebrow">Contact</p>
    <h1>Contact our fishing tackle sourcing team</h1>
    <p class="muted">Send product requirements, packaging notes or a general wholesale fishing tackle inquiry.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-2">
      <article class="card">
        <h2>${escapeHtml(site.name)}</h2>
        <p>${escapeHtml(site.tagline)}</p>
        <p><strong>Email:</strong> <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a></p>
        <p><strong>Phone:</strong> <a href="tel:${escapeHtml(site.phone.replace(/\s/g, ""))}">${escapeHtml(site.phone)}</a></p>
        <p><strong>WhatsApp:</strong> <a href="https://wa.me/${escapeHtml(whatsappDigits)}">${escapeHtml(site.whatsapp)}</a></p>
        <p><strong>Address:</strong> ${escapeHtml(site.address)}</p>
      </article>
      <section>
        <h2>Short inquiry form</h2>
        ${renderRfqForm({ compact: true })}
      </section>
    </div>
  </div>
</section>`
  });
}

function renderAboutPage() {
  const supportCards = [
    ["Category planning", "Compare rods, reels, lures, lines, terminal tackle, storage and combo kit options for your channel."],
    ["Buyer communication", "Clarify MOQ, sample needs, packaging, barcode and shipment details before production starts."],
    ["Private-label support", "Coordinate logo, color, carton marks and retail presentation for repeatable product ranges."],
    ["Quality coordination", "Align approved samples, inspection checkpoints and final packaging review for export orders."]
  ];

  return renderLayout({
    path: "/about/",
    title: "About BlueHarbor Tackle Supply",
    description:
      "BlueHarbor Tackle Supply is positioned as a B2B fishing tackle sourcing partner for OEM, wholesale and private-label buyers.",
    children: `<section class="section tight">
  <div class="container">
    ${renderBreadcrumb([
      { label: "Home", href: "/" },
      { label: "About" }
    ])}
    <p class="eyebrow">About</p>
    <h1>B2B fishing tackle sourcing partner for wholesale buyers</h1>
    <p class="muted">${escapeHtml(site.name)} helps importers, distributors, retail chains and private-label brands plan practical fishing tackle programs across multiple product categories.</p>
  </div>
</section>
<section class="section">
  <div class="container">
    <div class="grid-4">
      ${supportCards
        .map(
          ([title, copy]) => `<article class="card">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(copy)}</p>
      </article>`
        )
        .join("")}
    </div>
  </div>
</section>
${renderCtaBand({
  title: "Plan your next fishing tackle sourcing project",
  copy: "Send target categories, packaging requirements and buyer channel details for a practical sourcing reply."
})}`
  });
}

function expectedRoutes() {
  const uniqueRoutes = [...new Set(routes)];

  if (uniqueRoutes.length !== routes.length) {
    throw new Error("Duplicate routes detected during build.");
  }

  if (routes.length !== 36) {
    throw new Error(`Expected 36 routes, built ${routes.length}.`);
  }

  return uniqueRoutes;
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

await writePage("/", renderHome());
await writePage("/products/", renderProductsPage());

for (const category of categories) {
  await writePage(categoryPath(category), renderCategoryPage(category));
}

for (const product of products) {
  await writePage(productPath(product), renderProductPage(product));
}

await writePage("/oem-odm/", renderOemPage());
await writePage("/factory-quality-control/", renderFactoryPage());
await writePage("/guides/", renderGuidesPage());

for (const guide of guides) {
  await writePage(guidePath(guide), renderGuidePage(guide));
}

await writePage("/request-quote/", renderQuotePage());
await writePage("/contact/", renderContactPage());
await writePage("/about/", renderAboutPage());

const sitemapRoutes = expectedRoutes();
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes.map((route) => `  <url><loc>${escapeHtml(pageUrl(route))}</loc></url>`).join("\n")}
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

console.log(`Built ${routes.length} routes to dist/`);
