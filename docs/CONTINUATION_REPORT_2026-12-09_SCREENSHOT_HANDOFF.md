

## 11. Product-card overlay and unified purchase/sales ledger — 15 December 2026

### Latest UX clarification: one overlay only
- The selected product opens above the catalogue as a near-full-screen overlay/window.
- Other catalogue cards may remain below it in their normal compact size/layout.
- Only one product card can be open at a time; opening another on top of it is not allowed.
- Closing the overlay restores the selected product to its compact catalogue tile.
- The overlay may scroll internally. Read-only product detail is the default; editing is a separate deliberate action.
- This is a confirmed requirement, not an implementation claim.

### Economics: one unified operations table
The user's correction supersedes the previous proposal for two separate purchase/sales tables.

- Record purchase and sale events in **one durable operations table**, distinguished by an explicit operation type.
- Each operation stores its date, product, quantity and per-unit price; total amount is quantity × unit price (or stored consistently with that relationship).
- Every incoming purchase/receipt is a separate purchase event with its actual per-unit purchase cost. Later costs do not overwrite earlier purchases.
- Each completed sale is a sale event using the actual per-unit sale price from the order line. There is no fixed catalogue price.
- Show the all-time average sale price per unit and update it whenever a new sale is recorded.
- Show the all-time average purchase cost per unit and update it whenever a new purchase is recorded.
- Averages are quantity-weighted (sum of event amounts / sum of event quantities), not a simple average of event prices. Example: 10 units at 100 UAH and 2 units at 150 UAH gives 108.33 UAH average unit cost.
- Show purchased/sold quantities and the corresponding all-time average unit prices. Indicative unit margin may be shown when both averages exist. This is an approximate gross product margin, not net profit, tax reporting or formal accounting.

### Product versus variant economics
- Default aggregation is at whole-product level. Do not automatically split economics by every colour and size.
- If variants (such as toy colours) have effectively the same prices, they share the product-level economic statistics.
- Track a variant separately only when its purchase/sale price differs materially (for example, a size that is noticeably more expensive).
- The material-difference threshold and exact administrator interaction for designating a separately priced variant remain open. Ask the user before implementing this behaviour; do not invent a threshold or force per-variant tracking.
- Physical stock can remain variant-specific even when economic statistics are product-level.

### Data integrity
- Inspect `inventory_movements`, orders/order lines, `create_catalog_order` and stock RPCs before implementing.
- Ensure each purchase/sale is recorded once. An order line and the stock movement caused by that order must not double-count the sale; a receipt and its stock movement must not double-count a purchase.
- Preserve atomic order creation and oversell protection.
- Cancellations, returns and corrections must be explicit and linked to the original operation where possible.
- Do not invent historical costs/prices when backfilling.
- The inventory movement ledger tracks stock quantity changes; the unified economic operations table tracks purchase/sale quantity and value.

### Implementation status
These are requirements only. No schema/API/UI implementation for the unified economics ledger or the one-open-overlay behaviour is claimed by this checkpoint.
