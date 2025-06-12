# B2B Fishing Tackle International Site Design

## Goal

Rebuild the current demo-style fishing tackle site into a standard English B2B international website that can support Google indexing, supplier credibility, and inquiry conversion for importers, distributors, retailers, private-label brands, and online sellers.

## Current Context

The existing live site at `https://fishing-tackle-international-site-8.vercel.app` is a single-page JavaScript application using hash routes such as `#/products`. It has a useful B2B direction, including product categories, product detail content, OEM messaging, RFQ cart behavior, and an admin demo. The main gaps are production readiness and acquisition readiness:

- URLs are not ideal for SEO because important pages are hash routes.
- `robots.txt` and `sitemap.xml` are missing.
- Product and inquiry data live in browser `localStorage`.
- The admin password is exposed in front-end code and is only suitable for demos.
- Brand, email, phone, and address are temporary demo values that should be centralized for replacement.
- Product visuals are symbolic tokens rather than real product/factory/packaging imagery.
- Page content needs stronger buyer segmentation, trust signals, procurement keywords, and repeated RFQ paths.

The local workspace currently contains an empty Git repository, so this project should be rebuilt locally as a maintainable site rather than patched in place from an existing source tree.

## Scope

This phase is the "standard international site" version. It focuses on SEO-friendly public pages and inquiry conversion, not a complete operational backend.

In scope:

- Rebuild the public site with clean page routes.
- Add structured product, category, guide, and site configuration data.
- Create SEO metadata for all key pages.
- Add `robots.txt` and `sitemap.xml`.
- Add B2B RFQ and WhatsApp conversion paths.
- Keep an RFQ cart in browser storage for multi-product inquiry behavior.
- Add a lightweight inquiry handler with an explicit integration boundary for future email/database delivery.
- Keep all company/contact values centralized for easy replacement.

Out of scope for this phase:

- Secure admin authentication.
- Database-backed product management.
- CRM integration.
- Payment checkout.
- Real buyer account login.
- Automated catalog PDF generation.

## Target Buyers

The site should speak to five buyer groups:

1. Importers and distributors who need complete category coverage, MOQ clarity, and stable supply.
2. Private-label brands who need logo, color, packaging, barcode, and product customization.
3. Retail chains and supermarkets who need retail-ready kits, packaging compliance, and predictable price bands.
4. Online sellers who need small-to-mid MOQ, bundle ideas, packaging support, and fast RFQ response.
5. Fishing brands who care about quality stability, product differentiation, and repeatable sourcing workflows.

## Information Architecture

The site should use real paths instead of hash routes:

- `/`
- `/products`
- `/products/fishing-rods`
- `/products/fishing-reels`
- `/products/fishing-lures`
- `/products/fishing-lines`
- `/products/fishing-hooks`
- `/products/terminal-tackle`
- `/products/tackle-boxes`
- `/products/fishing-accessories`
- `/products/fishing-combos`
- `/products/[category-slug]/[product-slug]`
- `/oem-odm`
- `/factory-quality-control`
- `/guides`
- `/guides/[guide-slug]`
- `/request-quote`
- `/contact`
- `/about`

The navigation should prioritize procurement actions:

- Products
- OEM/ODM
- Factory & QC
- Guides
- About
- Contact
- Request Quote

The primary CTA should be "Request Quote". The secondary CTA should be "Contact on WhatsApp" or "Download Catalog" where appropriate.

## Page Design

### Home Page

The home page should immediately communicate that this is a B2B fishing tackle supplier, not a retail store.

Required sections:

- Hero: "OEM, Wholesale & Private Label Fishing Tackle Supplier" with RFQ and catalog CTAs.
- Buyer fit strip: importers, distributors, retail chains, private-label brands, online sellers.
- Product category grid with 9 categories.
- Sourcing programs: private label, bulk wholesale, retail combo development.
- Featured products with MOQ and OEM support visible on cards.
- Factory and quality confidence section.
- OEM packaging support section.
- Procurement guide teaser section.
- Final RFQ band.

### Product Listing Page

The product listing page should support quick scanning:

- Search/filter by category.
- Product cards with category, MOQ, packaging, OEM options, and RFQ action.
- Clear intro copy around wholesale and OEM purchasing.

### Category Landing Pages

Each category page should target a procurement keyword and provide enough text for SEO:

- Category-specific H1, for example "Wholesale Fishing Rods for OEM and Private Label Buyers".
- Buyer use cases.
- MOQ and packaging expectations.
- Related products.
- RFQ CTA.
- Short FAQ specific to that category.

### Product Detail Pages

Each product detail page should focus on B2B decision-making:

- Product overview.
- Specifications.
- MOQ.
- Packaging options.
- OEM/private-label options.
- Target buyer or use case.
- Buyer checklist.
- Add to RFQ.
- Related products.
- Product structured data.

### OEM/ODM Page

The OEM/ODM page should explain custom project handling:

- Custom logo and color support.
- Packaging and barcode support.
- Sampling and confirmation flow.
- Production and quality inspection.
- Shipment support.
- Project checklist CTA.

### Factory & Quality Control Page

This page should build trust without overclaiming:

- Supply coordination capability.
- Incoming inspection.
- In-process checks.
- Final inspection.
- Packaging and carton mark checks.
- Export documentation support.
- Temporary visual panels for factory, packaging, and QC content, with clear asset locations for future real photos.

### Guides

The guide index and guide detail pages should support SEO and lead capture. Initial guides:

- How to Choose a Fishing Tackle Supplier in China
- OEM Fishing Lure Buying Guide
- Wholesale Fishing Rod Sourcing Checklist
- Private Label Fishing Tackle Packaging Guide
- MOQ Guide for Fishing Tackle Importers
- How to Build a Beginner Fishing Combo Kit for Retail

Each guide should include a relevant CTA to request a quote or send sourcing requirements.

### Request Quote

The RFQ page should support both cart-based and general inquiry behavior:

- Show selected products from the quote cart.
- Allow quantity and packaging notes per product.
- Include buyer form fields:
  - Name
  - Company
  - Country
  - Email
  - WhatsApp / Phone
  - Buyer Type
  - Target Products
  - Estimated Quantity
  - Packaging Requirement
  - Target Market
  - Message
- Required fields should be limited to name, country, email, buyer type, and message.
- After submission, show a clear confirmation and next-step expectation.

## Data Model

Use static data modules for this phase:

- `siteSettings`: company name, tagline, email, WhatsApp, phone, address, social links, catalog link, default SEO metadata.
- `categories`: id, slug, name, seoTitle, seoDescription, headline, description, buyerFit, moqNote, packagingNote, faqs.
- `products`: id, slug, categorySlug, name, shortDescription, description, specs, moq, packaging, oemOptions, targetBuyers, tags, featured, image, seoTitle, seoDescription.
- `guides`: slug, title, description, keywords, sections, CTA.

The source data should remain easy to edit without touching page logic.

## SEO Requirements

Every public page should have:

- Unique title.
- Unique meta description.
- Canonical-friendly path.
- Human-readable H1.
- Internal links to related pages.

Site-level SEO files:

- `robots.txt` allowing crawling.
- `sitemap.xml` listing all static pages, category pages, product pages, and guide pages.

Structured data:

- Organization schema on the site.
- Product schema on product detail pages.
- Breadcrumb schema where practical.

The site should avoid overusing the same generic keyword. Category and guide pages should target specific procurement terms such as:

- fishing tackle supplier
- fishing tackle manufacturer
- fishing tackle wholesale
- OEM fishing tackle
- private label fishing tackle
- fishing rod manufacturer
- OEM fishing lure supplier
- fishing combo kit wholesale

## Conversion Requirements

The site should make it easy for buyers to act from any page:

- Sticky or prominent "Request Quote" in navigation.
- WhatsApp quick contact button.
- Add-to-RFQ buttons on product cards and detail pages.
- Catalog download CTA, initially pointing to a clearly named static catalog asset path that can be replaced with a real PDF.
- Contact details repeated in footer and contact page.
- RFQ confirmation message after form submission.

For this phase, inquiry submission can be simulated locally or sent to a lightweight endpoint that records intent for later integration. The implementation should clearly isolate this behavior so email/database delivery can be added in a later phase.

## Visual Direction

The visual style should feel like a serious B2B supplier site:

- Practical, procurement-focused layout.
- Dense but scannable product and capability information.
- Restrained palette with marine green, deep ink, white, light gray, and warm amber accents.
- 8px or smaller radii.
- No decorative blob backgrounds.
- No retail checkout language.
- No oversized marketing-only hero that hides product/category access.

Because real photos are not available yet, the initial build may use polished generated asset-style panels. The design should make it obvious where real product, packaging, factory, and QC photos should be swapped in.

## Technical Approach

Use a maintainable static-first app that supports SEO-friendly routes. Next.js is preferred because it can generate real routes, metadata, sitemap, and static pages while keeping future API/backend integration straightforward.

Recommended structure:

- `src/app` for routes.
- `src/data` for categories, products, guides, and site settings.
- `src/components` for layout, product cards, RFQ controls, CTA bands, breadcrumbs, forms, and SEO helpers.
- `src/lib` for cart and inquiry helpers.
- `public` for robots, temporary media assets, and future catalog assets.

The RFQ cart can remain client-side in browser storage for this phase. Public SEO pages should render static content from data modules.

## Testing and Verification

Minimum verification:

- Build passes.
- Home, products, category, product detail, OEM, factory, guides, contact, and RFQ pages render.
- Product add-to-RFQ behavior works.
- Quote form validates required fields.
- Sitemap includes all expected pages.
- Robots file is reachable.
- Mobile and desktop layouts do not overlap.
- Core pages have unique metadata.

## Future Phases

Phase C can add:

- Secure admin login.
- Database-backed products, categories, guides, and inquiries.
- Email notification for RFQs.
- CRM export.
- Catalog PDF generation.
- Real image library and media management.
- Analytics and conversion tracking.
