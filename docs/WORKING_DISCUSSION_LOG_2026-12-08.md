# Working discussion log — 8 December 2026

**Purpose:** preserve the live discussion, assistant proposals, unresolved choices and the user's current thinking so they are not lost between chats.

**Status:** working notes, not an approved specification. Nothing in the proposal sections below should be treated as a user-approved requirement unless explicitly marked as such.

## 1. What the user clarified today

- The user wants to continue building an InstaBot. The idea of helping the user's mother create Instagram Reels is an additional need to consider, not a reason to abandon the bot.
- The mother has said she would like sales to be recorded automatically so that she can later export/download the records. She also says some tasks are easy enough for her to do herself. The user questions whether asking her to do repetitive work defeats the goal of saving her time.
- The user wants the assistant to preserve its proposals and discussion outcomes in this GitHub repository. The user may be busy/on the move and may not read long explanations immediately.
- The user has not approved a final feature list or implementation design in this conversation.

## 2. Assistant proposals discussed — Reels/content helper

These are proposals from the assistant, not confirmed requirements.

### Proposed concept

A low-cost Python-based helper controlled through Telegram, intended to reduce the time the mother spends preparing Reels. It is not an AI video generator and should not depend on paid AI video-generation services.

### Possible workflow (proposal only)

1. Manager sends an AliExpress or supplier product URL to the Telegram bot.
2. A parser collects available product information such as title, product images, model/variant clues and search keywords.
3. The system searches for relevant product demonstration videos or source pages on Chinese platforms and supplier sources.
4. It presents a small set of candidate clips/links for human review.
5. The mother can add her own phone-shot clips.
6. A Python editing pipeline assembles a small number of short vertical Reel drafts.
7. The bot returns MP4 draft(s) in Telegram so the mother can review, save and publish manually to Instagram.

The exact workflow, platform access and automation level remain open. In particular, it has not been confirmed that the mother wants the finished MP4 delivered directly in Telegram.

### Candidate source platforms mentioned

- Douyin — https://www.douyin.com/
- Kuaishou — https://www.kuaishou.com/
- Xiaohongshu / RED — https://www.xiaohongshu.com/
- 1688 — https://www.1688.com/

These are candidate places to investigate, not confirmed sources that can reliably or lawfully be downloaded from automatically.

### Possible technical building blocks

- Telegram Bot for the manager-facing workflow.
- Python for orchestration and media handling.
- FFmpeg as the likely primary video assembly engine.
- MoviePy as an optional higher-level editing helper if needed.
- OpenCV for extracting frames or inspecting clips if useful.
- Ordinary templates, cuts, timing, overlays, captions and logo placement rather than AI-generated video.

AI could optionally help brainstorm concepts, scripts, captions or clip order. It is not intended to perform the video editing or generate the video.

### Important feasibility and rights distinction

Finding a video or a link is different from obtaining a reusable video file. A clip being visible on a Chinese platform does not make it free for commercial reuse. Before a clip is included in a Reel for the shop, the owner should have permission or a suitable licence from the creator/supplier. Prefer supplier-provided downloadable marketing assets or explicit permission. Do not design around bypassing access controls, DRM, private-account restrictions or platform protections.

Meta may limit recommendations for unoriginal or minimally transformed reposts. The content workflow should therefore favour the shop's own footage and genuinely useful original editing, and should not assume that adding a logo or captions makes third-party footage safe or original.

## 3. Sales and order recording — user concern to resolve

The user wants a bot and is considering implementing more of the repetitive operational work in it rather than relying on the mother to perform manual data entry.

The mother's stated idea:
- Sales should be recorded automatically.
- She should be able to export/download the resulting records.

The user's concern:
- If the system still expects the mother to do repetitive recording herself, it may not save her time.
- The bot should reduce the work rather than merely move it into another interface.

No final order workflow was decided today. Before implementation, establish what event should create a sale/order record and what information is available from Instagram Direct or the actual payment process. Do not claim a sale is paid based only on a conversation, payment instruction being sent, or a manually entered status.

## 4. Relationship to the existing InstaBot direction

The repository already contains earlier decisions about:
- Instagram Direct as the customer-facing messaging channel.
- Telegram as the manager-facing bot/admin interface.
- Product information and availability management.
- Comment-to-Direct automation and customer handover.
- Restock-interest subscriptions and Instagram Direct notifications, subject to Meta policy and API eligibility.
- Manual payment at the initial stage.

Today's discussion does not cancel those records. It does mean the overall priority and scope should be reviewed with the user before implementation. In particular:
- Do not assume Reels tooling replaces the core InstaBot.
- Do not assume all older planned features remain top priority.
- Do not build a separate public webshop; the shop's customer-facing presence is the existing Instagram account.
- Do not add a paid AI video-generation service.
- Do not implement new features, change Meta settings, deploy, or alter production integrations solely because they appear in these working notes.

## 5. Working rules for future discussions

To prevent ideas being lost or confused with decisions:

1. Preserve substantial new proposals and discussion outcomes in GitHub, in this working log or a dedicated document when the topic becomes large.
2. Label each item clearly:
   - **Confirmed by user** — explicitly approved or stated by the user.
   - **Assistant proposal** — an idea suggested by the assistant; not approved.
   - **To investigate** — needs technical, platform, cost or policy verification.
   - **Open question** — needs the user's decision or missing account/workflow information.
   - **Implemented / verified** — only when repository or live evidence confirms it.
3. Do not silently convert an assistant proposal into a requirement.
4. When the user is busy, keep the immediate chat response short; preserve the detail in GitHub and give the exact document link.
5. Before implementing, reread the current project documents and this log, then confirm the scope of the actual change.
6. Keep InstaBot separate from MadStore. Do not touch MadStore resources.
7. Never claim a GitHub change, test, deployment, Instagram connection or automation succeeded unless it has been verified.

## 6. Next useful investigation (not yet approved for implementation)

First, complete the Instagram account/platform audit: establish what the existing professional/business account can already do natively, what its limits and restrictions are, and what approved Meta APIs can and cannot automate. The user previously asked for this before deciding the bot's behaviour. Only after that audit should we define the bot's responsibilities and map the mother's sales/order workflow. The user's AliExpress/product parser idea is a separate candidate capability to consider in that design.


## 7. Correction — AliExpress parser is the user's idea

The previous wording incorrectly implied that the AliExpress parser was an assistant-originated idea and should be set aside. Correction:

- The AliExpress/product parser is the **user's own idea** for InstaBot.
- The user has a separate MadStore project where a similar parser is nearly implemented. MadStore must remain untouched; InstaBot is a separate project. Only portable concepts or independently designed components may be considered for InstaBot.
- Do not downgrade the parser to an unwanted assistant suggestion. Its exact scope, data sources and implementation approach still need to be defined for InstaBot, but the idea itself came from the user.
- Do not assume a complex parser is unnecessary; equally, do not assume the MadStore implementation can simply be copied. First establish what the Instagram account and its native tools already provide, then decide how the parser fits the bot.

## 8. Correct project sequence

1. Audit the existing Instagram professional/business account: native features, settings, limits and restrictions.
2. Audit the relevant official Meta API capabilities and limitations, distinguishing native app features from API-accessible automation.
3. Based on that verified picture, decide what InstaBot should add and what it should leave to Instagram.
4. Then define the product parser, sales/order recording, Direct workflows, Reels assistance and manager interface. Keep confirmed requirements separate from proposals.
5. Do not touch MadStore or assume its code is being reused.


## 9. Website for the Ukrainian Instagram shop — new proposal, not approved

The user asked whether it makes sense to build a website and whether MadStore 2.0 could be used as a template. This is an open strategic question; it does **not** reverse the existing decision that a separate public webshop is not a default requirement.

### What the current research changes

- Meta's general Commerce eligibility guidance says product listings must be available for direct purchase from the seller's website, and that Meta may require a single non-shortened domain and domain verification: https://www.facebook.com/business/help/2347002662267537
- Meta's current shopping setup guide includes business eligibility, Commerce Manager/catalogue setup, Shop creation, checkout setup and domain verification: https://www.facebook.com/business/goals/enable-shopping-on-meta-technologies
- Meta's developer onboarding documentation distinguishes offsite Shops, where checkout redirects to the seller's website, from onsite Shops: https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started/commerce-onboarding
- These are general requirements and flows. They do **not** establish that creating a website will make a Ukrainian commerce account eligible for every Shop feature. Ukraine's account/country limitations and the exact available purchase destination still need to be confirmed in the actual Commerce account.
- A small website may therefore be useful as an independent product catalogue/order destination and may be needed for Meta commerce eligibility, but building it is not a guarantee of native Instagram Shop cards or approval.

### MadStore reuse assessment — based on repository inspection

The MadStore 2.0 repository currently contains a Next.js/React + TypeScript application, Supabase integration, a customer-facing product listing, admin sections, product editing/import flow, reusable UI components and checkout-related code.

Potentially reusable as **technical reference or selected neutral components**:
- Next.js/React/TypeScript project structure and responsive layout patterns.
- Generic UI components and form patterns.
- Product-card and product-detail presentation patterns, after redesigning for the Ukrainian shop.
- General Supabase query/server-client patterns, only after security and schema review.
- Lessons from product import/editor UX.

Not suitable for blind copying:
- MadStore's UK-specific GBP pricing, multiplier and sale logic.
- Its product, customer, order, address, delivery and checkout assumptions.
- UK-specific copy, legal/compliance assumptions, currencies and fulfilment.
- Its existing Supabase database, credentials, production project, Vercel project or deployment.
- Any code that assumes MadStore's business workflow is the same as InstaBot's.

MadStore must remain untouched. Any reuse would happen only by independently selecting or adapting generic patterns into the separate InstaBot repository, after an explicit scope decision. Do not connect the two projects to the same database or production resources.

### Possible website scope — proposal only

If the user decides to have a website, start with the smallest useful Ukrainian-language, mobile-first site:
1. Public product catalogue and individual product pages with stable URLs.
2. Accurate price, variants, availability, delivery, payment, returns and contact information.
3. A clear order/contact action matching the shop's actual manual-payment workflow at first.
4. A basic way for the manager to keep product information and availability current, preferably reusing the same product data as the Instagram/Direct automation rather than entering it twice.
5. Domain ownership and verification capability if required by Meta.

Do not add online card payments, shipping integrations, customer accounts, complex promotions, SEO tooling or a large e-commerce feature set unless the user approves them and the real workflow needs them.

### Architecture question to resolve before building

If a website is approved, decide whether it is:
- **A minimal public catalogue** that supports product information and Meta domain requirements while orders remain in Instagram Direct/manual workflow; or
- **A full independent webshop** with cart, checkout and order management.

The first option is the smaller proposal and is more consistent with the currently approved manual-payment/Instagram-first direction. The second is a larger business decision and should not be assumed.

### Current status

- Website: **Open question / assistant proposal**, not approved.
- Using MadStore as a template: **To investigate / selective technical reference only**, not approved as a code copy or shared project.
- No MadStore files, settings, databases or deployments were changed as part of this discussion.

## 10. Product assortment and MadStore parser reuse — 8 December 2026

### Confirmed by user
- The shop assortment includes different toys, sometimes pyjamas, and other products. It is not a shop focused on one product or one narrow category.
- The previously surfaced Mirumi item is **not** part of the shop's assortment and must not be used as a basis for product structure.
- The user does not want the InstaBot project delayed by rebuilding functionality that already exists in MadStore. The user points out that MadStore already has a working product parser.
- The user cannot provide more screenshots at present. Do not request further screenshots to continue this design work.

### MadStore repository inspection — factual findings
Inspected madstoreuk/MadStore_2.0, branch feature/product-color-size-skus, on 8 December 2026:
- app/api/admin/import-preview/route.ts receives a primary AliExpress URL and sends it to the existing Make.com webhook.
- The route sends the destination as GB and currency as GBP, and uses the Make/Scrape.ly import pipeline.
- lib/aliexpress-import-normalizer.ts normalizes product identity, title/description, page text, images/video, general attributes, option groups, SKU combinations, variant images, delivery estimates and import diagnostics.
- The normalizer currently accepts only Color/Colour and Size as option groups, and applies UK/GB and GBP-specific rules. Those assumptions are specific to MadStore and must not be copied unchanged into InstaBot.
- scripts/test-aliexpress-normalizer.test.cjs contains automated coverage for URL cleaning, SKU prices, option groups, variant images, extra variant-link enrichment and related cases.
- package.json defines test:import and a build:verify command. The MadStore import specification records that 17 normalizer tests, type checking and a production build passed on its feature branch, while also noting that a live Make/Scrape.ly import/save run had not been performed at that checkpoint.
- The MadStore import API depends on its own Make webhook configuration. Do not edit, repoint, activate/deactivate, or otherwise change MadStore's Make scenario, secrets, Supabase, Vercel deployment or repository as part of InstaBot work.

### Assistant proposal — fastest safe reuse path
Do not rebuild the parser concept from scratch, and do not copy the entire MadStore store or its business rules.

Instead:
1. Treat the existing MadStore parser pipeline as the proven reference implementation and inspect its boundaries/dependencies.
2. In the separate InstaBot repository, create an independently configured import pipeline. If Make/Scrape.ly is reused, it must have a separate InstaBot scenario/webhook and separate secrets/configuration; never point InstaBot at a MadStore production scenario or alter the MadStore scenario.
3. Reuse/adapt only the portable extraction and normalization ideas/code that are appropriate after review: one supplier URL as input; structured product data; photos/video; general specifications; actual supplier variants where supplied; diagnostics and missing-field reporting.
4. Replace MadStore-specific assumptions with a category-neutral product model suitable for toys, pyjamas and other goods. Options should be flexible rather than hard-coded to Color/Size; only create option groups actually present in the supplier data. Preserve unknown values as unknown and do not invent variants, prices, stock or specifications.
5. Keep supplier source data separate from the Ukrainian customer-facing product copy and final approved price/availability.
6. Keep the InstaBot import flow independent of MadStore's GBP pricing, UK shipping filters, MadStore database schema, admin UI, credentials and production infrastructure.

### Status labels
- Product assortment (different toys, sometimes pyjamas and other goods): **Confirmed by user**, exact full category list remains unknown.
- Mirumi as a shop product: **Explicitly excluded by user**.
- Reuse the existing MadStore parser as the starting technical reference rather than rebuilding from zero: **User's stated direction / assistant supports this approach**.
- Copy/adapt specific parser modules into InstaBot: **Proposal; inspect dependencies and agree implementation scope before making changes**.
- Separate InstaBot Make/Scrape.ly scenario and configuration: **Proposal / to investigate**.
- No changes to MadStore were made during this inspection.

### Immediate next implementation direction
Prioritize a small, independent InstaBot product-import slice that accepts one supplier URL and returns a category-neutral draft with product title, description, images/video, general attributes, actual options/variants when present, and explicit missing-data diagnostics. Do not block the first version on a full visual AI agent, website, Reels helper or advanced commerce features.

---
Last updated: 8 December 2026.


## 11. AliExpress locale and redirect behaviour — 8 December 2026

### Confirmed by user
- The supplier/shop's AliExpress pages appear to be the Ukrainian-market version, possibly displayed in Russian (the exact language setting is not yet confirmed).
- When the user opens the same links from the UK, AliExpress redirects or switches the page to the UK region.
- Therefore, the page the user sees in the UK may not represent the supplier's original Ukrainian-market view, prices, currency, shipping destination or available variants.

### Implementation implications — to investigate
- Do not assume the browser's automatically selected country is the shop's target market. InstaBot's product import is for the Ukrainian shop and must not inherit MadStore's GB/GBP settings or the user's current UK location.
- Preserve the exact supplier URL received from the manager, and separately record the resolved/canonical product URL and product ID where available.
- Investigate whether the Scrape.ly/Make request can explicitly set AliExpress destination country to Ukraine and locale/currency independently (likely Ukrainian-market settings, with Russian or Ukrainian language to be confirmed). Do not rely only on query-string parameters or the manager's browser session.
- The parser should distinguish supplier-listed/original price from a price or promotion shown after regional redirect, and record the currency and destination context used for every extracted price/shipping value.
- If the source cannot be fetched reliably for Ukraine, return a clear diagnostic rather than silently importing UK prices, GBP values or UK delivery estimates.
- Keep the original source text and extracted source values for review; do not translate or rewrite them until the source extraction is complete. Customer-facing copy can then be prepared separately in the shop's approved language.

### Status
- UK redirect when opening the supplier's AliExpress links: **Confirmed by user**.
- Supplier's exact AliExpress language and account/market settings: **To confirm / investigate**.
- Ukraine destination and locale handling in the InstaBot parser: **Required design consideration; implementation details to verify**.


## 12. Manual selling price and manager-selected product variants — 8 December 2026

### Confirmed by user
- InstaBot must not use a formula to calculate the selling price. The shop/manager will enter the final price manually.
- The supplier may offer many colours, sizes or other options, but the shop does not necessarily offer all of them.
- The admin must make it convenient to select which option values and combinations the shop will actually sell.

### Design implications
- Supplier price may be extracted for reference, but must remain separate from the shop's manually entered selling price. No multiplier, automatic markup, rounding formula or automatic currency conversion.
- Keep a manually entered product-level selling price as the default. Allow a manually entered per-combination override only when a particular combination needs a different selling price.
- The parser must preserve the supplier's full extracted option data as source information. The manager's selected shop options are a separate layer; importing a product must not automatically make every supplier option sellable.
- Use category-neutral option groups (e.g. colour, size, model, set/configuration or source-provided labels), not a fixed Color/Size-only structure.
- Where the supplier provides actual SKU combinations, show those combinations and let the manager include/exclude each one. Where only independent option lists exist, do not pretend every possible cross-product combination is confirmed; label inferred combinations clearly and require review.
- Product and combination availability remain manager-controlled. Supplier stock is not automatically the shop's stock.

### Repository/database inspection
- The InstaBot admin page on feature/admin-foundation is still a starter shell: the Add Product button is disabled and the product catalogue is not yet connected to data.
- The current InstaBot Supabase database contains products with a required product-level price and a simple product_variants table with label/value plus optional price_override. This simple row model does not fully represent a selected multi-option combination matrix.
- Existing product_variants is referenced by current product relationships and must not be dropped or repurposed without a compatibility plan.
- Supabase migration history currently lists only the two 3 December restock/conversation migrations. The product tables already exist in the database, so schema history is incomplete relative to the live schema; inspect provenance/RLS before applying a new schema change.
- No Supabase schema or production data was changed during this inspection.

### Documentation saved
- Added docs/PRODUCT_IMPORT_AND_VARIANT_MODEL.md with confirmed rules, proposed editor behaviour, data-model direction and implementation sequence.
- Commit: 31d1ff2a58873cc3c845a628d70727dced0e2323
- File: https://github.com/madstoreuk/InstaBot/blob/feature/admin-foundation/docs/PRODUCT_IMPORT_AND_VARIANT_MODEL.md

### Next implementation slice
Review the existing product table constraints, foreign keys and RLS policies, then design a backward-compatible normalized model for source options, manager-selected option values and explicit combinations. Build the selection UI only against that agreed model. Keep manual pricing and all products unpublished by default.


### Additional schema/security review — 8 December 2026
- Read-only Supabase inspection confirms products.price is required/non-negative and can remain the manager-entered default selling price.
- product_variants stores a single label/value row with optional price_override; it cannot represent exact multi-option combinations without an extension.
- Existing product_images, order_items and other relationships reference products.id; preserve IDs and existing foreign keys.
- RLS is enabled on products, product_variants and product_images, but the inspection found no policies for those tables. Do not expose direct browser access or create broad public policies; manager access must be server-side/authenticated and deliberately authorized.
- Live database has product/order/restock tables, while Supabase migration history currently lists only the two 3 December migrations. Product schema provenance is therefore incomplete in migration history; reconcile before applying schema migrations.
- No database schema, policies or data were changed.
- Added database review findings to docs/PRODUCT_IMPORT_AND_VARIANT_MODEL.md (latest commit at time of note: df2efb4c9b7243177ca01c9ba257abf758e2a669).


## 13. UAH pricing, editable stock and affordable product import — 8 December 2026

### Confirmed by user
- Selling prices are in Ukrainian hryvnia (UAH, ₴). GBP is incorrect for this shop.
- The manager must be able to edit stock/availability in the product editor, including when a product has variants.
- The shop may not sell every supplier option or combination; only manager-selected combinations are shop variants.
- The user does not want InstaBot to depend on the paid Make.com/Scrape.ly parser setup used by MadStore. The user is concerned about cost and also does not want the manager to manually re-enter every product field.

### Product editor implications
- For a product without variants, show a product-level selling price in UAH and product-level availability/stock controls.
- For a product with variants, show selected combinations in an editable list/table. Each combination has:
  - manager-controlled include/sell toggle;
  - manually entered selling price in UAH (may inherit product default unless overridden);
  - editable stock quantity and/or simple in-stock/out-of-stock state.
- Quantity 0 means out of stock; do not delete the combination. The manager can later increase the quantity or change availability.
- Supplier availability must never overwrite shop availability.
- Automatic stock decrement is not part of the first slice; it requires a separately verified order/payment event and explicit workflow decision.
- Keep supplier source values, manager selections, selling prices and stock as distinct data. Never auto-publish a draft.

### Parser approach — cost investigation, not a provider decision
The user wants to avoid repetitive manual data entry but does not approve making the paid MadStore parser stack mandatory.

Investigate a free-first/low-cost assisted import:
1. Try server-side retrieval of the supplier URL and parse accessible HTML metadata, embedded structured data and page text.
2. Extract image/video references and option/SKU data only when actually present in the response.
3. Normalize common product fields and preserve raw source data; clearly report missing or uncertain fields.
4. Evaluate optional OCR/visual AI only if it saves enough manual work and actual pricing/free quotas are checked. Do not assume Gemini or any other AI API is free.
5. Provide an edit/review form that pre-fills what was found and asks the manager only for missing/uncertain information.
6. Investigate AliExpress Ukraine destination and source locale independently from the user's UK browser region. Preserve original input URL and source price currency/context.
7. Respect access controls and anti-bot restrictions; no CAPTCHA/login/DRM bypass. If extraction is blocked or incomplete, explain what could not be read and allow assisted completion.

No provider, subscription, paid API, Make scenario or parser architecture is approved yet. Compare actual reliability, ongoing maintenance and cost before choosing.

### Status
- Selling currency UAH: **Confirmed by user**.
- Editable stock/availability in the product editor: **Confirmed by user**.
- Do not require the paid MadStore Make/Scrape.ly pipeline: **Confirmed direction from user**.
- Free-first assisted parsing as the investigation direction: **Agreed direction; exact technology to investigate**.
- No MadStore repository, scenario, secrets, database or deployment changed.


## 14. Multiple product sources: AliExpress and Temu — 8 December 2026

### Confirmed by user
- The shop sells products sourced not only from AliExpress but also from Temu.
- InstaBot's product import must not be AliExpress-only.

### Assistant proposal
- Use one shared category-neutral product draft format, with separate source-specific adapters for AliExpress, Temu and potential future supplier sites.
- The manager submits a product URL; the system identifies the source where possible and attempts only extraction methods permitted for that platform.
- Shared fields: original URL, resolved URL, source name, title, description/page text, image/video references, general attributes, option groups/values, actual SKU combinations when available, source price with original currency/context, and extraction diagnostics.
- Keep manager-approved Ukrainian copy, UAH selling price, selected shop variants and stock separate from imported source data.
- The manager should only need to fill fields that could not be reliably extracted.

### Temu terms / feasibility caution
- The currently surfaced Temu Terms of Use include restrictions on automated crawling/scraping and copying/storing significant portions of service content; they also restrict commercial use of information from the service unless expressly permitted. The exact terms applicable to the shop's market and account must be checked before any automated extraction is built.
- Therefore, do not assume that a generic free scraper is an acceptable Temu solution. Investigate any official/expressly permitted affiliate, seller, partner or export route first.
- If no permitted automated Temu route exists, consider an assisted flow based on a URL plus user-provided product information/media or a permitted export. Do not bypass login, CAPTCHA, anti-bot protections or other technical controls.
- AliExpress and Temu need separate assessments of permission, technical feasibility, Ukraine region/language support, reliability, ongoing maintenance and cost.

### Status
- AliExpress and Temu are both product sources: **Confirmed by user**.
- Shared draft schema plus separate source adapters: **Assistant proposal**.
- Automated Temu extraction: **To investigate; not approved until terms/access route is clear**.
- No MadStore resources were changed.


## 12. Confirmed — admin-centred workflow and Instagram human handoff (17:37 UTC)

### Owner-confirmed direction

- The web admin panel is the main place where the mother manages the shop. It is internal-only, not a public customer-facing store/catalogue.
- Admin sections: Products, Orders, Dialogs, Settings.
- Instagram Direct remains where customers talk to the bot and complete the sales conversation.
- Telegram is supplementary: notifications about new orders, human handoff requests and important incidents, with a link into the relevant admin record. It is not a second admin and routine order/handoff management is not required in Telegram.
- When a customer requests a human (or the bot cannot reliably answer), create a handoff record in the admin, pause bot automation for that conversation, and notify the manager in Telegram.
- The admin record should show the customer's Instagram name/username when available, latest message, timestamp and reason, plus a link to the customer's Instagram profile. The mother opens the profile and taps Message in Instagram; a deep link to the exact existing Direct thread is not required.
- The mother handles the conversation in the native Instagram app. After finishing, she explicitly resumes the bot from the admin panel.
- Order statuses and manual payment/fulfilment confirmations are managed in the admin panel, not in Instagram or Telegram.
- The admin should be accessible only to approved managers eventually; exact authentication/access rules are deferred and should not block the current handoff specification.

### Assistant implementation work recorded

- Added `docs/ADMIN_DIALOG_HANDOFF.md` with the approved workflow and Meta API constraints.
- Updated `docs/PROJECT_ARCHITECTURE.md` and `docs/DECISIONS_AND_OPEN_QUESTIONS.md` to supersede the older Telegram-first admin assumption.
- Added an initial Dialogs/handoff workspace screen to `app/page.tsx` and styling to `app/globals.css`. It is a clearly labelled static prototype: no Meta connection, persistence, profile lookup, Telegram notification or working pause/resume action is connected yet.
- Vercel detected preview deployments for the feature branch; at the time of this note, the latest styling deployment was still QUEUED. Do not claim it is live until Vercel reports READY and the page is verified.
- No production deployment, MadStore project, Meta settings, credentials or customer-facing Instagram behaviour were changed.

### Next implementation sequence

1. Inspect current InstaBot routes and Supabase schema before creating new tables or endpoints.
2. Confirm Meta's user-profile lookup fields for this app's selected login mode and verify how the Instagram username can be retrieved.
3. Implement durable handoff records and per-conversation bot pause/resume state in Supabase.
4. Implement the Instagram webhook path and policy-aware Conversation Routing/thread ownership.
5. Render real handoff records in the admin and provide the Instagram profile shortcut when a username is available.
6. Send Telegram notifications containing a link to the relevant admin record.
7. Test with manager/tester accounts; do not enable live customer behaviour until permissions and end-to-end flow are verified.




## 13. Latest correction — admin first, bot later; Instagram and OLX operations (20:04 UTC)

This section records the latest clarification and **supersedes conflicting earlier wording** that described the bot as the immediate centre of the project.

### Confirmed by user

- The bot is **postponed, not cancelled**. The current priority is the shared web admin and the underlying product/order/accounting data.
- The admin must contain the shop's central product database: products, product information, variants/options, prices and stock/availability.
- The mother and aunt will continue communicating with customers themselves for now. Instagram Direct remains their normal customer conversation channel; no customer-facing chatbot is part of the current first phase.
- Orders should be created through an order form sent by the manager after the conversation. The customer fills in the required order/delivery details; the resulting order appears in the admin.
- The admin is intended to organise the operational order lifecycle: order received/reviewed, accepted, payment instructions/requisites provided, customer indicates payment sent, manager verifies payment, order prepared/dispatched, tracking number recorded and order marked dispatched. Exact statuses and wording remain to be designed.
- Payments are manual bank transfers to the shop's payment details/requisites. No payment gateway or automatic transaction processing is currently required.
- Delivery is within Ukraine using Nova Poshta or Ukrposhta. The exact delivery fields, delivery payment/deposit rules, prepayment options and refusal/return handling remain open and must be worked out with the user.
- The mother and aunt should both be able to access the same admin and manage the shop's records.
- OLX is a separate operational area to investigate. The mother has her own OLX account and the aunt has her own OLX account. Each account contains both shop-product listings and listings for that person's private belongings.
- The user wants to investigate whether OLX conversations and relevant listing/order management can be brought into the admin for both accounts, while keeping the two account owners' work distinguishable.
- OLX sales of personal belongings must be kept separate from shop activity: they must **not** enter the shop's product stock, shop sales revenue, shop orders or shop accounting. They may still need a separate personal-sales workspace so each woman can manage her own private listings/conversations if the OLX API and permissions allow it.

### Current proposed admin structure — to validate, not a final specification

1. **Products** — central catalogue of shop products, source information, variants, manager-set UAH prices and stock.
2. **Orders** — shop orders created from the customer order form; order status, customer/delivery data, payment requisites and manual payment verification, dispatch and tracking.
3. **OLX** — investigate connecting both accounts, displaying conversations/listings and distinguishing shop listings from personal-item listings. Shop-related OLX orders may connect to shop accounting; personal-item activity must remain outside it.
4. **Settings** — manager access, shop payment requisites, delivery defaults and other shared settings.

Instagram conversations remain in Instagram for now. The admin is not intended to become an Instagram messaging inbox in this current phase. If later research finds a useful and permitted integration, it can be reconsidered separately.

### Accounting boundary — essential design rule

Every OLX-originated sale/listing must be classified before it can affect shop accounting:
- **Shop product:** may link to a central shop product and, when it becomes a real order/sale, affect shop stock and shop sales records according to the agreed workflow.
- **Personal item:** belongs to the relevant account owner (mother or aunt) and remains outside shop stock, shop revenue and shop order reports.

Do not infer that a listing is a shop product solely because it appears in an OLX account. Do not merge the two OLX accounts or attribute personal-item proceeds to the shop. The exact classification UI and whether it can be inferred from selected product links remain to be designed.

### To investigate — OLX

- Official OLX Ukraine API availability and current documentation.
- Whether the API supports both account owners' use cases, account authorisation, listing management, message/conversation access, order data and webhooks/notifications.
- Partner access, approval, account-type requirements, scopes, rate limits and any fees.
- Whether a single admin can securely connect two independently owned OLX accounts without sharing passwords or bypassing account controls.
- Whether personal listings and shop listings can be identified reliably and kept in separate workspaces/reports.
- If messaging access is unavailable through an approved API, keep conversations in the native OLX apps/site and avoid promising inbox integration.

### To investigate — order and fulfilment details

- Exact fields in the customer order form, including product/variant/quantity and recipient details.
- Whether the order form can be sent as a link in Instagram Direct and what confirmation channel is available after submission.
- Which customer notifications can be sent automatically, through which channel, and under what platform restrictions. Do not assume an email address exists or that Instagram permits an arbitrary follow-up message outside its messaging window.
- Shop payment requisites, payment amount composition and how managers verify incoming transfers.
- Nova Poshta and Ukrposhta fields and whether any delivery API integration is useful later.
- Delivery prepayment/deposit, refused parcels, return costs and cancellation handling.
- Export/report requirements for shop-only sales and money records.

### Explicitly not in the current first phase

- Customer-facing chatbot or automated sales conversation.
- Replacing Instagram Direct with an admin inbox.
- Online card checkout or payment gateway.
- Treating personal OLX sales as shop sales.
- Assuming OLX API access or message integration before official capability/permission checks.

### Supersession note

Earlier sections of this working log that say Instagram customers talk to a bot, that the bot performs the sales conversation, or that Telegram is the immediate manager interface describe an older direction and are **not the current first-phase plan**. The latest plan is admin-first, human-managed Instagram conversations, order-form-based order capture, and OLX feasibility research. The bot remains a possible later phase.

---


## 14. Documentation cleanup — 8 December 2026

The current project direction is admin-first, with the customer-facing bot postponed. The following obsolete bot-specific documents were removed from the active docs folder because they described workflows that are not part of the current phase:
- `docs/ADMIN_DIALOG_HANDOFF.md` — bot-to-human handoff workflow.
- `docs/INSTAGRAM_RESTOCK_NOTIFICATIONS.md` — automated out-of-window restock messaging.
- `docs/META_CAPABILITIES_AUDIT.md` — broad API/automation audit written for the previous bot-first scope.

Their deletion removes them from the current working documentation; Git history retains the previous versions. Do not treat their old implementation details as current requirements.

The following documents were retained and aligned with the current direction:
- `README.md` — rewritten as a concise entry point for the admin-first scope.
- `docs/PROJECT_ARCHITECTURE.md` — rewritten as the current architecture and deferred-scope record.
- `docs/DECISIONS_AND_OPEN_QUESTIONS.md` — rewritten to reflect current user-confirmed direction and unresolved business rules.
- `docs/ADMIN_ORDER_ACCOUNTING_DIRECTION.md` — wording corrected: bot is postponed, not permanently cancelled.
- `docs/OLX_RESEARCH.md` — updated for two separately owned OLX accounts and separation of shop vs personal listings/sales.
- `docs/INSTAGRAM_ACCOUNT_INSPECTION.md` — condensed to dated factual account observations; removed obsolete bot implementation requirements.

Still relevant and retained:
- `docs/PRODUCT_IMPORT_AND_VARIANT_MODEL.md` — product import, manual UAH prices, selectable variants and stock.
- This working log — historical context only; older proposals and decisions are not automatically current.

No application code, database schema, credentials, Meta settings, OLX accounts, integrations or deployments were changed during this documentation cleanup.


## 15. Products discussion — product cards and expected stock (20:21 UTC)

### Confirmed by user
- The discussion at this point is limited to the Products section. Orders and sales are separate admin sections.
- Products is part of the internal web admin, not a separate public product page.
- The Products list has an Add product action; added products appear as cards.
- A product card should show physical stock.
- Selecting a card expands its details inline in the admin.
- The expanded card contains full product information in blocks. The exact block structure remains open.
- Relevant text blocks (for example, characteristics) need individual Copy buttons for convenient phone use.
- The expanded card has a Delete action with a confirmation prompt. Permanent deletion versus archive remains undecided.
- The product editor/card must allow the manager to record expected supplier quantity separately from physical stock (example: 2 available, 15 expected).
- When expected goods arrive, the manager records receipt and the quantity becomes physical stock.
- A product can be marked unavailable / out of stock.

### Explicit boundary
- Customer orders, order acceptance, sales, order-driven stock decrement, reservations, cancellations, returns and order-linked accounting belong to the separate Orders section, not Products.
- Reserved stock and pre-orders are not part of the current Products scope.
- The user asked whether stock movement history is necessary. No decision was made; it is not a confirmed requirement.
- Google Sheets is not approved as a second stock database. Any export or integration is a separate future discussion.

### Assistant suggestions still undecided
- Consider archive instead of permanent deletion when a product has historical references.
- Consider optional stock movement history only if it proves useful; do not assume it is required.

### Open Products questions
- Exact blocks in the expanded card.
- Mandatory versus optional fields in Add product.
- Whether expected stock is one quantity or separate incoming deliveries.
- Delete/archive behaviour.
- Whether stock movement history is useful enough to add.

### Documentation correction
The earlier draft of this discussion incorrectly mixed sales, order acceptance, stock reservations and accounting into the Products requirements. That wording has been replaced with the boundary above. Those workflows must be discussed under their own sections. No application code or database was changed.


## 16. Products clarification — internal visual register and multiple supplier links (20:27 UTC)

### Confirmed by user
- Products is an internal visual register inside the admin, essentially a convenient visual alternative to an Excel table. It is not a public catalogue or storefront.
- Product cards are never published to customers. Saving a card only saves the internal record; the earlier “Draft” wording was confusing and should not be used as a publication status.
- The same product may have several links to different suppliers/sellers (for example, AliExpress and Temu). The managers compare sellers and offers and look for promotions/discounts. These links are alternatives to review, not multiple mandatory purchase sources.
- The internal product information will later help managers prepare TikTok and Instagram videos/posts. They can copy product details, selling price, variants, description and other prepared text from the admin.
- Selling price is manually entered in UAH; variants are recorded if the product has them; physical quantity and expected incoming quantity are tracked separately.
- The user does not want AI integration or AI-generated copy treated as a requirement. Managers may write descriptions themselves.

### Assistant design implications — not all fields approved
- A product record should support multiple supplier-offer links attached to one product. The exact metadata for each offer (seller, observed price/currency, promotion note, last checked date, etc.) is still open.
- Keep supplier offer prices/links separate from the shop's manually set UAH selling price.
- Keep product information organised in copyable blocks so the managers can reuse it for social-media content from a phone.
- Do not introduce customer-facing publication status, public product pages, or AI generation into this internal Products workflow.

### Terminology correction
The earlier assistant description of a saved product as a “Draft” was inaccurate for this use case. It is simply an internal saved product card. No publishing process is involved.


## 17. Supplier links — keep it simple (20:45 UTC)

### Confirmed by user
- Multiple supplier URLs may be saved under one internal product card.
- The URLs are simply kept there for convenient access so the managers can open and inspect the offers themselves.
- Do **not** add seller verification/rating, promotion status, “sale ended” labels, notes, reminders, last-checked dates or similar metadata. Those were assistant suggestions and the user explicitly rejected them.

No code or database changes.


## 2026-12-08 — Нейтральные роли в интерфейсе

**Согласовано:** в пользовательском интерфейсе админ-панели не использовать семейные роли и личные обращения вроде «мама» или «тётя». Использовать нейтральные рабочие обозначения: «менеджер», «администратор», «участник команды». Это относится ко всем разделам, уведомлениям, подсказкам и описаниям действий. Семейные отношения могут оставаться только во внутреннем контексте обсуждения, не в интерфейсе.

**Статус:** текст раздела «Діалоги» исправлен в `app/page.tsx`; проверка остальных UI-текстов и Preview — отдельно.


---

## 18. Active Orders implementation handoff and testing clarification — 15 December 2026, 17:19 UTC

### User-confirmed current direction
- The immediate next implementation task is to build the complete Active Orders section and full manual order-card processing workflow.
- The user is leaving and expects the next session to read the saved documentation, inspect current repository state and continue implementation without asking them to repeat the project context.
- The project is not in live operational use. Preview is a development environment; no special isolated test-order mode or parallel test database architecture is required.
- Create ordinary order cards/test records, exercise the actual workflow, and clean up known test records after testing. Do not reset/truncate the database or delete unknown existing data.
- The assistant should complete a coherent stage rather than stopping after a small subtask and asking whether to continue.

### Current order flow reminder
Manual, channel-agnostic temporary cards:
Created → Awaiting dispatch → Sent → Delivered or Refused.

Tracking-number save moves the card to Sent. Order-card creation must not decrement physical stock. Active order commitments must be tracked separately and prevent overselling. Delivered/Refused resolution must write the required daily money-register operations idempotently, then remove the temporary card only after success.

### Documentation
The current source of truth and next implementation checklist are in:
- `PROJECT_STATUS.md`
- `docs/CONTINUATION_REPORT_2026-12-15_ACTIVE_ORDERS_HANDOFF.md`
- `docs/requirements/INVENTORY_AND_ORDERS.md`
- `docs/requirements/ORDERS_PAYMENTS_AND_DELIVERY.md`
- `docs/requirements/FINANCIAL_TRACKING.md`
- `docs/PROJECT_ARCHITECTURE.md`

Older order-form and Instagram-linked passages are not all obsolete: preserve valid customer/order association, order intake, webhook/event, notification and manual handoff requirements as future integration-stage requirements. Only their current-release timing is superseded. The manual-first release and future integration-driven intake share one canonical order model. Permanent resolved-card archive remains superseded by the temporary-card requirement.


## 19. Correction — two order-intake modes, manual first and Instagram later — 15 December 2026, 17:23 UTC

The user's clarification: the intended product is not manual-only. It has two modes over the same order system:
- Manual order entry, implemented and used first.
- Future integration-driven order intake, with Instagram first; OLX considered later/conditionally.

Instagram integration/customer-order association requirements were deliberately retained for future implementation. They must not be deleted or labelled cancelled. They are simply not exposed or used in the first manual release. Future integration screens/actions can be developed behind a hidden/disabled boundary and shown to administrators only when functional and enabled.

Both intake modes must feed the same canonical orders, catalogue product/variant references, status lifecycle, inventory commitment and financial processing. OLX remains later/conditional, with personal OLX sales excluded from shop accounting.

Correct only any documentation statement that says Instagram is permanently excluded or that all Instagram-linked/order-form requirements are obsolete. Keep current implementation manual-first and independent of any integration.
