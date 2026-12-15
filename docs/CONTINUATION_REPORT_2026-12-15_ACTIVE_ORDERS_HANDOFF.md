# Continuation Report — 15 December 2026 — Active Orders Handoff

**Purpose:** exact resume point for the next ChatGPT session.  
**Repository:** `madstoreuk/InstaBot`  
**Branch:** `feature/admin-foundation`  
**Baseline HEAD before this documentation commit:** `82b1dea749e1697e79832d328a0ad19ac1e8a495`  
**Immediate task:** implement the complete Active Orders section and manual order-card lifecycle.

## 1. User's latest direction

The user is leaving and wants the next session to read project documentation, inspect the current state and continue implementation without asking them to repeat context.

The user clarified that there is no need for a separate isolated test-order mode:
- The project is not in live use.
- The Preview build is a development environment.
- Create ordinary order cards and ordinary test records in the existing development/Preview data.
- Exercise the actual workflow.
- Clean up known test records after testing.
- Do not add a parallel test architecture or artificial isolation layer.
- Do not truncate/reset the database or delete unknown existing data.

The user explicitly wants the assistant to complete coherent implementation stages, not keep stopping to ask whether to continue.

## 2. Hard boundaries

- Work only in `madstoreuk/InstaBot`, branch `feature/admin-foundation`.
- Supabase ref: `pycwcdtvuqvtgekponkq`.
- Vercel project: `instabot`.
- Production must not be touched.
- MadStore must not be touched.
- Do not use TinyFish.
- Do not implement or expose Instagram/OLX integrations in the current manual-first stage. Instagram remains the planned second intake mode; OLX is later/conditional.
- Preview auto-deployment is intended to be disabled. Ordinary commits (including docs commits) must not trigger Preview. A manual Preview deployment is a separate, deliberate action only after the whole implementation stage is ready.
- Do not claim runtime readiness without an actual Preview/runtime test.

## 3. Documentation reconciliation findings

The repository contains extensive dated requirements, but some older passages still describe earlier directions (customer order form, Instagram-linked records, permanent order history, customer-reported payment events). The current 15 December superseding direction in `ORDERS_PAYMENTS_AND_DELIVERY.md`, `INVENTORY_AND_ORDERS.md` and `FINANCIAL_TRACKING.md` takes precedence.

Important current corrections:
- One shared manual order-card workflow for every source; no channel selector.
- Temporary active cards are removed after successful resolution; the daily register is the persistent money record.
- No separate test-order mode.
- Order creation must not decrement physical stock.
- Active order quantities must be tracked separately from physical stock and must prevent overselling.
- FOP/non-FOP is a simple classification, not a bank-account destination.
- Product economics are separate from the daily money register.
- Product inventory expected quantity is aggregate at product/colour/size level; do not assume a recipient-specific in-transit ledger exists.

## 4. Current application shape

- `app/page.tsx` renders `ProductsWorkspace`.
- `app/products-workspace.tsx` is the main workspace and currently contains product listing/editor/detail and an order-composition modal.
- There is no verified complete Active Orders list, full order detail card or end-to-end order status lifecycle.
- Existing order UI is not proof of a complete order workflow.
- Do not present inactive/future sections as working navigation destinations.

## 5. Product save implementation: verify before relying on it

Recent edits were made with the intent to:
- Save edited colours from `editColors` and sizes from `editSizes`, rather than stale values from the previous product object.
- Persist `photo: form.photo` and `product_facts: analysisFacts`.
- Replace/clear the primary image row in `product_images` correctly, including removing the old primary image when the URL is cleared.

These changes were discussed as code edits, but some earlier reported commit hashes were not independently verified in the available history. At the start of the next session:
1. Fetch the current branch HEAD and commit history.
2. Fetch the complete current `app/products-workspace.tsx` and `app/api/products/route.ts`.
3. Verify the intended edits are actually present.
4. Inspect all related product/variant/image API routes.
5. Fix any missing or inconsistent behavior before building the next layer.

Product persistence currently uses multiple writes (product row, image row and variant rows). A failure midway can leave partial state. Make product + image + hierarchical variant saving transaction-safe using a Postgres RPC or another rollback-safe server-side transaction approach. Keep admin authorization server-side; do not add direct browser DB writes.

## 6. Existing database and RPC audit findings

The Supabase project already contains tables including:
- `products`
- `product_images`
- `product_colors`
- `product_sizes`
- `inventory_movements`
- `orders`
- `order_items`

Existing data is present. Never reset/truncate it.

### Inventory RPC

Existing `apply_inventory_movement` supports receipt, adjustment, sale and return movements, including product/colour/size levels. Receipt reduces expected quantity at the relevant level; negative physical stock is prevented; movements are recorded.

### Order creation RPC

Existing `create_catalog_order(p_lines jsonb,p_prepayment numeric)`:
- validates lines, quantities and unit prices;
- calculates order totals;
- creates an order with status `created`, source `catalog`, totals, prepayment and remaining amount;
- writes order-item snapshots;
- currently calls `apply_inventory_movement(..., 'sale', -quantity, ...)` during order creation.

That final action conflicts with the current requirement. Creating a temporary order card must not reduce physical stock. Correct this before considering order creation complete.

### Schema gaps

- Existing `orders` has lifecycle/status, order number, totals, prepayment, remaining, tracking and return delivery cost fields (as found in the audit), but inspect the live schema again before writing migrations.
- No confirmed daily money-register table was found in the audit.
- No recipient-specific in-transit ledger was found. Product expected quantity is aggregate at product/colour/size level.
- RLS is enabled on inspected public tables; `pg_policies` inspection returned no policies. Existing API routes use server-side admin/service access with `requireAdminUser()`. Preserve this pattern; do not weaken RLS or expose service credentials.

## 7. Confirmed Active Orders requirements

### Creating an order
- Orders are entered manually by the administrator after a customer conversation.
- Do not require the customer to submit a public form in this stage.
- Do not ask which channel the customer came from.
- Select one or more products from the existing catalogue.
- Select the relevant colour and size hierarchy when the product has variants.
- Enter quantity and the actual agreed sale price manually in UAH for each order line.
- Enter the prepayment amount.
- Calculate total and remaining amount (total minus prepayment).
- Include the simple ФОП / Не ФОП classification.
- Save the card into the active order list.

### Temporary lifecycle
- `Created` → `Awaiting dispatch` → `Sent` → `Delivered` or `Refused`.
- Status changes are performed manually.
- Entering/saving a tracking number automatically moves the card to `Sent`.
- Delivered/Refused are final resolution actions.
- Do not retain a permanent resolved-card archive under the current requirement.

### Stock behavior
- Card creation does not decrement physical stock.
- Active order quantities are shown separately from physical stock.
- Prevent overselling against available stock using concurrency-safe server/database logic, not only a client-side check.
- Define how edits/cancellations/resolution release or consume active commitments.
- Do not conflate expected incoming quantity with physical stock or with active-order commitments.
- Record the actual sale/stock movement at the agreed resolution point; do not double-decrement.

### Resolution and money register
The daily money table is a money-only register:
- Date.
- Приход.
- Возврат.
- Расходы: Товар, Реклама, Доставка возврата, Другие расходы.
- One combined register, with ФОП/Не ФОП summary indicators beside it.

Order-event behavior:
- On order-card creation, write the full agreed order amount to Приход against the card creation date, even if the customer has paid only a prepayment. The card separately stores prepayment and remaining amount.
- On Delivered, do not add another income record.
- On Refused, write the unpaid remainder (total minus prepayment) to Возврат on the refusal date; prepayment remains retained in the currently described workflow.
- Record return delivery cost under Доставка возврата on the refusal date.
- These writes must be atomic/idempotent; repeated requests must not create duplicates.
- Remove the temporary order card only after the required resolution writes succeed.
- Preserve enough references/idempotency keys to make retries safe.

**Important:** This is an internal operating register, not tax reporting or statutory bookkeeping. Do not infer tax obligations.

## 8. Required implementation sequence

Complete the whole coherent stage, not just the first screen:

1. Re-check current branch HEAD and exact code/migration state.
2. Verify/fix product create/edit persistence, primary photo replacement/clear, and hierarchical colour/size save.
3. Make product + image + variant persistence atomic.
4. Review all current order API routes and RPC definitions.
5. Add/adjust forward migrations and RPCs without destroying existing data.
6. Correct order creation so it does not reduce physical stock.
7. Implement concurrency-safe active quantity commitments / availability.
8. Build Active Orders list.
9. Build full order create/edit/detail card, including lines, variants, quantities, manual prices, prepayment, total, remaining, FOP/non-FOP, tracking and return delivery cost where applicable.
10. Implement the status lifecycle and tracking-number → Sent behavior.
11. Implement idempotent Delivered/Refused resolution with atomic money-register writes.
12. Remove the temporary card only after successful resolution.
13. Verify API authorization, validation, duplicate/retry behavior and stock consistency.
14. Update requirements, architecture and `PROJECT_STATUS.md` alongside each meaningful implementation change.
15. Run local/build/type checks that are available without triggering Preview. Do not deploy automatically.
16. Only when the complete stage is ready, offer a separate deliberate manual Preview deployment for real workflow testing. Use ordinary test records; clean known test records after testing.

## 9. Product requirements to preserve while completing orders

- Product selling price is not a fixed product field; enter it manually per order line.
- Product source is exactly one of AliExpress or Temu; multiple links within that source are allowed. No “own product” or “other” source choice.
- Temu is a saved link/source only; no Temu parser.
- AI facts from supplier screenshots use OpenAI Vision, Ukrainian output, no invented facts. Variants remain manual.
- Variants are hierarchical: colour first, sizes nested within each colour. Size-only, colour-only and no-variant products are valid.
- No flat colour-size combinations.
- Product facts and supplier URLs are internal/copyable; no public catalogue.
- No supplier quality labels.
- Product card should be simple, compact and mobile/tablet-first.

## 10. UI direction

- Minimal and easy for non-technical administrators.
- Workspace uses the available width on phones/tablets.
- Navigation collapsed/hidden by default; do not keep a permanent left sidebar on tablet.
- The user dislikes an all-white/light UI where sections visually blend together. Improve hierarchy and contrast thoughtfully, not with a gratuitous large redesign.
- Product detail opens as a near-full-screen scrollable overlay; default view mode with a separate Edit action.
- Do not use family-role labels in the UI.

## 11. Do not do

- Do not implement a special isolated test mode.
- Do not build a public storefront, checkout, customer-facing chatbot or customer messaging bot. No customer-facing chatbot is part of the product. The internal admin is intended to have an assistant/helper for administrators; its exact responsibilities remain to be defined.
- Do not add Instagram/OLX integration UI or channel selectors to the current manual-first release. Instagram is the planned second intake mode in the same system; OLX is later/conditional.
- Do not implement Passkey now; it remains deferred to final Production/account-creation stage.
- Do not use Google Sheets as a second editable source of truth without a separate architecture decision.
- Do not add a recipient-specific in-transit ledger based on stale earlier requirements without revisiting the current aggregate expected-stock model.
- Do not auto-deploy Preview after commits.
- Do not touch Production, MadStore or unrelated services.


## 12. Clarification: manual-first plus future integration-driven intake (15 December 2026, 17:23 UTC)

A previous handoff phrase saying “do not introduce Instagram/OLX integrations” was too broad and could be misread as cancelling their future requirements. The correct decision is:

### Two intake modes, one order system
1. **Manual order entry — current implementation and initial use.** An administrator creates an order card manually. This is the only mode exposed in the current release.
2. **Integration-driven order intake — future roadmap.** Instagram is the first planned integration. OLX is later/conditional, after separate API feasibility and shop-vs-personal-sales separation work.

Both modes must eventually create/associate the same canonical order records and use the same product/variant references, statuses, stock commitments, financial rules and order-processing UI. Do not create separate Instagram and manual order databases or duplicate lifecycle rules.

### UI/release boundary
- Unfinished Instagram/OLX integration controls and screens must not be visible to administrators.
- Integration work may be implemented separately behind hidden/disabled feature boundaries and exposed only when functional and deliberately enabled.
- The current Active Orders stage implements manual entry only. It must not delete or invalidate future integration requirements.
- Preserve valid future requirements for Instagram customer/order association, webhook/event intake, notifications and permitted handoff actions in their dedicated roadmap/requirements documents.
- Instagram comes before OLX in the planned integration sequence. OLX remains conditional and requires its own review, especially distinguishing shop-product activity from personal-item sales.

### Documentation correction
Older customer-submitted form and Instagram-linked requirements are not all obsolete. They remain future requirements where still valid. Only statements that present them as current/active implementation, or incorrectly say the integration is cancelled, must be corrected. The manual workflow remains useful on its own and must share the future canonical order model.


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
