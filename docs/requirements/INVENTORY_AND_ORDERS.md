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
- see the order and its current status in a shared list;
- open and update an order without searching through chat history.

The following are deliberately not specified yet: exact statuses, customer/contact fields, payment/deposit handling, carrier/address fields, dispatch/tracking, when stock is reserved or decremented, cancellation and partial fulfilment. Confirm the actual workflow before implementing those side effects.

## 4. Returns

Returns, refused parcels and refunds are a required future capability, but the real business process has not yet been explained by the mother. Status: **OPEN — NEEDS DISCUSSION WITH THE MOTHER**. Do not invent return reasons, refund rules, restocking timing or financial/stock effects. Keep the requirement visible in the roadmap.

## 5. Instagram boundary

Instagram is completely outside the current admin UI and operational phase. Instagram integrations, notifications, Direct activity, auto-replies and customer bot remain **POSTPONED**, not cancelled. Do not delete related documentation, historical decisions, code or applied migrations solely because they are not currently shown in the admin.

## 6. Implementation guardrails

- Inspect current code, database schema, migrations and API authorization before changing anything.
- Preserve existing data and migration history.
- Use server-side authorized operations for inventory mutations.
- Receipt transfer must be auditable and all-or-nothing; avoid separate unprotected writes that could update one balance without the other.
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
