# InstaBot — current project architecture

**Last updated:** 17 December 2026  
**Status:** current high-level direction. This document supersedes older Telegram-first and customer-facing-bot architecture.

## 1. Foundation

The **internal admin panel is the foundation of InstaBot**. Shop data, operational workflows and future integrations connect to the shared admin and its central database.

The current goal is not to design every future feature at once. The admin will be developed gradually, section by section. Each section gets its own requirements document after it has been discussed with the user.

The mother and aunt need access to the same admin and shared shop records. Customer conversations remain manual in the existing Instagram Direct account for the current phase.

There is no customer-facing chatbot in the planned product. The internal admin is intended to include an assistant/helper for administrators; its exact tasks and UI remain to be defined.

## 2. High-level system

- **Admin application:** internal workspace used by the managers.
- **Central shop data:** products, sellable variants, shop stock, orders, payments, delivery and reports.
- **External channels:** Instagram remains the customer-facing social channel; OLX may become another sales channel if its official API supports the required workflows.
- **Integrations:** connect external services to the central admin/data model only when the relevant section is designed and the integration is approved.
- **Internal assistant:** a helper within the private admin is part of the product direction; its responsibilities and interaction model are still to be defined. It is not a customer-facing bot or a separate chat-bot project.

This is a conceptual architecture, not a claim that every component is already implemented.

## 3. Current business boundaries

- Internal admin only; no public webshop or public product catalogue by default.
- Manual customer conversations in Instagram Direct; no admin inbox or automated replies in the current phase.
- Manual bank transfer; a manager verifies payment receipt.
- No payment gateway/card checkout in the current scope.
- Current Ukraine delivery carriers mentioned: Nova Poshta and Ukrposhta. Detailed rules remain open.
- Two separately owned OLX accounts may be investigated. Shop listings/sales must be distinguishable from each manager's personal listings/sales.
- Personal OLX activity must not affect shop products, stock, orders, revenue or accounting.
- Shop currency is UAH. Product selling prices are entered manually.
- Supplier/source information remains separate from manager-approved shop data and stock.

## 4. Admin sections — working map, not a frozen specification

The exact navigation and order of development will be decided gradually. The current topics under discussion are:

- Products and stock.
- Orders and customer order form.
- Payments and accounting.
- Delivery and fulfilment.
- OLX connections and shop-vs-personal separation.
- Settings, manager access and reports.

This list is an organising map only. It does not approve every feature or dictate implementation order.

## 5. Architecture principles

- One central shop data model; channels are not separate competing product databases.
- Secure individual manager access; do not share one login.
- Server-side authorization for privileged operations; never expose service-role secrets to the browser.
- Preserve source data and distinguish it from manager-approved values.
- Use official APIs and explicit account authorization.
- Keep personal sales separate from shop accounting.
- Prefer simple, mobile-first workflows for phone/tablet use.
- Avoid speculative features, unnecessary services and recurring costs.
- Make changes in small stages with explicit acceptance checks.
- Preserve existing business data and applied database migration history.

## 6. Rebuild approach

The current repository contains early prototypes from the previous bot-first direction. The user prefers a clean rebuild rather than spending time adapting obsolete application flows.

Therefore:
1. Inspect existing code, routes, dependencies, database schema and deployment behaviour.
2. Agree the architecture and requirements for the first admin foundation stage.
3. Build the replacement in controlled, reviewable stages.
4. Verify the replacement before removing superseded application code.
5. Do not delete already-applied database migrations or rewrite database history as a code-cleanup shortcut; use deliberate forward migrations if schema changes are needed.

## 7. Documentation structure

- `MASTER_PROJECT_PROMPT.md` — durable project boundaries and collaboration rules.
- `PROJECT_STATUS.md` — current repository/implementation status.
- This file — high-level architecture only.
- `DECISIONS_AND_OPEN_QUESTIONS.md` — confirmed decisions and unresolved questions.
- `requirements/` — one requirements document per admin section/stage.
- `ideas/` — unapproved proposals and later-phase concepts.
- `WORKING_DISCUSSION_LOG_2026-12-08.md` — historical context.

When documents conflict, follow the latest explicit user-confirmed decision and update the affected records. Historical notes do not automatically remain current.
## Supplier-page browser execution boundary — 9 December 2026

Supplier-page analysis may use a server-side browser runtime such as Playwright only where the relevant source platform permits that access. The browser runtime is part of the application infrastructure; the administrator's device IP and the developer's personal IP are not automatically the outbound IP seen by the supplier site.

Current hosting roles: GitHub is source control, Vercel hosts the application/server-side execution, and Supabase provides database services. The project does not own a physical server or independently assigned IP. Do not conflate Supabase database network addresses with the outbound egress address used by a browser process. Any requirement for a stable allowlistable IP must be checked against the chosen Vercel runtime/plan or a separately approved hosting option.

For Temu, no browser automation is enabled until written permission is received and the permitted identification, IP and rate-limit requirements are understood. Playwright feasibility, Vercel runtime compatibility and total cost remain an investigation, not an architectural commitment. Do not introduce a paid browser service, proxy or hosting migration without explicit approval.
## Browser automation hosting findings — 9 December 2026

Playwright is Apache-2.0 open-source software; its licence is free, but browser execution consumes hosting resources. The linked Vercel team currently uses Hobby. Standard Node.js Functions have a 250 MB uncompressed bundle limit; Large Functions public beta can support browser automation-sized bundles up to 5 GB, but Vercel explicitly says Large Functions are not currently supported with Static IPs.

Vercel Static IPs are a paid Pro feature (currently listed at $100/project/month plus private data transfer, in addition to Pro). The current architecture must not assume fixed outbound IPs on Hobby. If the supplier accepts an agreed scraper identifier without IP allowlisting, a Preview-only Playwright proof of concept on the existing Vercel plan is the preferred low-cost investigation. If fixed IPs are mandatory, assess a separate browser worker that can meet the supplier's approved conditions. No upgrade, paid add-on, proxy or external browser service is approved.


### Vercel Hobby commercial-use caveat — 9 December 2026

The linked team is currently on Vercel Hobby (free). Vercel describes Hobby as intended for personal, non-commercial projects; this application is being developed to support a Ukrainian commercial shop. Therefore do not assume Hobby is an appropriate plan for ongoing live business operations. Before launch/operational use, verify the applicable Vercel terms and whether Pro is required. Development-only Preview testing and production business use should be assessed separately. No upgrade or payment is approved.
## Hosting portability and separation of app/browser runtime — 9 December 2026

The live application should not be architecturally locked to Vercel. Keep GitHub as source control, Supabase as the current database candidate, and treat the application host as replaceable. The domain is purchased separately and should be attachable to the selected host.

The current application is Next.js 15.5.9 / React 19 with Supabase SSR/client packages. Hosting review must cover server-rendered routes, API route handlers, authentication cookies/session refresh, environment variables, file/image storage and build/deployment workflow.

Candidate full-stack hosts:
- Netlify Free: supports Next.js SSR/functions and custom domains; 300 credits/month; hard free-plan limits. Netlify support has confirmed commercial use is allowed provided the hosting service is not resold.
- Cloudflare Workers Free: 100k requests/day, 10 ms CPU and 128 MB memory; Next.js via vinext (recommended by Cloudflare) or OpenNext. vinext is still a compatibility item to verify for this app. Confirm commercial/business-critical plan suitability.
- Render Free is explicitly not for production. GitHub Pages is static-only and cannot host current server routes. Supabase remains database, not the application host.

Keep browser automation separable from the app host. Cloudflare Browser Run supports Playwright but Free allows 10 browser minutes/day, 3 concurrent sessions and a 60-second timeout; traffic is identified as bot traffic. Temu approval is required before use. The existing `playwright-core` + `@sparticuz/chromium` dependencies do not mean that Chromium is portable to Cloudflare Workers; Browser Run uses a separate Cloudflare Playwright integration.

No migration or paid service is approved. Prefer a separate branch/test project for portability tests; Production remains untouched.


## Current MVP implementation snapshot — 11 December 2026
The active build is a Next.js 15.5.9 / React 19 private admin with Supabase authentication/data access and a screenshot-to-OpenAI Vision product-facts endpoint. This describes code currently present on `feature/admin-foundation`, not a fully verified production architecture.

The Vision endpoint is server-side and reads `OPENAI_API_KEY`; model is configured by `OPENAI_VISION_MODEL` (Preview currently `gpt-6.1-terra`). It accepts transient uploaded screenshots and returns structured Ukrainian general product facts. Variant data remains manually entered. No supplier page is fetched by the endpoint.

Product API currently authenticates a Supabase user and then uses a service-role Supabase client. The code review found no explicit administrator-role/allowlist check before privileged operations. This is a critical security gap to resolve before product CRUD is trusted. Variant replacement currently uses sequential deletes/inserts without a transaction; this is a data-integrity gap. The migrations are present in Git, but live application status must be checked before any migration or RLS change.

Current UI/API also lag confirmed requirements in at least two places: source validation only permits AliExpress/Temu (not «власний товар»), and UI copy still includes obsolete «менеджер»/bot-handoff text. The current admin-first product requirements take precedence over those prototype remnants.

The exact current deployment, environment scope, build warnings, audit findings and continuation sequence are recorded in `CONTINUATION_REPORT_2026-12-11_OPENAI_VISION_AND_FULL_AUDIT.md`.

## Security audit update — 14 December 2026
The current Preview admin now has an explicit single-owner authorization gate in `lib/admin-auth.ts` and `lib/admin-identity.ts`. The middleware, product API and screenshot-analysis API all verify the signed-in user's email against the owner allowlist before exposing privileged operations. This is a Preview-stage authorization boundary, not the deferred Passkey factor.

Supabase FayniLedi (`pycwcdtvuqvtgekponkq`) is active and contains 13 public tables, all with RLS enabled. There are currently no RLS policies and no anon/authenticated table grants; service-role access is the intended backend-only pattern for now. All app tables were empty at audit time. Four migrations are applied; note the supplier-facts migration version/file-name mismatch in the 14 December audit report. Do not add broad authenticated policies or apply migrations blindly.

The full findings, code commits, Vercel Preview secret metadata changes and pending verification steps are recorded in `CONTINUATION_REPORT_2026-12-14_API_SUPABASE_SECURITY_AUDIT.md`.


## MVP architecture simplification — 14 December 2026
The initial product module is a small manual CRUD register. Its core record should support the basic product identity, optional notes, manual UAH selling price, optional image URL and simple physical stock. Keep the first UI mobile-first and avoid mandatory supplier integrations, screenshot upload, AI analysis, variants or expected-stock workflows.

Extensibility should come from optional fields and separable future capabilities, not from implementing every future subsystem now. Future additions may include supplier references, expected stock, hierarchical variants, stock history and AI-assisted product facts. Those capabilities must not block basic product creation/editing. Existing database schema and applied migration history must be preserved; inspect compatibility before proposing schema changes.

The 14 December MVP decision supersedes the earlier screenshot-first and complex-variant flow as the immediate implementation target. Server-side admin authorization remains mandatory; details and verification status are in the dated security audit handoff.



## Roadmap status and deferred architecture — 14 December 2026

The architecture notes below retain design work for future capabilities. Their presence does not mean they are active implementation requirements. For the first release, build only a straightforward manual product register with name, optional notes, manual UAH price, optional photo URL and simple physical stock.

**POSTPONED, not deleted:** hierarchical product variants (colour/size), expected stock and receiving, stock movements/sales history, supplier source/link integrations, OpenAI Vision screenshot/OCR analysis, durable product-image storage, order form and order management, payment/deposit/return workflows, carrier dispatch/tracking, Instagram comments/Direct events and notifications, customer-facing chatbot (not part of the product), internal admin assistant (details to define), OLX, mandatory Passkey/final Production auth, hosting migration and paid infrastructure. Existing detailed requirements and dated technical findings remain valid historical inputs; re-check them when a capability is resumed.

Do not implement future subsystems pre-emptively or remove their documented requirements during MVP simplification. Keep the core product record simple and allow later additive extensions. The current API/Supabase security audit and Preview verification remain active support work; Production remains untouched.



## Active phase boundary — 14 December 2026, 14:37 UTC
The current internal admin phase covers Products, Inventory and basic Orders. Product records remain simple and manually maintained. Inventory must distinguish physical stock from goods in transit to the mother and goods in transit to the aunt. A receipt action for a named destination transfers the received quantity from that destination's in-transit balance into physical stock and creates an auditable receipt event.

Basic order recording is active, but detailed order lifecycle, payment confirmation, delivery and stock-decrement timing must be confirmed before automating those effects. Returns/refunds are an open workflow to investigate with the mother; do not assume how returned or refused goods affect stock or money.

The current release uses manual order entry only. Instagram is the planned second intake mode and will integrate with this same admin/order model; it is not exposed until implemented. Preserve compatible event, customer/conversation association, product association and notification requirements. No customer-facing chatbot is planned. Do not remove historical code, migrations or documentation as a side effect of excluding Instagram from the current phase.


## Minimal full-screen admin navigation — confirmed UX direction (15 December 2026)

The admin's main workspace must use the available screen rather than sharing width with a permanently visible left sidebar. This is especially important on tablets, where a fixed sidebar beside Products makes the actual work area feel cramped.

- Navigation is collapsed/hidden by default.
- A compact, obvious menu control opens navigation when needed.
- Acceptable design directions to evaluate: a slide-out drawer/overlay, or a compact top menu. The final interaction can be chosen during UI design/testing.
- Do not keep a permanent left sidebar that consumes workspace width on phone/tablet.
- When navigation is closed, Products (or whichever section is active) should occupy the full available screen.
- Keep the navigation short and show only usable/current sections. Instagram Chats/Direct is a future integration stage and must not appear as a non-functional current section.
- Overall priority: extremely simple, clear and intuitive for non-technical administrators around 50 years old; avoid clutter, decorative controls and unnecessary steps.

This is a confirmed UX requirement. It does not claim the current UI has been changed or verified.


## Architecture explained as separate layers — 15 December 2026

This section is a plain-language orientation guide. It describes the intended responsibilities of the main parts; it is not a claim that every planned module is already implemented.

- **Administrator interface (Next.js application):** the screens used from a phone or tablet. It displays the catalogue and operational sections and collects administrator actions.
- **Server-side application logic (Next.js API/routes):** receives requests from the interface, checks the signed-in administrator's authorization, validates the request and performs privileged operations. Secret database credentials must remain on the server.
- **Database and authentication (Supabase):** stores shared shop records and provides user authentication. The database is the central source of truth; the interface should not maintain separate competing copies of products, stock or orders.
- **Source control (GitHub):** stores the application's code and project documentation, with changes tracked in branches and commits. GitHub is not the live database and is not where administrators use the application.
- **Application hosting and Preview deployment (currently Vercel):** builds and runs the web application. Preview is the test environment for the development branch; Production is the live environment and remains protected from unapproved changes.
- **External services/channels (future integrations):** Instagram, suppliers, delivery services and possible other sales channels connect through explicitly designed server-side integrations. They are not automatically active just because they appear in the roadmap.

### Typical request flow

1. An administrator opens the web application on a phone/tablet.
2. The interface sends an action to the server-side application.
3. The server checks the session and administrator permission, validates the action and accesses Supabase.
4. Supabase stores or returns the shared data.
5. The server returns the result and the interface updates what the administrator sees.

### Project stage gates

A feature moves through distinct statuses: **discussing → documented/confirmed → postponed or queued → active implementation → Preview verification → accepted**. A feature may remain documented for a long time without being implemented. Documentation updates do not themselves change application code, database structure, settings or deployments. Only the currently agreed stage is implemented; future-stage requirements stay in their own documents until explicitly resumed.

### Current-state caution

The architecture map above is the conceptual responsibility split. For the exact currently implemented routes, database tables, API handlers, security checks and deployment state, use the latest dated audit/continuation report and verify the relevant code/configuration before making technical changes. Do not infer implementation from this architecture document.


## Storage strategy — Google Sheets must be evaluated, 15 December 2026

**Status: confirmed user preference to investigate; implementation decision open.**

The user explicitly wants Google Sheets considered wherever it can provide a simpler and sufficiently reliable way to store, calculate or review business information. Supabase must not be treated as the automatic destination for every kind of data merely because it is already used by the application.

Evaluate storage by data category rather than choosing one platform for everything:
- Core operational records (products, variants, stock, active orders and status transitions) require reliable relationships, controlled concurrent edits, authorization, auditability and atomic operations such as stock changes.
- Money/economic operation records and derived indicators (purchase costs, average purchase price, delivery costs/average delivery cost, daily and monthly totals, ФОП vs Не ФОП totals) should be assessed for whether Google Sheets can serve as the record store, calculation layer, reporting surface or export destination.
- Any hybrid design must identify one authoritative source for each fact, define sync direction and failure/reconciliation behavior, and avoid two editable copies drifting apart.

Google Sheets is not an unlimited or constraint-free database: evaluate API quotas, spreadsheet limits, concurrent-edit behavior, permissions, service-account/OAuth setup, availability and backup/recovery. Supabase also has operational and plan limits. Compare the actual workload and required guarantees rather than assuming one is always better.

No migration away from Supabase, Google Sheets connection, spreadsheet creation, API setup, schema change or code change is approved by this decision. The current Supabase implementation remains unchanged until a separate, scoped storage review is completed.

## On-site financial and product-economics views (15 December 2026)

The administrator-facing experience for the daily money register and product-economics comparison belongs inside the web admin. Google Sheets, if chosen for any of these data groups, is an underlying storage/calculation integration, not a requirement that administrators open Sheets to view reports.

For product economics, prefer evaluating a cross-product comparison/report view over making administrators open every product card separately. Product cards may show a small summary, but they do not replace a comparative view. Keep this reporting data separate from the live operational stock/variant data and from the money-only daily register.

Order-card storage/retention remains an open review because the user is concerned about Supabase quotas. Inspect actual plan/usage and expected growth before deciding. Do not move active orders to Sheets or alter the temporary resolved-card lifecycle without explicit approval.

## Current build priority and Google Sheets boundary — 15 December 2026

The current implementation priority is **product management first**: catalogue layout and product cards, product creation/editing, variants and live stock/in-transit presentation. The next related scope is manual temporary order-card creation and lifecycle. Financial reporting UI is not the current first implementation task.

Core operational records (products, variants, stock, active orders and statuses) remain in the application's relational database; Google Sheets is not an approved replacement for them. Active orders must not be deleted because of age or assumed quotas. Assess actual Supabase usage and expected active-order volume before any storage change.

For financial and product-economics records, the administrator-facing presentation is inside the website. Google Sheets remains an option to evaluate for underlying storage/calculation only; no authoritative storage decision or integration is approved yet.

The product-economics comparison is a central website view with product image/name and cumulative quantities/spend/revenue plus weighted-average purchase/sale prices. An optional per-product detail action may be available from a product card, but the cross-product comparison is primary. Gross profit, gross margin and markup may be shown as clearly distinguished candidate measures for administrator review; no single percentage formula is final yet.

## Implementation architecture corrections — 15 December 2026

- Product and order mutations must remain server-mediated and authenticated through the existing admin-session check. Do not add direct browser writes to public Supabase tables; RLS is enabled and the inspected database currently has no public policies.
- Operations that change multiple related records (product + image + variants; order status + inventory movement + financial-register entry + temporary-card deletion) must execute transactionally in PostgreSQL RPCs or an equivalent atomic server-side transaction. A sequence of independent HTTP/database writes is not sufficient for these workflows.
- The active order-card workflow is channel-neutral and manual. Instagram/OLX integration is not a dependency of creating, updating or resolving an order card.
- Preview auto-deployment is disabled for the implementation period. Git commits must not automatically queue Preview. A deliberate Preview verification run is a separate action after the slice is coherent. Production is out of scope.



---

## Current implementation direction and order architecture — 15 December 2026

This dated section supersedes older architecture passages that describe customer-submitted order forms, Instagram-linked order state, permanent order history, or channel-specific order handling as current work.

### Active stage
The current active stage is the private admin's product catalogue plus a complete manual Active Orders workflow. The app is not a public shop and is not in live operational use.

### Order model
- Administrators create temporary order cards manually.
- The current manual workflow has no channel selector. Instagram is the planned second intake integration; OLX is later/conditional.
- Cards select catalogue products and hierarchical variants, store quantities and manually entered UAH unit sale prices, prepayment, calculated totals/remaining balance, FOP/non-FOP classification and tracking details.
- Lifecycle: Created → Awaiting dispatch → Sent → Delivered or Refused.
- Saving tracking number advances to Sent.
- Resolved cards are removed after the corresponding money-register writes succeed; the daily register is the persistent money record.

### Inventory interaction
- Card creation must not reduce physical stock.
- Active order commitments are separate from physical and expected stock.
- Availability and oversell prevention must be enforced server-side/database-side with concurrency safety.
- Existing `create_catalog_order` behavior that records a sale movement at creation must be changed.
- Current schema audit found aggregate expected quantities only; no recipient-specific in-transit ledger was found.

### Minimal financial dependency
A full finance module is not the current focus, but order completion depends on a durable, idempotent daily money-register write. Keep the register as one combined table with supplementary FOP/non-FOP totals. Follow `docs/requirements/FINANCIAL_TRACKING.md` for the agreed categories and order-event rules.

### Development and Preview
The project is not in live use. Ordinary development/Preview records are sufficient for end-to-end testing; do not build a special isolated test mode. Clean only known test records after testing. Do not reset the database.

Preview auto-deployment must remain disabled for ordinary commits. Trigger a Preview deployment manually and separately only after the complete implementation stage is ready. Production and MadStore are outside scope.


## Roadmap clarification — two order-intake modes (15 December 2026, 17:23 UTC)

The system is intended to support two ways of creating/associating orders, backed by one canonical order model:

- **Manual intake (current and initial release):** administrator creates the order card directly in the admin.
- **Integration-driven intake (future):** Instagram first; OLX later/conditional after API and business-separation review.

The integration path must feed the same order records and shared lifecycle as manual entry. Product/variant references, stock commitments, status transitions and money-register behavior must not diverge by intake channel.

Current admin navigation exposes only working manual functionality. Future Instagram/OLX screens and controls remain hidden/disabled until their respective integration is functional and deliberately released. Existing future Instagram requirements are preserved, not cancelled.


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


## Authoritative clarification — catalogue-first design, stock arrival and Nova Poshta (16 December 2026)

- The next implementation slice is the **product catalogue and simple inventory flow**, including a deliberate visual design pass. The catalogue list and product card establish the visual language for the rest of the admin. Orders and finance should reuse that established design rather than inventing a separate look.
- Product creation captures opening physical stock: units already on hand.
- Supplier replenishment is represented as quantity **in transit**. Pressing «Доставлено» transfers arrived units into physical stock; partial arrival should be supported. No mother/aunt split is required. Do not expose a complex stock-history area.
- Nova Poshta waybill creation is in current scope. The manual order flow should allow an administrator to create an electronic waybill using the order details, while retaining manual TTN entry for parcels created under the aunt's separate Nova Poshta account.
- API-created and manually entered TTNs converge on the same order tracking field. A failed carrier API call must not discard the saved order; manual entry/retry remains available.
- Nova Poshta API credentials stay server-side. Use the official API and validate its current request/response contract before implementation.


## Authoritative architecture clarification — two shops and two Instagram accounts (16 December 2026)

This section supersedes any assumption elsewhere that the product is permanently single-shop or has only one Instagram account.

- The business operates **two distinct shops**, each represented by its own Instagram account. They may be administered under the same email/Meta login, but they are not one Instagram account. Confirm the actual Meta account/business ownership and integration access model when researching the Instagram connection; do not infer it from the shared email.
- The first shop is the only active implementation/integration target now. Finish its manual catalogue, inventory and order workflows, then integrate that shop's Instagram account. Do not connect or expose the second shop's Instagram account in this stage.
- The second shop is planned for a later phase. The system architecture must be multi-shop-capable rather than hard-coding all records to one shop.
- Products are entered manually in the admin, independently of Instagram. This is a deliberate capability, not a temporary workaround: it supports the current shop and allows the second shop's products to be recorded before its Instagram integration is added.
- Shop identity must be represented explicitly so products, orders, stock movements and financial records cannot be accidentally mixed between the two shops. Do not assume cross-shop catalogue/stock sharing. Whether any products or operational records are intentionally shared between shops is an open business rule and must be confirmed before implementing cross-shop behavior.
- The existing two-administrator arrangement and shared operational data apply within the currently active first shop. They do not imply that the two distinct shops share one catalogue, inventory or financial ledger.
- Future Instagram integration must route each conversation and resulting order to the correct shop/account scope. The second account is not part of the current release.

This is a future-proofing requirement only. It does not authorize schema changes, account connections, UI controls or deployment now.


## Authoritative architecture correction — one shop, two administrator spaces, shared catalogue and location-aware fulfilment (16 December 2026, 15:45 UTC)

This section supersedes the preceding section “Authoritative architecture clarification — two shops and two Instagram accounts” and any earlier statement that the current business consists of two separate shops. That interpretation was incorrect.

### One shop and shared operational database
- The mother and aunt jointly operate **one shop**, not two separate shops.
- The system has **two separate administrator accounts/admin spaces**, each with her own login and account-specific access. This separation exists for individual OLX accounts/private conversations and operational permissions, not because they own separate shops.
- Both admin spaces use the same canonical catalogue, product/variant identities, inventory ledger, shop orders and shared financial records. Products are never duplicated just because stock is held at different locations or an order was received by a different administrator.
- Each administrator's OLX authorization, inbox and private OLX activity remain isolated. Shared shop orders/products are visible in both spaces under the agreed order-ownership permissions.
- Instagram is one shared shop account/channel. One administrator actively handles a particular conversation/order at a time; the other may view the shared card but must not accidentally edit or take over active handling.
- Nova Poshta uses one shared integration/account (the mother's account). Both administrators can create waybills through it from the order card; the app must not require opening the Nova Poshta website/app. Manual TTN entry remains a fallback.

### Shared catalogue with two physical stock locations
- The catalogue contains one record per shop product and its variants. Stock is not split into separate catalogues.
- Inventory balances are location-aware. For each product/colour/size, keep physical stock at each of the two locations, inbound supplier quantity in transit to each location, active-order reservations, and a combined total for the shop.
- The underlying location IDs must be stable and unambiguous. In the administrator-facing UI, do not literally write «у мами» or «у тёти»; use compact neutral visual markers/colours to distinguish the locations. The final visual encoding is a UI decision.
- A supplier receipt is destination-specific and quantity-based. Support partial receipt. Only actually received, saleable quantity enters physical stock; missing/damaged/unusable units are recorded as a discrepancy and are not made available.
- An internal stock transfer is an explicit movement from one location to the other, initiated/recorded by the administrator physically handing over the goods. Source quantity decreases and destination quantity increases; combined shop stock is unchanged. Transfer is not an order handoff.
- Creating an order reserves/commits quantity separately and does not decrement physical stock. At actual dispatch, decrement the physical quantity at the location from which the parcel is sent.

### Whole-order fulfilment selection
- On order composition, check every product/variant line and requested quantity against available stock at each location, including existing active-order reservations.
- If one location can supply the entire order, prefer one-parcel fulfilment from that location. Do not trigger an unnecessary internal transfer just because some units are held at the other location.
- If neither location can fulfil the complete order alone but combined available stock is sufficient, indicate the quantities that must be consolidated and use an explicit internal stock transfer to one dispatch location. Do not silently split the order or alter balances.
- If the combined available quantity is insufficient, clearly show the shortage.
- If both locations can fulfil the full order, leave the choice to a straightforward administrator decision; no automatic tie-break rule has been approved.

### Separate concepts that must not be conflated
1. **Order handler/owner:** the administrator responsible for the order card and customer handling.
2. **Physical stock location:** where each unit is currently held.
3. **Dispatching administrator/location:** who physically prepares and hands over the parcel.
4. **Internal stock transfer:** movement of goods between locations.
5. **Order handoff:** deliberate reassignment of responsibility for a fully prepared order.

A creator may finish the order and generate the shared Nova Poshta waybill, then hand responsibility to the other administrator when the order is at “Awaiting dispatch”. The recipient is notified and becomes the active handler; the previous handler retains view access but cannot accidentally edit/handle it. Physical dispatch may also be performed by the other administrator without changing order ownership if no formal handoff is needed.

These are confirmed requirements, not claims of completed implementation. No schema, account, deployment or live operational setting is changed by this documentation clarification.


---

## Future Instagram Direct and product waiting model


This dated section is authoritative for the future Instagram integration and supersedes any conflicting older proposal:
- A Direct conversation is the persistent communication thread; it has no order lifecycle status.
- Order cards are separate temporary operational records associated with the conversation. A repeat purchase creates a new card in the same conversation.
- While an order is active, show its current status compactly in the conversation; do not create a large completed-order history in the chat.
- A resolved card is removed only after full logical resolution and successful required stock/logistics/financial operations. Retained money-register/accounting entries are separate.
- Product waiting is a conversation-linked interest record associated with the exact product/variant. It is not an order, reservation or stock movement.
- «Ожидание товара» / «Брони» is a filter in the shared Direct inbox, not a separate module. When the exact variant arrives, surface an attention signal; keep the waiting request open until the administrator follows up or closes it.
- These requirements are future scope. The current manual catalogue/order stage must not expose unfinished Instagram controls or implement a customer-facing chatbot.



---

## Refined future Direct layout — active order below the message thread (16 December 2026)

This clarification supersedes the earlier generic phrase that an active order should simply be shown compactly “in the conversation”.

- The Direct conversation screen keeps the message history/composer as its main content.
- A separate compact active-order area is placed below the message thread. It displays the currently active order associated with that conversation and its current order status, with an action to open the full order card.
- The same order remains accessible from the admin's separate active-orders list/section. The order view must provide navigation back to its associated Direct conversation. Both views reference the same canonical order record; they must not create duplicate cards.
- Once the order is fully resolved and the temporary operational card is removed after successful required close-out, the lower active-order area is cleared. It must not retain a completed-order panel or stale status.
- A later order from the same person creates a new card linked to the same conversation and appears in both relevant places while active.
- Do not add a completed-order history to the Direct screen. Exact layout, compact card contents and responsive behavior remain future UI design decisions.
- Product-waiting requests remain separate conversation-linked records surfaced by a filter in the shared Direct inbox; they are not placed in the active-order card area unless they become a real order.

This is postponed Instagram integration architecture, not current implementation scope.




## Product catalogue implementation architecture — 16 December 2026

The current implementation increment is the private product catalogue and product-card creation/editing flow.

- The catalogue is a responsive card grid: two columns on phones, three on tablet-width screens, and four on wider desktop screens. A full-size «Додати товар» tile is appended after the product cards and therefore moves to the end as products are added. It is the only tile when the catalogue is empty.
- Main navigation is a slide-out drawer; it does not reserve permanent width or reduce the catalogue's working area.
- Product detail and product create/edit use the same card/sheet visual pattern. The add tile opens create mode; a product tile opens its detail card, from which edit mode is available.
- Product-level stock and expected quantities apply only when there are no variants. Colour groups are primary; optional sizes are children of a colour. Standalone sizes are supported for size-only products. A product with variants must not duplicate their quantities in the product row.
- The product record stores descriptive facts and supplier/photo references, not a catalogue selling price. The sale price is entered on an order line.
- POST /api/products and PATCH /api/products validate the administrator request and call public.save_catalog_product(jsonb) through the server-side Supabase service client.
- save_catalog_product and its internal base function perform product, primary image, colour and size writes inside one Postgres transaction. Existing variant IDs are updated in place; omitted variants are marked inactive rather than deleted, preserving order and inventory references.
- The availability status is recalculated from active product-level and variant stock. Inventory receipts continue to use the existing atomic apply_inventory_movement function; the product detail action accepts an actual received quantity, including partial receipts.
- The RPC is not granted to anonymous or authenticated browser roles; it is executable by the server's service role only. The route still requires an authenticated administrator.
- Product image handling remains URL-based. No Storage bucket or image-binary persistence was introduced.

Migration files:
- supabase/migrations/20261216205920_save_catalog_product_transactionally and 20261216210019_save_catalog_product_transactionally.sql
- supabase/migrations/20261216210429_refresh_catalog_product_availability.sql

This architecture is the current product increment, not a claim that the full Instagram, finance, order-fulfilment or carrier integrations are complete.


- The atomic inventory movement function also checks is_active on colour and size targets and considers only active child variants when deciding whether a colour-level or product-level stock target is valid. This keeps soft-deactivated variant history from blocking current stock operations.
- Migration: supabase/migrations/20261216210703_respect_inactive_variants_in_stock_movements.sql.


## 8. Development sequence — authoritative update, 17 December 2026

The project uses a planned, incremental workflow described in [Development Process and Project Phases](DEVELOPMENT_PROCESS_AND_PHASES.md).

The high-level system structure and major cross-section relationships must be understood before detailed screen work. However, the entire product does not need a frozen, exhaustive specification before implementation.

For each feature slice:
1. Clarify the administrator's task and the information/actions required.
2. Design the screen and its visual states.
3. Build and review an interactive visual prototype, independent of new backend/API/database dependencies.
4. After visual acceptance, define the data contract, validation, permissions and business rules.
5. Connect the screen to real data and implement server-side behaviour.
6. Test the complete workflow, including effects on related records.

This means visual design precedes new functional/backend connection for that slice. It does not mean the existing backend is deleted, ignored or automatically replaced. Existing code and database structures must be inspected before changes and preserved unless a deliberate, reviewed migration or replacement is approved.

The immediate visual foundation begins with the catalogue/product area. Other sections (orders, finance, delivery, integrations and settings) remain on the overall project map, but are not automatically authorised for implementation just because they are documented.


## Authoritative multi-user architecture update — 17 December 2026

The scalable N-user model in docs/requirements/SHARED_THEME_AND_ACCOUNT_SETTINGS_2026-12-17.md is authoritative. This project is one shared shop/workspace with a common catalogue and shared business functions, while each person has an independent user identity/account. Do not design the data model around exactly two administrators or fixed per-user columns.

Inventory balances are visible to authorised workspace users but are owned/scoped individually; each user may mutate only their own assigned balance. New users receive their own scope dynamically without inheriting existing users' quantities. User identity, workspace membership, stock owner and physical location must remain distinct domain concepts until their relationship is explicitly decided. Enforce ownership in server/database authorization and retain an audit trail. Older two-administrator/two-location descriptions are historical requirements to reconcile, not a fixed schema mandate.

The Nova Poshta order-creation requirement is recorded in the order, inventory and integration requirement documents: create an API waybill within the same order workflow when recipient/parcel details are available, while always retaining manual TTN entry. Saving the order must not depend on API success. This is a requirement, not evidence that the integration is implemented or configured.



## Current development-stage correction — 18 December 2026

The current stage is manual Products/product cards. Order-card implementation is deferred until the product stage is complete.

Nova Poshta API waybill creation and Instagram integration are separately postponed for an unspecified period. Manual TTN entry remains a future order-card requirement. Entering a TTN records the waybill only; physical carrier handover remains a separate event. This supersedes the 17 December API timing described above without cancelling the future integration.
