# Inventory and Orders — active phase requirements

**Last updated:** 14 December 2026  
**Status:** active requirements with explicitly open workflow details.  
**Scope:** private internal admin only. Instagram is excluded from this phase.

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

Instagram is completely outside the current admin UI and operational phase. Instagram integrations, notifications, Direct activity, auto-replies and customer bot remain **POSTPONED**, not cancelled. Do not delete related documentation, historical decisions, code or applied migrations solely because they are not currently shown in the admin.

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

- The shared internal order-card workflow must support orders originating from OLX as well as other shop channels. An OLX order belongs in the same central order system; it must not require a separate OLX-only order database or a separate order-card workflow.
- Before any OLX API connection is available, an administrator must be able to create an order card manually and mark its source as OLX. This manual path is required so the order-card workflow can be used and tested independently of the integration.
- The order card should retain its source/channel (at minimum distinguish OLX from Instagram and a manually entered/other source where applicable). Exact source options and labels can be finalised during order-section design.
- The later OLX integration may reduce manual entry by importing/synchronising available OLX data. It must map incoming data into the same central order model and preserve the OLX account/ad/thread identifiers needed for traceability, subject to verified API capabilities.
- Do not begin OLX API connection, account authorization, webhooks/polling or code changes merely because this requirement is recorded. Revisit during the OLX integration stage after the manual order-card workflow is designed and usable.

The detailed official API investigation is recorded in `docs/olx/OLX_PARTNER_API_RESEARCH.md`.
