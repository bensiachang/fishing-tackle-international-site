import {
  addToCart,
  clearCart,
  createInquiry,
  deleteCategory,
  deleteProduct,
  getCart,
  getCategories,
  getContent,
  getInquiries,
  getProducts,
  getSettings,
  initializeStore,
  isAdminLoggedIn,
  loginAdmin,
  logoutAdmin,
  removeFromCart,
  saveContent,
  saveSettings,
  updateCartItem,
  updateInquiryStatus,
  upsertCategory,
  upsertProduct
} from "./store.js";

const app = document.querySelector("#app");
const productGlyphs = {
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

const benchmarkProof = [
  ["10+ Years", "Export-focused tackle sourcing experience"],
  ["500+ SKU Range", "Rods, reels, lures, lines, tools and kits"],
  ["20+ Markets", "Packaging and assortment support for regional channels"],
  ["Fast RFQ", "Multi-product inquiry for bulk buyers"]
];

const sourcingPrograms = [
  {
    title: "Private Label Programs",
    copy: "Logo, color, barcode, insert card, manual and carton mark support for retail-ready tackle lines.",
    fit: "For distributors and brand owners"
  },
  {
    title: "Bulk Wholesale Supply",
    copy: "Mix categories into one RFQ and compare MOQ, packaging and target price by product family.",
    fit: "For importers and wholesalers"
  },
  {
    title: "Retail Combo Development",
    copy: "Build rod-and-reel kits, lure assortments, terminal tackle boxes and entry-level fishing sets.",
    fit: "For chain stores and online sellers"
  }
];

const procurementGuides = [
  {
    title: "How to Choose a Fishing Tackle Supplier",
    keywords: "supplier audit, MOQ, sampling, delivery control",
    copy: "Check category coverage, product consistency, packaging capability and communication speed before placing bulk orders."
  },
  {
    title: "OEM Fishing Lure Buying Guide",
    keywords: "custom color, hook spec, mold, packaging",
    copy: "Compare action, paint durability, hook quality, target species and color-card strategy for regional markets."
  },
  {
    title: "Wholesale Fishing Rod Sourcing Checklist",
    keywords: "blank material, guide set, action, private label",
    copy: "Review carbon grade, section fit, guide alignment, handle options, model range and retail packaging."
  },
  {
    title: "Private Label Packaging Guide",
    keywords: "barcode, blister card, color box, carton mark",
    copy: "Plan SKU labels, language needs, warnings, insert cards and carton marks before mass production starts."
  }
];

let productFilters = { query: "", categoryId: "all" };
let adminTab = "dashboard";
let editingProductId = null;
let editingCategoryId = null;

initializeStore();
window.addEventListener("hashchange", render);
document.addEventListener("click", handleClick);
document.addEventListener("submit", handleSubmit);
document.addEventListener("change", handleChange);
render();

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getCategoryName(categoryId) {
  return getCategories().find((category) => category.id === categoryId)?.name || "Uncategorized";
}

function getPublishedProducts() {
  return getProducts().filter((product) => product.published);
}

function getCartProducts() {
  const products = getProducts();
  return getCart()
    .map((item) => ({
      ...item,
      product: products.find((product) => product.id === item.productId)
    }))
    .filter((item) => item.product);
}

function productArt(product) {
  return `<div class="product-art" aria-hidden="true">${escapeHtml(productGlyphs[product.image] || "BH")}</div>`;
}

function renderBenchmarkProof() {
  return `
    <div class="benchmark-strip">
      ${benchmarkProof
        .map(
          ([value, label]) => `
            <div>
              <strong>${escapeHtml(value)}</strong>
              <span>${escapeHtml(label)}</span>
            </div>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSourcingMatrix() {
  return `
    <div class="sourcing-matrix">
      ${sourcingPrograms
        .map(
          (program) => `
            <article class="card">
              <span class="badge">${escapeHtml(program.fit)}</span>
              <h3>${escapeHtml(program.title)}</h3>
              <p class="muted">${escapeHtml(program.copy)}</p>
              <a class="btn secondary" href="#/quote">Start RFQ</a>
            </article>
          `
        )
        .join("")}
    </div>
  `;
}

function renderSeoGuideList() {
  return procurementGuides
    .map(
      (guide) => `
        <article class="guide-card">
          <p class="eyebrow">SEO procurement guide</p>
          <h3>${escapeHtml(guide.title)}</h3>
          <p class="muted">${escapeHtml(guide.copy)}</p>
          <div class="tag-list">
            ${guide.keywords
              .split(",")
              .map((keyword) => `<span class="tag">${escapeHtml(keyword.trim())}</span>`)
              .join("")}
          </div>
          <a class="btn secondary" href="#/contact">Ask for sourcing advice</a>
        </article>
      `
    )
    .join("");
}

function publicLayout(content) {
  const settings = getSettings();
  const cartCount = getCart().reduce((total, item) => total + Number(item.quantity || 1), 0);
  return `
    <div class="site-shell">
      <div class="topbar">
        <div class="topbar-inner">
          <span>OEM / ODM Fishing Tackle Supply</span>
          <span>${escapeHtml(settings.email)} | WhatsApp ${escapeHtml(settings.whatsapp)}</span>
        </div>
      </div>
      <header class="navbar">
        <div class="nav-inner">
          <a class="brand" href="#/">
            <span class="brand-mark">BH</span>
            <span>${escapeHtml(settings.companyName)}</span>
          </a>
          <nav class="nav-links" aria-label="Main navigation">
            <a href="#/products">Products</a>
            <a href="#/oem">OEM/ODM</a>
            <a href="#/factory">Factory & QC</a>
            <a href="#/guides">Guides</a>
            <a href="#/about">About</a>
            <a href="#/contact">Contact</a>
            <a class="cart-pill" href="#/quote">Quote Cart <strong>${cartCount}</strong></a>
          </nav>
        </div>
      </header>
      <main>${content}</main>
      <footer class="footer">
        <div class="container footer-grid">
          <div>
            <h3>${escapeHtml(settings.companyName)}</h3>
            <p class="muted">One-stop fishing tackle sourcing for importers, distributors, retailers and private-label brands.</p>
          </div>
          <div>
            <h3>Contact</h3>
            <p>${escapeHtml(settings.email)}<br />${escapeHtml(settings.whatsapp)}<br />${escapeHtml(settings.address)}</p>
          </div>
          <div>
            <h3>Admin</h3>
            <p><a href="#/admin">Management Console</a></p>
          </div>
        </div>
      </footer>
    </div>
  `;
}

function render() {
  const hash = window.location.hash || "#/";
  if (hash.startsWith("#/admin")) {
    app.innerHTML = renderAdmin();
    return;
  }

  if (hash.startsWith("#/product/")) {
    app.innerHTML = publicLayout(renderProductDetail(hash.replace("#/product/", "")));
    return;
  }

  const routes = {
    "#/": renderHome,
    "#/products": renderProducts,
    "#/oem": renderOem,
    "#/factory": renderFactory,
    "#/guides": renderGuides,
    "#/about": renderAbout,
    "#/contact": renderContact,
    "#/quote": renderQuote
  };
  const page = routes[hash] || renderHome;
  app.innerHTML = publicLayout(page());
}

function renderHome() {
  const content = getContent();
  const categories = getCategories().filter((category) => category.published);
  const featuredProducts = getPublishedProducts().filter((product) => product.featured).slice(0, 4);
  return `
    <section class="hero">
      <div class="hero-inner">
        <div>
          <p class="eyebrow">Factory supply | Wholesale | Private label</p>
          <h1>${escapeHtml(content.homeHeadline)}</h1>
          <p class="lead">${escapeHtml(content.homeSubcopy)}</p>
          <div class="hero-actions">
            <a class="btn" href="#/products">Browse Products</a>
            <a class="btn ghost" href="#/quote">Request Quote</a>
          </div>
          ${renderBenchmarkProof()}
        </div>
        <aside class="hero-panel">
          <h2>Built for procurement teams</h2>
          <p class="lead">Combine rods, reels, lures, lines and kits in one inquiry. Tell us your market, MOQ and packaging needs.</p>
          <div class="metric-grid">
            <div class="metric"><strong>9</strong><span>Core categories</span></div>
            <div class="metric"><strong>OEM</strong><span>Logo and packaging</span></div>
            <div class="metric"><strong>QC</strong><span>Pre-shipment checks</span></div>
            <div class="metric"><strong>RFQ</strong><span>Multi-product inquiry</span></div>
          </div>
        </aside>
      </div>
    </section>
    <section class="section tight">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Sourcing programs</p>
            <h2>From product catalog to private-label shipment</h2>
            <p class="muted">A B2B flow inspired by strong OEM, marketplace and supplier sites: clear product range, clear RFQ path, clear factory confidence.</p>
          </div>
        </div>
        ${renderSourcingMatrix()}
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Product range</p>
            <h2>One sourcing partner for full fishing tackle lines</h2>
          </div>
          <a class="btn secondary" href="#/products">View All Categories</a>
        </div>
        <div class="category-grid">
          ${categories
            .map(
              (category) => `
                <a class="card category-card" href="#/products" data-category-shortcut="${category.id}">
                  <span class="badge">${escapeHtml(productGlyphs[category.image] || "BH")}</span>
                  <h3>${escapeHtml(category.name)}</h3>
                  <p class="muted">${escapeHtml(category.description)}</p>
                </a>
              `
            )
            .join("")}
        </div>
      </div>
    </section>
    <section class="section tight">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Featured products</p>
            <h2>Popular wholesale and private-label items</h2>
          </div>
        </div>
        <div class="product-grid">${featuredProducts.map(renderProductCard).join("")}</div>
      </div>
    </section>
    <section class="section">
      <div class="container trust-grid category-grid">
        <div class="card">
          <h3>OEM/ODM workflow</h3>
          <p class="muted">Requirement confirmation, sampling, packaging artwork, bulk production and shipment support.</p>
        </div>
        <div class="card">
          <h3>Factory capability</h3>
          <p class="muted">Source complete product ranges through a single supplier-side coordination process.</p>
        </div>
        <div class="card">
          <h3>Procurement-ready RFQ</h3>
          <p class="muted">Add multiple products to a quote cart and submit buyer details in one request.</p>
        </div>
      </div>
    </section>
    <section class="section tight">
      <div class="container">
        <div class="rfq-band">
          <div>
            <p class="eyebrow">Bulk buyer conversion</p>
            <h2>Use the quote cart like a sourcing shortlist</h2>
            <p>Pick SKUs across categories, add quantity notes, then send one RFQ. This mirrors B2B catalog behavior without forcing buyers into retail checkout.</p>
          </div>
          <a class="btn" href="#/quote">Open Quote Cart</a>
        </div>
      </div>
    </section>
  `;
}

function renderProductCard(product) {
  return `
    <article class="product-card">
      <a href="#/product/${product.slug}">${productArt(product)}</a>
      <div class="product-body">
        <div class="tag-list">
          ${product.featured ? `<span class="badge">Featured</span>` : ""}
          ${product.newArrival ? `<span class="badge">New</span>` : ""}
        </div>
        <h3><a href="#/product/${product.slug}">${escapeHtml(product.name)}</a></h3>
        <p class="muted">${escapeHtml(product.shortDescription)}</p>
        <div class="product-meta">
          <span>Category: ${escapeHtml(getCategoryName(product.categoryId))}</span>
          <span>MOQ: ${escapeHtml(product.moq)}</span>
        </div>
        <div class="actions">
          <a class="btn secondary" href="#/product/${product.slug}">Details</a>
          <button class="btn" data-add-product="${product.id}" type="button">Add to RFQ</button>
        </div>
      </div>
    </article>
  `;
}

function renderProducts() {
  const categories = getCategories().filter((category) => category.published);
  const query = productFilters.query.trim().toLowerCase();
  const products = getPublishedProducts().filter((product) => {
    const categoryMatches = productFilters.categoryId === "all" || product.categoryId === productFilters.categoryId;
    const queryText = `${product.name} ${product.shortDescription} ${product.tags.join(" ")}`.toLowerCase();
    return categoryMatches && (!query || queryText.includes(query));
  });
  return `
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="eyebrow">Product catalog</p>
            <h1>Fishing tackle for wholesale and OEM programs</h1>
            <p class="muted">Search by product type, species, use case, MOQ or private-label range. Add multiple SKUs to one sourcing RFQ.</p>
          </div>
          <a class="btn" href="#/quote">Request Quote</a>
        </div>
        <div class="category-grid" style="margin-bottom:22px">
          <div class="card"><h3>Catalog-first browsing</h3><p class="muted">Fast category filtering for buyers comparing full product lines.</p></div>
          <div class="card"><h3>MOQ visible early</h3><p class="muted">Procurement details are shown before buyers open a product page.</p></div>
          <div class="card"><h3>One RFQ, many SKUs</h3><p class="muted">Designed for wholesale inquiry behavior instead of retail checkout.</p></div>
        </div>
        <div class="card filters">
          <div class="filter-row">
            <input class="input" data-product-search placeholder="Search rods, reels, lures..." value="${escapeHtml(productFilters.query)}" />
            <select class="select" data-category-filter>
              <option value="all">All categories</option>
              ${categories
                .map(
                  (category) => `<option value="${category.id}" ${productFilters.categoryId === category.id ? "selected" : ""}>${escapeHtml(category.name)}</option>`
                )
                .join("")}
            </select>
          </div>
        </div>
        <div class="product-grid">
          ${products.length ? products.map(renderProductCard).join("") : `<div class="card full"><h3>No products found</h3><p class="muted">Try a broader keyword or category.</p></div>`}
        </div>
      </div>
    </section>
  `;
}

function renderProductDetail(slug) {
  const product = getPublishedProducts().find((item) => item.slug === slug);
  if (!product) {
    return `<section class="section"><div class="container"><h1>Product not found</h1><a class="btn" href="#/products">Back to Products</a></div></section>`;
  }
  const related = getPublishedProducts()
    .filter((item) => item.categoryId === product.categoryId && item.id !== product.id)
    .slice(0, 4);
  return `
    <section class="section">
      <div class="container detail-layout">
        <article>
          ${productArt(product)}
          <p class="eyebrow">${escapeHtml(getCategoryName(product.categoryId))}</p>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="lead muted">${escapeHtml(product.description)}</p>
          <ul class="spec-list">
            <li><strong>Specifications:</strong> ${escapeHtml(product.specs)}</li>
            <li><strong>MOQ:</strong> ${escapeHtml(product.moq)}</li>
            <li><strong>Packaging:</strong> ${escapeHtml(product.packaging)}</li>
            <li><strong>OEM options:</strong> ${escapeHtml(product.oem)}</li>
            <li><strong>Buyer checklist:</strong> Share target price, market, packaging type, barcode needs and expected delivery window.</li>
          </ul>
          <h2>Related products</h2>
          <div class="product-grid">${related.map(renderProductCard).join("") || `<p class="muted">No related products yet.</p>`}</div>
        </article>
        <aside class="quote-panel">
          <h2>Request this product</h2>
          <p class="muted">Add it to your inquiry cart, then send target quantity, packaging needs and market details.</p>
          <button class="btn" data-add-product="${product.id}" type="button">Add to RFQ Cart</button>
          <a class="btn secondary" href="#/quote">Go to Quote Cart</a>
          <div class="tag-list" style="margin-top:16px">
            ${product.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
        </aside>
      </div>
    </section>
  `;
}

function renderOem() {
  const content = getContent();
  const steps = [
    "Requirement confirmation",
    "Product and packaging proposal",
    "Sample development",
    "Bulk production",
    "Quality inspection",
    "Shipment support"
  ];
  return `
    <section class="section">
      <div class="container">
        <p class="eyebrow">OEM / ODM service</p>
        <h1>Build private-label fishing tackle programs with a practical supply workflow</h1>
        <p class="lead muted">${escapeHtml(content.oemIntro)}</p>
        ${renderSourcingMatrix()}
        <div class="section-head" style="margin-top:34px">
          <div>
            <p class="eyebrow">Project workflow</p>
            <h2>Clear steps for custom tackle orders</h2>
          </div>
        </div>
        <div class="category-grid">
          ${steps.map((step, index) => `<div class="card"><span class="badge">Step ${index + 1}</span><h3>${escapeHtml(step)}</h3><p class="muted">Clear communication and procurement details keep custom projects moving from idea to shipment.</p></div>`).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderFactory() {
  const content = getContent();
  return `
    <section class="section">
      <div class="container">
        <p class="eyebrow">Factory & quality control</p>
        <h1>Supplier capability for stable wholesale fishing tackle orders</h1>
        <p class="lead muted">${escapeHtml(content.factoryIntro)}</p>
        <div class="process-line">
          <div><strong>Incoming check</strong><span>Materials, components and packing materials</span></div>
          <div><strong>In-process check</strong><span>Appearance, assembly, action and function checks</span></div>
          <div><strong>Final inspection</strong><span>Quantity, packaging, carton marks and buyer requirements</span></div>
          <div><strong>Shipment support</strong><span>Export documents, carton lists and delivery coordination</span></div>
        </div>
        <div class="category-grid">
          <div class="card"><h3>Supply coordination</h3><p class="muted">Coordinate multiple tackle categories through one export-focused workflow.</p></div>
          <div class="card"><h3>Packaging support</h3><p class="muted">Retail cards, color boxes, barcode labels, cartons and private-label artwork support.</p></div>
          <div class="card"><h3>Quality checks</h3><p class="muted">Product appearance, function, packing quantity and carton mark checks before shipment.</p></div>
        </div>
      </div>
    </section>
  `;
}

function renderGuides() {
  return `
    <section class="section">
      <div class="container">
        <p class="eyebrow">Buying guides</p>
        <h1>SEO-ready procurement guides for wholesale fishing tackle buyers</h1>
        <p class="lead muted">Modeled after specialized sourcing content: each guide targets real B2B search intent and can grow into a full landing page.</p>
        <div class="category-grid">
          ${renderSeoGuideList()}
        </div>
      </div>
    </section>
  `;
}

function renderAbout() {
  const content = getContent();
  return `
    <section class="section">
      <div class="container">
        <p class="eyebrow">About us</p>
        <h1>Fishing tackle supply for global wholesale buyers</h1>
        <p class="lead muted">${escapeHtml(content.aboutText)}</p>
        <div class="category-grid">
          <div class="card"><h3>Buyer types</h3><p class="muted">Importers, distributors, retailers, online brands and promotional kit buyers.</p></div>
          <div class="card"><h3>Product scope</h3><p class="muted">Rods, reels, lures, lines, hooks, accessories, boxes and complete fishing combos.</p></div>
          <div class="card"><h3>Cooperation model</h3><p class="muted">Wholesale supply, OEM packaging, ODM product matching and private-label programs.</p></div>
        </div>
      </div>
    </section>
  `;
}

function renderContact() {
  const content = getContent();
  const settings = getSettings();
  return `
    <section class="section">
      <div class="container quote-layout">
        <div>
          <p class="eyebrow">Contact</p>
          <h1>Tell us your target product range</h1>
          <p class="lead muted">${escapeHtml(content.contactText)}</p>
          <div class="card">
            <p><strong>Email:</strong> ${escapeHtml(settings.email)}</p>
            <p><strong>WhatsApp:</strong> ${escapeHtml(settings.whatsapp)}</p>
            <p><strong>Phone:</strong> ${escapeHtml(settings.phone)}</p>
            <p><strong>Address:</strong> ${escapeHtml(settings.address)}</p>
          </div>
        </div>
        <aside class="quote-panel">
          ${renderInquiryForm("general")}
        </aside>
      </div>
    </section>
  `;
}

function renderQuote() {
  const items = getCartProducts();
  return `
    <section class="section">
      <div class="container quote-layout">
        <div>
          <p class="eyebrow">Request quote</p>
          <h1>Submit a multi-product inquiry</h1>
          <div class="quote-panel">
            ${items.length ? items.map(renderCartItem).join("") : `<p class="muted">Your inquiry cart is empty. Add products from the catalog or send a general request.</p>`}
            ${items.length ? `<button class="btn secondary" data-clear-cart type="button">Clear Cart</button>` : `<a class="btn" href="#/products">Browse Products</a>`}
          </div>
        </div>
        <aside class="quote-panel">
          ${renderInquiryForm("quote")}
        </aside>
      </div>
    </section>
  `;
}

function renderCartItem(item) {
  return `
    <div class="cart-item">
      <strong>${escapeHtml(item.product.name)}</strong>
      <span class="muted">${escapeHtml(getCategoryName(item.product.categoryId))} | ${escapeHtml(item.product.moq)}</span>
      <div class="form-row">
        <input class="input" data-cart-quantity="${item.productId}" type="number" min="1" value="${Number(item.quantity || 1)}" aria-label="Quantity" />
        <input class="input" data-cart-note="${item.productId}" value="${escapeHtml(item.note || "")}" placeholder="Quantity or packaging note" aria-label="Note" />
        <button class="btn danger" data-remove-cart-item="${item.productId}" type="button">Remove</button>
      </div>
    </div>
  `;
}

function renderInquiryForm(context) {
  return `
    <form data-inquiry-form="${context}">
      <h2>Buyer information</h2>
      <div class="form-grid">
        <div class="field"><label>Name *</label><input class="input" name="name" required /></div>
        <div class="field"><label>Company</label><input class="input" name="company" /></div>
        <div class="field"><label>Country *</label><input class="input" name="country" required /></div>
        <div class="field"><label>Email *</label><input class="input" name="email" type="email" required /></div>
        <div class="field"><label>WhatsApp / Phone</label><input class="input" name="phone" /></div>
        <div class="field"><label>Buyer Type</label><select class="select" name="buyerType"><option>Importer</option><option>Distributor</option><option>Retailer</option><option>Private Label Brand</option><option>Online Seller</option></select></div>
        <div class="field full"><label>Message *</label><textarea class="textarea" name="message" required placeholder="Tell us target products, quantity, packaging, market and deadline."></textarea></div>
      </div>
      <div class="actions" style="margin-top:16px">
        <button class="btn" type="submit">Submit Request</button>
      </div>
    </form>
  `;
}

function handleClick(event) {
  const addButton = event.target.closest("[data-add-product]");
  if (addButton) {
    addToCart(addButton.dataset.addProduct);
    render();
    return;
  }

  const removeButton = event.target.closest("[data-remove-cart-item]");
  if (removeButton) {
    removeFromCart(removeButton.dataset.removeCartItem);
    render();
    return;
  }

  const clearButton = event.target.closest("[data-clear-cart]");
  if (clearButton) {
    clearCart();
    render();
    return;
  }

  const shortcut = event.target.closest("[data-category-shortcut]");
  if (shortcut) {
    productFilters.categoryId = shortcut.dataset.categoryShortcut;
  }

  handleAdminClick(event);
}

function handleChange(event) {
  if (event.target.matches("[data-product-search]")) {
    productFilters.query = event.target.value;
    render();
    return;
  }
  if (event.target.matches("[data-category-filter]")) {
    productFilters.categoryId = event.target.value;
    render();
    return;
  }
  if (event.target.matches("[data-cart-quantity]")) {
    updateCartItem(event.target.dataset.cartQuantity, { quantity: Math.max(1, Number(event.target.value || 1)) });
    render();
    return;
  }
  if (event.target.matches("[data-cart-note]")) {
    updateCartItem(event.target.dataset.cartNote, { note: event.target.value });
    return;
  }
}

function handleSubmit(event) {
  if (event.target.matches("[data-inquiry-form]")) {
    handleInquirySubmit(event);
    return;
  }
  handleAdminSubmit(event);
}

function handleInquirySubmit(event) {
  event.preventDefault();
  const form = event.target;
  const data = Object.fromEntries(new FormData(form).entries());
  const required = ["name", "country", "email", "message"];
  const missing = required.filter((field) => !String(data[field] || "").trim());
  if (missing.length) {
    form.insertAdjacentHTML("afterbegin", `<div class="error">Please complete: ${missing.join(", ")}</div>`);
    return;
  }
  const selectedProducts = getCartProducts().map((item) => ({
    productId: item.productId,
    name: item.product.name,
    category: getCategoryName(item.product.categoryId),
    quantity: item.quantity,
    note: item.note
  }));
  const inquiry = createInquiry({ ...data, selectedProducts });
  clearCart();
  form.outerHTML = `<div class="notice"><strong>${escapeHtml(inquiry.number)} received.</strong><br />Thank you. Our team will contact you by email or WhatsApp.</div>`;
}

function renderAdmin() {
  if (!isAdminLoggedIn()) {
    return `
      <div class="admin-shell">
        <div class="container section">
          <div class="quote-panel" style="max-width:460px;margin:0 auto">
            <h1>Admin Login</h1>
            <p class="muted">Default password: admin123</p>
            <form data-admin-login>
              <div class="field"><label>Password</label><input class="input" name="password" type="password" required /></div>
              <div class="actions" style="margin-top:16px"><button class="btn" type="submit">Login</button><a class="btn secondary" href="#/">Back to Site</a></div>
            </form>
          </div>
        </div>
      </div>
    `;
  }

  const views = {
    dashboard: renderAdminDashboard,
    products: renderAdminProducts,
    categories: renderAdminCategories,
    inquiries: renderAdminInquiries,
    content: renderAdminContent,
    settings: renderAdminSettings
  };
  const body = (views[adminTab] || renderAdminDashboard)();
  return `
    <div class="admin-shell">
      <header class="admin-header">
        <div class="container">
          <div class="section-head" style="margin:0">
            <div>
              <p class="eyebrow">Management console</p>
              <h1 style="margin-bottom:0">Fishing Tackle Site Admin</h1>
            </div>
            <div class="actions"><a class="btn ghost" href="#/">View Site</a><button class="btn secondary" data-admin-logout type="button">Logout</button></div>
          </div>
        </div>
      </header>
      <div class="container section tight">
        <div class="admin-tabs">
          ${["dashboard", "products", "categories", "inquiries", "content", "settings"]
            .map((tab) => `<button class="btn admin-tab ${adminTab === tab ? "active" : ""}" data-admin-tab="${tab}" type="button">${tab[0].toUpperCase() + tab.slice(1)}</button>`)
            .join("")}
        </div>
        ${body}
      </div>
    </div>
  `;
}

function renderAdminDashboard() {
  const products = getProducts();
  const categories = getCategories();
  const inquiries = getInquiries();
  const newInquiries = inquiries.filter((inquiry) => inquiry.status === "New");
  return `
    <div class="admin-grid">
      <div class="stat"><span class="muted">Products</span><strong>${products.length}</strong></div>
      <div class="stat"><span class="muted">Categories</span><strong>${categories.length}</strong></div>
      <div class="stat"><span class="muted">New RFQs</span><strong>${newInquiries.length}</strong></div>
      <div class="stat"><span class="muted">All RFQs</span><strong>${inquiries.length}</strong></div>
      <div class="stat"><span class="muted">Featured</span><strong>${products.filter((product) => product.featured).length}</strong></div>
    </div>
    <div class="admin-panel" style="margin-top:20px">
      <h2>Recent inquiries</h2>
      ${inquiries.slice(0, 5).map((inquiry) => `<div class="admin-row"><strong>${escapeHtml(inquiry.number)} - ${escapeHtml(inquiry.name)}</strong><span class="muted">${escapeHtml(inquiry.country)} | ${escapeHtml(inquiry.email)} | ${escapeHtml(inquiry.status)}</span></div>`).join("") || `<p class="muted">No inquiries yet.</p>`}
    </div>
  `;
}

function renderAdminProducts() {
  const products = getProducts();
  const categories = getCategories();
  const current = products.find((product) => product.id === editingProductId) || {};
  return `
    <div class="admin-layout">
      <div class="admin-panel">
        <h2>Products</h2>
        <table class="table">
          <thead><tr><th>Name</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${products.map((product) => `<tr><td>${escapeHtml(product.name)}</td><td>${escapeHtml(getCategoryName(product.categoryId))}</td><td>${product.published ? "Published" : "Draft"}</td><td><button class="btn secondary" data-edit-product="${product.id}" type="button">Edit</button> <button class="btn danger" data-delete-product="${product.id}" type="button">Delete</button></td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="admin-panel">
        <h2>${current.id ? "Edit Product" : "New Product"}</h2>
        <form data-product-form>
          <input type="hidden" name="id" value="${escapeHtml(current.id || "")}" />
          <div class="form-grid">
            ${adminInput("Name", "name", current.name, true)}
            ${adminInput("Slug", "slug", current.slug || slugify(current.name || ""), false)}
            <div class="field"><label>Category</label><select class="select" name="categoryId">${categories.map((category) => `<option value="${category.id}" ${current.categoryId === category.id ? "selected" : ""}>${escapeHtml(category.name)}</option>`).join("")}</select></div>
            ${adminInput("Image Token", "image", current.image || "lure", true)}
            ${adminTextarea("Short Description", "shortDescription", current.shortDescription, true)}
            ${adminTextarea("Full Description", "description", current.description, true)}
            ${adminTextarea("Specs", "specs", current.specs, true)}
            ${adminInput("MOQ", "moq", current.moq, true)}
            ${adminTextarea("Packaging", "packaging", current.packaging, true)}
            ${adminTextarea("OEM Options", "oem", current.oem, true)}
            ${adminInput("Tags", "tags", Array.isArray(current.tags) ? current.tags.join(", ") : current.tags || "", false)}
            ${adminInput("SEO Title", "seoTitle", current.seoTitle, false)}
            ${adminTextarea("SEO Description", "seoDescription", current.seoDescription, false)}
            ${adminCheckbox("Featured", "featured", current.featured)}
            ${adminCheckbox("New Arrival", "newArrival", current.newArrival)}
            ${adminCheckbox("Published", "published", current.published ?? true)}
          </div>
          <div class="actions" style="margin-top:16px"><button class="btn" type="submit">Save Product</button><button class="btn secondary" data-new-product type="button">New</button></div>
        </form>
      </div>
    </div>
  `;
}

function renderAdminCategories() {
  const categories = getCategories();
  const current = categories.find((category) => category.id === editingCategoryId) || {};
  return `
    <div class="admin-layout">
      <div class="admin-panel">
        <h2>Categories</h2>
        ${categories.map((category) => `<div class="admin-row"><strong>${escapeHtml(category.name)}</strong><span class="muted">${escapeHtml(category.description)}</span><div class="actions"><button class="btn secondary" data-edit-category="${category.id}" type="button">Edit</button><button class="btn danger" data-delete-category="${category.id}" type="button">Delete</button></div></div>`).join("")}
      </div>
      <div class="admin-panel">
        <h2>${current.id ? "Edit Category" : "New Category"}</h2>
        <form data-category-form>
          <input type="hidden" name="id" value="${escapeHtml(current.id || "")}" />
          <div class="form-grid">
            ${adminInput("Name", "name", current.name, true)}
            ${adminInput("Slug", "slug", current.slug || slugify(current.name || ""), false)}
            ${adminTextarea("Description", "description", current.description, true)}
            ${adminInput("Sort Order", "sortOrder", current.sortOrder || "", true, "number")}
            ${adminInput("Image Token", "image", current.image || "box", true)}
            ${adminCheckbox("Published", "published", current.published ?? true)}
          </div>
          <div class="actions" style="margin-top:16px"><button class="btn" type="submit">Save Category</button><button class="btn secondary" data-new-category type="button">New</button></div>
        </form>
      </div>
    </div>
  `;
}

function renderAdminInquiries() {
  const inquiries = getInquiries();
  return `
    <div class="admin-panel">
      <h2>Inquiries</h2>
      ${inquiries.map((inquiry) => `
        <div class="inquiry-item">
          <div class="section-head" style="margin:0">
            <div><strong>${escapeHtml(inquiry.number)} - ${escapeHtml(inquiry.name)}</strong><p class="muted">${escapeHtml(inquiry.company || "No company")} | ${escapeHtml(inquiry.country)} | ${escapeHtml(inquiry.email)} | ${escapeHtml(inquiry.phone || "")}</p></div>
            <select class="select" data-inquiry-status="${inquiry.id}" style="max-width:180px">
              ${["New", "Contacted", "Quoted", "Sample Sent", "Won", "Lost"].map((status) => `<option ${inquiry.status === status ? "selected" : ""}>${status}</option>`).join("")}
            </select>
          </div>
          <p>${escapeHtml(inquiry.message)}</p>
          <div class="tag-list">${(inquiry.selectedProducts || []).map((item) => `<span class="tag">${escapeHtml(item.name)} x ${escapeHtml(item.quantity)}</span>`).join("") || `<span class="tag">General inquiry</span>`}</div>
        </div>
      `).join("") || `<p class="muted">No inquiries yet.</p>`}
    </div>
  `;
}

function renderAdminContent() {
  const content = getContent();
  return `
    <div class="admin-panel">
      <h2>Content</h2>
      <form data-content-form>
        <div class="form-grid">
          ${adminInput("Home Headline", "homeHeadline", content.homeHeadline, true)}
          ${adminTextarea("Home Subcopy", "homeSubcopy", content.homeSubcopy, true)}
          ${adminTextarea("OEM Intro", "oemIntro", content.oemIntro, true)}
          ${adminTextarea("Factory Intro", "factoryIntro", content.factoryIntro, true)}
          ${adminTextarea("About Text", "aboutText", content.aboutText, true)}
          ${adminTextarea("Contact Text", "contactText", content.contactText, true)}
        </div>
        <div class="actions" style="margin-top:16px"><button class="btn" type="submit">Save Content</button></div>
      </form>
    </div>
  `;
}

function renderAdminSettings() {
  const settings = getSettings();
  return `
    <div class="admin-panel">
      <h2>Site Settings</h2>
      <form data-settings-form>
        <div class="form-grid">
          ${adminInput("Company Name", "companyName", settings.companyName, true)}
          ${adminInput("Email", "email", settings.email, true, "email")}
          ${adminInput("WhatsApp", "whatsapp", settings.whatsapp, false)}
          ${adminInput("Phone", "phone", settings.phone, false)}
          ${adminInput("Address", "address", settings.address, false)}
          ${adminInput("Social Links", "socialLinks", settings.socialLinks, false)}
          ${adminInput("Default SEO Title", "defaultSeoTitle", settings.defaultSeoTitle, false)}
          ${adminTextarea("Default SEO Description", "defaultSeoDescription", settings.defaultSeoDescription, false)}
        </div>
        <div class="actions" style="margin-top:16px"><button class="btn" type="submit">Save Settings</button></div>
      </form>
    </div>
  `;
}

function adminInput(label, name, value = "", required = false, type = "text") {
  return `<div class="field"><label>${label}${required ? " *" : ""}</label><input class="input" name="${name}" type="${type}" value="${escapeHtml(value || "")}" ${required ? "required" : ""} /></div>`;
}

function adminTextarea(label, name, value = "", required = false) {
  return `<div class="field full"><label>${label}${required ? " *" : ""}</label><textarea class="textarea" name="${name}" ${required ? "required" : ""}>${escapeHtml(value || "")}</textarea></div>`;
}

function adminCheckbox(label, name, checked = false) {
  return `<div class="field"><label><input name="${name}" type="checkbox" ${checked ? "checked" : ""} /> ${label}</label></div>`;
}

function handleAdminClick(event) {
  const tab = event.target.closest("[data-admin-tab]");
  if (tab) {
    adminTab = tab.dataset.adminTab;
    render();
    return;
  }
  if (event.target.closest("[data-admin-logout]")) {
    logoutAdmin();
    render();
    return;
  }
  const editProduct = event.target.closest("[data-edit-product]");
  if (editProduct) {
    editingProductId = editProduct.dataset.editProduct;
    render();
    return;
  }
  if (event.target.closest("[data-new-product]")) {
    editingProductId = null;
    render();
    return;
  }
  const deleteProductButton = event.target.closest("[data-delete-product]");
  if (deleteProductButton) {
    deleteProduct(deleteProductButton.dataset.deleteProduct);
    if (editingProductId === deleteProductButton.dataset.deleteProduct) editingProductId = null;
    render();
    return;
  }
  const editCategory = event.target.closest("[data-edit-category]");
  if (editCategory) {
    editingCategoryId = editCategory.dataset.editCategory;
    render();
    return;
  }
  if (event.target.closest("[data-new-category]")) {
    editingCategoryId = null;
    render();
    return;
  }
  const deleteCategoryButton = event.target.closest("[data-delete-category]");
  if (deleteCategoryButton) {
    deleteCategory(deleteCategoryButton.dataset.deleteCategory);
    if (editingCategoryId === deleteCategoryButton.dataset.deleteCategory) editingCategoryId = null;
    render();
  }
}

function handleAdminSubmit(event) {
  if (event.target.matches("[data-admin-login]")) {
    event.preventDefault();
    const password = new FormData(event.target).get("password");
    if (loginAdmin(password)) {
      adminTab = "dashboard";
      render();
    } else {
      event.target.insertAdjacentHTML("afterbegin", `<div class="error">Invalid password.</div>`);
    }
    return;
  }
  if (event.target.matches("[data-product-form]")) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    const product = {
      ...data,
      slug: data.slug || slugify(data.name),
      featured: Boolean(data.featured),
      newArrival: Boolean(data.newArrival),
      published: Boolean(data.published)
    };
    editingProductId = upsertProduct(product).id;
    render();
    return;
  }
  if (event.target.matches("[data-category-form]")) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    editingCategoryId = upsertCategory({
      ...data,
      slug: data.slug || slugify(data.name),
      published: Boolean(data.published)
    }).id;
    render();
    return;
  }
  if (event.target.matches("[data-content-form]")) {
    event.preventDefault();
    saveContent(Object.fromEntries(new FormData(event.target).entries()));
    render();
    return;
  }
  if (event.target.matches("[data-settings-form]")) {
    event.preventDefault();
    saveSettings(Object.fromEntries(new FormData(event.target).entries()));
    render();
  }
}

document.addEventListener("change", (event) => {
  const status = event.target.closest("[data-inquiry-status]");
  if (status) {
    updateInquiryStatus(status.dataset.inquiryStatus, status.value);
    render();
  }
});
