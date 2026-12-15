# InstaBot — Project Status

**Last reviewed:** 11 December 2026  
**Repository:** `madstoreuk/InstaBot`  
**Branch:** `feature/admin-foundation`

## Overall status

<badge>Foundation implementation in progress</badge>

The project direction has been reset to **admin-first**. The shared internal admin is the foundation; modules will be designed and implemented gradually, each with its own requirements document.

The customer-facing bot is postponed to a later phase. Instagram customer conversations are currently handled manually by the mother and aunt in Instagram Direct.

## Current confirmed scope

- Shared internal admin for the mother and aunt.
- Central shop product data and manager-controlled stock.
- Customer order form and shared order records.
- Manual bank transfer; manager verifies payment.
- Dispatch records for Nova Poshta and Ukrposhta.
- Future OLX feasibility investigation for two separate accounts, with strict separation of shop and personal sales.

Detailed business rules for the order form, statuses, deposits, returns and stock movement are not finalised.

## Repository state observed

### Application code
- Next.js app scaffold exists.
- `app/page.tsx` contains an early admin UI prototype.
- `app/api/telegram` and `lib/telegram.ts` contain previous Telegram bot prototype code.
- `app/api/instagram` and `lib/instagram/` contain previous Instagram automation/restock-related code.
- These are legacy prototype areas relative to the current admin-first scope. They have not yet been removed or replaced.
- No claim is made here that the current UI is complete or that the legacy integrations work in production.

### Database / migrations
- Supabase project for InstaBot is separate from MadStore.
- The repository contains two dated migrations for previous Instagram restock/conversation functionality.
- Existing database state and whether each migration has been applied must be checked before any schema cleanup.
- Do not delete migration files merely because the related feature is postponed. Applied migration history must be preserved and changed only through a deliberate forward migration.

### Integrations
- Instagram account inspection is documented; no live API integration is confirmed.
- OLX API integration has not been connected or implemented.
- No customer order form or complete order/payment/accounting workflow is confirmed as implemented.
- No deployment or production readiness is asserted by this status file.

## Documentation structure

- `MASTER_PROJECT_PROMPT.md` — collaboration rules and durable project boundaries.
- `docs/PROJECT_ARCHITECTURE.md` — high-level system architecture.
- `PROJECT_STATUS.md` — current state and next work.
- `docs/DECISIONS_AND_OPEN_QUESTIONS.md` — confirmed decisions and open questions.
- `docs/requirements/` — detailed requirements for individual admin sections/stages.
- `docs/ideas/` — unapproved proposals and later-phase ideas.
- `docs/WORKING_DISCUSSION_LOG_2026-12-08.md` — historical discussion record.

## Authentication foundation — 8 December 2026

### Implemented in branch feature/admin-foundation
- Added a dedicated Ukrainian manager login screen using Supabase email/password authentication.
- Added Supabase SSR browser client setup and Next.js middleware session validation.
- Protected the admin routes; left the Instagram and Telegram webhook endpoints reachable by their external providers.
- Added a sign-out control to the admin header.
- Added the required public Supabase environment-variable names to .env.example.
- No manager accounts were created and no credentials were added to Vercel.

### Verified blockers / not yet complete
- NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY have now been added to the Preview environment for feature/admin-foundation only. Production environment variables were not changed.
- Supabase public tables have RLS enabled but the read-only policy inspection returned no policies. Do not enable product CRUD until authenticated-manager policies are deliberately designed and tested.
- No Supabase schema or RLS policy was changed in this authentication slice.
- Preview deployment for commit 12c7dae888c47d8540edfde78e43272f9ebb073c compiled successfully, passed type checking and generated all static pages; final deployment readiness was still pending at last check.

## Previous implementation note — superseded by latest priority

The earlier instruction to complete Preview authentication immediately is no longer the active next step. Passkey/authentication hardening is deferred to the final Production/account-creation stage. Resume with the Products sequence recorded at the end of this file. Before any product CRUD, inspect current Preview state and design safe authenticated-manager access/RLS; do not assume the existing empty-policy state has been resolved.

## Important working rule

The user's preference is to rebuild obsolete application code cleanly rather than spend time patching the old bot-first prototype. This is a direction for the rebuild, not permission to delete code or alter the database blindly. First establish what data, routes and deployed behaviour depend on the existing code; then replace it in controlled stages and remove superseded code after the replacement is verified.


## Order and Instagram workflow clarification — 8 December 2026

The user has clarified the intended operational workflow:
- The customer submits an order form; the order is created in the admin.
- Prepared payment instructions and tracking messages are displayed on the order and copied manually into Instagram Direct.
- Incoming Direct messages reporting that payment was sent must surface in admin activity and be associated with the order where reliable matching is possible. This is an unverified customer report; the administrator still verifies the bank receipt and confirms payment.
- A paid order remains awaiting dispatch. Carrier and tracking number are entered later; the administrator copies the tracking message and opens the same customer's Instagram destination. Dispatch is separate from sale recognition.
- The admin activity view should include all comments that the selected Meta API actually exposes, not only keyword-trigger comments, and incoming Direct message events. It is not an inbox and does not store full conversation histories.

### Current technical inspection
- Supabase project `pycwcdtvuqvtgekponkq` is active and contains empty `products`, `orders`, `order_items`, `customer_conversations`, and `webhook_events` tables among others. Existing `orders` columns do not yet contain the full payment/dispatch workflow fields.
- RLS is enabled on the inspected public tables, but a live `pg_policies` query returned no policies. Do not wire browser CRUD or apply order/product mutations until an authenticated-admin access policy is designed and verified.
- The current Instagram webhook route is legacy restock-oriented: it processes incoming messaging events only to update conversation timestamps and restock subscriptions; it does not persist general message activity or payment reports, and it does not process comment webhook changes.
- No Meta Developer app has been created/configured for InstaBot. No live Instagram integration is confirmed.
- Official Meta docs show Instagram Login does not require a Facebook Page for the API connection itself. However, the published general comments-webhook setup lists Page subscriptions and Page-related permissions, and states that Reels are not supported on that webhook path. The exact comments webhook route for the existing Instagram-only Business account must be verified before promising full post/Reels coverage.
- The Instagram Messaging webhook reference supports incoming `messages` events. Meta's optional `payment_received` handoff reason is documented for Meta Business Agent handoffs, not as a guaranteed classifier for ordinary customer messages.

### Next implementation sequence
1. Resolve the exact Meta Instagram Login webhook capabilities for incoming Direct messages and comments on the existing account, including Reels and deep links.
2. Design and test authenticated-admin RLS policies for the shared admin.
3. Implement order form submission, order list/detail and lifecycle using the existing schema only after designing a safe forward migration for missing fields.
4. Implement incoming activity persistence, payment-report flags, copyable message templates and Instagram navigation actions.
5. Verify the whole flow in Preview. Do not touch Production.

No database schema, RLS policy, Meta app, webhook subscription or application code was changed during this documentation/inspection step.


## Meta webhook route research correction — 8 December 2026

Directly checked the official Instagram API with Instagram Login webhook guide: https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/webhooks

The selected Instagram-only route DOES document both `comments` and `messages` webhook fields and does NOT require a Facebook Page. It uses `graph.instagram.com`, Instagram User access token, and `POST /<IG_USER_ID>/subscribed_apps?subscribed_fields=comments,messages`. Required permissions: `instagram_business_basic`, `instagram_business_manage_comments`, `instagram_business_manage_messages`. Standard Access suffices for the app's own/managed account; Live mode is required for event delivery.

The earlier blocker was caused by applying the legacy Facebook Login webhook setup requirements to Instagram Login. Its Page-subscription requirement and explicit “Reels are not supported” limitation do not automatically apply to Instagram Login. The Instagram Login guide documents comments on owned media generally and has no Reels exclusion; validate with an actual Reel once app setup is complete.

Therefore the Meta route is technically viable for the required incoming Direct messages and comment activity without creating a Facebook Page. Meta app creation and account authorization are still not done, so live event delivery has not yet been tested. User must create/authorize the app before we can test actual account events.


## Administrator authentication decision and technical finding — 8 December 2026

The user confirmed that email/password may establish a persistent Supabase session, but **Passkey must be required whenever an administrator enters/opens the admin panel**. A saved session alone must not unlock the panel. Internal navigation after successful entry should not repeatedly request credentials. The owner must be able to revoke a lost Passkey/session and restore access through controlled replacement enrollment. Google Password Manager may store Passkeys; Google Login, Telegram, KeePass and invitation codes are excluded.

Detailed requirements and acceptance checks: `docs/requirements/ADMIN_AUTHENTICATION.md`.

### Supabase capability check
- Current official Supabase Passkey documentation describes WebAuthn registration and passwordless Passkey sign-in, and labels the feature experimental.
- Current official Supabase JavaScript MFA guide lists TOTP authenticator and phone as supported second factors; it does not document Passkey as a stable JS MFA factor.
- Therefore the exact requested password + Passkey gate should not be represented as a ready-made stable Supabase MFA feature. Investigate experimental WebAuthn/MFA support for the installed SDK or a dedicated WebAuthn layer integrated with the existing Supabase session.
- No application code, Supabase settings, database schema, credentials, or Production resources were changed for this decision. This is documentation and research only.


## Latest priority decision — 8 December 2026, 22:16 UTC

The user explicitly moved administrator authentication hardening (mandatory Passkey) to the **final Production/account-creation stage**. The requirement has been saved in `docs/requirements/ADMIN_AUTHENTICATION.md`; it is not cancelled, but it is deferred. Do not implement Passkey, alter auth configuration, or spend current development time researching it now. Revisit and re-check the then-current Supabase/WebAuthn support immediately before Production readiness.

### Current active priority: Products
Resume the Products section discussion and implementation first. The confirmed direction is an internal, mobile-first visual product register (not a public shop/catalogue), with product cards, expanded details, individually copyable text blocks, manually entered UAH selling price, physical stock and separate expected incoming quantity, simple unavailable/out-of-stock state, and supplier URLs (multiple links per product). Product details and open questions are recorded in `docs/requirements/PRODUCTS_AND_VARIANTS.md`.

### Practical next sequence

1. **First: think through a lightweight visual AliExpress page parser.** The intended input is one product URL. The tool should open/render the UK storefront consistently even when the administrator is physically in Ukraine, then inspect the visible page text and imagery (including AliExpress-generated product content where it is actually visible and accessible). Its purpose is to collect useful product information, not prices, discounts or other commercial data. Translate the collected information into Ukrainian. This is a feasibility/design investigation first, not approval to build a full scraper. Do not bypass login, CAPTCHA, anti-bot measures or technical restrictions. Check how UK region/language/delivery settings can be made consistent and what happens when cookies or account settings override them.
2. Agree the product card fields/blocks and add/edit interaction. Product variants must be added manually in the admin; do not make automatic variant extraction a requirement for the lightweight visual parser.
3. Inspect the current Preview app and product schema/RLS before implementation. The inspected Supabase tables had RLS enabled but no policies, so do not add browser CRUD until safe authenticated-admin policies are designed.
4. Implement the agreed Products UI and safe data layer in the feature branch, then verify it in Preview.
5. Only after Products is working, move to the next separately agreed admin section. Keep Orders, sales, Instagram automation, OLX and authentication out of this Products stage.

Production remains untouched. No code, Supabase settings/schema, auth users, or deployments were changed as part of this priority update.

## Latest Products requirement — 9 December 2026

The user confirmed a mandatory hierarchical variant model: colour is the primary block; sizes, when present, are nested within each colour and may differ by colour. Colour-only and size-only products must use only the relevant selector. Stock/availability belongs to the lowest actual level, and the UI/data model must not generate or display a flat list of theoretical colour-size combinations. Variants are entered manually; the lightweight supplier-page parser does not create them. Full acceptance criteria are recorded in [PRODUCTS_AND_VARIANTS.md](docs/requirements/PRODUCTS_AND_VARIANTS.md).

**Working rule:** when the user confirms a project requirement or decision, update the relevant project documentation and status records immediately in the same work session; do not defer documentation updates to a later conversation. Report only changes that have actually been committed and verified.


## Product information capture requirement — 9 December 2026

The user clarified why supplier-page assistance is being considered: product characteristics are often not recorded when a product is first added, forcing managers to reopen AliExpress and search again later whenever someone asks about a feature. The system should capture useful product information at intake and save it in the InstaBot product record, so the saved record becomes the team's reference and routine questions do not require another supplier-site search.

The capture approach should consider the visible AliExpress AI overview, relevant page text and product images/visual material, with text and images passed to the selected AI model where supported. Prepare structured Ukrainian product information for manager review. Preserve uncertainty and do not invent characteristics. Do not collect supplier prices, discounts or sold counts for this purpose; selling prices remain manually entered. Variants remain manual and follow the approved hierarchical colour/size model.

The business need is confirmed; the technical provider and route (Make, cloud browser, parser API, AI model), actual cost and feasibility are not yet selected. The earlier suggestion to omit the parser entirely from the first version is withdrawn. Do not make the manager repeatedly search AliExpress as the default substitute for capturing product facts.


## Product image information extraction — 9 December 2026

The supplier-information capture requirement includes extracting text and numbers printed directly on product images and infographics, not only analysing image appearance. Product photos may contain dimensions, measurement diagrams, size charts, material labels, package contents or feature annotations that are missing from the written description. The intended analysis combines all relevant available images with the supplier AI overview and page text, detects contradictions/uncertainty, and saves useful facts in structured product fields for later reference. Product variants remain manually entered according to the approved hierarchical colour/size model.


## Product-card photo layout and per-colour incoming stock — 9 December 2026

Confirmed admin behaviour: keep the Products grid compact with one representative photo per product card. Add colour-specific photos only to identify distinct colour variants; do not display every supplier image as a gallery. In the expanded product card, show each colour as its own visual block with its associated photo, physical quantity and expected incoming quantity. Track quantities independently by colour because colours may be purchased and delivered separately. If sizes exist, nest them under the relevant colour and track quantities by size within that colour; size-only products track by size, and products without variants track at product level. Delivery receipt updates the corresponding lowest-level quantity, moving received stock from expected to physical. Detailed variant quantities belong in the expanded view; the compact card may show an overall physical-stock summary.

### Expanded product card selector correction — 9 December 2026

The expanded product card displays one selected variant at a time, not simultaneous stock blocks for every colour. It opens with one colour selected and shows that colour's photo, physical stock and expected incoming quantity. A compact colour selector switches the displayed variant; where that colour has sizes, a nested size selector switches the displayed stock to the selected colour/size. Size-only products show only a size selector; products without variants show product-level stock. Quantities for unselected variants are not displayed in the normal expanded-card view. This selector is an internal admin control; it does not introduce checkout functionality.


This is separate from supplier-image OCR/AI analysis: all relevant supplier images may be analysed for product facts, while only representative/colour-identifying photos need to be displayed in the admin. Photo download/sharing or sending photos in Instagram Direct is not decided and remains outside the current scope.


## Hierarchical product stock schema implemented — 9 December 2026

Applied Supabase migration `20261209103237_add_hierarchical_product_variants_and_stock` and committed the matching migration file in `feature/admin-foundation`.

- Added product-level `stock_quantity` and `expected_quantity` for products without variants.
- Added `product_colors` with colour-specific photo and colour-level physical/expected quantities.
- Added `product_sizes` for standalone sizes or sizes nested under a colour, each with its own physical/expected quantities.
- Preserved the legacy `product_variants` table and all existing product/order foreign-key relationships.
- Verified the two new tables exist, their foreign keys and columns are present, and RLS is enabled.
- No browser-role grants/policies were added. The existing database has no RLS policies on the current public tables; safe shared-manager authorization must be designed before enabling product CRUD. Do not use a service-role key in the browser.
- No product UI or CRUD connection has been implemented yet. No Production deployment was made.

Open: expected stock is currently stored as an aggregate quantity per product/colour/size. Separate incoming-delivery records are not part of this migration and need a later decision if required.

## Supplier delivery receipt behaviour — confirmed 9 December 2026

The expected-stock workflow includes a clear **Получено** action at the selected product/colour/size level. Full receipt transfers all remaining expected units to physical stock; partial receipt lets the manager enter the quantity actually received and transfers only that amount. Physical stock increases and expected stock decreases by the same quantity, preventing double counting. The action must affect only the selected stock level and cannot exceed its expected quantity. This is supplier receipt in Products, not order/sales stock handling.

Separate incoming-delivery records, dates and tracking are deferred; the aggregate expected quantity fields already added to the database can support the initial receipt interaction. Product UI/API receipt implementation is still pending. Production remains untouched.

## Product UI simplification — variants are optional and hidden until configured (9 December 2026)

Most current shop items are simple products (e.g. toys); colour/size variants are not the normal case. Keep the database capable of hierarchical colour/size structures, but make the default product experience simple: no variants means no variant selectors or empty variant sections, and stock is managed at product level. Show size-only, colour-only, or nested colour/size selectors only after the manager adds those variant types. Variant-specific stock and receipt actions appear only for configured variants. This progressive-disclosure rule is confirmed and should guide the Products UI implementation.

## Supplier parser — focused visual extraction scope confirmed (9 December 2026)

The user clarified that the parser must **not** clone Scrape.ly or reproduce its extensive output. It should visually inspect the rendered supplier product page and relevant product images/infographics, then extract only useful product facts into structured Ukrainian fields for manager review:

- materials/composition;
- dimensions and measurements;
- weight when available;
- size charts;
- package contents;
- properties, functions and technical characteristics;
- use/care instructions;
- other concrete facts useful for answering customer questions.

Explicitly out of scope: supplier prices, discounts, coupons, sales counts, seller ratings/stock, marketing copy, automatic SKU/variant extraction, and warehouse/order/inventory workflows. Variants remain manually entered.

Preferred technical direction to investigate: self-managed visual browser (e.g. Playwright) + Gemini Vision, without paid Scrape.ly or another paid scraper subscription. Aim for high coverage of this limited fact set; do not claim guaranteed 100% extraction before testing. Never bypass CAPTCHA or access restrictions. AliExpress and Temu require separate feasibility checks. Free quota, model choice, cost and implementation remain unverified. No Production changes.

## Current implementation progress — Products + supplier parser (9 December 2026)

Work is being done directly in the existing `feature/admin-foundation` admin/Preview workflow, not in a separate demo or test application. Production has not been changed.

Implemented in the current branch:
- Added server-side visual supplier page inspection using Playwright Chromium, with page text plus a bounded set of viewport screenshots sent to Gemini Vision.
- Parser prompt is restricted to useful product facts only: materials, dimensions, weight, size charts, package contents, features/functions, technical characteristics, care/use instructions and other concrete customer-support facts.
- Explicitly excludes supplier prices/discounts, sales counts, seller ratings/stock, marketing copy and automatic SKU/variant extraction.
- Added authenticated API routes for parser execution and product listing/create/update. Privileged Supabase access remains server-side after validating the signed-in user; service-role credentials are not exposed to the browser.
- Added `supplier_url`, `supplier_source` and `product_facts` to `products`; the additive migration was applied to the existing InstaBot Supabase project and the columns were verified.
- Integrated supplier URL and returned fact review into the existing product editor.

Still to verify/finish:
- Latest Preview build and runtime test.
- Configure `GEMINI_API_KEY` for the Preview branch only; the key is not currently present in the Vercel Preview environment. Use a free-tier Google AI Studio key/model where available; do not enable paid billing or touch Production.
- Test with a real AliExpress product URL and validate extracted facts/visual page coverage.
- Complete the remaining product-editor work, including the approved hierarchical variant controls and stock receipt interaction; do not treat the old flat variant mockup as the final implementation.
- Temu remains a separate feasibility/access check.


### Latest product-editor clarification — 9 December 2026

Confirmed product-information hierarchy: product name and manual UAH selling price are maintained by the manager; description may be captured from a supplier page and edited; factual characteristics are parser-assisted and remain fully editable, with manual add/remove/correction. These are all components of one product record; do not create a duplicate top-level "buyer information" section. Parsed results must be saved as editable product content, not only shown as a raw parser result.

Confirmed multiple-source requirement: one product can have multiple sellers and supplier URLs, including multiple AliExpress sellers and/or Temu. The editor must provide repeatable source entries and an **Add source / Додати джерело** action. Each source has its own platform and URL, can be opened/parsed independently, and remains attached to the same product. New source findings must not silently overwrite manager-approved content when seller pages conflict. No seller scoring or automatic buying workflow is included.


### Correction — one platform per product and Temu parser (9 December 2026)

The earlier statement that one product can combine AliExpress and Temu links was incorrect and is superseded. Each product record is associated with **one platform only** (AliExpress or Temu), with multiple seller/product URLs allowed within that same platform. The repeatable Add source action adds another URL for the product's selected platform; it must not mix platforms in one record. The same item sourced independently from the other platform is represented by a separate product record.

Temu parser is a required follow-up implementation, not currently completed. It must collect the same approved product facts and description information as the AliExpress parser, using a separate Temu-specific adapter and the same editable result fields in the product editor. Temu access/terms and permitted automation must be checked separately before implementation/testing; no bypassing restrictions.

## Product source badge and Temu API investigation — 9 December 2026

- **New confirmed UI requirement:** add a small AliExpress/Temu source badge to each product card in the compact Products grid. Badge follows the product's one selected platform; cross-platform links remain prohibited within one product record.
- **Priority investigation:** Temu officially provides an EU Open Platform endpoint covering the UK. The documented seller Product API is for managing a merchant's own Temu catalogue and does not establish arbitrary consumer product lookup by URL. Temu Research API access requires an approved research project and credentials.
- Temu consumer terms restrict automated crawling/scraping and commercial use of service content without permission. Do not implement a browser scraper or bypass technical restrictions without confirming an applicable permitted access route.
- **Next work:** verify whether an official partner/research/affiliate permission path can provide the required supplier product facts; then select a compliant Temu parser adapter. Parser is required, but its technical route is not yet confirmed. Production remains untouched.

## Product source badge implementation — 9 December 2026

Implemented in `feature/admin-foundation`:
- Product cards now render a compact text badge for AliExpress or Temu beside the product name.
- Badge is shown only for those two source platforms; it is derived from the saved `supplier_source` field.
- Added compact, distinct badge styling. No supplier logo assets or external requests are required.
- GitHub changes: `app/page.tsx` commit `2a60198e10e74ce2391a719b9ced25c3c6ca050e`; `app/globals.css` commit `a625c130191355c26b53d03f304e819d8758bd22`.
- Preview deployment verification is pending; Production was not touched.

Temu API investigation:
- The EU Open Platform endpoint covers the UK, but documented merchant Product APIs are for managing a seller's own Temu catalogue.
- The Research API includes a mall-goods query, but it is scoped by mall name/country and requires an approved research project and issued credentials; it is not a public arbitrary product-URL lookup.
- UK consumer terms restrict automated scraping/crawling and commercial reuse of Temu content without permission. Temu parser implementation must wait for a suitable permitted access route or use a compliant assisted workflow.

### Preview deployment limit — 9 December 2026

The source-badge code and documentation are committed and verified on the feature branch. A new Preview deployment was requested for the latest branch commit, but Vercel rejected deployment creation because the team's API deployment quota is exhausted (`api-deployments-free-per-day`; retry after 24 hours). The latest available READY Preview still points to an earlier commit and does not yet include the badge change. Do not claim the badge is live until a Preview deployment for the new commit reaches READY and is checked. Production was not touched.

## Temu API investigation and provisional input route — 9 December 2026

Research result:
- Temu EU Open Platform endpoint covers UK storefronts.
- Seller Product API is for the seller's own authorized Temu catalogue, not arbitrary buyer-side product URLs.
- Research API `temu.research.mall.goods.query` is limited to approved research projects; it queries mall name/country/page and returns basic listing metadata, not the full fact set needed by InstaBot. The approved research data cannot be used for commercial product/service development.
- Affiliate program documentation covers referrals, links and promotional assets; no official arbitrary product-specification API was found.
- Temu consumer terms prohibit automated scraping and commercial use of service information without prior permission.

Implemented on `feature/admin-foundation`:
- `lib/supplier-parser.ts` now limits automated browser inspection to AliExpress and rejects Temu hosts.
- Added authenticated `app/api/products/parse-temu/route.ts` for Gemini analysis of seller-provided images/infographics and seller-provided text.
- Added a Temu-specific input path in the existing product editor: open the saved Temu link, upload up to 8 seller-provided images, optionally paste seller-provided facts, analyse, review and save editable facts/description.
- The URL is retained as source attribution; the route does not fetch or scrape the Temu page.
- This is a provisional assisted workflow, not automatic Temu URL parsing. For commercial use, do not copy Temu page content unless permission is granted; prefer materials sent by the seller or manager-owned photos/measurements.
- Fully automatic Temu URL parser remains blocked pending written permission or official API entitlement for this purpose.
- Preview deployment not yet verified; Vercel's daily API deployment quota was exhausted. Production untouched.

Implementation commits for the assisted Temu path:
- AliExpress-only automated parser guard: `aeac13bc6bc414810a2c3781bb16553dc40710f1` (follow-up URL guard correction `ecb83fdfcebfe8160ab914a1f00c7e014b4fd098`).
- Authenticated Temu materials analysis API: `48118622016ed8afc7f9d093a8a526da0f03f8a0`; Temu URL validation: `fbbf6994d114ab2afdbaf22bdb4e8919b1f6a850`; seller-material-only prompt: `d6c6254010dcc8bf825fdd74506a3f215da5c460`; upload size guard: `f32f44070105e31609b19df97d7bd9df57afa482`.
- Existing editor Temu capture UI: `29dfe85b4beb06fe059a510f5db6db46bb98abf9`; JSX line-break fix: `38bc3a6e3e67b3bb0e590f688cad9d64984dcf2c`; manager-supplied materials UI correction: `d6bbe0cf4d0bfd5acacc48f955d5c55f93cc998a`; upload guidance: `5e86edb1c1b0f196884424f798a819ec41946d1a`; styles: `111b7f737870e364d7c87411cfab9df8dcf28789`.
- This code has not yet been deployed or runtime-tested because Vercel's Preview deployment API daily quota is exhausted. No Production deployment was attempted.

### Gemini Preview configuration verified — 9 December 2026

Vercel environment variables were checked without decrypting or exposing secret values:
- `GEMINI_API_KEY` exists, scoped to Preview and Git branch `feature/admin-foundation`.
- Supabase URL and publishable key are also scoped to that Preview branch.
- No Production environment variables were changed.
- Current parser code defaults to `gemini-3.8-flash` unless `GEMINI_MODEL` is set.
- The Gemini secret is present for the new Temu seller-material analysis route when the next Preview deployment becomes available.

## Parser scope clarification — 9 December 2026

Confirmed by user:
- Manager supplies the original supplier URL; parser does not need to re-extract or return it.
- Product-gallery photos are not required as stored product assets. Supplier infographics/images may be used transiently for OCR/visual fact extraction where permitted, but are not downloaded into the product gallery.
- Physical dimensions (length/width/height/diameter, etc.) are general product facts and belong in parser output.
- Colour choices and selectable variant sizes (S/M/L/XL, shoe/clothing sizes, etc.) are entered manually by the manager. Parser does not create variant groups, values or combinations.
- Open investigation: whether/how colour-specific source image URLs or links can be associated with manually created colour selectors.

Do not conflate physical product dimensions with selectable size variants. No tax-rate or Ukrainian sole-proprietor tax treatment has been confirmed in this requirements update; keep tax/legal research separate from parser scope.

## Future investigation: assisted variant discovery — 9 December 2026

Possible later enhancement, not part of current v1 scope: after reliable and permitted supplier-data access is proven separately for AliExpress and Temu, parser may propose detected colour and selectable-size options, initially selected, for the manager to deselect before saving. It must not silently create sellable variants or invent combinations. Current variant entry remains manual. Parser access and data coverage for both platforms remain unverified.
## Continuation point — Temu browser-access permission and project rename (9 December 2026)

### Confirmed business and development context
- The shop is a Ukrainian business operated in Ukraine. The business owner is a Ukrainian sole proprietor (ФОП); sourcing for this shop, supply/delivery to customers, resale, commercial operations and tax matters are in Ukraine.
- The developer currently lives in the United Kingdom and helps the family business with software development without presenting this as a UK shop or UK commercial operation.
- If Temu asks why the developer or infrastructure appears UK-based, explain this truthfully: the developer is family, lives in the UK and provides technical help; the shop and its commercial activity remain in Ukraine. Do not disguise location or make unsupported legal/tax claims. Supporting Ukrainian business documents may be offered if Temu requests verification and the owner agrees to share them.

### Temu request — exact intent
The user is **not requesting Temu API access, a Temu integration, seller tools, or data supplied by Temu**. The request is for written permission for our own limited browser-based Playwright scraper to visit individual public Temu product pages and extract a narrow set of factual product information for the Ukrainian shop's internal product records.

Proposed workflow: an administrator pastes one public product URL into the private admin; our server-side browser opens that exact page; it reads only accessible product facts (description and concrete specifications such as material, dimensions, weight, package contents, functions/features and care/use instructions); the extracted information is returned to the admin for human review and editing.

Explicit limits: no bulk catalogue crawling, no personal/customer data, no orders/payments/checkout, no seller-account access, no excessive traffic, no CAPTCHA or anti-bot bypass, and no evasion of technical restrictions. No product-gallery download/storage is required. Do not enable Temu scraping until written permission and any required technical conditions are received.

Ask Temu to:
- permit this narrowly scoped automated access to individual public product pages;
- approve an identifier for our scraper (for example, an agreed User-Agent or other identification method);
- explain whether source-IP registration/allowlisting is required and, if so, what hosting/IP arrangements they accept;
- specify rate limits and any other technical conditions;
- confirm the permitted factual fields and their use in the Ukrainian shop's commercial product records.

### Actual hosting model — do not misrepresent it
- We do not own or operate a physical server and cannot independently assign a server IP.
- The application uses GitHub for source control, Vercel for application/server-side execution and Supabase for database services.
- The IP Temu sees for a server-side page request is determined by the actual egress path of the hosting service/function, not by the developer's personal IP or the administrator's Ukrainian home/mobile IP.
- Supabase database connection addresses are not automatically the egress addresses used by the Playwright browser to visit Temu.
- Do not promise a fixed Vercel egress IP, IP allowlisting, or free static-IP capability until the exact Vercel product/plan/runtime support and cost have been checked. Prefer asking Temu whether scraper identification alone is sufficient; if IP allowlisting is mandatory, investigate supported hosting options and cost before changing infrastructure.

### Playwright feasibility investigation — not yet approved for implementation
Investigate whether Playwright can run in the current Vercel environment, what browser/runtime constraints apply, whether a separate browser service is needed, and the actual cost/free-tier limits. Evaluate the options separately:
1. Playwright/browser execution on Vercel Functions or another Vercel-supported runtime;
2. a browser hosted elsewhere, only if necessary and only after comparing free allowances and ongoing cost;
3. local/manual fallback if reliable compliant hosted execution is not feasible.

Check browser binary size, serverless execution duration, memory, concurrency, cold starts, request egress/IP stability, storage, and whether any external browser provider charges. Do not assume that Playwright itself is paid: the library is open source, but hosting and browser execution may incur costs or platform limits. No paid service or plan is approved.

### Project naming
The user requested that the product/project name be changed everywhere because the current name is no longer wanted. A replacement name has **not** yet been chosen. Until the user chooses one:
- do not invent a replacement name;
- do not rename the GitHub repository, Vercel project, domains, database project, environment variables or code identifiers prematurely;
- avoid using the former product name in newly written user-facing copy; use neutral wording such as “the admin application” or “the project”;
- retain the former name only where historically necessary to identify existing repository/infrastructure or prior records;
- once a new name is approved, prepare a complete rename checklist and update documentation and technical resources deliberately.

### Next work sequence
1. Research Playwright's actual free/open-source status and hosted execution options/costs for our existing Vercel setup; do not deploy or change Production.
2. Research Vercel outbound IP/static egress support and whether our current project plan/runtime can provide stable allowlistable addresses; do not purchase anything.
3. Prepare a technically accurate Temu permission request around our own identified scraper, not an API request. Keep the draft unsent until the user approves it.
4. Recheck the wording and evidence/verification documents Temu may request for the Ukrainian business and UK-based family developer.
5. Ask the user for the replacement project name before performing any renames.

**Current state:** Temu has not been contacted; no permission has been granted; no email has been sent; no new hosting service or paid plan has been selected; no code, deployment, database, environment variable or Production resource was changed by this documentation update.
## Playwright and Vercel feasibility research — verified 9 December 2026

### Playwright licence
- Microsoft Playwright is open source under Apache License 2.0; the Playwright library itself has no per-use licence fee. It is a browser automation library and can drive Chromium, Firefox or WebKit.
- This does **not** make the browser runtime, compute, network egress, storage or third-party hosting automatically free.

### Current Vercel account
- Checked the linked Vercel Git deployment context: team `madProject` is on the **Hobby** plan; the project is `instabot` (existing technical identifier, pending future rename).
- Hobby is the free plan. Current Vercel pricing lists Static IPs only on Pro, at **$100 per project/month**, plus private data transfer starting at **$0.15/GB**. Pro itself is listed at $20/month. No upgrade or add-on is approved.
- Default Vercel function outbound traffic uses a changing IP pool; Static IPs are the paid stable-egress option for supported functions/builds.

### Playwright on Vercel
- Standard Node.js Vercel Functions have a 250 MB uncompressed bundle limit and Hobby memory of 2 GB. With Fluid Compute, Hobby function duration is listed up to 300 seconds.
- Vercel announced Large Functions in public beta on 29 June 2026, allowing Node.js/Python functions up to 5 GB on Fluid Compute. Vercel specifically lists browser automation dependencies as a workload this enables. Existing projects can opt in with `VERCEL_SUPPORT_LARGE_FUNCTIONS=1`, scoped to Preview for testing.
- Critical limitation: Vercel's Large Functions changelog explicitly says Large Functions are **not currently supported with Static IPs**. Therefore the straightforward combination “large Playwright browser function + Vercel Static IP allowlisting” is not currently supported on the same function path.
- This does not prove Playwright will run reliably in this project. The exact deployment bundle, browser binary, runtime launch flags, memory use, timeouts and actual Temu page behaviour still need a Preview-only proof of concept. No deployment or environment change was made for this research.

### Practical conclusion
1. Playwright itself can be used without paying a Playwright licence fee.
2. A small, low-volume proof of concept may be possible within Vercel Hobby if its actual bundle/runtime constraints are met; Large Functions beta is a possible route for oversized browser dependencies, subject to testing.
3. If Temu accepts an agreed scraper identifier and does not require source-IP allowlisting, the current Vercel route may remain the cheapest option, subject to runtime feasibility and usage limits.
4. If Temu requires fixed source IPs, current Vercel Static IPs require a paid Pro setup and the Large Functions incompatibility creates an additional architecture problem. Do not upgrade or purchase anything. Investigate a separate compliant browser worker only if Temu confirms IP allowlisting is mandatory.
5. No proxy, paid browser provider, paid Vercel plan, Static IP add-on, or hosting migration is approved.

Sources checked: Playwright GitHub licence and project README; Vercel Functions limits; Vercel Large Functions changelog dated 29 June 2026; Vercel Pricing and Backend Egress guidance. This is research only, not runtime verification.


### Vercel Hobby commercial-use caveat — 9 December 2026

The linked team is currently on Vercel Hobby (free). Vercel describes Hobby as intended for personal, non-commercial projects; this application is being developed to support a Ukrainian commercial shop. Therefore do not assume Hobby is an appropriate plan for ongoing live business operations. Before launch/operational use, verify the applicable Vercel terms and whether Pro is required. Development-only Preview testing and production business use should be assessed separately. No upgrade or payment is approved.
## Hosting strategy after development — free commercial deployment research (9 December 2026)

The user wants to avoid Vercel for the live commercial application if a genuinely free, commercially permitted alternative exists. GitHub remains source control; Supabase remains the current database candidate; the domain will be purchased separately. No hosting migration or account creation is approved yet.

### Current code facts
- The repository is a Next.js 15.5.9 / React 19 application using Supabase JS and SSR packages.
- `package.json` already declares `playwright-core` and `@sparticuz/chromium`. This proves only that dependencies are declared; it does not prove that Chromium launches successfully in any provider runtime.
- Current Vercel is development/Preview only. Do not treat it as the required live host.

### Hosting candidates researched
1. **Netlify Free — first candidate for a practical full-stack test.**
   - Netlify supports Next.js server-side rendering and serverless functions.
   - Free plan: $0, 300 credits/month, custom domains with SSL, Git-based deployments and deploy previews; hard limits prevent automatic overage charges on Free.
   - Netlify support has explicitly confirmed commercial projects are allowed on the Free plan, provided the service itself is not resold. The credit limit may be restrictive; monitor actual consumption.
   - Official references: Netlify pricing and web-app framework support; Netlify staff confirmation of commercial Free-plan use.
2. **Cloudflare Workers Free — second candidate / technical alternative.**
   - Workers Free includes 100,000 requests/day, 10 ms CPU per invocation and 128 MB memory. Static asset requests are free/unlimited.
   - Cloudflare's current Next.js recommendation is vinext on Workers. vinext is actively developed and documented for migration from existing Next.js apps, but compatibility must be checked against this app before production. Cloudflare also documents OpenNext for existing projects.
   - Cloudflare Workers Paid starts at $5/month. Free-plan suitability for a business-critical commercial admin should be checked against Cloudflare's current plan terms; do not assume all Cloudflare Free offerings have identical business-use conditions.
   - Official references: Workers pricing/limits, Next.js/vinext migration docs, OpenNext docs.
3. **Render Free — not suitable for production.**
   - Render's own documentation explicitly says not to use free web services for production applications. Keep it for experiments only.
4. **GitHub Pages — not suitable as the only host for this application.**
   - It is static hosting and does not run the Next.js server-side routes/functions needed by the current admin and parser. GitHub remains source control/CI, not the permanent application server.
5. **Supabase Free remains the database candidate, not the web host.**
   - Current published Free limits include 500 MB database, 5 GB egress, 1 GB file storage and automatic pause after one week of inactivity. Daily admin use may avoid inactivity pause, but free-tier backup/availability limits must be considered before relying on it for live operations.

### Browser automation is a separate hosting decision
- Cloudflare Browser Run supports Playwright, but Workers Free provides only 10 browser minutes/day, 3 concurrent sessions and a 60-second browser timeout. It also identifies Browser Run traffic as bot traffic; it does not disguise the browser as a normal visitor. Temu must explicitly approve the identified access route before use.
- Browser Run's 10-minute daily allowance may be enough for a small technical experiment but is not yet proven sufficient for the store's parser workflow.
- Do not assume the browser worker must share the same provider as the admin website. A split architecture (Netlify app + separate approved browser service) remains possible.
- Existing `playwright-core` + `@sparticuz/chromium` dependencies do not automatically run in Cloudflare Workers; Cloudflare Browser Run uses its own `@cloudflare/playwright` integration. Compatibility changes would be needed and must be tested in a separate branch/Preview.

### Recommended next sequence
1. Keep developing on the current setup; no immediate migration.
2. Make a separate hosting portability review of server routes, auth/session handling, file uploads, environment variables, image handling and any Vercel-specific APIs.
3. Run a non-production Netlify Free proof of concept from a separate branch or temporary test project; validate build, login, Supabase calls, API routes and custom domain support without moving the live app.
4. In parallel, assess Cloudflare vinext/OpenNext compatibility, especially authentication and server-side route handlers.
5. Test browser automation separately: local Chromium, Cloudflare Browser Run free limits, and only other options that do not require unapproved payment. Keep Temu access disabled until written permission.
6. Compare actual measured monthly use and commercial terms before choosing the live host.

No hosting account was created, no code migrated, no domain purchased, no paid plan selected and no Production resource changed.


## Hosting decision clarification and continuation point — 9 December 2026

The user clarified that the primary goal is **free hosting**. Netlify Free ($0, 300 credits/month) and Cloudflare Workers Free are the two free candidates. The earlier discussion of Netlify Personal (~$9/month) and Cloudflare Workers Paid (from $5/month) is only a fallback comparison if free hosting proves insufficient; it is not approval to pay.

**Current recommendation: test Netlify Free first; keep Cloudflare Workers Free as the alternative.** This is based on the apparently more straightforward Next.js deployment path for the current Next.js 15.5.9 app, not because Cloudflare is inferior or because the cheaper option is worse. Cloudflare remains a valid candidate but requires a closer compatibility check (OpenNext/vinext, server routes, auth and browser runtime).

The expected usage pattern is modest after initial setup: managers first enter the products already in stock, then generally add products only occasionally (possibly one or two at a time). The exact initial catalogue size is not yet known. Netlify's 300 credits are a shared usage budget, not 300 products or requests. Deployments, bandwidth, requests and server compute consume credits. This pattern makes Free plausibly sufficient, but only a real usage test can establish that. The initial catalogue population and supplier parser activity must be included in the test. Netlify Free has a hard monthly limit; exhaustion can suspend the service until reset or upgrade.

**Next step:** inspect the current app for Netlify portability (routes/API, Supabase auth/session refresh, environment variables, uploads/images, Vercel-specific APIs, Chromium/Playwright packaging). Produce a checklist first. If viable, obtain user approval before creating a separate test deployment. Measure actual credit use on the initial catalogue population and later ordinary use. Compare Cloudflare Free on compatibility, not price alone.

Full hand-off: `docs/CONTINUATION_REPORT_2026-12-09_HOSTING.md`.

No Netlify/Cloudflare account, migration, paid plan, domain purchase or Production change has been made. Production remains untouched.


## Lightweight supplier import — implementation started (9 December 2026)

The user approved starting a simpler first version of supplier information import, without AliExpress developer registration, seller/business-account setup, paid scraping services or API integration.

### Implemented in `feature/admin-foundation`
- The existing product editor remains the single workflow: paste an AliExpress URL, run the import, review editable description/facts, then save the product.
- The AliExpress Playwright adapter now reads rendered page text while scrolling through the page, allowing lazy-loaded sections to appear before the text is sent to Gemini.
- The parser still captures a small set of page screenshots for visual/OCR context. Gemini is instructed to extract only factual product information and ignore prices, discounts, sales, seller ratings, stock and variant combinations.
- The extracted summary now fills the product description field when that field is empty; the manager can edit it before saving.
- CAPTCHA/access restrictions are not bypassed. Temu automatic page scraping remains disabled; the existing seller-provided materials workflow remains the fallback until a permitted automatic route is established.

### Boundaries and verification
- The text capture uses the rendered document text (`document.body.innerText`) gathered during browser scrolling. It does not use the operating-system clipboard, and it cannot guarantee that every hidden, inaccessible or non-rendered block is included.
- AliExpress AI Review/Overview is not yet confirmed to appear in the captured text on all sessions/locales.
- Code is committed, but runtime behaviour and the next Preview deployment still require verification. Do not claim the parser is working end-to-end until a Preview deployment is available and the route is tested.
- No API registration, paid service, database/schema change, Production deployment or Production resource change was made.


### Lightweight supplier import — Preview build verification (9 December 2026, 18:19 UTC)

- Vercel Preview deployment for branch `feature/admin-foundation`, commit `19a9fbbdbdb61b291e8fade7f11f9b275065002a`, reached **READY**.
- Preview URL: https://instabot-n73ktfy39-mad-project.vercel.app
- Vercel build log confirms `next build` completed successfully, TypeScript/lint validation stage completed, static page generation completed, and route `/api/products/parse` was included in the build.
- Build emitted a non-fatal warning that the lockfile is missing SWC dependencies; build still succeeded. This warning should be reviewed separately if it recurs.
- No runtime error/warning logs were present for this deployment at the time checked. This does not prove the authenticated parser route has been exercised.
- **Still unverified:** actual browser launch in the deployed function, AliExpress text capture, AI Review capture, Gemini response, and end-to-end save into a product record. No live supplier page was opened and no test product was created.
- Production remains untouched.


### Supplier parser hardening — Preview verification (9 December 2026, 18:23 UTC)

- Latest Preview deployment for `feature/admin-foundation`, commit `dbf9badbe4f83c1ecaff71a6fd468c543791ad87`, reached **READY**.
- Preview URL: https://instabot-jcsv6ekr9-mad-project.vercel.app
- Build completed successfully in 32 seconds. Next.js compilation, lint/type validation and static page generation succeeded; `/api/products/parse` is present in the deployed build.
- The non-fatal SWC lockfile warning remains and should be cleaned up in a separate dependency/lockfile task.
- No runtime logs were recorded for this deployment during the checked 15-minute window. The authenticated parser endpoint has therefore not yet been exercised.
- **Still unverified:** Chromium launch in Vercel, AliExpress page capture, image/OCR extraction, Gemini response and saving parsed facts into a product record. This requires a real AliExpress URL and an authenticated Preview session.
- Production, Supabase and MadStore remain untouched.


### Preview configuration blocker found during first admin test — 9 December 2026

- User's first attempt to open/test the parser surfaced `Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY`.
- Traced the exact message to `lib/supabase-admin.ts`. It is raised by the shared server-side products API client, not by the AliExpress parser or Gemini. The admin page loads products through `app/api/products/route.ts`, which requires the server-only service-role client.
- Confirmed the Preview branch had `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `GEMINI_API_KEY`, but lacked the separate server-side `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` variables.
- Added `SUPABASE_URL=https://pycwcdtvuqvtgekponkq.supabase.co` to Vercel Preview, scoped only to `feature/admin-foundation`. No secret value was exposed.
- Remaining blocker: `SUPABASE_SERVICE_ROLE_KEY` is not available through the connected Supabase tools. It must be added securely by the project owner in Vercel Preview environment variables; never send or paste this key into chat or source control. Do not add it to Production.
- After the key is configured, trigger a new Preview deployment so the new environment variables are loaded, then retry the admin page. This is required before the parser route can be tested from the UI.
- No database/schema/RLS changes were made. Production and MadStore remain untouched.


## AliExpress CAPTCHA — diagnosis and user-browser capture fallback, 9 December 2026

The user tested the server-side Playwright parser and AliExpress returned a CAPTCHA/access-restriction page. The parser correctly returns a blocked result and does not attempt CAPTCHA solving, fingerprint disguise, proxy rotation or other access-control bypass. Vercel runtime logs for the last 30 minutes were queried but contained no matching `parse` records, so the exact server-side response details are not available beyond the UI's explicit blocked classification.

A second, compliant path has been added:
- The product editor now offers a user-browser capture fallback when server-side Playwright is blocked.
- The administrator opens the same AliExpress product in their ordinary browser, scrolls through the page to allow desired sections/images to render, and invokes a one-time bookmarklet.
- The bookmarklet copies the current page URL, title, visible page text and up to six public AliExpress CDN image URLs. It does not solve or hide CAPTCHA and does not automate account access.
- The administrator pastes the captured JSON into the product editor; the authenticated `/api/products/parse-capture` route sends the visible text and any safely fetched CDN images to Gemini for Ukrainian factual extraction.
- Image downloads are restricted to AliExpress CDN hostnames; arbitrary URLs are not accepted. This fallback is subject to the ordinary browser being able to view the product page. If AliExpress also presents a CAPTCHA in the user's browser, stop and use a permitted manual/API route.

New code:
- `app/api/products/parse-capture/route.ts` — authenticated capture parsing endpoint.
- `app/page.tsx` — copyable bookmarklet, paste field and capture analysis action.
Commits: `a3e8a1d` (endpoint), `56c701b` (UI), `374a532` (JSX correction).

The original server-side Playwright parser remains available as the first attempt. The browser-capture path is a fallback, not a claim that AliExpress CAPTCHA has been removed.

## Product source selector correction

The add/edit product selector now exposes only **AliExpress** and **Temu**. The old choices **Власний товар** and **Інше** are removed. The product API validates that new/updated records use one of the two supported sources. “Власний товар” is not a separate stock source/table; it can be a topic in a future customer conversation. A future internal article code is a separate unfinalized idea for correlating webhook events with products.


## Product information capture — manual screenshots + Gemini Vision (9 December 2026)

**Latest confirmed direction:** remove the need for an automated AliExpress/Temu page parser. The administrator opens the product in the supplier's mobile app, takes screenshots of relevant product details and infographics, and uploads multiple images directly in the product editor. The authenticated admin backend passes those images to Gemini Vision, which extracts factual product information and OCR text/numbers into editable Ukrainian fields. The administrator reviews and corrects the result before saving.

This replaces the earlier server-side Playwright and bookmarklet/browser-capture workflows as the approved product intake path. No browser bookmark, external browser, PWA share target, supplier API, scraping, or CAPTCHA handling is needed for this workflow. The image upload must work from the phone/tablet gallery, support multiple screenshots, preview/removal, and avoid saving supplier screenshots as product gallery assets by default. Keep the existing factual-only extraction limits and manual variant entry. Do not silently overwrite manager-approved facts. Old parser code/UI should be removed or disabled in a controlled implementation after dependency review. Preview only; Production remains untouched.


### Supplier link handoff — optional UK-side AI Review (9 December 2026)

The administrator may also send the supplier product URL to the developer/user, who can open it through their UK-side AliExpress experience where AI Review may be available, capture relevant information as screenshots, and upload those screenshots to the same Gemini-assisted product form. This is an optional human-assisted route, not an automated integration or a required dependency. The source URL remains attached to the product record as usual. No promise that AI Review is available for every item or account; do not rely on region spoofing or automated access.

### Supplier URL handoff — corrected responsibility (9 December 2026, 18:50 UTC)

The administrator sends **only the AliExpress product URL** to the developer/user. The developer/user—not the administrator—opens the link using UK-side AliExpress access, personally takes the relevant screenshots (including AI Review/specifications/infographics where available), and uploads those screenshots into the Gemini Vision analysis flow in the admin. The administrator does not take, select, or upload screenshots in this handoff path.

This correction supersedes the earlier wording that could be read as asking the administrator to take screenshots. The handoff is URL-only for the administrator. AI Review may not be available for every product/account. No automated fetching, scraping, location spoofing or CAPTCHA bypass is involved.

## Current checkpoint — supplier URL handoff and Gemini screenshot analysis (9 December 2026, 18:53 UTC)

Current confirmed human workflow: administrator sends only the AliExpress product URL. The developer/user opens it through UK-side AliExpress access, personally takes screenshots of AI Review/specifications/description/infographics where available, and uploads those screenshots through the admin product editor. The administrator does not take, select, or upload screenshots. AI Review availability is not guaranteed. No page scraping, bookmarklet, location spoofing or CAPTCHA bypass.

Code changes on feature/admin-foundation:
- Commit 70811bc: replaced the old supplier parser UI in app/page.tsx with developer-owned screenshot upload, preview/reorder/remove and Gemini analysis controls.
- Commit b9da3c1: added authenticated endpoint app/api/products/analyse-images/route.ts.
- Commits 55ac5b7, b7400e0, 2663886, 7576d68: removed obsolete Playwright parser route, capture/bookmarklet route, Temu screenshot parser route and lib/supplier-parser.ts.
- Screenshot inputs are held in request memory and passed to Gemini; no persistent screenshot storage is used.
- Endpoint limits: 1–8 images; JPEG/PNG/WebP; 5 MB per image; 12 MB total.
- Gemini prompt restricts extraction to factual product characteristics and OCR from infographics; excludes prices, discounts, seller ratings/stock, sales, SKU and selectable variants. It returns Ukrainian structured facts and warnings.

Verification state: implementation is committed, but not yet build-verified or tested in a live Preview session. Do not tell the user to test until a Preview deployment is READY and the build/runtime are checked. Verify Preview environment variables (GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) and the configured Gemini model. Product screenshot upload is transient and does not require a database migration.

Next actions:
1. Inspect the new Preview deployment triggered by these commits and wait for a definitive READY/ERROR state.
2. If build fails, fix only the Preview branch and record the exact failure.
3. If READY, test authenticated screenshot upload with a small, non-sensitive sample, confirm Gemini output, error handling and that screenshots are not persisted.
4. Review the mobile preview-list styling and accessibility.
5. Review and remove unused Playwright dependencies from package.json and lockfile only after confirming no other code imports them.
6. Continue from docs/CONTINUATION_REPORT_2026-12-09_SCREENSHOT_HANDOFF.md.

Production, production environment variables, Supabase schema and MadStore were not changed.

### Preview deployment check — 9 December 2026, 18:54 UTC

Checked Vercel for the new screenshot-analysis endpoint commit b9da3c1fee0933c0262a6d4e99561eda879f6868 on feature/admin-foundation. Vercel returned no deployment record yet for that commit. The most recent deployments returned by the branch history query were older documentation commits and had ERROR state; they do not verify this new implementation. Therefore the current screenshot workflow remains unverified and no Preview URL should be given to the user for testing yet. Recheck Vercel after the Git integration has had time to create the Preview deployment.


## Screenshot analysis / Gemini Vision Preview verification — 11 December 2026

**Implemented code is now build-verified and deployed to Preview. Runtime upload verification remains pending.**

- Vercel project `instabot`, branch `feature/admin-foundation`.
- Created Preview deployment from branch HEAD `f270a1a8df9c0587d0fcb1bc042189810e9c9c58`: `dpl_BH6dGNZ5Q11FEXQBT1U1dF6YWKgp`.
- Preview URL: https://instabot-3pllvbwoc-mad-project.vercel.app
- Deployment state: **READY**.
- Next.js 15.5.9 production build compiled successfully, passed lint/type validation, generated all 8 static pages and completed serverless function tracing.
- Build output explicitly lists `/api/products/analyse-images`.
- Preview environment contains branch-scoped `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; values were not decrypted or exposed.
- `GEMINI_MODEL` is absent, so the route defaults to `gemini-3.8-flash`. Current Google documentation confirms this model and the image-capable `generateContent` request path.
- Non-fatal build warnings: Supabase JS/realtime Node API references in the Edge middleware bundle, webpack large-string cache serialization, and deprecated ESLint 9.35.0. The build itself passed.
- Earlier Vercel ERROR deployments were stale commits. The latest one at `60ec2b8` failed on an old JSX parse error in the former parser UI; the current branch HEAD builds successfully.
- **Not yet verified:** authenticated Gemini API response with a real screenshot; warning/error response handling; screenshot non-persistence at runtime; phone/tablet interaction checks.
- Vercel Preview SSO protection is enabled. No authorized Supabase user session was available for this work session, and no user/manager account was created.

Production, Production environment variables, Supabase schema/RLS and MadStore were not changed. No paid services or TinyFish were used.

**Next step:** use an existing authorized account to test one small, non-sensitive screenshot upload in Preview; then verify response fields and confirm screenshots are not persisted.


## Product intake UX clarification — 11 December 2026

The user confirmed a simpler add-product flow: before Gemini analysis, show only the supplier source, supplier URL and a large screenshot upload area. Do not show empty product-information fields before analysis. After analysis, reveal the populated, editable factual product fields for review. If facts are missing or uncertain, leave them blank or flag them rather than inventing values.

Colours, selectable sizes and all shop variants are added manually after analysis. Gemini must not generate variant groups, values, combinations or stock. Variant/colour photos are associated manually, preferably by URL.

Image handling decision: prefer external image URLs when reliably accessible and permitted. If an image must be uploaded/downloaded, durable object storage is required. Supabase Storage is the first candidate to inspect, but no bucket, policy, paid storage or migration is approved yet. Never treat PostgreSQL, GitHub or Vercel deployment files as permanent image storage. Gemini analysis screenshots remain transient and are not stored by default.

The detailed requirements are in `docs/requirements/PRODUCTS_AND_VARIANTS.md`. The current Preview Gemini endpoint still needs an authenticated runtime test; this UX clarification is a requirements update, not a claim that the new UI has been implemented.


## 11 Dec 2026 — product editor correction

- Confirmed: Gemini reads only general product characteristics from supplied screenshots. It must not identify or create colour/size variants or stock. Variants are always entered manually.
- Added hierarchical manual variant controls in the product editor: colours with optional image URL and colour-level stock, sizes nested under each colour with independent stock, and standalone sizes for size-only products.
- Connected product API save/load to the existing `product_colors` and `product_sizes` tables. Existing product records load their variant groups into the editor.
- New product form hides price/photo/description/stock/variant fields until screenshot analysis completes; name, source/link and screenshot handoff remain visible before analysis. Existing products open in full edit mode.
- Gemini 503/429 responses now return a clear temporary-overload message and the UI offers “Повторити аналіз”. This is a handling improvement, not proof of a successful Gemini runtime request.
- No parser or automated AliExpress/Temu gallery extraction is being implemented.
- Changes are on `feature/admin-foundation`; Preview build/runtime verification is still required before claiming the UI or persistence works end-to-end.


## 11 Dec 2026 — AI provider migration

- Replaced Gemini request in `app/api/products/analyse-images/route.ts` with OpenAI Responses API.
- Default Preview model: `gpt-6.1-terra`; supports image input and strict Structured Outputs. The endpoint submits all supplied screenshots as base64 image inputs at original detail and expects a strict JSON schema for title, summary, factual characteristics, and warnings.
- The extraction prompt explicitly forbids colour/size variant detection or creation. Variants remain administrator-entered manually.
- Added one retry for transient 408/409/429/5xx responses and a friendly retryable error response.
- Vercel Preview env configured: `OPENAI_VISION_MODEL=gpt-6.1-terra`, scoped to `feature/admin-foundation` only. `OPENAI_API_KEY` is not present yet; it must be added as an encrypted Preview-only secret to run live tests.
- The endpoint no longer calls Gemini. Existing `GEMINI_API_KEY` Preview secret is temporarily retained pending successful OpenAI runtime test, then can be deleted. Production was not changed.
- Build and runtime verification are pending after the OpenAI key is configured.


## 11 December 2026 — authoritative handoff (latest; supersedes stale status above)

**Repository:** `madstoreuk/InstaBot`  
**Branch:** `feature/admin-foundation`  
**Verified HEAD:** `f4cd38688ee8b3c4425674539172ce60179ea112`  
**Current phase:** private, mobile-first product admin; Products first. Orders, returns, customer-facing bot and full Instagram automation are deferred.

### Product direction — current truth
- The admin is an internal Excel replacement. Instagram Direct remains the customer conversation channel. There is no public storefront, public catalogue, checkout or admin Direct inbox in the current phase.
- UI role wording is only «адміністратор»; never «менеджер», «мама» or «тётя».
- Product source options must ultimately include AliExpress, Temu and власний товар. Each product uses one source type; multiple supplier links may be stored where relevant. Current code/API still only accepts AliExpress or Temu — this is an implementation gap.
- Price is entered manually in UAH. Product image storage is URL-only; do not store product image binaries.
- Physical stock and expected incoming stock are separate.
- Variants are manually entered and hierarchical: colour blocks with their own optional image and stock; sizes nested under each colour with their own stock; standalone sizes for size-only products; product-level stock when there are no variants. Never flatten colour/size combinations.
- New product intake begins with name, source/link and developer-provided screenshots. After successful analysis, show editable facts, price, image URL and manual variant controls. Existing products open in full edit mode.
- AI reads only general facts common to variants: materials/composition, dimensions, weight, package contents, functions/technical characteristics, use and care. AI must never create or infer colours, sizes, combinations, variant photos or stock. The administrator enters all variants manually.
- No supplier-page parser, gallery scraper, Temu browser automation, CAPTCHA bypass, proxies or paid scraping service is currently approved or in scope.

### Verified implementation snapshot
- Next.js 15.5.9 / React 19 app; package scripts include `build` and `lint`.
- Product UI and API files exist: `app/page.tsx`, `app/api/products/route.ts`, `app/api/products/analyse-images/route.ts`.
- Hierarchical variant migrations exist in repository:
  - `supabase/migrations/20261209103237_add_hierarchical_product_variants_and_stock.sql`
  - `supabase/migrations/20261209110000_add_supplier_product_facts.sql`
  Repository presence does not prove they are applied to the live database.
- Product API authenticates a Supabase user, then performs privileged reads/writes using `supabaseAdmin`. The inspected code does not enforce an administrator allowlist/role before using service-role access. Treat authorization review as a critical blocker before real product data is entered.
- Variant replacement is a sequence of deletes/inserts, not a transaction. Failure partway through may leave product/variant data inconsistent. Add atomicity/rollback handling before relying on it.
- Current UI and API still contain legacy terminology and workflow copy (e.g. «менеджер»); audit and correct to «адміністратор».
- Current UI/API source selector exposes only AliExpress and Temu; «власний товар» is not yet implemented.
- `package.json` still includes `@sparticuz/chromium` and `playwright-core`, although automated supplier parsing is not approved/currently used. Do not remove until imports and deployment dependencies are checked.

### OpenAI Vision configuration — verified 11 Dec 2026
- `app/api/products/analyse-images/route.ts` uses OpenAI Responses API and `process.env.OPENAI_API_KEY`.
- Model selection is `OPENAI_VISION_MODEL`, fallback `gpt-6.1-terra`.
- Vercel environment variable `OPENAI_VISION_MODEL=gpt-6.1-terra` is configured for Preview / `feature/admin-foundation`.
- `OPENAI_API_KEY` exists as a sensitive/secret variable for Preview / `feature/admin-foundation`. Its value is not exposed in this report. Vercel's environment read returned a non-empty decrypted-presence indicator; never print or copy the secret.
- Existing `GEMINI_API_KEY` Preview secret is retained for now; remove only after OpenAI runtime test succeeds and after explicit cleanup review.
- The endpoint accepts 1–8 JPG/PNG/WebP screenshots, max 5 MB each / 12 MB total; screenshots are sent transiently to OpenAI and are not intentionally stored.
- One retry is implemented for transient 408/409/429/5xx provider responses.
- Do not state that Vision works end-to-end until an authenticated live screenshot request has been tested.

### Latest Preview deployment — verified
- Deployment: `dpl_8TfQ87gWMMycXMePADvbkJLT31W8`
- URL: https://instabot-2fqlg1wh5-mad-project.vercel.app
- Branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- State: **READY**
- Commit: `f4cd38688ee8b3c4425674539172ce60179ea112`
- Build: Next.js compile succeeded; lint/type validation step completed; static generation 8/8; deployment completed.
- Build warnings: Supabase JS/realtime package imports Node.js APIs unsupported by Edge Runtime in middleware dependency trace; webpack warns about serializing a large string (~108 KiB); npm warns ESLint 9.35.0 is deprecated/unsupported. These are warnings, not build failures.
- Deployment is Preview only. Production deployment ID remains `dpl_9FUb49Ec4L6NenrG7Ytu58CLBZ1L`; it was not changed or promoted.
- No authenticated runtime test, product CRUD test, variant round-trip test, or OpenAI screenshot test has been completed in this handoff.

### Full audit — first code-review findings
1. **Critical — privileged API authorization:** product API accepts any authenticated Supabase user, then uses service-role client. Add an explicit server-side administrator authorization gate before every privileged operation; do not rely on middleware/session presence alone.
2. **Critical — schema/RLS deployment state unknown:** verify the exact Supabase project linked to this repo and whether the two product migrations are applied. Never apply migrations blindly.
3. **High — non-transactional variant replacement:** product update/create and variant delete/reinsert can partially succeed. Make the write atomic (e.g. reviewed database RPC/transaction) and test rollback.
4. **High — own-product source missing:** UI/API validation only permits AliExpress and Temu despite the confirmed own-product source option.
5. **High — UI terminology/workflow drift:** current screens still contain «менеджер» copy and obsolete handoff/bot messaging; correct against the latest admin-first requirements.
6. **Medium — unused browser dependencies:** Playwright/Chromium packages remain. Trace imports and bundle impact before removing; do not reintroduce supplier automation.
7. **Medium — environment template drift:** inspect `.env.example` and align OpenAI variable documentation; never put actual secrets in Git.
8. **Not verified:** mobile layout, login/session behavior, RLS policies, CRUD, variant persistence/reopen, image URL behavior, screenshot non-persistence, OpenAI API response, error paths, and production separation.

### Exact continuation sequence
1. Re-read this report and `MASTER_PROJECT_PROMPT.md`, `docs/PROJECT_ARCHITECTURE.md`, `docs/DECISIONS_AND_OPEN_QUESTIONS.md`, `docs/requirements/PRODUCTS_AND_VARIANTS.md`.
2. Confirm Vercel Preview remains READY and fetch its runtime page/API behavior. Keep tests non-destructive.
3. Inspect Supabase project linkage and migration history/RLS/policies; do not mutate database until confirmed.
4. Fix administrator authorization and atomic variant persistence before entering real data.
5. Align source options and UI copy with confirmed requirements.
6. Run type/build/lint and then authenticated Preview tests: add product → save → reload → edit → verify colours/nested sizes/standalone sizes/stock/expected stock; test validation and rollback.
7. Test OpenAI Vision with one small non-sensitive screenshot using an authorized admin session; verify Ukrainian facts, no variants, warnings, provider errors and no screenshot persistence.
8. Review mobile layout on phone-sized viewport.
9. Only after the above, clean stale Gemini/browser dependencies and update documentation.
10. Production, production env, production database and MadStore remain out of scope unless explicitly approved.

**No production release, database migration, RLS change, product record mutation, or MadStore change was performed as part of this handoff.**

## 14 December 2026 — API and Supabase security audit
See `docs/CONTINUATION_REPORT_2026-12-14_API_SUPABASE_SECURITY_AUDIT.md` for the complete evidence and continuation plan.

- Supabase FayniLedi project `pycwcdtvuqvtgekponkq` is ACTIVE_HEALTHY; 13 public tables, all RLS enabled, no RLS policies, no anon/authenticated table grants, service_role only. All app tables currently empty. Four migrations applied; supplier-facts migration filename/version mismatch recorded in the report.
- Critical authorization gap patched on `feature/admin-foundation`: middleware, product API and OpenAI Vision endpoint now require the one existing owner account, not any authenticated user. Passkey remains deferred.
- Vercel Preview `SUPABASE_SERVICE_ROLE_KEY` and legacy `GEMINI_API_KEY` metadata changed to sensitive; Preview branch scope preserved.
- New Preview deployment from commit `cab96d7` was queued; build/runtime verification remains pending.
- Remaining high-priority work: verify deployment, secure public setup/signup configuration, make variant writes atomic, sanitize API errors, reconcile migration version naming.
- No Production, Supabase schema/data/Auth settings, or MadStore changes were made.


## Current MVP reset — 14 December 2026

**New confirmed priority:** simplify the first usable release to a manual product database. The purpose is to gradually familiarise administrators with maintaining products in the admin instead of Excel. Do not require AI analysis, supplier screenshots, parsing, or complex variants to create or edit a product.

First-stage product record: manually entered product name, optional description/notes, manually entered UAH selling price, product photo URL (optional), supplier/source information as optional reference, and a simple physical stock quantity. Keep the form short and usable on a phone. Save and edit must be straightforward.

Design the data model so optional fields and later capabilities can be added without rebuilding the product register. Advanced colour/size variants, expected stock, supplier links, OpenAI Vision facts, stock movement history and integrations are future extensions, not blockers for the manual MVP. Do not delete existing schema or migration history; assess compatibility before any schema change.

The previous screenshot-first/OpenAI intake flow is postponed, not required for this first release. The earlier complex hierarchical variant workflow and atomic variant persistence are not current MVP tasks. Security audit findings remain active: preserve the server-side administrator gate, verify Preview deployment, and keep Production untouched.

Current implementation state and evidence: `docs/CONTINUATION_REPORT_2026-12-14_API_SUPABASE_SECURITY_AUDIT.md`.



## Project-wide feature status register — 14 December 2026

**Important: postponed does not mean deleted or rejected.** Previously discussed and documented capabilities must remain in the project documentation with their requirements and rationale intact. They are not part of the first simple product-register release and must not be silently removed from the roadmap.

### Active now
- Complete the security/API and Supabase audit; verify the latest Preview deployment and authorization behaviour.
- Implement a basic private, mobile-friendly manual product register: required name; optional notes/description; manually entered UAH selling price; optional photo URL; simple physical stock quantity.
- Keep the design extensible without building future subsystems in advance.

### Postponed — retain requirements and revisit in later stages
- Product variants: hierarchical colours and per-colour sizes, including standalone sizes and variant-specific photos/stock.
- Expected incoming stock, receiving stock, sales actions and stock-movement/history records.
- Supplier references and integrations: AliExpress, Temu and own-product source; supplier links and future product-information capture.
- OpenAI Vision screenshot analysis/OCR for common product facts. Provider configuration/code may remain in the branch, but it is not required by the simple manual MVP and must not block it.
- Product image upload/storage beyond an optional external photo URL.
- Orders and customer order form; order items and shared order records.
- Payments, manual bank-transfer verification, deposits, payment reports, returns and order lifecycle.
- Nova Poshta/Ukrposhta dispatch, tracking numbers and copyable customer messages.
- Instagram comments/Direct webhook activity, notifications/push, customer/order matching and related admin activity.
- Customer-facing bot, automated replies and Direct inbox/conversation management.
- OLX feasibility/integration and strict separation of shop vs personal listings.
- Mandatory Passkey and final Production account/authentication hardening.
- Hosting migration/portability work and any paid infrastructure choices.

Each item above remains documented in its existing requirements, decisions, architecture notes or historical handoff. Do not delete those documents or requirements because the feature is postponed. When a feature is resumed, re-check current provider/API capabilities and implementation state before acting.

### Scope rule
Only the basic manual product register is the current product implementation target. Other modules and advanced product capabilities have status **POSTPONED** unless a later dated decision explicitly promotes them. Security fixes required to safely operate Preview remain active; Production stays out of scope.



## Active scope update — 14 December 2026, 14:37 UTC

The active admin is now a small internal shop-operations system, not merely a product list. Instagram is excluded from the current admin UI and operational scope; all Instagram integrations, notifications, Direct workflows and customer automation remain POSTPONED and documented for later. This is a phase boundary, not cancellation.

### Active implementation target
1. **Products:** simple manual product records (name, optional notes, manual UAH price, optional photo URL).
2. **Inventory:** track physical stock plus quantities in transit to the mother and to the aunt separately. On arrival, the administrator records receipt against the correct destination; the received quantity is automatically added to physical stock and removed from that person's in-transit quantity. Keep a traceable receipt event/history so quantities are auditable. Do not silently allow receiving more than the recorded in-transit quantity without an explicit adjustment path.
3. **Orders:** provide a quick, simple internal way to create/record orders, select products and quantities, and track a small agreed set of statuses. Exact status transitions, payment and dispatch rules require workflow discovery before automation.
4. **Returns:** capability is a future requirement, but detailed return/refusal/refund/stock-restock rules are **OPEN / NEEDS DISCUSSION WITH THE MOTHER**. Do not invent the workflow or automate stock/payment effects yet.

### Explicitly out of current scope
- Instagram in navigation, product/order screens, notifications or workflows. Keep all Instagram requirements and code/history retained as POSTPONED; do not delete integrations or migrations as part of this phase reset.
- Public storefront, customer checkout/payment gateway, automated customer messaging.

### Next technical step
Inspect current Preview code, product/order schema, migrations and authorization boundaries read-only; map what can be reused for the new stock-in-transit and basic order workflows. No schema change until compatibility and safe server-side authorization are verified. Production and MadStore remain untouched.


## Mobile catalogue and internal order cards — 14 December 2026

Confirmed direction is documented in `docs/requirements/MOBILE_CATALOG_AND_ORDER_CARDS.md`.

- The workflow creates an **internal order card**, not a customer-facing cart, checkout, buyer account or CRM record. Do not label it "My Cart".
- The mobile catalogue is both the stock view and the place to select products/variants for an order-card draft. The selected colour (and its nested size, where applicable) must show physical stock and separate in-transit balances to the two named recipients, using their actual names in the UI rather than hardcoded family labels.
- Adding an item to the order-card draft happens directly from the selected product/variant view. No separate cart page is required.
- Catalogue products have no fixed selling price. Each line in an internal order card receives a manually entered sale price for that particular sale; multiple products/variants and quantities are supported.
- Preserve optional hierarchical variants (colour parent, sizes nested under colour, plus colour-only/size-only/no-variant products) and optional manually entered product facts such as material, contents and dimensions. Keep advanced fields visually unobtrusive; future screenshot/AI extraction must not be required.
- Order cards should appear as compact mobile list items and expand inline, without navigating to a separate page. Search keys and customer details are not finalised; do not require a buyer name, Instagram handle, contact details or tracking number without further confirmation.
- Mobile navigation placement is not decided. The previous text examples are explanatory wireframes, not approved visual design; a dedicated mobile visual-design pass is required.
- Adding items to a draft does not change stock. Stock decrement timing remains unresolved.


## Order-card and product-card clarification — 14 December 2026

The latest confirmed interaction and finance rules are detailed in:
- `docs/requirements/MOBILE_CATALOG_AND_ORDER_CARDS.md`
- `docs/requirements/INVENTORY_AND_ORDERS.md`

Key corrections to earlier tentative notes:
- **Product cards**, not order cards, expand inline from the catalogue list. Compact product rows show a useful stock summary and quick colour/size selection; the expanded product card provides full editing, variant, stock receipt/adjustment and add-to-order-card actions.
- Stock must distinguish physical quantity, quantity currently in active order cards ("in processing"), and in-transit quantities for each configured recipient. Do not merge these. Adding a product to an order-card draft does not immediately decrement physical stock. The exact reservation/decrement point remains open.
- Receiving a shipment is initiated from the expanded product card and requires recipient, quantity and confirmation. Manual stock corrections also require confirmation.
- The order card is temporary, manually progressed through Created → Awaiting dispatch → Sent → Delivered or Refused. When resolved, it is deleted; there is no archive or permanent order history.
- When marked Delivered, post the full order total as income dated to the card creation date (not the delivery date), then delete the card.
- When marked Refused, post only the unpaid remainder as a return dated on the refusal date, plus the actual return-delivery cost as "Other expenses" on that date; then delete the card. The prepayment is retained in the described example.
- Financial posting and deletion must be atomic/idempotent to prevent duplicate entries or loss on retries.
- Product catalogue has no fixed price. Every order-card line receives its own manually entered sale price.
- Mobile navigation remains undecided between side/top or another compact pattern; the UI needs a dedicated mobile-first design pass. Text examples are not approved visual designs.


## Confirmed UX requirements — 15 December 2026 (not yet implemented/verified)

- Product workspace should occupy the full available screen on phone/tablet. A permanently visible left sidebar beside Products is not wanted, especially on tablet.
- Navigation is collapsed/hidden by default and opened through a compact menu control. A slide-out drawer/overlay or compact top menu may be selected during UI design; no permanent sidebar that squeezes the workspace.
- Keep the admin minimal and intuitive for non-technical administrators around 50 years old. Do not show inactive future sections as if they already work.
- Instagram conversation/product linking is POSTPONED specifically to the later Instagram integration stage. It is not part of the current admin foundation and is not implemented.

These are confirmed requirements, not implementation claims. Current code/UI still needs inspection and then a small Preview-only implementation/test sequence. Production and MadStore remain untouched.

## Current implementation scope — 15 December 2026

**Active first scope: product catalogue and product management.** Work on the existing application, not a rewrite:
- inspect and preserve the current product CRUD, database, auth and stock behavior;
- refine the catalogue/product-card visual presentation;
- support product create/edit and existing optional variant structure;
- make physical stock, in-transit and active-order quantities clear in product cards/selectors;
- keep the workspace mobile/tablet-first and visually calm, not a raw spreadsheet.

**Next connected scope: manual order cards.** Implement the common manual order workflow without Instagram/OLX integrations: order lines from products/variants, per-line sale price, prepayment and remaining amount, statuses and agreed financial/stock effects. Do not expose inactive future integrations as working sections.

Financial dashboard/prototype is not the first implementation task. Its requirements are documented separately.

Before code changes, inspect the current Preview deployment/build and exact existing implementation. Keep all work on `feature/admin-foundation` Preview only. Do not touch Production or MadStore. No schema migration, storage migration or deployment is implied by documentation updates alone.


## Deployment workflow — 15 December 2026

- Automatic Vercel Preview deployments are disabled for this project while implementation is in progress. GitHub commits must not automatically queue Preview builds.
- Preview should be enabled and deployed only as a deliberate, separate verification step when requested/ready. Do not treat a documentation or code commit as approval to start a Preview build.
- Production remains out of scope and must not be changed.

## Active implementation handoff — 15 December 2026, 17:15 UTC

### Collaboration and deployment rules (confirmed)
- Continue an implementation slice until it is coherent and ready for end-to-end testing; do not stop at an arbitrary subtask and describe the next obvious coding step as if that were completion.
- After each meaningful code change, update this status file and the relevant requirements/architecture documents in the same work session. Keep implementation state, verification state and deployment state distinct.
- Vercel Preview deployments are intentionally disabled during implementation. Git commits, including documentation-only commits, must not automatically queue Preview builds. Re-enable/run Preview only as an explicit verification step after the coherent slice is ready. Production and MadStore remain out of scope.

### Current authoritative workflow for this implementation
- The app is a private internal admin. The current UI must remain simple, mobile/tablet-first, and the active workspace must use the available width; navigation stays collapsed/hidden by default and only usable sections are shown.
- Product catalogue and product management are the first implementation area; temporary manual order cards and their lifecycle are the directly connected next area. Instagram/OLX integrations, public shop/checkout, AI screenshot analysis and finance/economics dashboards are not to be pulled into the current slice unless a dependency is required to close the order lifecycle.
- Product record, hierarchical colour/size variants, supplier source (AliExpress or Temu), product facts/photo, physical and expected quantities are already represented in the current code/schema. Do not downgrade confirmed requirements to a minimal name-only product form. Goods-in-transit recipient balances still need reconciliation with the current schema before implementation; the current DB exposes only aggregate expected_quantity on products/colours/sizes.
- Order cards are channel-neutral and created manually. Required lifecycle: Created → Awaiting dispatch → Sent → Delivered or Refused. Card line prices are entered manually; prepayment and remaining amount are calculated. FOP / non-FOP is an internal classification, not a bank account/card selector.
- Active cards remain in Supabase. Resolved cards are removed only after the corresponding financial-register operation is committed atomically/idempotently. The daily money register remains; no permanent resolved-card archive is currently required.
- Do not decrement physical stock at order-card creation. Active order quantities must remain separately visible; the exact reservation/decrement mechanics must prevent overselling and be implemented consistently with the confirmed lifecycle before this slice is considered complete.

### Audit findings before continuing implementation
- Current product UI is one large ProductsWorkspace; it has product list/detail/editor and an order-composition modal, but no active-order list/detail/status-management workspace.
- Product PATCH/POST currently writes the product row, primary image and variant rows in separate requests/steps; partial failure can leave a partially saved product. Replace with a transactional server-side operation or equivalent rollback-safe implementation before declaring product editing reliable.
- The current create_catalog_order database function immediately calls apply_inventory_movement(..., 'sale', -quantity, ...) while creating the card. This conflicts with the confirmed rule not to decrement physical stock at card creation and must be corrected with active-order availability checks and a single sale movement at the agreed completion point.
- Current orders table has lifecycle/status, totals, prepayment, tracking and return-delivery fields, but does not yet have the required FOP/non-FOP classification. There is no current daily money register table in the inspected public schema.
- Supabase public tables have RLS enabled and the inspected pg_policies query returned no policies. Current server APIs use requireAdminUser() and the server-side admin client; do not expose direct browser writes or weaken RLS. Verify authorization boundaries for every new endpoint.
- The current stock schema has product/colour/size quantities and aggregate expected quantities, but no separate recipient-specific in-transit ledger in the inspected table definitions. Do not pretend recipient balances exist.
- The current project database contains existing product/order test data. Do not reset, truncate or overwrite it during implementation.

### Verification status
- Recent code edits for product form variant payload and primary photo persistence are present in the branch, but no Preview build or runtime test has been run after them because automatic Preview deployment is disabled by instruction.
- No new order lifecycle, financial-register schema, or status-management implementation has yet been verified.
- Do not label the catalogue/order workflow complete until build/type checks and a complete manual Preview test cover product create/edit, variant selection, stock receiving/correction, order creation, status transitions, Delivered/Refused financial posting, retry/idempotency and card removal.
