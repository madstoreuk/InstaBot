# Inventory and Orders — active phase requirements

**Last updated:** 14 December 2026  
**Status:** active requirements with explicitly open workflow details.  
**Scope:** private internal admin only. Manual order entry is implemented first. Instagram integration is the planned second intake mode in the same admin/order system; it is not part of the current release.

## 1. Inventory quantities

For each product, the admin must distinguish:
- Physical stock currently received and available in the shop.
- In transit to the mother.
- In transit to the aunt.

The two in-transit balances must always be displayed separately; they must not be combined into physical stock or shown as available stock.

## 2. Receiving goods

The administrator chooses the destination (mother or aunt), enters the quantity that has actually arrived, and confirms receipt. The system then performs one consistent operation:
- subtract received quantity from that destination's in-transit balance;
- add exactly the same quantity to physical stock;
- record a receipt event with product, quantity, destination and timestamp.

Partial receipt is supported: a shipment of 10 can be received as 6 now and 4 later. The receipt operation must prevent accidental negative in-transit balances. Corrections, damaged/missing goods and receipt above the recorded balance need a deliberate adjustment workflow and remain open questions.

## 3. Basic orders

Order recording is in the active phase. The intended UX is quick and uncomplicated:
- create an order;
- add one or more products and quantities;
- record the agreed total order amount;
- record the prepayment actually received, separately from the remaining amount due on collection;
- show the calculated remaining amount (total minus prepayment);
- see the order in a shared list and quickly open/update it.

The prepayment is commonly a small amount intended to protect against delivery costs if a parcel is not collected and has to be returned. It must therefore be labelled separately as a delivery guarantee/prepayment, not treated as proof that the whole order is paid. The admin must distinguish the agreed order value from money actually received.

Do not build a complex payment/delivery lifecycle merely to record this information. Instagram is excluded from the current workflow. The minimum order record should remain quick to create and maintain.

Still open and requiring confirmation from the mother:
- If the parcel is collected, is the prepayment always deducted from the amount due to the carrier?
- If the parcel is not collected, is the prepayment retained, and how is it applied against outbound/return delivery costs?
- What happens if the prepayment is less than or greater than the actual delivery loss?
- Are there cases where prepayment is refunded or transferred to a replacement order?
- Which customer/contact details are genuinely necessary for the internal record?
- Whether any minimal parcel progress marker is useful (for example, awaiting dispatch / sent / collected / not collected), without building full payment or carrier tracking.
- When stock should be reserved or decremented. Do not change stock automatically on order creation or prepayment until this is agreed.

No assumption is made that the order's total amount has been received merely because an order exists or a prepayment was entered. Actual receipts must be recorded as actual cash movements in the money register described in `FINANCIAL_TRACKING.md`.

## 4. Returns

Returns, refused parcels and refunds are a required future capability, but the real business process has not yet been explained by the mother. Status: **OPEN — NEEDS DISCUSSION WITH THE MOTHER**. Do not invent return reasons, refund rules, restocking timing or financial/stock effects. Keep the requirement visible in the roadmap.

## 5. Instagram boundary

Instagram integration is not exposed in the current manual-first release. It is the planned second intake mode in the same admin/order system. Preserve compatible event intake, customer/conversation association, product association and administrator notifications for that stage. No customer-facing chatbot is planned; automatic replies are not assumed. Do not delete related documentation, historical decisions, code or applied migrations solely because they are not currently shown in the admin.

## 6. Implementation guardrails

- Inspect current code, database schema, migrations and API authorization before changing anything.
- Preserve existing data and migration history.
- Use server-side authorized operations for inventory mutations.
- Receipt transfer must be auditable and all-or-nothing; avoid separate unprotected writes that could update one balance without the other.
- Do not infer payment or stock effects from order status.
- No Production or MadStore changes.


## Initial code/database inspection — 14 December 2026

Read-only inspection of the current branch and live Preview database found:

- The existing `products` table already has `stock_quantity` (physical) and `expected_quantity` (legacy generic expected quantity). It does **not** distinguish goods in transit to the mother from goods in transit to the aunt. Do not reuse one generic expected quantity as if it represented both destinations.
- The existing `orders` and `order_items` tables can be reused as a starting point, but the current `orders` schema requires `customer_name`, `phone`, `city` and `delivery_details`, and its `source` default is `instagram`. Its status constraint is limited to `new/confirmed/processing/shipped/completed/cancelled`. This does not yet fit a simple manually created order with Instagram excluded; design a backward-compatible forward migration before exposing the workflow.
- `order_items` already stores product reference, product-name snapshot, unit price and quantity. This is a useful foundation for order line items.
- The current `app/page.tsx` is still the older prototype: new products are gated behind screenshot/AI analysis, supplier source is mandatory, expected stock and variants are shown, Orders is an empty placeholder, and the navigation still contains Dialogs/Instagram-oriented settings copy. It must be simplified/reworked before this phase is usable.
- `app/api/products/route.ts` still requires AliExpress or Temu on create/update, writes `expected_quantity`, and replaces variant rows through sequential operations. The basic manual MVP must not require a supplier source or AI facts.
- The latest Supabase inspection is read-only. The public tables have RLS enabled but no policies; the prior audit found no `anon` / `authenticated` table grants and a server-side service-role access model. Continue to keep privileged operations behind `requireAdminUser`; do not add broad client grants/policies.
- No Supabase schema/data/Auth settings or Production resources were changed during this inspection.

### Implementation implication

Add a separate destination-aware in-transit ledger and receipt history, with receipt handled as one atomic server-side operation. Do not merely increment `stock_quantity` from the browser. Adapt the existing order schema through a reviewed forward migration, and keep stock reservation/decrement out of order creation until the real business rule is confirmed.


## 7. Updated order-card and daily-register rules — 14 December 2026

This section supersedes earlier tentative order/payment wording above where it conflicts.

### Internal order card, not customer order history
- The administrator composes a temporary internal order card by selecting one or more products/variants from the catalogue.
- Each line has its own quantity and manually entered sale price. There is no catalogue price.
- The card is temporary and exists only while fulfilment is unresolved.
- Lifecycle: `Created` → `Awaiting dispatch` → `Sent` → `Delivered` or `Refused`; the administrator changes these states manually.
- On Delivered or Refused, perform the applicable daily-register operation and then delete the order card. Resolved cards are not archived and no permanent order history is required. The daily financial register remains.
- Do not require customer identity/contact details or Instagram integration to create a card.

### Daily-register timing and amounts
- On Delivered: post the **full order-card total** as income, with the financial date set to the card's creation date, even if only a partial prepayment was initially received. The entry is created when delivery is confirmed, not when the card is created or marked Sent.
- On Refused: post only the **unpaid remainder** (order total minus prepayment) as a return on the refusal date. The prepayment is retained in the described workflow and is not part of this return.
- Also on Refused: record the actual amount paid for return delivery as an expense under "Other expenses", dated on the refusal date.
- If Delivered, do not create a second income entry on the delivery date.
- These operations must be atomic/idempotent: a repeated tap, network retry or response timeout must not duplicate daily-register entries or delete/lose the card before its financial operation is safely committed.

### Stock visibility while orders are active
- Product catalogue summaries must distinguish physical stock, quantities associated with active order cards ("in processing"), and in-transit quantities for each configured recipient.
- Do not collapse these into one stock number. Do not silently decrement physical stock at card creation.
- The exact reservation/decrement point is still open; keep active-order quantities separately visible until the rule is confirmed.
- Receiving stock is initiated from the expanded product card, for the selected recipient, with a quantity and a confirmation step. Manual stock corrections also require an explicit confirmation.

### Product card interaction
- Product list rows/cards show a compact stock summary and allow quick colour/size selection where relevant.
- Tapping a product expands the full product card inline on the same screen (no separate page). The expanded view contains detailed product facts/editing, variants, stock receiving/adjustments and add-to-order-card actions.
- This inline expansion refers to product cards, not order cards.


## Order source channels and manual OLX orders — 15 December 2026

**Status: confirmed requirement; OLX API integration itself is a later stage.**

- The same internal order-card workflow is used regardless of whether the customer conversation/order originated in Instagram, OLX or another channel.
- The administrator must be able to create and manage the order manually without connecting Instagram or OLX.
- A mandatory Instagram/OLX source selector is not required for the current order workflow. The card is an internal operational record, not a representation of a platform-specific order object.
- If a future integration genuinely needs external identifiers or channel metadata, add those as integration metadata without changing the shared order-card workflow.
- Do not begin OLX API connection, account authorization, webhooks/polling or code changes merely because this requirement is recorded. Revisit only if the user later explicitly approves an OLX integration.

The detailed official API investigation is recorded in `docs/olx/OLX_PARTNER_API_RESEARCH.md`.


## Channel-neutral order cards and payment classification — 15 December 2026

**Status: confirmed direction; detailed handling of split payments remains open.**

### One shared order workflow
- The administrator uses the same order card and the same lifecycle regardless of whether the customer first contacted the shop through Instagram, OLX or another route.
- Instagram and OLX are not separate order types and do not need separate card layouts, status systems or databases.
- Current implementation is manual. Instagram is the planned second intake mode, but no Instagram integration, inbox or automation is exposed in this current stage. OLX is later/conditional.
- Do not require an order-source selector merely to distinguish Instagram from OLX. External channel metadata may be considered later only if an approved integration actually needs it.

### Order lifecycle already agreed
The current temporary internal order-card lifecycle remains:
`Created` → `Awaiting dispatch` → `Sent` → `Delivered` or `Refused`.

The administrator changes statuses manually. On Delivered or Refused, the applicable daily-register operation is committed safely and the temporary order card is then removed; the daily register remains. Preserve the atomic/idempotent safeguards already specified above.

### Product-card handling
The product card is a shared catalogue record, independent of the channel that led to a sale. The administrator can select the product/variant from the catalogue when composing an order. Existing product-card interaction requirements remain in force; do not create channel-specific product cards or duplicate products for Instagram and OLX.

### Payment classification: FOP / non-FOP
- Add a simple selector/marker on the order card with exactly two conceptual values: **ФОП** and **Не ФОП**.
- This records the requested internal distinction for money that passes through the FOP route versus separately. It is not a payment destination, bank-card selector, bank-account selector or tax calculator.
- Do not ask the administrator to choose a specific FOP, card or account. No such selector is required.
- The daily register/report must be able to show totals separately for ФОП and Не ФОП, alongside the existing daily order and money summaries.
- The classification should flow into the relevant daily-register entries created from the order, so the totals can be grouped correctly.
- Do not describe this as tax reporting or infer tax paid/due. It is an internal operational distinction requested by the business.

**Open detail:** if the prepayment and remaining payment for one order are received through different routes, the system may need to classify each actual payment separately rather than applying one label to the entire order. Do not invent a complex split-payment UI now; revisit when the payment workflow is designed with the administrators.

## Product quantities versus money/economics records — clarification (15 December 2026)

- Physical stock, goods in transit, and quantities associated with active order cards are operational product data. Keep these in the application's shared operational database (currently Supabase) so the product cards and colour/size selectors can show current values consistently to both administrators.
- These live quantities are not a separate daily sales spreadsheet. Show the relevant stock/in-transit/active-order information in the product UI; do not invent a standalone visual table of sold-product quantities.
- Product purchase/sale economics (purchase and sale events, unit prices, quantities, averages and margin) are separate from the live stock display and separate from the mother's daily money table. Their exact storage/presentation choice remains open as documented in `FINANCIAL_TRACKING.md`.
- Do not mix product names, variants, quantities or stock balances into the daily money table. Do not mix daily money totals into the product stock selectors.

## Product and order data: live UI versus retained financial history (15 December 2026)

- Product records, variants, physical stock, in-transit quantities and quantities associated with active order cards remain operational data in the application's database (currently Supabase). The product card and colour/size selectors must read the shared current values.
- Order cards are operational working records. The currently documented workflow treats them as temporary and removes a resolved card after its corresponding money-register operation is safely committed. The money/economic register is retained separately.
- The user raised a concern about Supabase limits and whether order cards should instead be retained or stored elsewhere. This is an **open storage/retention review**, not approval to move order cards to Google Sheets or to change the existing temporary-card lifecycle. Before implementation, inspect the actual Supabase plan, current database usage, expected order volume, row/data growth and retention needs. Do not assume a raw row-count limit; assess actual database/storage and operational quotas.
- Do not delete order cards before their financial operation is committed. Preserve atomic/idempotent behavior. Any change to retaining resolved order history requires a separate decision.

## Confirmed current implementation focus and order-volume concern — 15 December 2026

- The current implementation focus is the product catalogue and product management: product records, editing, variants, stock/in-transit display, and the visual interaction of product cards.
- The next closely related workflow is creating and managing temporary order cards, including line items, manual prices, prepayment, statuses and their effects on stock and the money register. Instagram and OLX integrations are not part of this stage; orders are entered and managed manually in one common workflow without forcing channel-specific behavior.
- Active order cards must remain available while they are being processed. The user estimates that order volume may be around 100 orders per week and is concerned that active orders could remain open for a long time. Do not delete active cards due to age or an assumed quota.
- Resolved cards are still intended to be removed after the relevant financial operation is safely committed; there is no confirmed requirement for a permanent archive of completed order cards.
- Before changing storage or retention, inspect the actual Supabase project plan, database size/usage, table row counts, indexes, backup/retention settings and expected active-order growth. Do not assume 100 orders/week will exhaust Supabase, and do not claim it cannot; assess actual usage and data size. Do not move active orders to Google Sheets as a quota workaround without a separate architecture decision.
- Google Sheets is not approved as a replacement for operational product, variant, stock, active-order or order-status data.

## Implementation audit corrections — 15 December 2026

Before treating the existing order code as a usable order-card workflow, address these verified gaps:
- The current order-composition modal creates an order but there is no active-order list/detail screen and no status transition UI/API.
- The current create_catalog_order RPC decrements physical stock at card creation by writing a sale inventory movement. This conflicts with the confirmed rule that creating a temporary card must not silently decrement physical stock. Rework the transaction so active-card quantities are separately accounted for and overselling is prevented; record the actual sale stock movement exactly once at the agreed completion point.
- The existing orders table already supports the core statuses, order number, totals, prepayment, remaining amount, tracking number and return-delivery cost. It lacks the FOP/non-FOP classification needed by the confirmed workflow.
- The inspected public schema has no daily money-register table. Delivered/Refused cannot be considered implemented until the applicable money entry can be committed atomically/idempotently before the temporary order is removed.
- Do not build separate Instagram/OLX order types or require a channel selector. This is one manual, channel-neutral card workflow.
- Product selection and variant selection must preserve the product/colour/size identity and price snapshot on each order line.
- Do not mark the order lifecycle complete until retry-safe Delivered and Refused transitions, card removal after successful posting, and the daily register are covered by end-to-end tests.



---

## Superseding stock and order-card clarification — 15 December 2026

This section is authoritative where earlier wording in this document conflicts.

### Inventory quantities
- The current implemented model/audit shows aggregate expected quantity at product, colour or size level.
- A recipient-specific ledger for goods in transit to the mother versus the aunt was **not found** in the current schema. Do not claim it exists or build against it without a separate confirmed requirement and forward migration.
- Keep physical stock, expected incoming quantity and active-order commitments conceptually separate.
- Physical stock is the quantity actually received. Expected quantity is not physical availability.

### Active order commitments
- Creating an order card does not decrement physical stock.
- Active order line quantities must be visible/accounted for separately from physical stock.
- Available-to-sell quantity must account for active commitments so administrators cannot oversell.
- Reservation/commitment changes must be server/database validated under concurrent requests; a client-only check is insufficient.
- Editing or cancelling a card must release/update its previous commitment; final resolution must consume/release it exactly once according to the implemented stock policy.
- The existing `create_catalog_order` RPC currently records a sale movement during card creation. This conflicts with the confirmed behavior and must be corrected before the order flow is complete.

### Manual temporary order cards
- One canonical order workflow for all origins. Manual entry is first; Instagram integration is second; OLX is later/conditional. No channel selector is required for the current manual workflow.
- Lifecycle: Created → Awaiting dispatch → Sent → Delivered or Refused.
- Saving a tracking number moves the card to Sent.
- Delivered/Refused are final actions. The temporary card is removed only after idempotent money-register resolution succeeds.
- Test with ordinary development/Preview records; no separate test mode. Clean known test records after testing without resetting the database.


## Final roadmap clarification — manual and integration-driven intake (15 December 2026, 17:23 UTC)

The current manual workflow is the first of two intended order-intake modes, not the only mode the product will ever support.

1. **Manual entry (current):** administrator creates and manages the order card. Only this mode is exposed initially.
2. **Integration-driven intake (future):** Instagram is the first planned integration; OLX may follow later after API feasibility and separation of shop sales from personal listings/sales.

Both modes must feed the same canonical order records and use identical product/variant references, active commitments, stock rules, statuses and financial resolution. Do not fork the order lifecycle by channel.

Preserve valid older Instagram customer/order form, customer association, webhook/event and notification requirements as future requirements. They are postponed from current use, not cancelled. Do not expose unfinished integration UI; future controls remain hidden/disabled until implemented and enabled.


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


## Authoritative clarification — simple stock flow and Nova Poshta waybills (16 December 2026)

This section records the latest confirmed workflow and supersedes conflicting older descriptions.

### Stock
- On product creation, enter the quantity already physically on hand as the opening stock.
- When a supplier replenishment is ordered, enter its quantity as **in transit**. It must not increase physical availability before arrival.
- When the goods arrive, the administrator uses **«Доставлено»** to transfer the arrived quantity from in transit into physical stock. Partial receipts should be supported.
- Do not split in-transit balances by mother/aunt. That distinction is not part of the current requirement.
- Keep the administrator-facing workflow simple: opening stock, in-transit quantity, and the «Доставлено» action. Do not add a separate complex stock-history screen. Technical audit rows may exist internally, but are not a new user-facing workflow.
- Preserve product/colour/size hierarchy and keep quantities at the correct level.
- Keep active customer-order commitments distinct from physical stock and supplier goods in transit.

### Nova Poshta — current implementation scope
- Nova Poshta integration is part of the current admin development, not a post-launch enhancement.
- In the manual order creation flow, the administrator should be able to create a Nova Poshta electronic waybill (ЕН/ТТН) using the order's recipient and parcel details.
- The order must also allow a tracking/TTN number to be entered manually. This is required when the aunt creates the shipment under her own Nova Poshta account and passes the number to the mother, or when the administrator otherwise creates it outside this admin.
- Manual entry and API-created waybills converge on the same order tracking field and the same dispatch workflow. Saving a tracking number advances the order to «Відправлено» under the agreed lifecycle.
- If API creation fails or is unavailable, the order itself must remain saved and usable; the administrator can retry waybill creation or enter the TTN manually. Do not lose or duplicate an order because the carrier API failed.
- The API key is a server-side secret only. Never expose it to browser code, client bundles, logs, or database-readable public fields.
- The integration should use the official Nova Poshta API and should support the required sender, recipient, city/branch or address, service type, cargo description, weight/places, declared value and payer/payment fields after these are verified against official API documentation and the actual sender account.
- Do not assume the mother's and aunt's API credentials are interchangeable. Current confirmed use is API creation through the mother's account and manual TTN entry for shipments created by the aunt. Multi-account credential management is not required unless later requested.
- Do not silently create a waybill before the administrator has reviewed the recipient and parcel details. Provide a clear explicit action in the order form/card, with the resulting TTN shown and saved.
- Carrier integration must not change the agreed order money-register or stock rules.

## Implementation audit note — 16 December 2026

The current product API deletes and recreates colour and size rows during edits. The live schema has non-cascading foreign-key references from inventory movements to these variant rows, and there are already 9 movement records. Product editing must preserve existing variant IDs and must not erase or orphan historical references. A transaction-safe, ID-preserving save is required.

The current product creation screen also sends a physical stock quantity of zero and does not expose the opening-stock or incoming-shipment fields required by the latest workflow. The detail screen currently offers only a one-unit receipt action; replace this with a quantity-based «Доставлено» action for the in-transit amount.

The live database contains existing product and order data (4 products, 6 colours, 9 sizes, 9 inventory movements, 2 orders and 5 order items at the time of inspection). These records must be preserved.


## Authoritative clarification — shared catalogue, location-specific stock and whole-order fulfilment (16 December 2026)

This section supersedes any earlier wording that treats stock as one undifferentiated balance or assumes separate product catalogues. There is one jointly operated shop and one shared catalogue/order database, with two physical stock locations and two separate administrator accounts.

### Shared product identity and location balances
- Create each shop product and each colour/size variant once in the shared catalogue. Do not duplicate a product because some units are held at one location and other units at the second.
- For every exact product/variant, track:
  - physical, saleable quantity at each location;
  - supplier quantity in transit to each destination location;
  - quantity committed/reserved by active orders;
  - combined shop physical stock and combined availability after reservations.
- Use stable internal location identifiers. Do not literally label the two locations «у мами» / «у тёти» in the administrator UI; distinguish them with compact neutral visual markers/colours. Exact visual design remains open.

### Supplier receipt and discrepancies
- Supplier replenishment is recorded against its intended destination location.
- On receipt, show the expected quantity and allow the administrator to adjust the actual received quantity before confirmation (e.g. expected 10, received 9).
- Only the confirmed saleable received quantity moves into physical stock at that destination. The in-transit balance is reconciled against the received quantity.
- Record the difference as a receipt discrepancy (e.g. missing, damaged/unusable, or other reason). Do not add damaged/unusable units to saleable stock. Support partial receipt across multiple receipt actions and prevent receiving more than the remaining expected quantity unless an explicit correction is made.

### Internal stock transfer
- Moving goods between the two locations is a separate, auditable inventory movement.
- The administrator who physically hands over the goods records the transfer: exact product/variant, quantity, source location and destination location.
- The source balance decreases and the destination balance increases. The combined shop quantity does not change.
- Transfers must be atomic and concurrency-safe; never allow negative source stock or count a unit at both locations simultaneously.
- A stock transfer is not a new order, not an order handoff and not a sale.

### Whole-order stock allocation and fulfilment
- During order composition, evaluate the full set of order lines, exact variants and quantities against both locations' available stock after active-order reservations.
- If either location can supply the **entire order**, prefer fulfilling the whole parcel from that location. Avoid an unnecessary transfer or asking the other administrator to collect stock just because she has some of the ordered goods.
- If neither location can fulfil the whole order alone, but combined available stock is sufficient, show the per-variant shortage at each location and allow an explicit transfer to consolidate the order at one dispatch location.
- If combined available stock is insufficient, show the shortage and do not mark the order as fulfilable.
- If both locations can fulfil the full order, the administrator chooses the dispatch location; no automatic tie-break rule has been approved.
- Do not silently split a single order across two locations/parcels unless this is separately confirmed.

### Order ownership and dispatch
- Order responsibility is separate from stock location and physical dispatch. The order creator remains responsible unless she deliberately hands off the fully prepared order.
- A handoff is available after the order is fully composed and the Nova Poshta waybill is created (or a manual TTN is entered), at the “Awaiting dispatch” stage. Notify the receiving administrator; she becomes the active handler. The previous handler retains view access but cannot accidentally edit/handle the order.
- The other administrator may physically dispatch a parcel without taking ownership of the order if no handoff is needed. Carrier tracking, where supported by the official Nova Poshta API, updates the shipment state independently of who physically handed over the parcel.
- Physical stock is decremented from the actual dispatch location at confirmed dispatch, not from the order creator's location merely because she created the card.

These requirements describe the intended workflow. They do not assert that the current schema or UI already implements location balances, stock allocation, transfer, order handoff or carrier tracking.


## Authoritative development-stage and stock-model reconciliation — 17 December 2026

This section clarifies precedence between older stock descriptions and the later 16 December shared-catalogue/location-specific stock decision.

- There is one shared catalogue and one shared order system, with two physical stock locations and two administrator accounts.
- For each product or exact sellable variant, the intended model distinguishes physical saleable stock at each location, incoming supplier quantity assigned to each destination, quantities committed by active orders, and combined shop availability after reservations.
- The 16 December 2026 section **"Authoritative clarification — shared catalogue, location-specific stock and whole-order fulfilment"** is the controlling requirement for location-specific balances, transfers and whole-order allocation. Earlier wording that describes one undifferentiated physical/in-transit balance or says not to split incoming balances by destination is superseded where it conflicts.
- A product is created once. Do not duplicate product records to represent stock held at different locations.
- This requirement describes the target model; it is not a claim that the current database or UI already supports all location-specific balances and allocation rules.
- The current development sequence is visual-first. Before implementing location-aware inventory logic, first design and review how the catalogue/product screen should display the two locations, incoming stock, commitments and availability without making the interface complicated.
- No new schema changes, stock migrations, transfers, allocation logic or order-side stock automation are part of the visual-design stage.

The exact business rules for order reservation, dispatch deduction, refusal/cancellation and return-to-stock must be reconciled against the order lifecycle before those operations are implemented. Do not infer them from a status label.



## Opening stock setup — two administrators (17 December 2026)

When a product is first created, the system must not assume that the administrator entering it knows the other administrator's current quantity.

- One shared product/variant record is created once.
- Opening physical stock is recorded separately for each of the two locations (mother and aunt).
- Each location may be marked as not yet counted/unknown. Unknown is not the same as zero.
- Incoming quantities are assigned to the intended destination separately from physical stock.
- The product may be saved before both locations have completed their opening count; the UI must visibly distinguish counted quantities from unknown quantities.
- Later counts/corrections must be auditable and must not silently overwrite the other location's balance.

The exact UI for opening balances, who can confirm another location's count, and how initial stock is distinguished from a later adjustment remain to be designed. No database or inventory mutation is authorised by this requirement note alone.


## Authoritative architecture update — scalable user-owned inventory (17 December 2026)

Read this section together with docs/requirements/SHARED_THEME_AND_ACCOUNT_SETTINGS_2026-12-17.md. The general N-user model there supersedes the older fixed-two-administrator/two-location assumptions in this document wherever they conflict.

- The shop has one shared workspace and one shared product catalogue/order system. The system must support an arbitrary number of independent user accounts; do not hard-code two administrators, two balance columns, or a special third account.
- All authorised workspace users can see the relevant per-user inventory balances. A user can change, receive, correct or otherwise mutate only the stock balance owned/assigned to that user's account, subject to the final permission model. Enforce this in backend/database authorization, not only by hiding UI controls.
- Each new account receives its own inventory scope dynamically. Existing users' balances remain separate; a new user does not inherit or overwrite another user's stock. Do not invent opening quantities or default-zero semantics before the opening-stock workflow is agreed.
- Keep user identity, shared workspace, stock ownership and physical location as separate concepts. It is not yet decided whether one account always maps to one physical location, or whether stock owner and physical location are distinct entities.
- Preserve existing product/variant IDs, stock balances and inventory movement history during any future migration. Audit actor, stock owner/scope, product/variant, quantity, operation and timestamp.
- The older two-location examples remain historical context only; they must not be implemented as a permanent fixed two-slot schema.

## Authoritative user clarification — Nova Poshta in the order-creation workflow (17 December 2026)

- Creating a Nova Poshta electronic waybill through the official API must be available from the same workflow in which the administrator creates the order card.
- Manual TTN entry remains available at all times for shipments created outside the admin/under another sender account.
- Save the order first; carrier API failure must not discard it. Waybill creation is an explicit reviewed action, not an invisible side effect. The order can be saved without complete delivery data if the administrator will enter a manual TTN later; API creation itself requires the relevant recipient and parcel data.
- API-created and manually entered TTNs use the same order tracking field/workflow. Do not mark a parcel physically dispatched merely because a waybill has been generated.
- This supersedes the 16 December audit's temporary description of the process as external/manual only. It does not authorise implementation before the agreed visual-first order-card design stage.



## Superseding implementation and scope update — 21 December 2026

The current account-scoped inventory implementation is recorded in [Current Audit and Product Corrections — 21 December 2026](../CONTINUATION_REPORT_2026-12-21_AUDIT_AND_PRODUCT_FIXES.md).

- The shared catalogue remains one product record. Inventory is account-scoped for an arbitrary number of administrator accounts, with physical and in-transit quantities per product/colour/size target.
- All authorised administrators may view the relevant account balances; each administrator may change only their own. The current product UI/API now enforces this rule. Do not reintroduce shared aggregate editing or fixed two-user fields.
- New accounts receive their own inventory scope. Do not fabricate administrator accounts to fill the UI.
- Current work remains Products/product cards. Order-card implementation is deferred until Products is accepted.
- Nova Poshta API creation is postponed. Manual TTN entry remains a future order-card requirement. Adding a TTN must not count as physical dispatch; the actual handover is separate.
- Instagram integration is separately postponed and is not required for the current manual admin.
