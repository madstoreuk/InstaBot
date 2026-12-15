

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

### Product-level economics only — latest correction
- All purchase, sales, cost, average-price and margin calculations are for the whole product.
- Do not split economic records or statistics by colour, size or any other variant.
- Variants remain relevant to physical stock and fulfilment only.
- Do not add variant-level price flags, thresholds or settings.
- Keep the economics view simple and practical: total purchase spend, total sales revenue, purchased/sold quantities, average unit purchase cost, average unit sale price and indicative gross margin/profit.

### Data integrity
- Inspect `inventory_movements`, orders/order lines, `create_catalog_order` and stock RPCs before implementing.
- Ensure each purchase/sale is recorded once. An order line and the stock movement caused by that order must not double-count the sale; a receipt and its stock movement must not double-count a purchase.
- Preserve atomic order creation and oversell protection.
- Cancellations, returns and corrections must be explicit and linked to the original operation where possible.
- Do not invent historical costs/prices when backfilling.
- The inventory movement ledger tracks stock quantity changes; the unified economic operations table tracks purchase/sale quantity and value.

### Implementation status
These are requirements only. No schema/API/UI implementation for the unified economics ledger or the one-open-overlay behaviour is claimed by this checkpoint.


## 12. Future conversation workflow: attach product context — 15 December 2026

A later idea for the admin (not the current MVP and not an autonomous chatbot):

- While replying to a customer, the administrator can attach/link an existing product card to that conversation because the customer is asking about that product.
- The product remains available in the conversation context. The administrator can open it, find the requested fact (such as a size), copy the information and paste it into the customer chat manually.
- No automatic replies or automatic message sending are implied.
- UX priority: extremely simple, minimal and intuitive for non-technical administrators around 50 years old. Avoid clutter, complex controls and unnecessary steps.
- Conversation integration and exact interaction remain future design work. Do not implement this now.


## 13. Confirmed full-screen navigation and future Instagram conversation workflow — 15 December 2026

### Current admin UX
- Products must use the full available workspace on phone/tablet.
- No permanent left sidebar beside the product area. It makes the tablet workspace too narrow.
- Navigation is collapsed/hidden by default and opened through a compact menu control.
- A drawer/overlay or compact top menu may be chosen during UI design/testing; the fixed sidebar is ruled out.
- Keep the admin extremely simple and intuitive for non-technical administrators around 50 years old. Show only working/current sections; do not expose future Instagram Chats as a fake active module.
- These are confirmed requirements only. Existing UI has not yet been changed or accepted against them.

### Future phase: Instagram integration in the admin
- The user's product-to-conversation idea belongs specifically to the later **Instagram integration stage of this same admin project**.
- While handling a customer conversation in the integrated admin, the administrator can associate the existing product card being discussed with that conversation.
- The administrator can reopen the associated product, find information (for example, size), copy it and paste it into the conversation manually.
- This is not a standalone chatbot and does not imply automatic replies or sending.
- It is POSTPONED because the current phase is to establish and verify the admin foundation and core product/order workflows first. The feature depends on the product catalogue and the later Instagram conversation integration being ready and designed.
- When Instagram integration work begins, re-read this requirement and design the smallest intuitive interaction; do not build it in the current phase.

### Economics display clarification
- Keep all economics product-wide, never per colour/size.
- Show total historical purchase spend, total sales revenue, purchased/sold quantities, weighted average purchase cost and weighted average sale price.
- Show an indicative gross result for sold units: sales revenue minus sold quantity multiplied by the product-wide weighted average purchase cost. Clearly distinguish this estimate from total purchase spend; it is not net profit or formal accounting.
