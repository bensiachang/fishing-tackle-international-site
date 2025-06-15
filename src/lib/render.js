import { site } from "../data/site.js";

const imageGlyphs = {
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

export function escapeHtml(value = "") {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function pageUrl(path) {
  return `${site.baseUrl}${path}`;
}

export function renderJsonLd(data) {
  const json = JSON.stringify(data).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${json}</script>`;
}

export function renderLayout({ path, title, description, children, jsonLd = [] }) {
  const pageTitle = title || site.defaultTitle;
  const pageDescription = description || site.defaultDescription;
  const whatsappDigits = site.whatsapp.replace(/\D/g, "");
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.legalName,
    url: site.baseUrl,
    email: site.email,
    telephone: site.phone,
    address: site.address,
    sameAs: [`https://wa.me/${whatsappDigits}`]
  };
  const navLinks = site.nav
    .map((item) => `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`)
    .join("");
  const jsonLdScripts = [organizationJsonLd, ...jsonLd].map(renderJsonLd).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(pageDescription)}">
  <link rel="canonical" href="${escapeHtml(pageUrl(path))}">
  <link rel="stylesheet" href="/styles.css">
  ${jsonLdScripts}
</head>
<body>
  <div class="topbar">
    <p>OEM / ODM Fishing Tackle Supply</p>
    <div>
      <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>
      <a href="https://wa.me/${escapeHtml(whatsappDigits)}">${escapeHtml(site.whatsapp)}</a>
    </div>
  </div>
  <header class="site-header">
    <a class="brand" href="/">
      <span>${escapeHtml(site.name)}</span>
      <small>${escapeHtml(site.tagline)}</small>
    </a>
    <nav class="site-nav" aria-label="Primary navigation">
      ${navLinks}
    </nav>
    <a class="quote-pill" href="/request-quote/">
      Request Quote <span data-cart-count>0</span>
    </a>
  </header>
  <main>
    ${children}
  </main>
  <a class="whatsapp-float" href="https://wa.me/${escapeHtml(whatsappDigits)}" aria-label="Contact us on WhatsApp">WhatsApp</a>
  <footer class="site-footer">
    <div>
      <a class="footer-brand" href="/">${escapeHtml(site.name)}</a>
      <p>${escapeHtml(site.tagline)}</p>
    </div>
    <address>
      <a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>
      <a href="tel:${escapeHtml(site.phone.replace(/\s/g, ""))}">${escapeHtml(site.phone)}</a>
      <span>${escapeHtml(site.address)}</span>
      <a href="https://wa.me/${escapeHtml(whatsappDigits)}">${escapeHtml(site.whatsapp)}</a>
    </address>
    <nav aria-label="Procurement links">
      <a href="/products/">Products</a>
      <a href="/oem-odm/">OEM / ODM</a>
      <a href="/factory-quality-control/">Factory &amp; QC</a>
      <a href="/guides/">Buying Guides</a>
      <a href="/request-quote/">Request Quote</a>
    </nav>
  </footer>
  <script src="/app.js" defer></script>
</body>
</html>`;
}

export function renderBreadcrumb(items) {
  const crumbs = items
    .map((item, index) => {
      const isLast = index === items.length - 1;
      const label = escapeHtml(item.label);
      const crumb = isLast
        ? `<span aria-current="page">${label}</span>`
        : `<a href="${escapeHtml(item.href)}">${label}</a>`;

      return index === 0 ? crumb : `<span class="separator">/</span>${crumb}`;
    })
    .join("");

  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${crumbs}</nav>`;
}

export function renderCtaBand({
  eyebrow = "Bulk buyer conversion",
  title,
  copy,
  href = "/request-quote/",
  label = "Request Quote"
}) {
  return `<section class="cta-band">
  <p class="eyebrow">${escapeHtml(eyebrow)}</p>
  <h2>${escapeHtml(title)}</h2>
  <p>${escapeHtml(copy)}</p>
  <a class="button" href="${escapeHtml(href)}">${escapeHtml(label)}</a>
</section>`;
}

export function renderProductCard(product, category) {
  const href = `/products/${product.categorySlug}/${product.slug}/`;
  const categoryName = category?.name || product.categorySlug || "Fishing tackle";
  const glyph = imageGlyphs[product.image] || imageGlyphs.accessory;
  const featuredTag = product.featured ? `<span class="badge">Featured</span>` : "";

  return `<article class="product-card">
  <a class="product-art" href="${escapeHtml(href)}" aria-label="${escapeHtml(product.name)}">${escapeHtml(glyph)}</a>
  <div class="product-body">
    <div class="tag-list">
      <span class="tag">${escapeHtml(categoryName)}</span>
      ${featuredTag}
    </div>
    <h3><a href="${escapeHtml(href)}">${escapeHtml(product.name)}</a></h3>
    <p>${escapeHtml(product.shortDescription)}</p>
    <p class="muted"><strong>MOQ:</strong> ${escapeHtml(product.moq)}</p>
    <p class="muted"><strong>OEM:</strong> ${escapeHtml(product.oemOptions)}</p>
    <div class="actions">
      <a class="button secondary" href="${escapeHtml(href)}">Details</a>
      <button class="button" type="button" data-add-product data-product-id="${escapeHtml(product.id)}" data-product-name="${escapeHtml(product.name)}" data-product-category="${escapeHtml(categoryName)}" data-product-moq="${escapeHtml(product.moq)}">Add to RFQ</button>
    </div>
  </div>
</article>`;
}

export function renderGuideCard(guide) {
  const href = `/guides/${guide.slug}/`;
  const keywordTags = (guide.keywords || [])
    .map((keyword) => `<span class="tag">${escapeHtml(keyword)}</span>`)
    .join("");

  return `<article class="guide-card">
  <h3><a href="${escapeHtml(href)}">${escapeHtml(guide.title)}</a></h3>
  <p>${escapeHtml(guide.description)}</p>
  <div class="tag-list">${keywordTags}</div>
  <div class="actions">
    <a class="button secondary" href="${escapeHtml(href)}">Read Guide</a>
  </div>
</article>`;
}
