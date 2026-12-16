# Full Project Audit — 16 December 2026

**Status:** read-only audit of the current project state. No application code, database schema/data, environment variables, deployment settings or external Meta/Telegram settings were changed during this audit. This report is the only new artifact from the audit itself.

## 1. Verified project coordinates

- GitHub repository: `madstoreuk/InstaBot`
- Working branch: `feature/admin-foundation`
- Branch HEAD at audit: `d07293dc8cde3538484a82262ac57bbc5b5dc268`
- Default branch: `main`, initial commit `4b88a0eaaab89b9c7c2a0d16866a010102b5af5f`
- Branch comparison: 492 commits ahead, 0 behind; no open pull requests.
- Branch protection: disabled.
- Repository visibility: public.
- Supabase: `FayniLedi`, ref `pycwcdtvuqvtgekponkq`, region `eu-west-1`, status `ACTIVE_HEALTHY`.
- Vercel project: `instabot`.
- No Production deployment/promotion, MadStore work, TinyFish use, Preview deployment or database write was performed as part of this audit.

## 2. Highest-priority findings

### A. Public repository and security posture

- GitHub reports the repository as **public** and the working branch as **unprotected**.
- The tracked tree contains `.env.example`, not a real `.env`; `.gitignore` excludes local environment files.
- The checked tracked files and code-search queries did not reveal literal API keys or service-role credentials. This is not a complete historical secret scan of every old commit.
- The owner/admin email allowlist is hardcoded in a public source file. It is not an authentication secret, but it is personal information exposed by the public repository.
- Vercel Preview variables for `feature/admin-foundation` include sensitive, branch-scoped OpenAI and Supabase service-role values. Their values were not read or printed. `OPENAI_VISION_MODEL=gpt-6.1-terra` is Preview-only and branch-scoped.
- A legacy `GEMINI_API_KEY` is still present in Preview variables even though the current analysis route uses OpenAI.
- No Nova Poshta API key/configuration was found in the branch-scoped Preview variable list.
- The current source has server-side admin checks in middleware and privileged product/inventory/order routes. Webhook routes are exempted from middleware but have their own signature/secret checks.
- All 14 public tables have RLS enabled and there are no RLS policies. This matches the current service-role-only server access model; do not add broad authenticated policies without a reviewed need.
- `/setup` remains publicly reachable and its owner-email restriction is client-side. Supabase signup policy was not verified in this audit. Keep this as a Production-readiness security item; do not implement Passkey now.
- The previous security handoff records Supabase leaked-password protection as disabled. This audit did not change Auth settings.

### B. Critical migration drift between Git and live Supabase

Live Supabase migration history contains seven migrations:

- `20261203151630_add_instagram_restock_notifications`
- `20261203151837_deduplicate_instagram_conversations_and_optins`
- `20261209103237_add_hierarchical_product_variants_and_stock`
- `20261209105249_add_supplier_product_facts`
- `20261215120331_add_inventory_movements_and_atomic_stock_updates`
- `20261215120417_add_catalog_order_records_and_atomic_checkout`
- `20261215120540_allow_color_and_size_inventory_movement_targets`

The current branch tree contains only four migration files. In particular:

- The branch contains `20261209110000_add_supplier_product_facts.sql`, but the live migration history records the same migration name under version `20261209105249`.
- The three migrations dated 15 December are applied in the live database but their SQL files are absent from the current branch tree.

This is confirmed migration-history drift. Do not blindly rename, replay or reapply migrations, and do not reset the database. Reconstruct/reconcile the exact migration history from Git and the live schema before creating the next migration.

### C. Product catalogue is not yet usable for the agreed workflow

Current UI/API inspection found:

- The product editor does not expose a selling-price input. Its save request hardcodes `price: 0`.
- The product card/list does not display the selling price.
- Product creation does not expose opening physical stock; it sends zero.
- The editor does not render the colour/size editing controls even though some state and API payload support exists.
- The editor does not expose the agreed in-transit quantity or a quantity-based «Доставлено» action. The detail card only has a one-unit receipt button.
- The current editor still includes supplier-source and screenshot-analysis state, while the 14 December manual-first simplification says screenshot/AI analysis is not required for basic product creation. The analysis API exists but is not exposed by the current visible editor.
- The API accepts only AliExpress or Temu and stores one supplier URL. Existing historical requirements allow multiple links for one selected supplier platform; this is not implemented in the current schema/UI.
- Product row, image row and variants are saved in separate requests, not one transaction.
- Variant save deletes and recreates colour and size rows, ignores incoming variant IDs, and can fail when existing inventory movement rows reference those variants. Live foreign keys from inventory movements to colour/size rows use `NO ACTION`.
- The database currently contains four test products, six colour rows, nine size rows, and zero product image rows. The four products currently have price 0.00. Existing values must be preserved; do not clean up test rows without a separate explicit instruction.
- The current UI is mostly white/light and does not meet the user's stated visual preference. The catalogue/product card should establish a coherent, separated visual language before other sections copy it.

### D. What «история складских операций» actually means

The database already has an internal table `inventory_movements`. It records quantity changes with product, variant, operation type, quantity delta, note and timestamp. The API can return the latest 100 records, but there is no administrator-facing history screen.

The live table contains nine rows, all from existing test activity: stock adjustments and sale decrements associated with test orders. This is not a new workflow the administrator must operate. It is a factual record of changes and can help answer questions such as “why did the quantity change?” or “where did one unit go?”. Keep the underlying record integrity; whether to show a simple readable history in the UI is still for the user to decide. Do not add a complex history module by assumption.

### E. Inventory model is only partially aligned

- Current schema has `stock_quantity` and `expected_quantity` at product, colour and size levels.
- The existing stock RPC can receive an amount and transfer expected quantity into physical stock, with a quantity movement record. The current UI only calls it for one unit.
- There is no separate supplier shipment/in-transit record/table. The latest user-confirmed workflow does not require splitting quantities by mother/aunt; the simple aggregate in-transit balance may be sufficient if its semantics and partial receipt behavior are implemented clearly.
- Existing stock movement function prevents negative physical stock and records receipt/adjustment/sale/return changes.
- Active customer-order commitments are not separately represented.

### F. Order workflow is only a creation prototype, not a complete order section

- The main route renders only `ProductsWorkspace`; there is no orders list/workspace or full active-order card lifecycle.
- The current order modal collects catalogue lines, quantity, manual line price and prepayment only.
- The API/RPC creates an order and line snapshots, but does not collect customer name, phone, city, branch/address, payer or parcel data.
- There is no order GET/list or PATCH/status API in the current route tree.
- The order table has a tracking-number field, but no Nova Poshta document/reference fields or carrier integration.
- The order schema has no FOP/non-FOP classification.
- `order_items` stores a variant text snapshot but not stable colour/size foreign keys.
- The live `create_catalog_order` function decreases physical stock immediately on order creation by writing `sale` inventory movements. This contradicts the agreed rule: creating an order must not reduce physical stock; active commitments must be accounted separately.
- The function does not create daily money-register entries.
- Existing database records: two test orders (№1048 and №1050), five line rows, both status `created`, no tracking number. Preserve them.
- The order status constraint currently permits both the newer agreed lifecycle values and older legacy values. Reconcile this deliberately before implementing status transitions.

### G. Money and product economics are not implemented in the live schema

- The public schema contains no daily money-register, expense, financial-event or product-economics operations table.
- No FOP/non-FOP classification exists on orders.
- The agreed daily register, atomic order-linked money entries, refusal return/expense handling and product-wide purchase/sales economics remain requirements only.
- The exact margin/markup percentage formula remains open and must not be invented.
- Google Sheets remains an unapproved storage option; the admin website is the required visual interface.

### H. Nova Poshta is not integrated yet

- The current code has no Nova Poshta API route/client or waybill fields beyond the generic order `tracking_number`.
- The current Preview environment list has no Nova Poshta API key.
- The latest user requirement is current scope: create an electronic waybill from the manual order flow using the mother's account, while retaining manual TTN entry for parcels created under the aunt's separate account.
- API-created and manually entered TTNs must converge on the same order tracking field/status flow. A failed carrier API request must not discard the saved order.
- Use the official API and verify sender/account-specific values before coding. Do not assume the aunt's credentials are interchangeable with the mother's.

### I. Instagram and Telegram code is legacy/future code, not a working current integration

- No Meta app, webhook subscription or account connection is confirmed in the project account-inspection document. The Instagram account's “Allow access to messages” setting was reported OFF.
- The current Instagram webhook code processes messaging events and restock opt-ins, but it does not process comment-change events required for the planned “ціна/інформація” notification flow.
- The `webhook_events` table exists but is not used by the current Instagram webhook route for event deduplication.
- Restock code can request opt-ins and send outbound customer messages when configured; this is not the current manual-first release and must remain dormant/hidden until separately approved and revalidated.
- The Telegram webhook contains a product-availability admin bot and can trigger restock messages. This conflicts with the current direction that Telegram is not the primary admin; preserve/review it as legacy/future code rather than exposing it as the current admin.
- No Meta/Telegram credentials were found in the current Preview variable list.

## 3. Documentation reconciliation issues

The documentation tree contains extensive history and requirements, but not all files have been reconciled to the latest 16 December direction:

- `MASTER_PROJECT_PROMPT.md` and `README.md` still describe the simple product register as the only active MVP and orders as deferred. They need a dated superseding note for the wider admin scope: catalogue + inventory first, then full orders, then money register, with Nova Poshta included in current development.
- `docs/CONTINUATION_REPORT_2026-12-15_ACTIVE_ORDERS_HANDOFF.md` is no longer the latest project-wide handoff; this report supersedes its narrow “Active Orders” framing.
- `docs/requirements/PRODUCTS_AND_VARIANTS.md` has older 14 December text that postpones variants and uses mother/aunt separate incoming balances. The 16 December section correctly supersedes those details; the old text should remain clearly historical, not appear as current instructions.
- `docs/requirements/FINANCIAL_TRACKING.md` contains a conflict: one older passage places return-delivery cost under «Другие расходы», while later confirmed wording gives it its own «Доставка возврата» category.
- `docs/ideas/ORDER_DELIVERY_AND_PAYMENT_OPEN_QUESTIONS.md` says not to implement carrier integration until a later research stage. That is superseded for Nova Poshta waybill creation by the 16 December user decision; other unresolved delivery/payment questions remain open.
- `.env.example` is stale: it still documents Gemini and old Facebook Page/Telegram variables, but does not document the current OpenAI Vision configuration or Nova Poshta's future server-side key.
- Historical screenshot/AI, customer-facing bot and OLX notes are retained as history/future-stage material; do not delete them or expose unfinished controls.

## 4. Build and deployment evidence

- Vercel project metadata identifies the project as `instabot`; SSO protection is enabled for non-custom domains, while custom domains are excluded from that SSO setting. The application middleware still enforces its own owner allowlist on protected pages.
- The latest listed READY Preview deployment for `feature/admin-foundation` is from commit `a111e6aec82c94bc52e2ddefa974ae4f603c33bf`, not the current branch HEAD `d07293d`.
- No Preview deployment was started for this audit. The current HEAD has not been build-verified by a new deployment.
- `package.json` has build and lint scripts but no test script. The tracked tree contains no lockfile and no CI workflow files. There is no current automated end-to-end test evidence.
- Do not report the current branch HEAD as build-verified until a deliberate, approved Preview run is performed.

## 5. Recommended implementation order after audit

1. Resolve repository visibility/branch protection with the owner; do not change either automatically.
2. Reconcile the live Supabase migration history with the branch migration files without resetting or replaying existing migrations.
3. Finish the catalogue UI and visual system: manual UAH price, opening physical stock, product photo handling, and real hierarchical variant editor.
4. Implement the simple in-transit → quantity-based «Доставлено» flow, preserving existing quantities and variant IDs. Keep stock history as an internal record; decide on a simple UI only after the user explains what they would want to see.
5. Make product/image/variant persistence atomic and safe for existing inventory references.
6. Implement the full order card/list/lifecycle on the same canonical model, first correcting the stock-on-order-creation bug and adding separate active commitments.
7. Add Nova Poshta waybill creation plus manual TTN entry to the order flow.
8. Implement the daily money register and product-economics records with idempotent/atomic financial events.
9. Run integrated Preview tests for catalogue → stock receipt → order → shipment/TTN → delivered/refused → money register. Only after the coherent stage is ready and the user approves a deliberate Preview verification.

## 6. Explicit non-actions

- No database reset, truncation, data deletion or migration replay.
- No Supabase schema, policy, Auth setting, user or credential changes.
- No Vercel environment-variable edits or deployment.
- No Production or MadStore changes.
- No Meta/Instagram/Telegram account setting changes.
- No Nova Poshta API calls or credentials added.
- No TinyFish or supplier scraping.


## Authoritative correction from user — 16 December 2026, 14:16 UTC

This section supersedes any conflicting recommendations/findings above.

- **Catalogue price is not a missing feature.** There must be no selling-price input or price display in the product catalogue. The sale price is entered only on each order line while creating the order card. The earlier audit's statement that a catalogue price input was missing was not a valid defect; do not implement it.
- OpenAI Vision, screenshot upload parsing and visual supplier parsers are cancelled for the current workflow. Product information is entered manually. The OpenAI screenshot-analysis route has since been deleted, the unused analysis state/function removed from the product workspace, and the Preview-only `OPENAI_VISION_MODEL` value cleared. The Preview `OPENAI_API_KEY` variable was already empty. The env variable records remain but are inactive; the current code no longer calls OpenAI for product analysis.
- Stock movement history remains an internal ledger only. Do not build a separate history screen or administrator workflow unless requested.
- The user authorised clearing all test data. On 16 December, all rows in all 14 public application tables were truncated; schema, functions, constraints, RLS and migration history were preserved. Supabase Auth and non-public schemas were not touched.
- Nova Poshta is research/documentation only at this stage. No API key is configured and no account has been connected. See `docs/requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md`.
- See `docs/architecture/SUPABASE_MIGRATION_RECONCILIATION_2026-12-16.md` for the meaning of the seven applied database migrations and the Git drift.

The remaining major implementation defect is confirmed: the live `create_catalog_order` function decreases physical stock at order creation. This must be corrected as part of the actual order lifecycle implementation, not left as a discussion item.


## Order implementation progress — 16 December 2026

After the user clarified that the order flow should stay straightforward, the following changes were made on `feature/admin-foundation`:

- Order lines now store stable `color_id` and `size_id` references as well as their display snapshot.
- Creating an order reserves the selected stock quantity against active orders but does **not** change physical stock.
- The database rejects a new order if physical stock minus existing active reservations is insufficient.
- When a TTN is saved and the order becomes `shipped`, physical stock is reduced in the same transaction. Re-saving/correcting the TTN does not reduce stock twice.
- The order status RPC supports the agreed simple sequence: created → awaiting shipment → shipped → delivered or refused.
- The order API now exposes an active-order list and status updates.
- A basic mobile-friendly active-orders page has been added, with manual TTN entry, delivered/refused actions and links back to the catalogue.
- Order creation now captures recipient name, phone, city and delivery branch/address.

A rollback-only database test passed for: no stock decrement on order creation, reservation-based oversell prevention, stock decrement on shipment, idempotent TTN correction, and recipient details persistence. The test left no rows behind.

This is not yet a complete end-to-end release: the current branch has not been built or deployed; no Preview deployment was triggered. Financial settlement for delivered/refused orders and Nova Poshta API waybill creation remain future implementation tasks in the agreed sequence.


## Catalogue price clarification implemented — 16 December 2026

The user clarified that product catalogue price is not required. This is now reflected in code and schema:
- Removed `price` from product API reads.
- Removed product price validation and writes from create/update.
- Removed the hardcoded zero price from the product editor payload.
- Made the legacy `products.price` database column nullable and documented it as unused.
- Sale price remains captured per order line in `order_items.unit_price`.

No price is displayed or entered in the product catalogue.

## User clarification — recipient data and Instagram-linked orders (16 December 2026)

The user clarified that recipient name, phone, city and delivery details must **not** be mandatory manual fields in the current order-creation form. The mother currently creates Nova Poshta waybills separately in the Nova Poshta app; the admin must not force a duplicate manual recipient-data workflow.

Future intended flow, to be designed as part of Instagram integration:
- The administrator works in an Instagram conversation inside the admin.
- From that conversation, the administrator chooses **Create order** and creates an order card in the same working context.
- The order is linked to the exact Instagram conversation/customer, so the administrator can move between the chat and its order.
- Customer name, phone and city are populated from information already present in the conversation or from a structured message/request sent to the customer. The admin can ask for missing information with a prepared message; avoid retyping known data.
- Recipient data fields may exist in the future order/customer data model, but they are not required manual inputs in the current MVP.
- Exact request-message wording, order-number scheme and detailed chat UI are not decided. Do not treat them as settled requirements.

Nova Poshta scope:
- For now, waybills continue to be created manually in the official Nova Poshta app/account.
- No direct Nova Poshta API integration is being implemented at this stage.
- The admin order card must support saving a manually created TTN and searching for an order by TTN.
- Later API integration can be evaluated, but it must fit into the order-card workflow rather than becoming a duplicate shipping process.


## Follow-up correction — manual recipient form removed; TTN lookup added (16 December 2026)

The earlier temporary implementation that required recipient name, phone, city and delivery branch/address during order creation has been removed from the current form and POST API. Those fields remain future Instagram/customer-context data only; they are not required to create an order now.

The active orders page now has a TTN search. Searching by an exact TTN looks across all order statuses, including delivered/refused orders; the ordinary list remains limited to active orders. The current Nova Poshta process remains external/manual.
