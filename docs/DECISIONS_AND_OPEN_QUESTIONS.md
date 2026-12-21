# InstaBot — current decisions and open questions

**Last updated:** 17 December 2026  
**Status:** living decision record. This file supersedes the older 3 December bot/Telegram-first plan.

## Confirmed by the user

### Overall direction
- Keep the InstaBot project and its internal admin panel.
- The bot is postponed for later; it is not the current first-phase deliverable.
- The mother and aunt communicate with customers themselves in the existing Instagram Direct.
- The admin is an internal operations and accounting tool, not a public webshop and not a customer chat inbox.
- Both managers need access to the same admin and shared shop records.
- The shop's central product database is a core part of the admin.

### Orders and payments
- After discussing a purchase in Instagram Direct, a manager sends the customer an order form.
- The customer fills in the order details; the submitted order appears in the admin.
- Payment is made manually by bank transfer to shop requisites.
- No online card checkout or payment gateway is required now.
- The customer may indicate that payment was sent, but the manager verifies the funds before confirming payment.
- The manager records dispatch and tracking information in the admin.
- Current delivery carriers for Ukraine: Nova Poshta and Ukrposhta.
- Exact form fields, order statuses, payment/deposit rules, delivery options, customer notifications, refusals and returns remain open.

### Products and stock
- One central shop product catalogue, independent of Instagram or OLX.
- Product selling prices are entered manually in UAH.
- Managers control stock/availability.
- Products may come from AliExpress, Temu and other sources; source-specific extraction feasibility is separate.
- Managers choose which supplier options/variants the shop actually sells.
- Personal OLX listings/sales must never enter shop product, stock, revenue or order accounting.

### OLX
- The mother and aunt each have their own OLX Ukraine account.
- Both accounts contain shop-product listings and personal-item listings.
- Investigate whether both accounts can be connected through the official OLX Partner API.
- Keep the two account owners' access and records distinguishable.
- Shop listings/orders may be linked to the central shop catalogue/accounting.
- Personal listings/sales remain outside shop accounting.

## Current admin structure — working proposal
1. Products
2. Orders
3. OLX (only if official API capabilities and access are confirmed)
4. Settings and reports

This is a proposed navigation structure, not a final screen-by-screen specification.

## Open questions — order form and workflow
- Exact customer form fields: product, selected variant, quantity, recipient name, phone, settlement, carrier, branch/post office, and any required delivery options.
- Can one form contain multiple products?
- Which delivery methods/services should be selectable under Nova Poshta and Ukrposhta?
- Is delivery paid by recipient, prepaid by buyer, or sometimes covered through a deposit?
- What exact deposit amount/rule is used, and when is it refundable or retained?
- What happens when a buyer refuses a parcel and return delivery creates a cost?
- Which statuses are actually needed from submission through acceptance, payment, packing, dispatch, completion, cancellation and return?
- Should the customer receive an email or another confirmation after submitting the form? Do not assume an email address or messaging permission exists.
- Which reports/exports does the mother need for money, and which stock/quantity reports does the aunt need?

## Open questions — manager access and accounting
- What authentication method is easiest and safe for two managers?
- Should the mother and aunt have identical permissions, or should personal OLX account connections be visible/editable only by the owner?
- What accounting periods and export formats are needed?
- How should cash/transfer fees, delivery deposits, refunds and returned parcels be recorded?
- Which event changes stock: accepted order, verified payment, or dispatch? Decide before automating stock changes.

## Open questions — OLX API
- Does OLX approve the intended partner application and required API scopes?
- Can each manager independently OAuth-authorise her own account?
- Can one application hold two separate seller authorisations securely?
- Which listing, image, message, order and notification endpoints are available?
- Are there account-type, category, paid-package, rate-limit or fee restrictions?
- Can shop listings be reliably linked to central product records?
- How will personal listings be explicitly classified and kept outside shop reports?
- If messaging scopes are unavailable, managers will continue messaging in OLX directly; do not promise an admin inbox.

## Confirmed authentication decision — 8 December 2026
- The administrator initially authenticates with email and password; the browser may retain that session so the password does not need to be entered every time.
- A valid saved session alone must never be enough to enter the admin panel: Passkey confirmation is required whenever the administrator opens/enters the admin panel.
- Once inside, moving between admin sections should not trigger a new password or Passkey prompt on every internal navigation. Exact re-lock conditions need technical design and testing.
- If a phone/Passkey device is lost, the owner can revoke the lost credential/session and restore access by enrolling a replacement Passkey through a controlled recovery process.
- Support multiple Passkeys where technically supported, for backup convenience.
- Google Password Manager may store/sync Passkeys; this does not mean Google Login or Google OAuth is used.
- No Telegram factor, KeePass requirement, or invitation/secret registration code.
- Detailed acceptance criteria and current Supabase limitations are recorded in [ADMIN_AUTHENTICATION.md](requirements/ADMIN_AUTHENTICATION.md).

## Guardrails
- No customer-facing bot in the current phase.
- No automated Instagram Direct messaging or comment-to-DM.
- Do not build an Instagram inbox in the admin now.
- No payment gateway/card checkout.
- No public webshop by default.
- Do not count personal OLX sales as shop sales.
- Do not assume API availability before official documentation/approval checks.
- Never mark payment received based only on a customer statement.
- Do not silently convert assistant proposals into user-approved requirements.
- Keep InstaBot separate from MadStore.

## Superseded legacy direction
The earlier 3 December plan included comment-to-Direct automation, bot-led customer conversations, bot handoff/pause-resume, Telegram product management and automated restock messaging. Those items are postponed and are not current first-phase requirements. Their old implementation notes should not guide new work unless the user explicitly reopens that scope.


## Current continuation point — 8 December 2026, 22:20 UTC

The active work remains the internal Products register. The next session should resume in this order:

1. **Think through a lightweight visual AliExpress parser** as an investigation proposal: one product URL; render/inspect the visible UK storefront regardless of the administrator's physical location; use accessible visible text and imagery (including generated AliExpress content if present); translate useful information into Ukrainian; do not collect prices/discounts; do not automatically extract variants; do not bypass access controls, CAPTCHA or anti-bot restrictions.
2. Discuss and agree the product card's information blocks, order, and add/edit interaction. Product variants/options are entered manually; exact editor design remains open.
3. Inspect the current Preview application and current product schema/RLS. Existing inspected product tables had RLS enabled but no policies; do not expose browser CRUD until a safe manager-access design is in place.
4. Implement only the agreed Products scope in `feature/admin-foundation`, then verify the actual Preview result.
5. Move to another admin section only after Products is working and the next scope is agreed.

**Important:** the visual-parser idea is a proposal to investigate, not approval to build a full scraper or to start coding it immediately. Do not work on authentication/Passkey now; that is deferred to the final Production/account-creation stage. Do not touch Production. No application code, Supabase schema/settings, credentials or deployment were changed in this planning update.

## Confirmed product variant structure — 9 December 2026

The user approved this as a mandatory Products requirement:
- Variants are hierarchical, not a flat list of every possible combination.
- Colour is the primary level; each colour has its own block.
- Sizes, when applicable, are nested inside the relevant colour block.
- Different colours may have different size sets and different stock quantities.
- Colour-only products have no size selector; size-only products have a standalone size group and no colour level.
- Stock/availability is recorded at the lowest actual level: colour when there are no sizes, or size within colour when sizes exist; for size-only products, at the size level.
- Price is entered manually; it may be overridden at an actual variant level when needed.
- Never generate or display theoretical/nonexistent colour-size combinations or separate flat rows/cards for every combination.
- Variant data is entered manually; the lightweight supplier parser does not create variants.

This decision must be reflected consistently in the data model, product create/edit interface and product stock display. It supersedes earlier generic wording about selecting and managing a flat list of sellable combinations.


## Confirmed clarification — why supplier-page assistance matters (9 December 2026)

The user clarified that the core problem is repeated loss of product information: managers add products without recording their characteristics, then later have to reopen AliExpress and search again whenever someone asks about a specific feature. The goal of supplier-page assistance is to capture useful product facts at the moment a product is added and save them in the InstaBot product record, so managers can answer later questions from the stored record without returning to the supplier page.

Capture should consider the visible AliExpress AI overview, relevant page text and product images/visual information, then prepare structured Ukrainian product information for manager review. Text and images may both need to be passed to the AI model. Do not collect supplier prices, discounts or sales counts for this purpose; selling prices are entered manually. Do not generate variants; the approved hierarchical colour/size structure remains manual.

This confirms the business requirement and reason for investigating assistance, but does not select or approve a specific parser provider, Make scenario, paid plan or AI model. The earlier suggestion to remove the parser from the first version is withdrawn: the need to save product characteristics at intake remains important. The technical route must be chosen to minimise manual work and avoid unnecessary complexity/cost.


## Confirmed addition — extract information printed on product images (9 December 2026)

Product-image analysis must include reading text and numbers printed directly on product photos and infographics (OCR/vision), not just describing what the images depict. Relevant examples include dimensions, measurement diagrams, size charts, material labels, package contents and feature annotations. The system should examine all relevant available product images, combine image-derived facts with the supplier AI overview and page text, identify conflicts and uncertainty, and save useful facts in the structured product record. This does not change the decision that product variants are entered manually and follow the hierarchical colour/size structure.


## Confirmed clarification — product photos and stock by colour (9 December 2026)

The user clarified that the Products grid should stay visually compact: normally one representative photo per product card. Additional variant photos are associated with distinct colour options, not added as a large gallery of every supplier image. When a product card is expanded, show separate visual colour blocks with the relevant colour photo and that colour's physical stock and expected incoming quantity. Colours can be ordered in separate purchases/deliveries, so their incoming quantities must be tracked independently. Where sizes exist, sizes remain nested under their colour and stock quantities are tracked at the lowest actual level (colour when no sizes; size within colour when sizes exist; size for size-only products). Receiving a delivery updates the matching level, moving received quantity from expected to physical stock. The compact card may show an overall stock summary; detailed variant stock belongs in the expanded view.

### Expanded-card selector behaviour — confirmed clarification (9 December 2026)

Correction to the previous description of the expanded product card: it must not show all colours as simultaneous stock blocks. Instead, show one selected colour at a time using a familiar variant selector like the one used when choosing a product for an order. The card opens with one colour selected and displays that colour's photo plus its physical and expected quantities. A colour selector lets the manager switch to another colour; the photo and quantities update in place. If the selected colour has sizes, show a nested size selector and display stock for the selected colour/size only. Size-only products use only a size selector; products without variants show product-level stock. Do not show all unselected variant quantities in the normal expanded-card view. The exact selector styling is a UI detail.


This does not require a customer-facing photo gallery, sending photos through Instagram Direct, or deciding photo download/share behaviour. The user explicitly left photo sharing/download handling for later discussion. The multiple supplier images used for factual/OCR analysis during product intake are separate from the smaller set of photos displayed in the admin product card.


## Database implementation — hierarchical variants and stock (9 December 2026)

Applied additive migration `20261209103237_add_hierarchical_product_variants_and_stock` to the InstaBot Supabase project and committed the matching SQL file to `feature/admin-foundation`.

The schema now has product-level physical/expected stock columns for non-variant products, `product_colors` rows with colour images and colour-level quantities, and `product_sizes` rows that can be standalone or nested under a colour. Physical and expected quantities are stored at the actual leaf level used by the product's variant structure. Existing generic `product_variants` and product/order relationships were left intact. Tables are RLS-enabled and no browser CRUD access was granted; safe shared-manager policies remain a prerequisite before the UI connects to the database.

Expected quantities are currently simple aggregate values at each level. Whether to add individual incoming-delivery records remains open.

## Confirmed supplier receipt interaction — 9 December 2026

The user clarified that expected supplier stock needs a practical **Получено** action, not merely a displayed expected-quantity field. At the selected product/colour/size stock level, confirming receipt transfers the quantity from expected to physical stock automatically (increase physical; decrease expected by the same amount). The manager must be able to receive the full remaining amount with one action or enter a partial amount when only part of the delivery has arrived. Example: physical 3 and expected 5 becomes physical 8 / expected 0 when all five arrive; if three arrive, it becomes physical 6 / expected 2. Apply the action only to the currently selected stock level and prevent receiving more than the expected quantity.

This is supplier delivery receipt within Products, not customer order processing or sales stock deduction. Separate incoming-delivery records, shipment dates and tracking are not required for the first implementation; whether they are useful can be decided later. The current aggregate expected quantity model remains suitable for this initial receipt action, including partial receipt.

## Confirmed UI principle — variants only when needed (9 December 2026)

The user clarified that most current products are simple items such as toys, and variants are uncommon. The system must retain support for future colour/size products, but must not make variant management visible by default.

A product with no configured variants should show a simple product card and product-level stock only. Size controls appear only if sizes are added; colour controls appear only if colours are added; sizes nested under a colour appear only for colours that actually have sizes. No empty selectors, placeholder variant sections or variant-specific stock/receipt controls should be shown on simple products. This progressive disclosure keeps the common workflow uncluttered while preserving the full hierarchical variant model for future use.

## Supplier parser scope clarification — 9 December 2026

**Confirmed:** build a focused visual assistant for extracting useful product characteristics, not a full Scrape.ly replacement. The desired facts are materials/composition, dimensions and measurements, weight when available, size charts, package contents, properties/functions, technical characteristics, care/use instructions, and other concrete facts useful for customer questions. It should inspect the rendered supplier page and relevant product images/infographics, then use Gemini Vision or an approved vision model to structure the findings in Ukrainian for manager review.

**Explicitly excluded:** supplier prices/discounts/coupons/sales counts/seller ratings/stock; marketing copy; automatic SKU or variant extraction; warehouse/order/inventory workflows; and reproducing Scrape.ly's full output. Variants continue to be entered manually.

**Technical direction:** investigate a self-managed visual browser (e.g. Playwright) plus Gemini Vision. The target is high coverage of the limited useful fact set, not identical output to Scrape.ly. Do not promise 100% extraction before real-page testing. Do not bypass CAPTCHA or other access restrictions; report blocked access and preserve any already captured facts. AliExpress and Temu must be evaluated separately. Actual model availability, free quota, costs and feasibility remain open; no paid service is approved.

## Parser implementation placement — 9 December 2026

**Confirmed:** integrate supplier URL capture and visual fact extraction directly into the existing Products add/edit form on the current `feature/admin-foundation` Preview branch. Do not create a separate demo or standalone parser application. Saving the product must persist the extracted facts alongside the product record. Preview is where this is developed and tested; Production is not changed during this work.


## Product editor content hierarchy and repeatable supplier sources — confirmed 9 December 2026

The editor uses one coherent product-information hierarchy: manager-maintained product name and manual UAH selling price; a product description that may be supplier-captured and manager-edited; and factual characteristics that the parser may extract and the manager may edit, delete or add manually. These are all parts of the same product record. Do not add a redundant separate "buyer information" category. Parsed facts must become editable saved content, not remain only as an opaque result display.

A single product may have multiple supplier sellers and URLs, including several AliExpress sellers and/or Temu. The editor needs a repeatable source list with an **Add source / Додати джерело** action; each entry has its own source/platform and URL and can be opened/parsed independently. All source entries remain attached to the same internal product. Parser findings from another seller must not silently overwrite manager-approved description or facts, especially where sources conflict. No seller scoring or automatic purchase workflow is implied.


## Correction: one supplier platform per product — confirmed 9 December 2026

The earlier clarification suggesting mixed AliExpress and Temu links in one product record was incorrect and is superseded. Each product record belongs to **either AliExpress or Temu**, never both. It may contain multiple seller/product URLs, but all links in that record must belong to its one selected platform. **Add source / Додати джерело** adds another seller URL on the same platform. If the same item is separately sourced through the other platform, maintain a separate product record.

Temu needs its own source-specific parser adapter, with the same approved extraction scope and shared editable product-information result structure as AliExpress. Temu feasibility, terms and permitted access must be checked separately; do not bypass restrictions or mark it implemented before real testing.

## Product source badge and Temu API investigation — 9 December 2026

**Confirmed UI requirement:** every compact product card in the Products grid shows a small AliExpress or Temu badge, sourced from the product's single selected platform. One product record still cannot mix platforms.

**Research findings:** Temu has an official EU Open Platform endpoint covering the UK. Its documented Product API is aimed at seller-store product management, not arbitrary consumer product lookup by URL. A separate Research API exists but requires an approved research project and issued credentials. Temu consumer Terms of Use restrict automated crawling/scraping and commercial use without permission.

**Next:** investigate eligibility and permissions for an official route that can retrieve facts from supplier product pages. Do not assume seller APIs provide this capability; do not implement scraping or bypasses without a permitted access basis. Temu parser remains a required priority, with implementation method pending this investigation.

## Temu parser route — official API findings and current implementation (9 December 2026)

Official API check:
- EU Open Platform endpoint covers the UK, but merchant Product APIs manage the authorized seller's own Temu shop, not arbitrary consumer product URLs.
- `temu.research.mall.goods.query` is an approved-research API query by mall name/country/page, returning basic catalogue metadata. It is not a detailed product-page API and the separate DSA Data Access Portal route is restricted to its approved research purpose and excludes commercial product/service development. Temu's public docs do not establish whether the Partner Platform Research API has a distinct commercial permission path; written confirmation is required.
- Affiliate tools provide tracking links and promotional content; no official affiliate API for arbitrary product specifications was identified.
- Temu consumer terms prohibit automated crawling/scraping and commercial use of Temu service information without prior permission.

Current implementation direction:
- Keep AliExpress automated browser parser separate.
- Temu uses an authenticated Gemini analysis route for supplier-provided product images/infographics and seller-provided text, uploaded by the manager. The Temu URL is stored only as source reference.
- Do not upload Temu page content for commercial reuse unless permission is granted. Use seller-sent spec sheets/media or the manager's own photos and measurements.
- Automatic Temu URL extraction requires written Temu permission or an officially approved API scope. No undocumented API, reverse-engineered endpoints, bypasses or paid scraper.

## Supplier parser: physical dimensions versus selectable variants — 9 December 2026

**Confirmed clarification**
- The manager enters the original supplier product URL; the parser does not need to extract or repeat that URL.
- No product-gallery photographs need to be downloaded, stored or returned as product assets. Supplier images/infographics may only be considered as transient visual/OCR inputs when needed to read factual information and when access is permitted.
- Physical dimensions (length, width, height, diameter, etc.) are ordinary product characteristics and should be extracted when available.
- Selectable size options (S/M/L/XL, shoe/clothing sizes, etc.) and colours are shop variants. The manager adds these manually; the parser must not generate their values or combinations.

**Open question**
- Determine whether/how source colour images or colour-specific links can be associated with manually created colour selectors. Keep this separate from physical dimensions and do not assume automatic variant creation.

## Future possibility — parser-assisted variant selection (9 December 2026)

The user suggested a possible later improvement, not approved for the current version: if a reliable and permitted parser can detect source variant options, the editor could preselect the detected colours and selectable sizes and let the manager deselect those the shop will not sell before saving.

This remains an investigation item only. Current behaviour stays manual variant entry. Do not implement automatic variant creation until AliExpress and Temu access and the accuracy of option/combination extraction have been verified separately. No assumption that either platform will provide the necessary data.
## Temu automated access request — clarified intent and open technical checks (9 December 2026)

**Confirmed intent:** request permission for our own narrowly scoped Playwright browser scraper to access individual public Temu product pages. We are not asking Temu for API credentials, seller tools, an official integration, or data delivery through Temu APIs. The administrator supplies one URL; our server opens that page and extracts only the approved factual product fields for human review in the private admin.

**Confirmed business context:** the shop is operated in Ukraine by a Ukrainian sole proprietor (ФОП). Sourcing for the shop, supply to Ukraine, resale, business operations and taxes are in Ukraine. The developer lives in the UK and helps the family business with software development. Be transparent about both facts; do not describe the shop as UK-based or conceal the developer's location. Ukrainian business documentation may be provided if Temu requests verification and the owner agrees.

**Confirmed hosting facts:** we do not own a physical server or independently assign its IP. GitHub is used for source control, Vercel for app/server-side execution, and Supabase for database services. The Temu-visible source IP is the outbound IP of the actual browser execution environment. Supabase database IPs are not the browser's Temu egress IP.

**Request Temu to clarify:** permission for this limited automated access and commercial use; approved scraper identification method (e.g. User-Agent); whether source-IP registration/allowlisting is required; acceptable hosting arrangements; rate limits and other technical restrictions.

**Open investigation:** whether Playwright can run within the current Vercel runtime and plan, whether a stable/allowlistable Vercel egress IP is supported for this project, and what free-tier limits or paid costs apply. Playwright itself is open source; hosted browser execution, static egress IPs or third-party browser hosting may still cost money. Do not assume any capability, plan entitlement or price without checking current documentation and our project configuration.

**Guardrails:** no API framing, no scraping before written permission, no CAPTCHA/anti-bot bypass, no bulk crawl, no paid provider/plan without approval, and no Production changes. Temu has not been contacted; draft remains unsent.

## Project rename — decision pending (9 December 2026)

The user no longer wants the current project/product name and requested that it be changed throughout the project. The replacement name has not yet been selected. Do not invent a name or rename repository, Vercel project, database project, domains, environment variables or code identifiers until the user approves a replacement. Avoid the old name in new user-facing copy; preserve it in historical references and technical identifiers only where needed until the coordinated rename is approved.
## Playwright licensing and Vercel hosting findings (9 December 2026)

**Verified:** Microsoft Playwright is open source under Apache 2.0; there is no Playwright per-use licence fee. Hosting a real browser still consumes compute, memory, storage and network resources and may create hosting charges.

**Verified current account:** linked Vercel team `madProject` is on Hobby (free). Vercel's published pricing lists Static IPs on Pro at $100/project/month plus private data transfer from $0.15/GB; Pro is listed at $20/month. Do not upgrade or enable this add-on without explicit approval.

**Verified Vercel constraints:** standard Node.js Functions have a 250 MB uncompressed bundle limit, 2 GB Hobby memory and up to 300 seconds with Fluid Compute. Large Functions public beta supports Node.js/Python bundles up to 5 GB and is intended to support browser automation dependencies. However, Vercel's 29 June 2026 changelog explicitly states Large Functions are not currently supported with Static IPs.

**Implication:** if Temu only requires an agreed scraper identifier and accepts Vercel's normal egress, a Hobby/Preview proof of concept may be the lowest-cost route, subject to browser packaging/runtime tests. If Temu requires fixed IP allowlisting, Vercel's paid Static IP route and Large Functions incompatibility may make a separate browser worker necessary. Do not assume the user's current Hobby project can provide stable egress.

**Still open:** test actual Playwright+Chromium packaging and launch on a Preview-only deployment; check whether Large Functions beta is enabled/available to this existing project; measure memory/duration; establish actual usage cost; wait for Temu to state whether IP allowlisting is required. No deployment, plan change, environment variable, Static IP configuration or purchase was made.


### Vercel Hobby commercial-use caveat — 9 December 2026

The linked team is currently on Vercel Hobby (free). Vercel describes Hobby as intended for personal, non-commercial projects; this application is being developed to support a Ukrainian commercial shop. Therefore do not assume Hobby is an appropriate plan for ongoing live business operations. Before launch/operational use, verify the applicable Vercel terms and whether Pro is required. Development-only Preview testing and production business use should be assessed separately. No upgrade or payment is approved.
## Live hosting decision — free commercial deployment options (9 December 2026)

**User requirement:** after development, seek a genuinely free hosting option that permits commercial use. Keep GitHub for source control and Supabase as the current database candidate. The domain will be purchased separately. Avoid Vercel if possible; compare its minimum paid cost only as a fallback. No provider or migration has been approved.

**Current app stack verified from package.json:** Next.js 15.5.9, React 19, Supabase JS/SSR, `playwright-core`, `@sparticuz/chromium`. Declared Playwright dependencies are not proof of a successful browser runtime.

**Candidates:**
- **Netlify Free:** strongest first full-stack test candidate. Supports Next.js SSR/functions, custom domains + SSL, Git deploys; 300 credits/month with hard limits and no automatic overage on Free. Netlify support has confirmed commercial projects are allowed if the hosting service is not resold. Actual credit consumption for this admin is unknown.
- **Cloudflare Workers Free:** technically attractive; 100k requests/day, 10 ms CPU/invocation, 128 MB memory. Cloudflare recommends vinext for Next.js, but vinext compatibility/production maturity must be checked. Verify commercial/business-critical suitability under current plan terms.
- **Render Free:** explicitly not recommended by Render for production; experiments only.
- **GitHub Pages:** static-only and cannot alone host current server routes/parser; not a full app host.
- **Supabase Free:** database only, not a replacement for the web application host. Published limits: 500 MB DB, 5 GB egress, 1 GB storage, pause after one week inactivity.

**Browser automation:** Cloudflare Browser Run supports Playwright but Free is limited to 10 browser minutes/day, 3 concurrent sessions, 60-second timeout. Browser Run traffic is identified as bot traffic; it is not a bot-protection bypass. This must be approved by Temu. The app host and browser runtime may be separate services.

**Decision remains open.** Preferred investigation order: Netlify Free full-stack proof of concept; Cloudflare Workers/vinext compatibility review; separate browser runtime evaluation; then compare actual usage and terms. No migration, new account, paid plan, domain purchase or Production change is approved.


## Hosting choice clarification — 9 December 2026

The priority is free hosting. Netlify Free ($0, 300 monthly credits) and Cloudflare Workers Free are the two free candidates. Netlify Personal (~$9/month) and Cloudflare Workers Paid (from $5/month) are fallback options only if a free tier proves insufficient; no payment is approved.

**Preferred test order: Netlify Free first, Cloudflare Workers Free second.** Netlify is the lower-friction first test for the current Next.js 15.5.9 app. Cloudflare is not considered inferior; it remains a viable technical alternative but needs validation of its Next.js adapter path (OpenNext/vinext), auth, server routes and browser execution. Price alone is not the decision criterion.

The user's expected workload is an initial entry of the products already on hand, followed by infrequent additions (often one or two products at a time). Exact initial catalogue size is unknown. Netlify's 300 credits are a shared monthly budget, not a number of products or requests. The initial import and parser calls may cause a temporary usage spike; ordinary later usage is expected to be light. Actual consumption must be measured before choosing a live plan. Free-plan hard-limit suspension is the main Netlify operational risk.

No hosting provider has been selected for Production. No account, migration, paid subscription or Production change is approved. See `docs/CONTINUATION_REPORT_2026-12-09_HOSTING.md` for the next-step checklist and complete hand-off.


## Product information capture decision — manual screenshots + Gemini Vision (9 December 2026)

**Supersedes the earlier AliExpress Playwright + bookmarklet fallback decision for product intake.**

Use a simple phone-first workflow: the administrator opens a product in the supplier app, takes screenshots of relevant description/specification/infographic sections, selects multiple screenshots from the phone gallery in the admin product form, and submits them for Gemini Vision analysis. Gemini extracts factual information and text/numbers from the images into editable Ukrainian product fields. The administrator reviews and corrects the output before saving.

No automated supplier-page access is required for this workflow. Do not implement browser bookmarklets, PWA share targets, scraping, supplier API access or CAPTCHA workarounds as prerequisites. Keep screenshots as transient analysis inputs by default; do not store them as product photos. Maintain the existing factual-only extraction scope, manual variant entry, no invented facts, and no silent overwrite of approved information. The existing parser code can be removed/disabled only after a controlled dependency review. Preview development only; Production remains untouched.


## Optional supplier-link handoff — UK-side AI Review (9 December 2026)

The administrator may send the product URL to the developer/user for manual opening in their UK-side AliExpress account/app, where AI Review may be available. Any useful content is captured as screenshots and submitted through the same Gemini Vision upload flow. This is a human-assisted optional path; the product URL itself is not treated as parsed data, and no automated cross-region access, scraping, or guarantee of AI Review availability is implied. Direct screenshot upload by the administrator remains the normal path.

### Correction — who captures supplier screenshots (9 December 2026, 18:50 UTC)

The previous description incorrectly implied that the administrator might capture screenshots after sharing a link. The user clarified the exact division of work:

- Administrator sends **only the product URL** to the developer/user.
- Developer/user opens it through their UK-side AliExpress access, personally takes all required screenshots, and uploads them to the Gemini Vision screenshot-analysis flow.
- Administrator does not take screenshots, choose screenshots from the gallery, or upload screenshots in this handoff workflow.

This is the confirmed UK-side AI Review handoff, not an optional admin screenshot-capture path. Keep the administrator's action limited to sharing the link. AI Review availability is not guaranteed. No automatic page fetching, scraping, location spoofing or access-control bypass is part of this decision.

## Confirmed workflow and code update — developer-only screenshot capture (9 December 2026, 18:53 UTC)

The user clarified that the administrator sends only the supplier product link. The developer/user opens it in their UK-side AliExpress experience, personally makes the screenshots, then uploads those screenshots to the admin for Gemini Vision analysis. The administrator does not capture, select, or upload screenshots. This is the definitive link-handoff workflow; older descriptions of administrator screenshot capture are superseded.

Implementation now exists on feature/admin-foundation:
- Product editor: supplier URL field plus multi-image upload, preview, reorder/remove and explicit Gemini analysis.
- Authenticated API: POST /api/products/analyse-images.
- Images are transient request data; no Storage persistence is implemented.
- Limits: 8 files, 5 MB each, 12 MB total; JPEG/PNG/WebP only.
- Obsolete Playwright/bookmarklet parser UI, endpoints and helper were removed.
- Gemini output is factual Ukrainian structured data, with warnings and review before saving.

Still open / not yet verified:
- Run a Preview build and test an authenticated upload end-to-end.
- Confirm Preview has GEMINI_API_KEY and Supabase public URL/publishable key configured.
- Validate the configured Gemini model name and actual Vision response shape.
- Confirm the product editor's selected screenshot preview layout on phone/tablet.
- Decide later whether to remove now-unused Playwright dependencies from package manifests after checking lockfile/build impact.
- The screenshot-analysis route uses the existing Supabase cookie session and Gemini API key; no schema migration is needed for transient uploads.

No Production deployment, Production environment change, Supabase schema change, hosting migration or paid service was performed.


## Product-first MVP correction — 11 December 2026
This section supersedes earlier broad module descriptions where they conflict with the latest user-confirmed scope.

- Current first priority: private mobile-first internal product database / Excel replacement.
- Instagram Direct remains the human-operated customer channel. No Direct inbox or automated customer reply is in the current phase.
- No public storefront, public catalogue or checkout.
- Products first; orders, returns and accounting workflows later.
- Product source selector must support AliExpress, Temu and «власний товар». One source type per product; supplier links may be multiple where useful.
- Product image is a URL, not a stored binary. Price is entered manually in UAH.
- Physical and expected stock are separate.
- Variants are manual and hierarchical: colour → sizes for that colour; colour-level stock when no child sizes; standalone sizes when no colours; product-level stock when no variants.
- OpenAI Vision reads only common product facts from supplied screenshots. It must not generate variants, variant images, stock or selectable sizes/colours.
- Supplier-page parsers, gallery scraping, Temu browser automation, CAPTCHA bypass, proxies and paid scraping are not approved for this phase.
- UI role wording: «адміністратор» only.

Implementation gaps identified on 11 December: code currently excludes «власний товар» in source validation; legacy UI copy still says «менеджер» and describes bot handoff; privileged product routes lack an explicit admin-role gate; variant replacement is not transactional. See the dated continuation report for exact file paths and next actions.


## Confirmed decision — 14 December 2026: manual product database first

The first usable MVP is simplified to a manual product database that gradually replaces Excel. Administrators should learn the basic product register before additional workflows are introduced.

- Product creation and editing are manual; no AI or screenshot step is required.
- Keep the initial form short: product name, optional notes/description, manual UAH selling price, optional photo URL and simple physical stock quantity.
- Do not make supplier parsing, OpenAI Vision, complex variants, expected stock or stock-movement workflows part of the first release.
- The architecture and schema should remain extendable, but future fields and workflows are added only when needed.
- This postpones, rather than permanently cancels, previously discussed capabilities.

### Open details for the basic register
- Confirm exact first-screen fields and whether supplier source/link should appear now or be deferred.
- Confirm whether physical stock should default to zero or remain blank until entered.
- Confirm whether the basic product list needs search/filter in the first usable version.

The 14 December decision supersedes earlier product-intake requirements wherever they make AI/screenshots or complex variants mandatory for the initial MVP. Security audit work remains separate and active.



## Roadmap preservation decision — 14 December 2026

The user clarified that simplifying the first release must **not delete or discard anything from the project documents**. Previously discussed capabilities remain on the roadmap with status **POSTPONED**, not cancelled. Preserve the detailed requirements and technical research already recorded; do not rewrite history as though those decisions never happened.

Current active scope: simple manual product register (name, optional notes/description, manual UAH price, optional photo URL, simple physical stock), plus security/API audit and Preview verification.

Postponed groups:
- Product expansion: supplier sources/links (AliExpress, Temu, own product), OpenAI Vision screenshot/OCR and product-fact extraction, product image storage, hierarchical colour/size variants, expected stock, receiving stock, sales actions and stock-movement history.
- Orders and operations: customer order form, orders/order items, payment verification, deposits, returns, delivery carrier, dispatch, tracking and message templates.
- Instagram/customer communication: comments and Direct webhook processing, notifications/push, activity/order matching, customer bot, auto-replies and Direct inbox.
- Other/final-stage work: OLX separation/integration, mandatory Passkey and Production auth hardening, hosting migration and paid infrastructure.

“Postponed” means keep the requirement and revisit when the basic register is stable or the user explicitly reprioritises it. Do not delete code, migrations, docs or historical notes solely because a capability is postponed. Any cleanup must be separately scoped and dependency-checked.



## Historical active-scope snapshot — stock in transit and manual-first order work (14 December 2026, 14:37 UTC; Instagram timing superseded 15 December)

### Inventory in transit — confirmed requirement
- Each product must show physical stock.
- Quantities in transit must be tracked separately for the mother and for the aunt.
- When goods arrive, the administrator should be able to record the received quantity with one simple action.
- Receipt automatically decreases the relevant person's in-transit quantity and increases physical stock by the same quantity.
- Keep receipt history/audit data so the transfer is traceable. Partial receipts should be possible (e.g. receive part now and the rest later).
- Exact handling of corrections, damaged/missing goods and over-receipt remains open; do not silently create stock.

### Orders — active, workflow details still to be agreed
- A simple internal order register and quick order entry are part of the current phase.
- The administrator must be able to select products and quantities and quickly identify/update an order.
- Exact order statuses, whether stock is reserved/decremented on creation/payment/dispatch, payment recording and delivery fields remain open pending workflow clarification. Do not invent irreversible stock/accounting behaviour.

### Returns — open research
- The system should eventually support returns/refused parcels/refunds where applicable.
- The mother must explain the actual current process before return states, refund rules or stock-restock behaviour are specified.
- Until then, mark returns as **OPEN — NEEDS DISCUSSION**, not cancelled and not implemented as a guessed workflow.

### Instagram phase boundary
- Instagram is fully excluded from the current admin UI and active operational workflows.
- Existing Instagram requirements, integrations, webhook research and migration history are POSTPONED, not cancelled. Do not delete them or remove related migrations during this phase.

### Immediate technical sequence
1. Read-only inspect current Preview application and existing product/order schema/migration history.
2. Map existing fields/routes to the confirmed inventory and basic-order requirements.
3. Design the smallest backward-compatible schema/API changes, including server-side admin authorization and receipt auditability.
4. Implement and verify in Preview only. Never touch Production or MadStore.


## Confirmed UX decision — full-screen workspace and compact navigation (15 December 2026)

- The Products workspace should occupy the full available screen, especially on a tablet.
- A permanent left-hand sidebar beside the Products content is not wanted because it takes away too much working space.
- Navigation should be hidden/collapsed by default and opened only when needed using a compact menu control.
- A slide-out drawer/overlay or a compact top menu are both acceptable directions. The exact visual implementation remains open for design/testing, but a permanently visible width-consuming sidebar is ruled out.
- The admin should be exceptionally simple and intuitive for non-technical administrators around 50 years old.
- Do not show future/non-working destinations as active navigation items. Instagram Chats/Direct belongs to a later integration stage.

## Confirmed roadmap decision — product context inside Instagram conversations (15 December 2026)

The user wants a later-stage workflow within this same project: when Instagram is integrated with the admin, an administrator handling a customer conversation can associate the relevant existing product card with that conversation. The card remains available from the conversation; the administrator can open it, find facts such as size, copy them and paste them into the conversation manually.

- This is a feature of the **later Instagram integration stage of the admin**, not a separate chatbot project and not part of the current MVP.
- It is POSTPONED because the current work is the admin foundation and core product/order workflows. Instagram integration is intentionally outside the current phase; the feature depends on the product catalogue being established and the Instagram conversation workflow being designed.
- No automatic reply, automatic message sending or autonomous bot behaviour is implied.
- When the Instagram integration stage begins, revisit this requirement and design the smallest possible conversation-to-product association and copy workflow.



---

## Authoritative current correction — Active Orders and development testing (15 December 2026)

Use this section as the current decision record where older statements conflict.

### Confirmed
- The current task is to implement the complete Active Orders section and full manual order-card lifecycle.
- Administrators create order cards manually. No customer order form is required in this stage.
- All orders share one workflow regardless of origin. No Instagram/OLX source selector or integration.
- Cards are temporary and are removed after successful Delivered/Refused resolution; the daily money register retains the financial record.
- Lifecycle: Created → Awaiting dispatch → Sent → Delivered or Refused. Administrator changes statuses manually; saving a tracking number moves the card to Sent.
- Product sale price is entered manually per order line in UAH.
- Order card stores prepayment and calculated remaining amount.
- FOP / Не ФОП is a simple classification, not a bank/card/account destination.
- Creating an order card must not reduce physical stock. Active commitments are accounted separately and must prevent overselling.
- The minimum daily money-register operations required to resolve cards are part of this stage; a full finance dashboard remains separate.
- The app is not in live use. Ordinary development/Preview test records are acceptable; no special isolated test mode is needed. Known test records can be cleaned after testing.

### Confirmed money event behavior
- At order-card creation, record the full agreed order amount in Приход against the creation date, even if prepayment is partial.
- Delivered does not create a second income entry.
- Refused records the unpaid remainder (total minus prepayment) in Возврат on refusal date; the prepayment remains retained under the current described workflow.
- Return delivery cost is recorded in Доставка возврата.
- Financial writes must be atomic/idempotent. Remove the card only after success.

### Open implementation details (not permission to invent business rules)
- Recheck the live schema and existing records before migrations.
- Determine the safest concurrency-safe representation of active commitments and ensure card edits/cancellations release the previous commitment correctly.
- Confirm whether the existing order `source` column can be left as a legacy/default value or should be made nullable; do not add a customer-channel selector.
- Implement the minimum money register schema/RPC needed by order workflow without prematurely building the full finance dashboard.
- Confirm exact stock movement point so there is no double decrement and no physical stock decrement at card creation.
- Reconcile the existing order RPC, which currently makes a sale movement at creation, with the new workflow.

### Explicitly rejected for this stage
- Separate isolated test mode/test database architecture.
- Customer-facing order form.
- Instagram/OLX integration, channel selection, Direct inbox or automated messages.
- Permanent archive of resolved temporary order cards.
- Physical stock decrement at order-card creation.
- Database reset/truncate to clear test data.


## Correction — order intake roadmap is manual-first, not manual-only (15 December 2026, 17:23 UTC)

A previous dated summary used wording broad enough to imply that Instagram integration and Instagram-linked order requirements were cancelled. That was not the intended decision. Instagram is the planned second intake mode in the same admin, not a customer-facing bot.

### Confirmed product direction
- Two order-intake modes are intended: manual administrator entry and future integration-driven intake.
- Manual entry is implemented first and is the only mode exposed for initial use.
- Instagram is the first planned integration after the manual workflow is stable.
- OLX is later/conditional; review API feasibility and preserve strict separation between shop-product orders and personal-item sales.
- Both modes must create/associate the same canonical order records and share one order lifecycle, stock commitment logic and money-register rules.
- Future integration UI must remain hidden/disabled until functional and deliberately enabled.

### Documentation interpretation
- Preserve valid earlier Instagram requirements (customer/order association, customer-submitted order form where still appropriate, webhook/event intake, notifications and permitted manual handoff actions) as future-stage requirements.
- Mark them postponed/future, not cancelled.
- Remove or correct only claims that they are active in the current manual-first release, or claims that future integration is permanently excluded.
- The current Active Orders implementation remains manual-first and must not require an Instagram or OLX connection.


## Authoritative clarification — internal assistant and Instagram integration roadmap (15 December 2026, 17:34 UTC)

This clarification supersedes older wording in this document wherever it conflicts.

- **There is no customer-facing chatbot in the planned product.** Do not describe a customer chat-bot as postponed to a later phase, and do not build a bot chat interface for customers.
- The product is a **private internal admin with an assistant/helper for the administrators**, especially to make the mother's day-to-day shop work easier. This is not a separate Telegram bot or a customer chat. The exact assistant tasks and UI are not yet fully specified; do not invent or implement them before they are defined.
- The order system has two planned intake modes sharing one canonical order model and lifecycle: **(1) manual entry first**, which is the current implementation; **(2) Instagram integration second**, which will bring relevant customer/order context into the same admin and help the administrator work with the conversation and catalogue. Instagram is an integration of the internal admin, not a customer-facing bot.
- Preserve relevant Instagram requirements for event intake, customer/conversation association, product association, notifications and administrator-controlled handoff where they remain compatible with this direction. Do not assume every old customer-submitted form or automatic-reply proposal is approved; retain such material as historical/proposal unless separately confirmed.
- **OLX is later and conditional**, after API feasibility and separation of shop sales from personal-item sales.
- No Instagram/OLX integration controls are exposed in the current manual-first release. This release boundary does not cancel the planned Instagram second stage.
- Both intake modes must use the same products/variants, order records, stock commitments, status lifecycle and financial rules. Do not create separate order databases or parallel workflows.

The historical discussion log may retain older chatbot wording as history, but it must not be treated as current product direction.


---

## New confirmed direction — Instagram Direct and product waiting


### 16 December 2026 — Direct conversation, temporary order cards and product waiting

**Confirmed direction**
- No permanent order status belongs to the Direct conversation. Order statuses belong to individual order cards.
- The same person can place multiple orders over time in the same conversation. Each new order has its own lifecycle.
- Show the status/context of an active order compactly in the conversation, but do not build a large linked-order history. The user does not require completed order cards to remain visible in Direct.
- A card is removed from the operational database after full logical completion (delivery/collection, or refusal/return and required close-out). Required accounting/register records remain separate. Never delete the card before required operations succeed.
- Product waiting is attached to the conversation and exact product/variant. It is a lightweight interest request, not an order, stock reservation or sale.
- «Ожидание товара» / «Брони» should be a filter inside the common Direct inbox, not a separate tab/module. Order-stage filters are based on the status of active order cards, not a permanent conversation status.
- When the requested exact variant arrives, surface an administrator attention signal. Do not close/change the waiting state automatically; the administrator follows up and then closes the waiting request or creates a normal order.
- For «ціна» / product-information comments where the product is unavailable, the future flow should explain unavailability and offer to register interest. Verify Meta API eligibility, messaging permissions and the 24-hour messaging-window constraints before deciding which part can be automated.

**Not decided / keep open**
- Exact filter labels and compact visual treatment.
- Exact customer-facing message copy and whether a specific Meta API flow permits the proposed automatic response for this account.
- Whether multiple concurrent waiting requests per conversation need special UI beyond a simple list/filter.
- Exact event/notification presentation when stock arrives.

**Scope:** Future Instagram integration only. Do not implement now; do not add a customer-facing chatbot or a separate booking module.



---

### 16 December 2026 — exact placement and navigation for an active order in Direct

**Confirmed refinement**
- The active order is not merely a badge/status in the conversation header and is not inserted into the message history.
- In the future Direct screen, the ordinary message thread stays central. A compact card for the currently active associated order sits in a separate area below the conversation/messages.
- That card shows the current order status and provides navigation to the full order card.
- The order is also available from the separate Active Orders area/list. The full order view provides a way back to the associated Direct conversation. Both are entry points to one canonical order record.
- When the order is fully resolved and its temporary operational card is removed after all required close-out operations succeed, the lower area in Direct becomes empty. No completed-order history remains there.
- A later order from the same person creates a new card linked to the same conversation and appears in the lower area while active.
- Keep product waiting separate from the active order card; it remains a conversation-linked waiting request shown through the inbox filter and is not a stock reservation/order.

**Still open**
- Exact compact card fields, height, visual treatment and responsive layout.
- Exact placement/interaction of saved messages or pinned snippets; the user mentioned this as a possible separate concern but explicitly deferred it as not important now.

**Scope:** Future Instagram integration only. Do not build Direct or change the current manual order workflow now.



## Confirmed development-process decision — 17 December 2026

**Status: confirmed by the user. This section supersedes conflicting older implementation sequencing.**

The user wants the project developed in a clear professional sequence and does not expect to know programming terminology or independently decide technical phases.

Agreed approach:
- First establish the overall purpose, boundaries, main sections and high-level requirements.
- Understand the main business workflows and how important records relate across sections.
- Then design the visual experience and actual screens for the current feature slice.
- Build an interactive visual prototype first. Basic client-side interactions and clearly labelled sample data are acceptable to demonstrate the screen.
- Do not make visual design depend on new server logic, API calls, database writes, Supabase changes or external integrations.
- Review and agree the visual result with the user.
- After that, design and connect the required database/data model, server-side functionality, calculations and integrations gradually, feature by feature.
- Test each connected feature before moving it to completed status.

The method is planned and incremental: enough overall design to avoid contradictions, without forcing the user to specify every future detail in advance. The assistant is responsible for organising informal input, keeping requirements and proposals separate, maintaining project documents and preventing work from jumping between stages.

This decision does not authorise deleting existing code, resetting data, changing the database, deploying Preview or touching Production. Existing implementation must be inspected and preserved. The immediate visual foundation is the catalogue/product area.

See [Development Process and Project Phases](DEVELOPMENT_PROCESS_AND_PHASES.md) for the complete working procedure.



## User's Preview review — visual and product corrections (17 December 2026)

**Confirmed direction:**
- Use a light cream/beige visual theme. Exact colour codes may be supplied later.
- Keep the main navigation visible in the header.
- Name the admin interface **Fayniy Admin**.
- Make the interface softer and more rounded, especially on tablet.
- Remove supplier-source labels from the product card/editor presentation; supplier links themselves indicate origin. Existing source data may remain stored for compatibility until reviewed.
- Support multiple supplier links per product, with addable input rows.
- Support choosing/uploading product photos from the phone/tablet library.
- Replace one generic description with optional structured information blocks (description, material, dimensions/size and other applicable seller specs). Each block must be individually copyable from the product detail card.
- Consider an account setting for the admin background colour. Exact preference UI and palette remain open; do not add a new separate app or duplicate account settings.

**Opening inventory with two administrators:**
- One shared product catalogue, two stock locations.
- At initial product entry, physical quantities are entered independently per location. A location may remain explicitly uncounted/unknown until the second administrator confirms it; unknown must not be treated as zero.
- Incoming quantities are assigned to the destination administrator/location separately.
- Product creation must not require knowing both opening balances at once. The exact onboarding flow and count-confirmation permissions remain open for design.

**Implementation boundary:**
- Continue in the existing application and existing Preview environment, same branch, auth, APIs and database. No second prototype app, isolated database, new credentials or duplicated infrastructure.
- Visual changes are made directly in the existing UI while preserving live data and working server behaviour. When an accepted screen requires backend/schema/API changes, implement them in the same project after reviewing the existing data model and migration history.
- The current cream/header pass is presentation-only. Multi-supplier links, direct photo upload, structured fact blocks, user-selectable background and location-aware opening stock need a separate compatibility review before backend implementation.


---

## Authoritative correction — scalable user accounts and stock ownership (17 December 2026)

This section supersedes the earlier “Opening inventory with two administrators” and other fixed-two-account/two-location assumptions wherever they conflict.

- One shared shop/workspace and common catalogue; arbitrary number of independent user accounts.
- All authorised users can see relevant per-user inventory balances; each user can modify only their own assigned stock scope.
- New users receive their own independent scope dynamically. They do not inherit or overwrite existing balances.
- Do not hard-code two users, two columns or a third-user slot.
- User identity, workspace membership, stock owner and physical location are distinct concepts. Their exact relationship remains open.
- Opening-stock defaults and the process for unknown/unrecorded quantities remain open; do not invent zero balances or initial values.
- Enforce ownership in the backend/database and preserve historical inventory movement records and IDs.

## Authoritative correction — Nova Poshta within order creation (17 December 2026)

This supersedes the later 16 December technical-audit note that described Nova Poshta as external/manual only.

- Nova Poshta API waybill creation must be available in the same order-creation workflow/card.
- Manual TTN entry remains available for shipments created outside the admin or under another sender account.
- Save the order independently of API success; a failed API call must not lose or duplicate the order.
- Waybill creation is an explicit reviewed action after recipient/parcel details are available. An order intended for manual TTN entry remains saveable without all carrier details.
- A generated waybill does not prove physical dispatch. Keep the actual handover/dispatch event distinct.
- This is a confirmed requirement, not permission to skip the agreed visual-first design/review stage or to assume an API key is already configured.

See docs/CONTINUATION_REPORT_2026-12-17_LATEST_DECISIONS.md for the complete resume point.



## Superseding user corrections — 18 December 2026

This section supersedes conflicting 17 December order/delivery and payment-routing wording above. The full decision record is [Manual Admin Focus — 18 December 2026](CONTINUATION_REPORT_2026-12-18_MANUAL_ADMIN_FOCUS.md).

- **Current implementation focus:** finish manual Products and product cards first. Order-card implementation is deferred.
- **Nova Poshta API:** postponed for an unspecified period. Do not configure credentials or implement API waybill creation now. This does not cancel the future integration.
- **Manual TTN:** remains required in the future order card. An order can be saved without a TTN; entering a TTN does not mean the parcel was physically handed to the carrier and must not automatically mark it shipped. Physical handover is a separate confirmation.
- **Instagram integration:** separately postponed. It is not a dependency for manual orders and is not being implemented in this stage.
- **Order responsibility:** cards can later be handed from one administrator to another; transfer moves working responsibility/access to the recipient rather than allowing unrestricted simultaneous editing.
- **Payment correction:** one manually entered delivery prepayment is always counted as ФОП. The remaining balance has a ФОП / Не ФОП selector. Full prepayment and zero-prepayment/COD amounts follow the selector. Do not hard-code a deposit amount or classify all COD as ФОП. Exact finance-register posting rules remain for the future finance stage.
