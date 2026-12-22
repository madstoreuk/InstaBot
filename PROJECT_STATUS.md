# InstaBot — Current Project Status

## Authoritative checkpoint — 22 December 2026

The current task is to finish **manual Products and product-card refinement**. Order-card implementation follows only after the product stage is complete. Nova Poshta API and Instagram integration remain postponed separately.

### Verified state

- Repository: `madstoreuk/InstaBot`; work branch: `feature/admin-foundation`.
- Latest application code deployed to Preview: `21422661874c5181bd05a12ec388a1e81bbdb9d6`.
- Primary photos are **mandatory: one photo per uncoloured product, or one photo per colour when colours exist**. Separately, products now have an optional **Дополнительні фото** section: repeatable URL rows added with `＋ Додати фото`, saved separately from the primary photo(s), and displayed only inside the expanded product card as a compact horizontal slider. They are never shown on catalogue tiles. No file upload is implemented or assumed; this is URL-based for now.
- The existing database photo tables are reused; no migration or database reset is needed. Each product/colour has exactly one primary photo; additional product photos are stored separately as non-primary rows. Obsolete photo-gallery CSS and unused supplier-parser styling were removed; no parser functionality was reintroduced.
- Latest Preview deployment `dpl_6WWL4geFrxqZgRGfXuEmMHUG9Shs` is READY at `https://instabot-git-feature-admin-foundation-mad-project.vercel.app`; direct URL: `https://instabot-1x0i9n1wl-mad-project.vercel.app`. Source code commit: `21422661874c5181bd05a12ec388a1e81bbdb9d6`.
- Account-scoped inventory remains: all administrator balances are visible; each administrator edits their own. Keep this basic application rule, but do not spend this Preview phase on Production-grade account hardening.
- Current Supabase project: `pycwcdtvuqvtgekponkq`, ACTIVE_HEALTHY, `eu-west-1`; last verified counts were 1 auth user, 1 admin profile, 0 products, 0 inventory balances and 0 orders.
- The 18 December live migrations have version prefixes that differ from checked-in SQL filenames. Do not replay or apply them. No schema change is required for the current photo correction.
- Production and MadStore remain untouched.

### Immediate next work

1. Preview deployment `dpl_6WWL4geFrxqZgRGfXuEmMHUG9Shs` is READY at `https://instabot-git-feature-admin-foundation-mad-project.vercel.app` (direct URL `https://instabot-1x0i9n1wl-mad-project.vercel.app`). Build completed, lint/type check and static page generation passed. This is build verification only; authenticated UI and real data workflows still need user testing.
2. Check the product form on phone/tablet: no-colour product with exactly one required primary photo; one colour with one required primary photo; multiple colours with one required photo each; additional photos optional; edit/reopen/save without losing or multiplying photos.
3. Confirm catalogue tiles show product details/stock without a product photo, and the expanded card shows only the currently selected product/colour photo.
4. Test the rest of the product flow: primary and extra photos, colour/size combinations, multiple supplier links, optional facts, own-account stock editing, other-account read-only balances, partial receipt and stock adjustment.
5. Finish Products before starting the order-card stage.

### Deployed code update — required primary and extra product photos

- Added a separate repeatable `Дополнительні фото` section to the product editor, using URL inputs and `＋ Додати фото` / `Прибрати` controls, matching the existing characteristics pattern.
- Extra photos are stored in the existing `product_images` rows, separately from colour primary photos. For uncoloured products, the first `product_images` item remains the primary photo and following items are additional; for products with colours, `product_images` are all additional photos while each colour keeps its own single primary photo.
- Expanded product card shows extra photos in a compact horizontal scroll slider. Catalogue tiles remain photo-free.
- API preserves the primary product photo and multiple additional product photos as separate non-primary rows. No migration, upload feature or storage bucket was added.
- Code commits for the extra-photo feature: `f45345dd96fb330b2b33f0e6ea1d78a6877113be`, `fcfdc210a08411b5258de9da5ea2ed0864e054df`, `f79da496d6c8436084517a1252464c93e4a14563`, `e14f73ca8f7dbd70fd02a96360ee0b4383b2fffc`.
- Follow-up commits: `bbaf6c0af896d68e9bc0fe9ab8dcd3fb10f8b759` (mandatory primary-photo validation and super-admin helper), `c51b9b23c3e1ac607843a1162464ca68bcca484c` (server-side photo requirement), `98d014c08922c8e03d22acd27b390084296842ca` (editor fields and super-admin inventory UI), `643f89bd5f138709274bdcfacaf30da13e9e6991` (super-admin inventory movement target), `2e01c270365ee317f1bbd7347ea113fd76a86a86` (super-admin access applied to all inventory fields), and `7396a7fac561d4cd67b72e35d89b7fcd69bb8f22` (super-admin scope applied to product create and edit).
- Preview build is READY at deployment `dpl_6WWL4geFrxqZgRGfXuEmMHUG9Shs`. Build passed; browser-level authenticated UI and real data workflows are not yet verified. The API saves product/variant data through the existing RPC, then synchronises `product_images` rows for primary/additional photos; this photo-row sync is a separate API step, not part of the database RPC transaction.

### Account ownership and owner-level access — current implementation

- Inventory rows are keyed by `admin_user_id` (an auth account UUID), plus product / colour / size target. They are not keyed to a person's name and are not hard-coded to two family members.
- A database trigger creates an `admin_profiles` row for each new Supabase auth user and provisions zero-balance rows for all current products/variants. The Products API returns all admin balances; normal admins can save only rows matching their own auth user ID.
- Added an explicit owner-level allowlist using the `SUPER_ADMIN_USER_IDS` Vercel environment variable (comma-separated Supabase auth user UUIDs). A listed account can edit every admin's physical and in-transit balances and target inventory movements at another admin account. Normal accounts remain restricted to their own balances. The variable is not configured yet because the future owner account does not exist; once created, add its auth UUID to Preview environment variables and redeploy. No schema migration is needed for this role switch.
- Current Preview DB still has only one auth user/admin profile, so two-account behaviour cannot be exercised until a second auth account is created. Test with two separate browser sessions. Do not create dummy users or change live data without the user asking.

### Deferred until Production preparation

- Production-grade account-creation authorization and broader security hardening.
- Review of Supabase SECURITY DEFINER function grants and other security-advisor findings.
- Reconciliation of migration history before any future schema migration.
- Photo file uploads / storage integration.
- Order-card redesign and workflow; Nova Poshta API and Instagram integration remain separately postponed.

This checkpoint supersedes older conflicting “next task” instructions and the earlier 21 December photo-gallery implementation note below. Dated historical requirements remain useful only where they do not conflict with this checkpoint.


## Historical checkpoint — 17 December 2026 (superseded by 18–21 December decisions)

The latest confirmed decisions are recorded in [docs/CONTINUATION_REPORT_2026-12-17_LATEST_DECISIONS.md](docs/CONTINUATION_REPORT_2026-12-17_LATEST_DECISIONS.md). This dated checkpoint supersedes conflicting older text in this long status file and historical technical reports.

- **Multi-user architecture:** one shared workspace/catalogue with an arbitrary number of independent user accounts. All authorised users can view relevant stock balances; each user can mutate only their own assigned stock scope. No fixed two-user/two-column/third-user schema. User identity, workspace membership, stock owner and physical location remain distinct until their relationship is decided.
- **Nova Poshta:** API waybill creation belongs in the same order-creation workflow; manual TTN entry remains available. Save the order independently of carrier API success. API waybill creation is explicit after recipient/parcel review; missing delivery data must not block saving an order intended for manual TTN entry. Waybill creation is not proof of physical dispatch.
- **Order/product rules:** preserve the canonical manual-first order workflow, future Instagram intake into the same model, active commitments separate from physical stock, manual per-order-line prices, hierarchical product variants, empty optional facts and the approved simple product-editor interactions.
- **Development process:** visual-first sequence remains in force. Do not implement Nova Poshta or redesign orders before the order-card visual/data-flow stage is reviewed. Do not auto-deploy.
- **Next task:** read the latest continuation report, then perform a fresh read-only audit of current docs, code, Preview DB/schema/RLS/RPCs, auth, workflows, integrations and Vercel Preview. The 16 December audit is a historical snapshot and must be re-verified. Produce a correction/cleanup plan before implementation.
- **Hard boundaries:** madstoreuk/InstaBot, feature/admin-foundation only; no Production, MadStore, TinyFish, destructive DB reset, migration-history deletion or unapproved external account changes.

This is a documentation/status update only. It does not mean these requirements are implemented or runtime-verified.

**Latest implementation update:** 17 December 2026, 14:55 UTC

- Updated the existing catalogue UI styling in `app/products-workspace.tsx` to create clearer contrast between the dark green header, muted page background, product cards, image areas, stock indicators and detail/editor panels.
- This is a presentation-only change. Existing product loading/saving, inventory actions, order composition, authentication, APIs and Supabase connections were left intact.
- Commit: `0500349914d645f5984ebfd1eba95f8f35e141de`.
- The updated file was fetched again from `feature/admin-foundation` and its new blob confirmed.
- A deliberate Preview deployment was started for commit `0500349914d645f5984ebfd1eba95f8f35e141de`: deployment `dpl_NCFV2AavyxHBkfDBJCD7MyWBKuSP`, URL `https://instabot-l1ggcp8lk-mad-project.vercel.app`. Vercel reports deployment state `READY`. Build logs confirm successful compilation, lint/type checking, static-page generation and build tracing. A request to the protected root returned HTTP 200 and redirected to the existing `/login` screen; authenticated catalogue rendering and live visual review still require a signed-in browser session.
- No database, environment variables, API routes, business logic or Production resources were changed.

**Current visual-work rule (supersedes any conflicting prototype wording below):** work directly inside the existing application on `feature/admin-foundation`, using its current authentication, data, APIs, database and settings. Do not create a second app, isolated test mode, parallel database or mock-data version. Start with presentation changes in the existing screens; preserve working behavior. If the agreed visual design later requires server/API changes, make those changes in the same project and verify them. Preview deployment remains a deliberate step, not an automatic side effect of every commit.

**Authoritative process update:** 17 December 2026

**Last reviewed:** 17 December 2026  
**Repository:** `madstoreuk/InstaBot`  
**Active branch:** `feature/admin-foundation`  
**Last recorded branch HEAD in the 15 December status snapshot:** `82b1dea749e1697e79832d328a0ad19ac1e8a495`


## Historical project stage — 17 December 2026 (superseded by 18 December product focus)

**The active stage is project-structure alignment followed by visual-first design.** This update supersedes older dated instructions later in this file that direct immediate implementation of Active Orders, product backend work or other server-side features.

The user clarified that development must be organised into understandable stages:
1. Establish the overall product purpose, boundaries, main sections and high-level requirements.
2. Understand the important workflows and relationships between sections.
3. Design the actual screens and visual language for the current feature slice.
4. Build an interactive visual prototype using sample data/client-side interactions, without introducing new backend dependencies.
5. Review and agree the visual result with the user.
6. Only then connect real data, database operations, server-side rules, calculations and integrations for that slice.
7. Test the complete connected workflow.

The detailed process is in `docs/DEVELOPMENT_PROCESS_AND_PHASES.md`. The project map is in `docs/PROJECT_SCOPE_AND_MODULE_MAP.md`. The confirmed process decision is in `docs/DECISIONS_AND_OPEN_QUESTIONS.md`. The current catalogue source audit is in `docs/VISUAL_FOUNDATION_AUDIT_2026-12-17.md`.

### Immediate next work

- The project-wide module map and its main cross-section relationships are now recorded in `docs/PROJECT_SCOPE_AND_MODULE_MAP.md`.
- The current catalogue UI source has now been inspected and recorded in `docs/VISUAL_FOUNDATION_AUDIT_2026-12-17.md`.
- The next step is to agree the catalogue's visual direction and screen hierarchy with the user, then revise the existing catalogue screen in place. Keep its current authentication, live data and backend connections; do not create a separate prototype or replace real data with mock data.
- The user will provide visual preferences and corrections gradually. Do not invent a final colour palette or impose a full UI design without that input.
- For presentation-only passes, leave APIs, database writes and server-side business logic untouched. If an accepted screen requires backend changes, implement them in this same application rather than creating a parallel version.

### Existing implementation and safety

The repository already contains application code, API routes, Supabase structures and previous implementation work. This process change does not mean the project is blank or that existing backend work should be deleted. Before making implementation changes, re-inspect the current branch and establish the actual current code/database state. Earlier dated audits and implementation reports are historical snapshots, not proof of current runtime behaviour.

No application code, database schema/data, environment variables, external integrations, Preview deployment or Production resources were changed as part of this process/documentation update. Production and MadStore remain out of scope. Do not trigger a deployment for documentation-only changes.

## Read this first when resuming

1. `MASTER_PROJECT_PROMPT.md`
2. `docs/DEVELOPMENT_PROCESS_AND_PHASES.md`
3. `docs/PROJECT_SCOPE_AND_MODULE_MAP.md`
4. This file
5. `docs/PROJECT_ARCHITECTURE.md`
6. `docs/DECISIONS_AND_OPEN_QUESTIONS.md`
7. `docs/VISUAL_FOUNDATION_AUDIT_2026-12-17.md`
8. Relevant section requirements and latest technical audit reports.

The 16 December full-project audit and later technical reports are historical snapshots of code, database and infrastructure. They are useful evidence, but they do not override the 17 December development-process decision or prove that untested runtime behaviour currently works.

## Current project direction

This is a private, shared, mobile/tablet-first admin for the shop, with an internal assistant/helper intended to make the administrators' work easier. There is no customer-facing chatbot. The current operational mode is manual order entry; Instagram is the planned second intake mode through integration into this same admin/order system. OLX is later and conditional. Future integrations remain hidden until functional and enabled.

The administrator UI must be very simple, calm and legible. Avoid a permanently visible sidebar that consumes phone/tablet workspace width. Show only usable sections. Use neutral role wording such as «администратор»; do not put family roles in the UI.

## Infrastructure and boundaries

- GitHub repository: `madstoreuk/InstaBot`
- Work branch: `feature/admin-foundation`
- Supabase project ref: `pycwcdtvuqvtgekponkq`
- Vercel project: `instabot`
- Preview only for eventual manual end-to-end review; Production must not be touched.
- MadStore must not be touched.
- Do not use TinyFish.
- Preview auto-deployment is intended to remain disabled. **Never trigger Preview after an ordinary code or documentation commit.** Only start a Preview deployment as a separate deliberate action after a complete implementation stage is ready.
- Do not reset, truncate, or blindly clean the existing Supabase database. Test records may be created in Preview/current project and cleaned later after testing; cleanup must be deliberate and limited to known test records.

## What exists / verified from the current audit

- `app/page.tsx` currently renders `ProductsWorkspace`; this is not yet a complete multi-section admin.
- `app/products-workspace.tsx` contains the product workspace, product editor/details and order-composition modal.
- Product, image and variant persistence is not yet proven fully atomic. A partial write can leave product/image/variant data inconsistent; this must be corrected.
- Recent code edits were intended to fix saving edited hierarchical variants, saving product facts and primary photo, and clearing the primary photo. Confirm the exact current branch files and commit history before relying on those edits.
- Supabase already contains operational tables including `products`, `product_images`, `product_colors`, `product_sizes`, `inventory_movements`, `orders` and `order_items`.
- Existing database records must be preserved. Existing server API routes use admin/service access with `requireAdminUser()`; do not introduce browser-side direct writes or weaken RLS.
- Existing inventory RPC `apply_inventory_movement` supports receipt/adjustment/sale/return and hierarchical product/colour/size stock.
- Existing `create_catalog_order(p_lines jsonb,p_prepayment numeric)` currently creates an order and immediately records a sale inventory movement. That behavior conflicts with the confirmed requirement that creating an order card must not decrement physical stock. It must be corrected before order creation is considered complete.
- The database currently has no confirmed daily money-register table and no recipient-specific in-transit ledger. Product expected quantity is aggregate at product/colour/size level.
- No full active-order list, complete order detail UI or end-to-end manual status workflow is verified.
- No Preview/runtime end-to-end test of the latest product fixes has been performed. Do not claim they work until tested.

## Confirmed current order workflow

- The manual order-entry mode is implemented first and uses the same shared order model intended for future integration-created orders.
- Future Instagram integration is postponed, not cancelled; plan it as the first integration-driven intake path. OLX is later/conditional and requires its own feasibility and shop-vs-personal-sales separation.
- Do not show unfinished integration screens/actions to administrators. Future integration code/configuration may be developed separately and kept hidden/disabled until ready.
- Do not require a channel selector in the manual workflow.
- An order card contains selected catalogue products/variants, quantities, manually entered UAH unit prices, total, prepayment and calculated remaining amount.
- Temporary active statuses: **Created → Awaiting dispatch → Sent → Delivered or Refused**.
- The administrator changes statuses manually. Saving a tracking number moves the order to Sent automatically.
- Creating a card does not decrement physical stock. Active-order quantities must be accounted for separately so the UI can show committed/reserved quantities and prevent overselling.
- Delivered/Refused resolution writes the required money-register operation(s) exactly once and removes the temporary card only after the financial write succeeds.
- Delivered: full order amount is already represented as income on the card creation date; do not add duplicate income at delivery.
- Refused: write unpaid remainder (total minus prepayment) to Return on refusal date; prepayment remains retained in the current agreed workflow. Record return-delivery cost in its dedicated expense category.
- Add a simple ФОП / Не ФОП classification. It is not a bank account/card selector and not tax reporting.
- Keep the common daily money register combined; show ФОП / Не ФОП figures beside it.
- A full financial section/dashboard is not the immediate scope, but the minimum persistent daily-register operation needed to close orders is part of completing this workflow.

## Preview testing approach

The project is not in live use and this is a development Preview. There is no need for a special isolated test-order mode. Create ordinary test orders in Preview/current development data, exercise the real workflow, then clean only the known test records after testing. Do not create a parallel test architecture.

## Superseded next-task snapshot — Active Orders

The following Active Orders instruction came from an earlier 15 December snapshot. It is **not the current task**. The 18 December continuation report moved the immediate focus back to Products and explicitly deferred order-card work until product cards are complete. Preserve the order requirements for their later stage; do not start that implementation now.

## Working rules

- The user wants execution, not repeated planning or asking them to re-explain decisions.
- Complete a coherent implementation stage before stopping; do not stop after a minor subtask and ask whether to continue.
- Keep requirements, implementation facts, open questions and ideas distinct.
- Update `PROJECT_STATUS.md` and relevant documents in the same work session as every meaningful code change.
- Report only verified commits, builds, deployments and runtime behavior.
- Preserve existing schema/data and use forward migrations/RPCs where needed.
- Do not change Production, MadStore, or unrelated integrations.


## Roadmap clarification — two order-intake modes (15 December 2026, 17:23 UTC)

The current order system has two intended intake modes sharing one order model and one order-processing lifecycle:

1. **Manual mode — implement first and use initially.** The administrator creates the order card manually after a conversation. This is the only mode exposed for current use.
2. **Integration-driven mode — future.** Instagram is the first planned integration, so eligible incoming Instagram order/customer events can eventually create or associate records in the same admin workflow. OLX is a later, conditional integration after its API feasibility and separation of shop listings from personal sales are addressed.

This is not a decision to delete old Instagram order-form, customer association, webhook, notifications or integration requirements. Preserve valid future requirements in the roadmap and their dedicated documents. Correct only wording that incorrectly presents them as active/current implementation or says they are cancelled.

Future integration screens and controls must not be visible to administrators before they are functional and enabled. They may be developed behind a disabled/hidden feature boundary and released later. Do not build or expose the Instagram/OLX integration in the current manual-order stage.

Both intake modes must ultimately feed the same canonical order records, product/variant references, status lifecycle, stock commitment logic and money-register behavior. Avoid separate order databases or divergent business rules.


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


## Latest user-confirmed scope correction — catalogue, stock arrival and Nova Poshta (16 December 2026)

The active implementation is the **whole working admin**, not only Active Orders. The immediate first slice is catalogue + inventory, with visual design established there before applying it to orders and finance.

### Confirmed stock workflow
- Product creation records the quantity already physically on hand (opening stock).
- Supplier replenishment is entered as quantity in transit.
- On arrival, the administrator presses «Доставлено»; the arrived quantity moves into physical stock. Support partial arrival.
- Do not split stock-in-transit by mother/aunt. Do not create a separate complex stock-history screen.

### Confirmed Nova Poshta scope
- Nova Poshta electronic waybill creation belongs in the current development and should be integrated into manual order creation.
- Manual TTN entry remains available for shipments created by the aunt under her own Nova Poshta account.
- Both paths save the same tracking number on the order and use the same order dispatch status flow.
- Carrier API failure must not lose the order; manual TTN entry and retry must remain possible.
- Official Nova Poshta API research is required before coding; credentials remain server-side.

### Current verified branch state at the time of this update
- Branch: `feature/admin-foundation`
- HEAD: `314e6b8df2e33f29e65e2f89ce4ec3055f994973` (read directly from GitHub branch endpoint; commit dated 15 December 2026 17:30 UTC).
- Supabase project: `pycwcdtvuqvtgekponkq`.
- Live schema inspection confirms products, product_images, product_colors, product_sizes, inventory_movements, orders and order_items. Products and variants have physical and aggregate expected quantities; no separate in-transit shipment table was present in the inspected column list.
- Existing stock movement records are an internal implementation mechanism; this clarification does not require a new user-facing stock-history screen.
- No code, schema, migration, deployment or Preview environment was changed by this documentation update.

## Catalogue and inventory audit findings — 16 December 2026

Read-only inspection of the current branch and connected Supabase database found the following implementation gaps. These are audit findings, not fixes yet:

- The current product editor UI does not expose opening physical stock, in-transit quantity, colour editing or size editing, even though the save payload and database model contain some related fields.
- Product creation currently sends `stock_quantity: 0`; therefore the agreed opening-stock quantity cannot be entered through the current screen.
- The product detail screen shows «Очікується» and has a one-unit «Отримано» action, but it does not provide the agreed clear shipment-arrival quantity flow and uses an unclear technical explanation about recipient-specific tracking. The latest requirement is simpler: in transit → «Доставлено» → physical stock.
- The product API's `replaceVariants` deletes all colour rows and standalone size rows before inserting replacements. The live database has foreign keys from `inventory_movements` to colour/size rows with `NO ACTION` deletion behavior, and the database already contains 9 inventory movements. A product edit can therefore fail when it tries to replace a variant referenced by existing stock records; deleting/recreating variants would also lose stable variant identity. This must be replaced with an ID-preserving, transaction-safe save.
- Product row, primary image and variants are currently saved through separate database requests. A later failure can leave a partially saved product. Product save needs one transaction/RPC before it is considered reliable.
- The live database currently contains 4 products, 6 colours, 9 sizes, 9 inventory movements, 2 orders and 5 order items. Preserve all of them; no reset or destructive cleanup.
- The current `create_catalog_order` database function still records a `sale` inventory movement during order creation. This contradicts the agreed rule that creating an order card must not reduce physical stock; it remains an order-flow blocker for the later order stage.

### Nova Poshta API research

- Official integration page: https://novaposhta.ua/for-business/cooperation/integration/
- Official API JSON endpoint listed by Nova Poshta: https://api.novaposhta.ua/v2.0/json/
- Official developer documentation identifies the `InternetDocument` model and `save` method for waybill creation. The branch/warehouse-specific method is documented at: https://developers.novaposhta.ua/view/model/a90d323c-8512-11ec-8ced-005056b2dbe1/method/a19ced79-8f32-11ec-8ced-005056b2dbe1
- API keys are generated in the sender's Nova Poshta business cabinet. The actual sender counterparty, city, branch/address, contact and payment settings must be read from the mother's account before implementing the create-waybill request. Do not hardcode example UUIDs from third-party SDK examples.
- The API must be called server-side. API success returns a document number and reference; store the returned TTN on the order. If the API fails, preserve the order and allow manual TTN entry or retry.
- The official integration page advertises waybill creation, shipment tracking and delivery-cost calculation. These are possible API capabilities, not permission to add every feature to the first screen.

### Next implementation sequence

1. Finish catalogue UI and visual design, including opening stock and hierarchical colour/size editing.
2. Add the simple in-transit → «Доставлено» stock receipt interaction using the existing expected-quantity model where safe; preserve IDs and stock records.
3. Replace product save with an atomic, ID-preserving implementation and verify it against existing data.
4. Implement and test Nova Poshta waybill creation plus manual TTN entry in the order form/card.
5. Continue the shared order lifecycle and financial register only after catalogue/stock foundations are dependable.

No code, schema, migration or deployment was changed during this audit.


## Full project audit — 16 December 2026

The current authoritative audit is [`docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md`](docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md).

Key confirmed blockers:
- The working repository is public and its feature branch is unprotected; resolve visibility/protection with the owner, not automatically.
- Live Supabase has seven applied migrations, while the branch contains four migration files and a supplier-facts version mismatch. Reconcile before the next schema migration; never reset or replay blindly.
- Product UI currently hardcodes price 0, does not expose opening stock or variant editing, and has no quantity-based receipt action. Variant replacement can conflict with existing inventory references.
- Order creation currently decrements physical stock immediately, and there is no complete active-order lifecycle, Nova Poshta API integration or daily money register.
- The latest listed READY Preview deployment is from an older commit, not current branch HEAD. No build verification of the current HEAD is claimed.

Do not narrow the project to only Active Orders. The current delivery order is catalogue + inventory and visual foundation first, then the complete order workflow (including Nova Poshta create-waybill and manual TTN paths), then the money register/product economics. Do not auto-deploy Preview after commits.


## Authoritative status correction — 16 December 2026

Read these before continuing:
- `docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md`
- `docs/architecture/SUPABASE_MIGRATION_RECONCILIATION_2026-12-16.md`
- `docs/requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md`

### Current confirmed scope
- Catalogue has no sale-price field. Sale price is entered only on an order line during order creation.
- Product details are manual. OpenAI Vision, screenshot parsing and visual supplier parsing are cancelled. The OpenAI image-analysis API route and unused analysis state/function have been removed from the branch. Preview model variable cleared; OpenAI API key variable had no value. No Preview deployment was triggered.
- Inventory movement history stays internal; no separate history screen.
- Nova Poshta: research documented only; no API key or account connection yet. Future flow must support API TTN using the mother's account and manual TTN entry for the aunt's shipments.
- All rows in the 14 public application tables were cleared with explicit user permission. Schema, functions, RLS and seven migration records remain. Supabase Auth/non-public schemas were not changed.

### Verified current implementation changes
- Screenshot analysis state and handler removed from `app/products-workspace.tsx`.
- `app/api/products/analyse-images/route.ts` deleted.
- `OPENAI_VISION_MODEL` Preview variable value cleared and annotated as disabled; `OPENAI_API_KEY` was already empty.
- No build or Preview deployment has been run for these commits.

### Immediate engineering priority
The order flow is not a complicated new concept: finish the agreed card lifecycle. First correct the database function so creating an order does not decrement physical stock. Then implement the active order list/cards and the agreed simple status transitions. Do not expand the scope with speculative modules. Catalogue price must remain order-only.


## Order workflow implementation progress — 16 December 2026

### Implemented in code/database
- Added stable colour/size references to order lines.
- Active order quantities are reserved against physical stock. Creating an order does not decrement physical stock.
- Creating an order is rejected when active reservations would exceed the selected variant's physical quantity.
- Saving a TTN transitions the order to Sent and decrements physical stock once. Correcting the TTN on an already-sent order does not repeat the stock movement.
- Added order status RPC transitions: Created → Awaiting shipment → Sent → Delivered or Refused.
- Added active orders GET and status PATCH endpoints.
- Added a mobile-friendly `/orders` page with order cards, recipient/delivery details, manual TTN entry and Delivered/Refused actions.
- Order creation form now requires recipient name, phone, city and branch/address.
- Nova Poshta API creation is not yet connected; manual TTN entry is available.

### Verification
A rollback-only SQL test passed against the live database for reservation, no stock decrement at order creation, stock decrement on Sent, idempotent TTN correction and recipient detail persistence. The transaction was rolled back and left no data.
No application build, browser test or Preview deployment has been run. Do not treat the new UI as fully verified until a deliberate Preview test is approved.

### Next work
1. Finish catalogue editor: opening physical stock, in-transit quantity, amount-based «Доставлено», visible hierarchical colour/size editor and stable variant ID preservation.
2. Verify the new order list/card workflow in a deliberate Preview run after the catalogue foundation is coherent.
3. Complete delivered/refused financial events and daily money register.
4. Continue Nova Poshta integration only after account credentials and sender reference data are available.


### Catalogue price correction completed
- No selling price is shown or entered in the catalogue.
- Product API no longer reads or writes `products.price`.
- The legacy DB column is nullable and unused; order-line price is saved to `order_items.unit_price`.
- New migration `20261216142522_remove_catalog_price_requirement` is applied and tracked in Git.


## Recipient data, Instagram context and TTN search — 16 December 2026

- Current order creation must not require manual recipient name, phone, city or branch/address fields. The mother currently creates the Nova Poshta waybill separately in the Nova Poshta app.
- These recipient fields are future integration data: when Instagram is integrated, the admin should create an order from within the relevant conversation and link the order card to that conversation/customer.
- Populate customer details from the conversation when possible. If details are missing, allow the administrator to send a prepared request to the customer rather than manually re-entering data already available.
- Current Nova Poshta use remains external/manual. Store the TTN on the order and add search by TTN.
- Do not implement direct Nova Poshta API integration yet. Exact Instagram chat UI, customer-data request wording and order-number format remain open decisions.


## Follow-up correction — manual recipient form removed; TTN lookup added (16 December 2026)

The earlier temporary implementation that required recipient name, phone, city and delivery branch/address during order creation has been removed from the current form and POST API. Those fields remain future Instagram/customer-context data only; they are not required to create an order now.

The active orders page now has a TTN search. Searching by an exact TTN looks across all order statuses, including delivered/refused orders; the ordinary list remains limited to active orders. The current Nova Poshta process remains external/manual.


## Authoritative Instagram order flow correction — 16 December 2026

This section supersedes the earlier generic description above that suggested checking whether recipient details are missing before deciding whether to request them.

The intended future flow is explicitly step-driven by the administrator:

1. Instagram is embedded inside the admin. The administrator opens the relevant buyer conversation and creates an order in that context, selecting products/variants, quantities and per-line sale prices.
2. On the **first** press of «Продолжить», the system sends the buyer a prepared message requesting the delivery details required for Nova Poshta. Sending this request is the first step of the flow, not a conditional response to a completeness check.
3. The buyer replies in that Instagram conversation.
4. Once the reply is available, the administrator presses «Продолжить» again. This explicit action triggers parsing of the buyer's message; extracted delivery details are placed into the appropriate order/customer fields.
5. The next stage may be Nova Poshta waybill preparation/creation. Its exact mechanics and whether it uses API automation remain open. Parsing must not be described as automatically creating a waybill.

The order remains associated with the exact Instagram conversation/customer. The administrator should not normally have to retype the recipient details. Exact intermediate order states and UI labels are undecided; do not invent a draft/pending/final state model yet.

This is a future Instagram-integrated workflow. It does not add manual recipient-data requirements to the current manual order form, and it does not approve connecting the Nova Poshta API now. Current manual TTN storage and TTN search remain as already specified.


## Follow-up clarification — order preparation can be deferred from waybill creation (16 December 2026)

The order is one continuous record/card, but it has a preparation stage before it becomes a fully formed shipment order:

- While the first delivery-details request is being sent and the buyer is replying, the administrator can already add the known products/variants, quantities and line prices to that same order card.
- When the buyer's details arrive, the administrator sees the incoming reply/notification and can return to the order later. The administrator explicitly starts the next step (for example, «Создать накладную»); parsing the reply fills recipient details into the same order.
- A fully formed order, in the intended workflow, is reached after the Nova Poshta waybill has been created and attached to that order. Do not treat the initial product selection or the first «Продолжить» as a completed order.
- The administrator must be able to leave a prepared order without creating its waybill immediately, then resume it later. This supports the shop's batch routine: collect/write down orders during the day, then prepare parcels and create waybills together later (often for next-day dispatch).
- Keep all stages in one order card/record; do not create a second order when returning to create the waybill.
- Exact state names, queue/list presentation, and handling of failed or delayed waybill creation remain to be designed. Do not force immediate waybill creation during the Instagram conversation.
- This describes the future Instagram-integrated workflow. It does not approve connecting the Nova Poshta API now or change the current manual order workflow.


## Authoritative correction — persistent order workspace and shared handling (16 December 2026)

This section supersedes conflicting wording in earlier order-flow notes, especially any statement that every valid order must have a Nova Poshta waybill attached.

### Persistent order workspace

- Creating/starting an order creates a persistent saved card immediately. It remains in the system when the administrator closes the card, exits the admin or signs out, and even when recipient details have not arrived yet.
- The administrator may finish the order as soon as the buyer replies, or return to it later in the evening/another session. Notifications should make new buyer replies visible, but must not discard or replace the saved order.
- Products, variants, quantities and sale prices can be entered before delivery details. Parsing a later buyer reply and any later shipment action update this same card; no duplicate order is created.
- The order card must be reachable from its conversation in the future integrated admin and also from a simple separate order list/search.

### Waybill is optional for an order

- A Nova Poshta waybill is a separate shipment action, not a prerequisite for creating, saving or retaining an order.
- The common case may use the mother's Nova Poshta workflow, but in a small minority the aunt sends using her own Nova Poshta account/process. The aunt must be able to open the relevant order and manually mark it as sent, with TTN/manual shipment details where available.
- Therefore an order can validly exist and be sent without a waybill generated by this admin. Earlier wording that treated waybill attachment as the universal point at which an order becomes fully formed is superseded.
- Keep the current manual TTN lookup/entry capability. Exact status names and shipment UI remain to be designed; do not add unnecessary states prematurely.

### Chat is the order work surface

- In the future Instagram-integrated admin, the conversation is the primary context for both communication and forming/managing its order card. It is not merely a notification inbox.
- Keep the order card accessible in that context, with a simple separate order list/search for returning to it later.
- The UI should use a few clear sequential actions and show only what is needed at the current step. Persistent drafts, notifications and channel support are implementation capabilities, not reasons to make the screen visually dense.
- OLX is a possible later channel, not part of the current Instagram-first stage. Do not expose OLX controls now.

### Shared responsibility for two administrators

- Both administrators can access the same Instagram account and admin. When one takes responsibility for a conversation/order, the other must clearly see who is handling it.
- The other administrator should see the work as being handled and should not accidentally enter conflicting edit actions. Prefer a clear read-only/claimed indication rather than a complex permissions interface.
- Responsibility should be visible from both the conversation and the related order card, with a simple deliberate handoff to the other administrator.
- This is current handler ownership, not necessarily permanent creator ownership. Exact release, reassignment and exceptional override behavior remain open.

### Manual bridge before Instagram integration

- Until Instagram is integrated, the administrators need to move between Direct and the admin without losing the order card.
- Save the card immediately and give it a persistent internal order reference. Associate it with the buyer's exact Instagram username/handle when known, and make the order list searchable by that handle/reference.
- The internal order reference is for the administrators' navigation; the buyer should not need to send or type it.
- Keep the interim process lightweight: create/save the order, identify the buyer by exact handle, then return to Direct; later find the same card by handle or internal reference. Do not require copying the whole conversation or manually transferring all customer details.
- Exact reference format and how to open the matching Direct conversation before integration remain open. Do not assume Instagram deep-link/API capability that has not been connected.

### Visual design constraint

Support the workflow without exposing its complexity. Prefer a compact ownership cue, a simple list of work needing attention and one clear next action. Do not invent a large CRM, multiple dense queues or a complex status dashboard.


## Authoritative correction — independent manual mode, future Instagram mode and account-scoped OLX (16 December 2026)

This section supersedes any wording above that blends the manual and Instagram-driven order workflows, or implies that the manual admin depends on Instagram being connected.

### Two independent order-intake modes

1. **Manual mode — a complete, useful admin on its own.** Administrators can create and manage orders manually without Instagram being connected. This mode remains useful even after Instagram is added, because other channels/integrations (including OLX) may still be unavailable. Do not make manual order creation dependent on a connected chat or Instagram identity.
2. **Instagram mode — a later integrated workflow.** Instagram will be developed inside the admin as a conversation workspace linked to the same canonical orders and shared operational data. Instagram users will not see the private admin. The Instagram conversation is the work context for that mode, not a prerequisite for the manual mode.

Both modes must write to the same shared order database and use the same catalogue, stock, order records and agreed order lifecycle. Do not create separate databases or duplicate business records for each channel.

### Nova Poshta in manual mode — API feasibility is open for immediate research

- The manual mode must remain fully usable without a Nova Poshta API connection; manual shipment/TTN entry and marking an order as sent must remain possible.
- The user is open to implementing Nova Poshta API integration directly in the manual admin now, if official onboarding, authorization and operational requirements are genuinely straightforward and do not introduce disproportionate verification or approval hurdles.
- This is permission to investigate feasibility, not confirmation that the API is easy, already authorized, or approved for implementation without checking. Verify official account/key requirements, sender-account ownership, required sender/contact/branch references, supported create-waybill operations, and any restrictions before deciding.
- If feasible, each administrator's shipment actions must use the correct sender account/key. Do not assume the aunt's shipments can be created using the mother's credentials. Keep credentials server-side and never expose keys in browser code or logs.
- Regardless of API integration, preserve the manual TTN/external-shipment path so an order can be sent using the aunt's own Nova Poshta process.

### OLX — later, separate personal account connections with shared shop data

- OLX is a separate future channel/integration and is not part of the current manual/Instagram implementation stage.
- The mother and aunt have two different OLX accounts. If OLX later permits API access for the relevant accounts, each administrator should be able to connect their own OLX account from the OLX area of the admin using that account's own authorization/key/credentials, subject to OLX's actual official authorization model.
- Each connected account's OLX actions and data access must remain scoped to that account's credentials; one person's key must not silently operate the other person's OLX account.
- The shop's operational catalogue/orders/customer records remain shared in the admin database. Account-specific OLX connections are separate credentials/integration identities layered over the shared business data, not separate shop databases.
- Do not assume OLX uses static API keys, that keys are available to every account, or that account-level API access is automatically granted. Research current official OLX API availability, application/partner approval, OAuth/API-key flow, scopes and account eligibility before implementation.
- Keep OLX hidden until its access method and intended workflows are confirmed. Exact connection UI, permissions and listing/order synchronization remain future decisions.

### Visual and operational simplicity

- Supporting multiple intake channels and separate external-account credentials must not make the everyday admin visually dense.
- Keep manual order handling immediately usable; add channel-specific connection controls only when each integration is ready. Prefer a small, clear connection area and simple per-account status over exposing technical keys or integration internals throughout the order UI.

No code, database, credentials, API connection or deployment is changed by recording this requirement.


## Authoritative correction — one admin, three order-intake paths (16 December 2026)

This section supersedes the previous wording that described manual, Instagram and OLX as separate modes/products or as two unrelated systems.

There is **one shared admin and one unified order workflow**, with three ways for work to enter it:

1. **Manual entry** — administrators can create and manage orders directly in the admin without any channel integration. This is the first usable path and must remain fully functional permanently.
2. **Instagram** — a future integrated intake/workspace inside the same admin. Administrators communicate in the Instagram conversation and form/manage its linked order there.
3. **OLX** — another future integrated intake/workspace in the same admin, introduced gradually after its feasibility and account-access requirements are understood. It is not a separate admin or separate order system.

Instagram and OLX are the integrated-channel part of the same product direction, not two separate products and not separate databases. Manual entry is the independent fallback/parallel path, not a temporary mode that disappears when integrations arrive.

All three paths must converge on the same catalogue, customer/order records, inventory reservations and movements, shipment handling, statuses and financial records. The interface should feel like one simple workspace; channel-specific capabilities appear only when ready and should not create duplicate order cards or visually fragmented workflows.

For OLX, the two administrators' separate OLX accounts may require separate account-scoped connections/credentials, while the admin's operational data remains shared. This is a future implementation detail subject to official OLX API research, not a separate OLX application.

Implementation remains phased: finish and validate the manual foundation first; develop Instagram integration within that admin; introduce OLX progressively when its access and workflow are confirmed. Do not attempt to build all channel integrations at once.

No code, database, credentials, API connection or deployment is changed by recording this correction.

## Authoritative architecture correction — two separate administrator spaces, shared shop data (16 December 2026)

This section **supersedes the previous section titled “Authoritative correction — one admin, three order-intake paths” and every earlier statement that the mother and aunt use one shared admin**. The previous wording was wrong.

### Two separate admin accounts/workspaces

- There are **two separate admin spaces**: one for the mother and one for the aunt. Each administrator registers/signs in with her own credentials and has her own password/account.
- They must not be treated as two users sharing one undifferentiated admin workspace.
- Each administrator connects and operates **her own OLX account**. The mother must not see or operate the aunt's OLX account; the aunt must not see or operate the mother's OLX account. Credentials, listings/account data and account actions remain isolated to the corresponding administrator.
- The same separation applies to any future account-specific marketplace connection. Do not silently use one administrator's external account or credentials for the other.

### Shared catalogue and operational facts

- Despite separate admin spaces, both administrators work with **one shared shop catalogue and shared stock data**. A product is created once, not duplicated into separate personal catalogues.
- Changes to shared product facts and stock that are intended for the shop are visible in both admin spaces.
- Relevant operational events must be visible across the two spaces when the other administrator needs to coordinate work. Visibility does **not** grant permission to perform the other administrator's account-specific action.

### Supplier orders and receipt coordination

- When the aunt places a supplier/replenishment order, she records/marks that action from her own admin space. The mother can see the relevant order/event and its progress so she can understand what is coming and coordinate stock.
- The mother must not be able to press the aunt's action controls or submit/confirm an action on the aunt's behalf. The reverse applies to actions owned by the mother.
- The administrator who initiated an account-specific external action owns its controls. The other administrator gets the agreed visibility needed for coordination, with read-only access to that action.
- On actual arrival, the receiving/stock update must become visible in the shared stock. Do not let the shared visibility accidentally turn into permission to operate another person's external account.
- Exact role/permission implementation and which non-account-specific fields can be jointly edited remain implementation details to define from this boundary; do not weaken the separation for convenience.

### Keep the concepts distinct

- **Separate:** admin accounts/workspaces, passwords, OLX accounts, external credentials, and authority to perform account-specific supplier/marketplace actions.
- **Shared:** shop catalogue, product identities, shared stock balances, and the operational events/statuses that both administrators need to see.
- This is not one shared admin with two logins, and it is not two isolated shops with duplicate catalogues or inventory.
- Instagram integration, when added, must respect this same two-admin boundary while using the shared catalogue and shared operational data. Do not infer that both administrators should see each other's private external account activity.

The current implementation stage remains the manual foundation. This correction records the required architecture; it does not authorize changing Production, connecting external accounts, or deploying Preview.

## Authoritative clarification — separate OLX accounts, private personal listings, shared shop catalogue (16 December 2026)

This section further clarifies and extends the preceding two-admin architecture correction.

### Individual admin login and self-service OLX connection

- The mother and aunt each enter their own separate admin space using their own registration/login and password.
- When the OLX integration is implemented, each administrator should be able to connect her own OLX account from her own admin space by entering/providing that account's own OLX API key/authorization.
- The intended experience is simple: connect the account once, then the integration discovers/enables the functions and relevant conversations available to that account under OLX's actual API permissions. Do not make either administrator configure the other person's account.
- Each connection is isolated to its owner. The aunt cannot see the mother's OLX chats, personal listings or account activity; the mother cannot see the aunt's.
- The exact OLX authentication mechanism, API scopes, chat access, and account eligibility must be verified against current official OLX documentation before implementation. The user's desired key-entry flow is a product requirement, not proof that OLX currently grants every account API/chat access by a simple key.

### Shop goods versus personal OLX goods

- Each administrator may also sell her own personal items through her own OLX account.
- Personal listings/items must remain private to that administrator's OLX workspace and **must not enter the shared Fayniy Svit catalogue, shared inventory, stock reservations, shop sales or shop financial records**.
- Goods belonging to the Fayniy Svit shop and intended to be tracked by the shop are represented once in the shared catalogue and shared stock, regardless of which administrator handles the relevant OLX conversation or sale.
- When an OLX conversation/order concerns a shop-tracked item, it must link to the canonical shared product and use the shared stock/order accounting rules. It must not create a duplicate personal copy of the product.
- When an OLX conversation/order concerns an administrator's personal item, it remains an account-private personal sale and is excluded from the shop database/accounting. Do not accidentally decrement or reserve Fayniy Svit stock for it.
- The integration must preserve this distinction when importing or handling listings/chats. Do not automatically import every OLX listing into the shop catalogue. A clear, deliberate classification/link to a shop product is required before an OLX item is treated as shop inventory.

### Visibility and permissions summary

- Separate: admin login/workspace, OLX authorization, OLX chats, personal listings/items and personal-sale activity.
- Shared: Fayniy Svit catalogue, shop product identities, shop stock and shop orders/stock movements for items explicitly belonging to the shop.
- Cross-admin visibility is limited to shared shop data and operational events needed to coordinate shop work. It does not expose the other administrator's personal OLX activity or grant permission to perform her account-specific actions.

OLX implementation remains a later phase. Research official API/key/chat availability and permissions before coding; do not connect accounts or expose unfinished OLX controls in the current manual-first stage.


## Authoritative clarification — shared Instagram work with exclusive order handling; separate OLX inboxes (16 December 2026)

This section supersedes any earlier wording that treats Instagram as two separate shop accounts/workspaces, or that treats the two administrators as sharing one undifferentiated admin. It also refines the OLX scope: **OLX listings are never imported into the shop catalogue.**

### Instagram — one shared shop channel, one active handler per conversation/order

- Instagram is the shop's **single shared account and shared operational channel**. Both administrators work with the same Instagram conversations and shop activity; this is not a separate Instagram account per administrator.
- When one administrator accepts/takes a buyer conversation and its order into work, that administrator becomes the active handler. The other administrator can still open and view the linked order card and see a clear indication such as «Ведёт другой администратор» / «Заказ принят другим администратором», including who is handling it.
- While the order is actively handled by the other administrator, the viewer must not enter conflicting edit/handling actions. The active handler can continue the conversation and order. A deliberate handoff/reassignment can be designed; exact release, timeout and exceptional override rules remain open.
- This ownership rule is about preventing two people from simultaneously handling the same customer/order. It does not split the Instagram shop, catalogue, stock or shop order database.

### OLX — separate inboxes, no listing import, shop-item matching by code

- The mother and aunt retain **separate OLX accounts and separate OLX conversations**. Each connects and operates only her own account from her own admin space. Neither sees the other's OLX chats, account credentials or account-private activity.
- **Do not import OLX listings or advertisements into the shop catalogue — not automatically and not manually as an import workflow.** The shop catalogue remains the source of truth and is maintained independently.
- Shop products may also be advertised on either OLX account. Their OLX advertisement/product code or article must identify the corresponding existing shop catalogue product. When a buyer orders that shop product through an OLX conversation, the admin can associate the conversation/order with the existing catalogue item and create a normal shop order. That order uses the shared shop order, stock-reservation, inventory and financial records, regardless of which administrator's OLX account received the conversation.
- A personal item belonging to the administrator is not a shop product and is not present in the shop catalogue/database. The administrator may use her own OLX inbox inside her admin to discuss that item, but this must not create a shop order card, catalogue item, stock movement or shop financial record. The other administrator must not see that personal OLX conversation/item.
- Do not infer that every OLX conversation is a shop sale. Only a conversation explicitly matched to an existing shop product by its code/article (or an intentional administrator selection of an existing shop product) enters the shared shop order workflow. No matching/import of the OLX listing itself is required.
- This code-based matching is a future workflow requirement; the exact code format, where it appears in the OLX conversation/order, and how the administrator confirms the match remain to be designed. Do not invent a final SKU format.

### OLX delivery paths are distinct

- A shop order arriving through OLX may use **OLX Delivery** or may be dispatched separately through **Nova Poshta**. These are different shipment workflows and must not be represented as though OLX Delivery were simply a Nova Poshta TTN.
- Research the official OLX Delivery order/label/status flow before designing its admin representation. Preserve the existing Nova Poshta path for direct shipments. The exact data fields, status mapping, payment/settlement treatment and whether OLX exposes API access for these actions remain open pending official feasibility research.
- OLX remains a later integration, not part of the current implementation stage. Do not expose OLX controls or connect accounts now.

No code, database, external account, integration or deployment is changed by recording this clarification.


## Authoritative clarification — two separate shops / two Instagram accounts (16 December 2026)

This section supersedes any earlier wording that assumes the project serves only one shop or that there is only one Instagram account to integrate.

- The business has **two distinct shops**, represented by **two separate Instagram accounts**. The accounts may be managed through the same email/Meta login, but they are still two different shop identities/accounts; do not treat them as one Instagram account.
- **Current scope is the first shop only.** Complete and validate its manual admin workflows first, then integrate its Instagram account. Do not connect, import from, or expose the second shop's Instagram account in the current stage.
- **The second shop is a planned later stage.** The architecture must allow it to be added without rebuilding the product around a single hard-coded shop/account.
- Manual product entry is intentional and required: products can be entered into the admin independently of Instagram integration. This supports the current first shop and the later onboarding of the second shop, whose products are already being sold even though its Instagram account is not yet integrated.
- Keep each shop's identity explicit in the data model and workflows. Do not silently mix products, orders, stock or financial records belonging to different shops. The exact cross-shop sharing rules and whether any catalogue data is intentionally common must be confirmed before implementation; do not assume that two shops automatically share one catalogue or stock.
- Within the currently active first shop, the previously confirmed two administrator spaces and their shared shop operations remain as specified. This two-shop clarification does not undo the first shop's shared Instagram handling rule or its one-active-handler-per-order behavior.
- Future Instagram integration must support selecting/identifying the correct shop account and routing its conversations/orders to that shop's own catalogue and operational records. The second account remains out of scope until the first shop is working.

No code, database, Instagram connection, deployment or account setting is changed by recording this clarification.


## Authoritative correction — one shared shop, two admin accounts, location-aware stock and whole-order fulfilment (16 December 2026, 15:45 UTC)

This section supersedes the earlier 16 December wording that described two distinct shops, separate shop catalogues, or a single undivided stock balance. Those descriptions were incorrect for the current business.

### Business and data model
- There is **one jointly operated shop**. The mother and aunt work together, sell overlapping/the same products, and use **one shared catalogue, one shared stock ledger and one shared order database**.
- There are **two separate administrator accounts/admin spaces**, one for each person. Each has her own login and account-specific permissions/connections.
- The two admin spaces are not two shops and do not have separate product catalogues or independent shop databases.
- Each administrator's OLX account and private OLX conversations remain isolated to that administrator. The shared shop catalogue and shop orders remain visible in both admin spaces according to the shared-work rules.
- Instagram is one shared shop channel. A conversation/order has one active responsible administrator at a time; the other can see the shared order but cannot accidentally interfere with its active handling.
- Nova Poshta waybills are created from the order inside the admin through the one shared integration/account. Either administrator may use that integration. Manual TTN entry remains available.

### Location-aware stock inside the one shop
- Catalogue identity is shared: a product/variant is created once. Physical stock is tracked by **holding location**, corresponding to the two administrators' actual stock locations.
- For each exact product/colour/size, show physical quantity at each location, quantity in transit to each location, active-order commitments/reservations, and the combined shop total. Do not duplicate products to represent where units are stored.
- In administrator-facing UI, do not literally label locations or stock balances «у мами» / «у тёти». Use compact neutral visual identifiers (for example, distinct location markers/colours); the exact visual treatment is a design detail. The underlying records must still distinguish the two locations unambiguously.
- Supplier replenishment is assigned to a destination location. On receipt, the administrator enters the quantity actually received; support partial receipt and record the difference (e.g. damaged/unusable or missing) without adding unusable units to saleable stock.
- Internal transfer between locations is a distinct stock movement. The administrator physically handing over the goods records the transfer. It decreases the source location and increases the destination location while leaving the total shop stock unchanged. Preserve the transfer event and its quantity/variant.
- Order reservation is separate from physical stock. Creating an order does not itself decrement physical stock. At actual dispatch, decrement the physical stock at the location from which the parcel is sent.

### Choose one fulfilment location for the complete order where possible
- When composing an order, evaluate availability for every exact line item/variant and quantity at both locations, taking existing active-order reservations into account.
- If either location can fulfil **the entire order** (all lines and quantities), prefer fulfilling the whole parcel from that location. Do not ask the other administrator to collect or transfer units merely because she has some stock too.
- Example: if the order contains two different products and one location has enough of both, route/assign the order for fulfilment there even if the other location holds some units of one product.
- If neither location can fulfil the complete order alone, but the combined stock across both locations is sufficient, identify the shortage at each location and use an explicit internal stock transfer to consolidate the required goods at one dispatch location. Do not silently split or double-count stock.
- If combined available stock is insufficient, show the shortage; do not promise availability.
- If both locations can fulfil the complete order, the tie-break/selection can remain a simple administrator choice; do not invent a hidden preference rule.

### Order responsibility versus physical fulfilment
- The administrator who creates and fully prepares the order remains its responsible handler unless she explicitly transfers responsibility.
- Once the order is fully prepared and a Nova Poshta waybill exists (or a manual TTN has been entered), it may be handed off to the other administrator. The receiving administrator gets an in-admin/mobile notification and becomes the responsible handler; the previous handler can view the order but cannot accidentally continue editing/handling it.
- The responsible handler and the physical sender may differ. A handoff of order responsibility is distinct from an inventory transfer and from the fact that another person physically hands the parcel to Nova Poshta.
- The single Nova Poshta integration should expose waybill creation inside the order card and, if the official API supports it, automatic tracking/status updates. A carrier status change must not be simulated before confirmed carrier data is received.

This is a confirmed business/workflow requirement, not a statement that these capabilities are already implemented. It does not authorize a database reset, destructive migration, Production change, external-account connection or Preview deployment.


---

## Future Instagram integration clarification


## Future Instagram integration clarification — Direct, active order context and product waiting (16 December 2026)

The following requirements were clarified today and are **POSTPONED until the Instagram integration stage**; they do not change the current catalogue/inventory/order implementation scope.

- A Direct conversation itself has no order status. Order lifecycle statuses belong to individual order cards.
- A repeat customer uses the same conversation; each new purchase creates a new order card with its own status lifecycle. One completed order must not prevent a later order.
- While an order is active, show its current status/context compactly in the conversation. Do not create a large completed-order history in Direct.
- Order cards are temporary operational records and are removed only after full logical resolution and successful required stock, logistics and financial operations. Accounting/register records remain separate. Do not delete prematurely.
- «Ожидание товара» / «Брони» is a filter in the common Direct inbox, not a separate module. A waiting request is attached to the conversation and exact product/variant; it is not an order, sale or stock reservation.
- When the exact requested variant arrives, surface an administrator attention signal but leave the waiting request open until the administrator follows up or closes it. Do not auto-create an order.
- For unavailable products requested through «ціна» / information comments, the intended future response explains unavailability and offers to register interest. Verify Meta API permissions, account eligibility and messaging-window rules before implementing automatic messaging.
- See `docs/requirements/INSTAGRAM_DIRECT_AND_PRODUCT_WAITING.md` for the detailed requirement.

This clarification does not change the current implementation stage. No Instagram integration, database schema, application code or Preview deployment is authorised by this documentation update.



---

## Future Instagram Direct layout refinement — 16 December 2026

The active-order presentation was clarified further; this remains POSTPONED until Instagram integration.

- In the future Direct screen, keep the message thread as the main content. Show the currently active associated order in a separate compact area below the conversation, not as a permanent conversation status and not embedded in message history.
- The compact active-order card shows the order's current status and opens the full order card.
- The same canonical order is also accessible from the separate Active Orders area/list. The full order view provides a return path to its associated Direct conversation.
- When the order is fully resolved and its temporary operational card is removed after successful close-out, the lower area in Direct clears. Do not retain completed-order cards/history there.
- A later order by the same person creates a new card linked to the same conversation and appears there while active.
- Product waiting remains a separate conversation-linked interest request shown by a filter in the common Direct inbox; it is not an order or reservation.

See docs/requirements/INSTAGRAM_DIRECT_AND_PRODUCT_WAITING.md. This refinement does not authorise current Direct implementation or change the active manual catalogue/order stage.




---

## Active work — product creation and catalogue UX (16 December 2026)

The user explicitly reset the working approach: stop expanding the future roadmap indefinitely and implement the current development stage. The immediate focus is a genuinely usable product catalogue and product creation flow. New requirements should be added when their implementation stage is reached.

### Implemented in code on feature/admin-foundation
- Replaced the separate page-level «Додати товар» button/empty state with a full-size add-product tile inside the catalogue grid. It remains the last tile; with no products it is the first/only tile.
- Mobile catalogue uses two columns. Tablet uses three; wide screens use four. Product tiles and the add tile share the same grid/card footprint.
- Added compact slide-out navigation so the menu does not occupy permanent catalogue space.
- Product creation and editing use the same card/sheet editing surface.
- Product form includes a required name, optional photo URL/description, and an optional repeatable list of plain product URLs. No product-source field or selector exists.
- Added hierarchical manual variant editing: colour groups with optional per-colour sizes and stock; standalone sizes for size-only products. Product-level stock is not duplicated when variants exist.
- Added an actual-quantity prompt to the «Доставлено» receipt action so partial arrivals can be recorded.
- Product cards display total physical stock and expected stock. Tiny platform marks are derived from clearly recognized URL domains only; they are not saved product data.
- Selling price remains absent from the product catalogue; it is entered per order line.

### Database and API safety
- Added a transactional product-save RPC. Product, primary image, colour and size writes now commit or roll back together.
- Existing colour/size IDs are updated in place. Removed variants are deactivated rather than deleted, preserving order-item and inventory-movement references.
- Product availability is recalculated from active variant stock as well as product-level stock.
- The authenticated product API now calls the RPC instead of issuing multiple independent writes.
- Applied Supabase migrations:
  - 20261216205920_save_catalog_product_transactionally and 20261216210019_save_catalog_product_transactionally
  - 20261216210429_refresh_catalog_product_availability
- Verified the RPC using a temporary product/colour/size payload inside a transaction, then rolled it back. A follow-up count confirmed no test product remained in the database.
- No Storage bucket was created. Product images remain URL references.
- No existing products or inventory records were deleted or reset.

### Verification still required
- Preview build completed and is READY: https://instabot-f5rgs2xk5-mad-project.vercel.app (deployment dpl_GZ2Xh2mYUdHErFKesiMBnY145UcU, commit 0cfb72a03bc3329356dfc00c4d4253236b200700). Build logs confirm successful compilation, lint/type checks, static page generation and serverless function packaging.
- Test authenticated product listing, create, edit, primary photo, product-level stock, colour-only stock, colour-with-sizes stock, size-only stock, partial receipt and variant removal/deactivation in Preview.
- Confirm mobile/tablet layout and authenticated product workflows in a live Preview session; this interactive check remains pending.
- Do not touch Production. Preview build/testing is now explicitly authorised by the user for this implementation stage.
- OpenAI Vision screenshot analysis remains outside the current basic product-save path and is not required for product creation.

The current active task remains product creation/catalogue usability. Do not divert to Instagram Direct, Nova Poshta, finance, or other future modules until this product stage is usable and checked.


- Additional stock-safety migration applied: 20261216210703_respect_inactive_variants_in_stock_movements. The existing atomic inventory movement function now ignores deactivated colour/size rows when deciding whether a stock target is valid. This is necessary because variant rows are preserved as inactive rather than deleted.
- Tested a colour that previously had a size: deactivated the old size, restored colour-level stock, and successfully recorded a partial receipt against the colour. The test transaction was rolled back; a follow-up query confirmed no test product remains.



## Latest user-reviewed catalogue direction — 17 December 2026

User opened the previous Preview and gave direct feedback. The next visual pass was committed to the existing `feature/admin-foundation` branch:
- Light cream/beige base instead of the previous dark green/grey direction.
- Main navigation displayed in the header, no slide-out menu.
- Interface label changed to **Fayniy Admin**.
- More rounded, softer cards and panels, including tablet breakpoints.
- Supplier-source badge and source selector removed from the visible catalogue/editor UI; existing source value remains in the payload for compatibility.

Implementation commit: `b8fd5fe9143b211357fa9548ff3fd44fac065a9d` (latest UI commit at the time of this note). Preview deployment for this new commit has not yet been started.

Additional requirements recorded for the next product/data-model pass:
- Multiple supplier links per product with add-row controls.
- Product photo upload from device library, after inspecting existing Storage configuration.
- Structured seller information blocks (description, material, dimensions/size, other relevant facts), each individually copyable in the product detail card.
- Possible account-level background colour preference; exact UX/palette remains open.
- First stock entry must support two separate locations and allow the other location to remain explicitly unknown/not counted until its administrator confirms the opening quantity. Do not treat unknown as zero.

The existing app and data must remain in use. Do not create a separate prototype, account, key set, or database. Preserve current API and product data while making visual changes. Backend changes for the additional requirements require schema/API/Storage review first.


### Latest product form correction — 18 December 2026
- Product source selection and stored source values were removed from the product form, API, database schema and current implementation requirements.
- The products table no longer has a `supplier_source` column. A forward migration replaces the product-save function and drops that column. Historical migration files are intentionally left unchanged.
- Supplier/product URLs remain optional, repeatable and independent of one another. A single product can contain multiple AliExpress and Temu URLs mixed together.
- The URL list starts empty; «＋ Додати посилання» is placed below the list and adds one row per press.
- No supplier parser, scraper or platform API is part of this flow. Optional tiny platform marks are derived locally from each URL hostname only.
- Product characteristics remain unchanged. Orders remain deferred.


### UI simplicity clarification — 18 December 2026
- Do not add microphone buttons, tooltip bubbles, onboarding hints or popovers beside ordinary, clearly labelled product-form controls.
- The two administrators will be shown the interface directly. Keep the UI uncluttered; add contextual help only in response to a demonstrated usability problem.


## Authoritative product-form and per-administrator inventory correction — 18 December 2026

This section is the latest user-confirmed direction and supersedes conflicting older wording about one shared stock balance, two physical locations, or not separating administrators' quantities.

### Photos
- Rename the awkward «Фото — посилання» field/label. The product-form section should be titled «Фото».
- A product can have multiple photo URL rows. Start with no visible empty URL input; add a row only after pressing «＋ Додати фото», matching the existing repeatable characteristics/links interaction.
- Photos may also be associated with a specific colour. Each colour block has its own initially empty repeatable photo-URL list and its own «＋ Додати фото» button.
- These are colour-level photos, not size-level photos. Do not add photo fields to sizes.
- A product with one colour can have multiple photos for that colour. When multiple colours are used, each colour's photo list belongs only to that selected colour.
- For now this means URL references, not binary uploads or a Storage integration. Do not create a Storage bucket.
- Keep the first product photo as the representative catalogue image unless the user later specifies a different selection rule.

### Form simplicity
- Remove placeholder/example text from inputs and textareas throughout the product form. Labels provide the field meaning; do not rely on truncated placeholders.
- The product-name field remains labelled «Назва товару» and does not need an example placeholder.
- Keep the existing clean add-row interaction: no empty rows before a button is pressed.
- Do not add tooltip bubbles, microphone controls or onboarding hints.

### Per-administrator inventory — authoritative correction
- Product stock is not one shared total and is not divided into two fixed physical locations. Each administrator account has its own independent stock balance for the same shared product/colour/size.
- For each administrator and each applicable inventory target (product without variants, colour without size children, or an individual size), track two separate quantities: physical stock and incoming/in-transit stock. Thus, with two current administrators, the UI has four values: Admin 1 physical + Admin 1 in transit; Admin 2 physical + Admin 2 in transit.
- The two administrators' figures must not be merged or overwritten by one another. The product itself remains one shared catalogue record.
- The model must be account-driven and dynamic: when another administrator account is added, that account receives its own stock/in-transit balances automatically. Do not hard-code two administrators or create fixed columns named Admin 1/Admin 2 in the database.
- UI labels may temporarily use neutral placeholders such as «Адміністратор 1» and «Адміністратор 2» until account names are available. Do not label the stock by family relationship or physical location.
- Preserve partial receipt semantics: «Доставлено» reduces that administrator's incoming quantity and increases that same administrator's physical quantity. It must not alter another administrator's balance.
- Existing aggregate products/product_colors/product_sizes stock_quantity and expected_quantity fields do not satisfy this requirement. The live schema inspection on 18 December 2026 confirmed there is no administrator dimension in inventory. This is a schema/API/RPC gap, not just a missing UI control.
- Before declaring this complete, implement and test an account-keyed inventory model, including account creation/default balance initialization and authenticated ownership/authorization. Preserve product, colour, size, order and inventory history references. Do not silently reinterpret the old aggregate fields as administrator-specific balances.


### Product photo gallery implementation — 18 December 2026
- Product form now uses a «Фото» section with an initially empty repeatable URL list and «＋ Додати фото» button.
- Each colour block now has its own initially empty repeatable photo URL list; size rows have no photo controls.
- Product and colour photo galleries are persisted separately. Product first photo remains the representative catalogue image.
- Removed all input placeholder/example strings from the product form.
- Added migration `20261218190000_add_multiple_product_and_color_photos`; it creates `product_color_images` and updates the transactional product-save function. Applied to the InstaBot Supabase project. A rollback-only SQL test confirmed two product photos and two colour photos persist through the RPC, then rolled back the test product.

### Per-administrator inventory implementation gap — 18 December 2026
- The newest user requirement is documented above: each administrator account must have independent physical and in-transit quantities at product/colour/size level, dynamically provisioned as accounts are added.
- Live schema inspection confirms this is not implemented yet: current `stock_quantity` and `expected_quantity` fields are aggregate and have no administrator key. Do not treat the current inventory display as satisfying the requirement.
- Do not deploy the current product-form pass as the new review version until the per-administrator inventory model and UI are implemented and verified; otherwise the user would be reviewing a page that still contradicts the confirmed stock model.


### Account-scoped inventory and order attribution — 18 December 2026
- Implemented `admin_profiles` and `admin_inventory_balances`, keyed to actual Supabase auth user IDs. An `auth.users` trigger automatically creates the administrator profile and initializes per-product/colour/size balances whenever a new account is created; existing accounts are backfilled.
- The UI/API now load the actual account list and render a physical + in-transit pair for each existing administrator. The labels are dynamically generated (currently «Адміністратор 1»); no second/fake account is created. Live DB check: 1 real admin profile, 0 stock-balance rows because the catalogue is empty, 1 account-creation trigger.
- Product form now saves balances by account at product, colour or size level. Receipt and adjustment movements are attributed to the signed-in account. Receipt moves quantity from that account's in-transit balance to physical stock.
- Catalog orders now record their creating admin. Reservation checks are account-specific, and shipment decrements the stock of the account that created the order.
- Database rollback-only tests passed for product stock persistence, order creation and shipment deduction, movement attribution, colour/size balances, and multi-photo colour persistence.
- Current account-specific inventory is the source of truth. Legacy aggregate stock columns are no longer used by the admin form or the new order flow.


### Preview build after account-scoped inventory and photo updates — 18 December 2026
- Preview deployment: https://instabot-1kkd64mw6-mad-project.vercel.app
- Stable branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- Deployment ID: `dpl_7FHmhwwKGLCrYdddGMREJw9Tmm7L`; state `READY`; branch `feature/admin-foundation`; source commit `b59d557fe19578b8bf381130ff8f63e1f37e5b8c`.
- Vercel build passed: Next.js compilation, lint/type validation, static page generation (11/11), and deployment packaging. Only the existing lockfile/SWC dependency warning remained.
- This is the first Preview build containing the repeatable product/colour photo URLs and dynamic account-scoped stock UI/API, plus account-attributed order reservation/shipment logic.
- No phone/browser visual acceptance test has been performed yet. Next step is the user's manual review of this new Preview. Production and MadStore were not changed.


### Latest Preview deployment — 18 December 2026 (supersedes earlier Preview build)
- Current Preview deployment: https://instabot-ghop2c65u-mad-project.vercel.app
- Stable branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- Deployment ID: `dpl_3oLZAGGvEQo9AVTZqgQXkZDwg6mm`; state `READY`; branch `feature/admin-foundation`; source commit `f3c5d0ed8bad4031af5d22a28369eda3a043ba9d`.
- Build passed compilation, lint/type validation, all 11 static pages, and deployment packaging. Only the existing lockfile/SWC dependency warning remains.
- The authentication page was checked through the live Preview response: it now says «Вхід адміністратора» and «Fayniy Admin», with no «менеджер» or old «InstaBot» brand text on that screen.
- Product cards now show a separate physical and in-transit quantity for every existing administrator account; detail and edit screens also show account-specific balances. Account rows remain dynamic and are not hard-coded to two.
- Manual phone/browser visual acceptance is still pending. Production and MadStore were not changed.


### Production deployment audit — 18 December 2026
- A GitHub file-create call accidentally omitted the target branch and wrote a temporary SQL migration to `main`. Vercel automatically attempted a Production build for that commit. The file was then deleted from `main`, which triggered a second Production build attempt.
- Both attempts ended in `ERROR` before deployment: `NEXT_NO_VERSION` because the `main` branch did not contain a detectable Next.js dependency/package root. No new Production deployment reached `READY` and no successful deployment was promoted.
- The last successful Production deployment record remains `dpl_9FUb49Ec4L6NenrG7Ytu58CLBZ1L` (`4b88a0e`, Initial commit). A direct check of its Vercel URL returned 404, so a functioning Production app endpoint is not confirmed; this is not a newly successful deployment from this work.
- The accidental file is deleted from `main`. All actual application and migration work remains on `feature/admin-foundation`; all Supabase migrations were applied to the InstaBot Supabase project. Do not make any further changes or deployments to Production or MadStore.


## Scope clarification — 22 December 2026

- Current development focus remains the Products module: product creation, editing, product-card contents, variants, photos, supplier links, characteristics and inventory display.
- The product card must eventually show available physical quantity, reserved quantity and incoming/in-transit quantity separately. Available = physical minus reserved. Example: physical 5 and reserved 3 means 2 available plus 3 reserved; incoming is separate. The reservation source/rules belong to the later Orders stage. Do not implement or modify Orders now.
- The cross-module architectural principle is the **common model of accounts, permissions and responsibility for actions**. It is a documented future architecture direction, not a request to implement account/ownership workflows now. Future examples include order handoff and stock transfer between administrator accounts; keep them as separate workflows under that common model.
- Leave existing legacy database functions and current order implementation untouched during the Products stage. The final database model can be designed after the relevant screens and workflows are agreed.
- Current UI inspection: catalogue tiles show product name, supplier-platform marks, per-admin physical and in-transit quantities, and a variant count. Expanded product cards show the selected primary photo, supplier links, optional extra-photo slider, description, copyable characteristics, colour/size selectors, and per-admin physical/in-transit quantities. The editor supports these product fields and stock inputs. Reserved/free-available display is not yet implemented.


### Product creation and colour-picker first pass — 22 December 2026

- Current Products-only change: the colour palette is now hidden until the user presses «Створити кольори». After the palette opens, selecting a swatch and pressing «Додати колір» creates the colour block. Adding another colour uses the same reveal-on-demand pattern.
- Swatches were reduced to a compact 26–28 px square grid with tighter spacing. This is a minimal first pass; visual acceptance remains with the user.
- No database schema or data changes. No Orders changes. Production untouched.
- Next: user reviews the colour picker in Preview when the build is ready; continue product creation work from there.
