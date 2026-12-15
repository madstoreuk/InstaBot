

## 11. Product-card overlay and purchase/sales economics — 15 December 2026

### Latest UX clarification
- The user clarified that opening a product should not navigate to a separate page and should not be a small bottom sheet or narrow side panel.
- The selected product card opens **over the catalogue**, occupying almost the entire available screen. The catalogue remains visibly behind/around it, making the layered-window behaviour clear.
- The overlay has its own distinct surface/boundary and can scroll vertically internally when content exceeds the available height. It needs a clear close action returning to the catalogue.
- Read-only detail is the default; editing remains a separate deliberate action.

### New confirmed business requirement: separate purchase and sales histories
The user wants product economics, not just a sold-quantity counter. Maintain separate durable records/tables for:

**Purchases / incoming receipts**
- Each incoming delivery/receipt is its own record.
- When the administrator records the receipt, they enter the purchase cost per unit (UAH) and quantity for the applicable product/variant.
- Keep the event date and preserve old costs when later deliveries arrive at different prices.

**Sales**
- Each actual sale is recorded with product/variant, quantity, date and the actual per-unit sale price from the saved order line.
- Do not introduce a fixed catalogue price. Sale price is per order line and can vary between transactions.

**Statistics and indicative margin**
- Display total purchased quantity and spend, plus quantity-weighted average purchase cost.
- Display total sold quantity and revenue, plus quantity-weighted average sale price.
- Calculate indicative unit margin as average sale price minus average purchase cost; show a percentage only where meaningful.
- Use weighted averages, not a simple average of transaction prices. For example, 10 units at 100 UAH plus 2 units at 150 UAH gives a weighted average cost of 108.33 UAH.
- Calculate at the inventory identity level: product without variants at product level; variant products at colour/size level, with product-wide aggregates optionally available.
- If no history exists, show “not available” rather than a fabricated zero. These figures are an operational gross-margin estimate, not net profit, tax reporting or formal accounting. Other expenses/fees are excluded unless explicitly modelled later.

**Data integrity rules**
- Keep purchase records and sales records in separate tables/clearly separated durable records. Do not confuse them with the stock movement ledger.
- Before implementation inspect `inventory_movements`, order/order-line tables, `create_catalog_order` and stock RPCs. Select one canonical source/event for each purchase and sale so an order plus its stock movement is not counted twice.
- Preserve atomic order creation and oversell protection.
- Cancellations, returns and corrections must be explicit and linked to original records where possible; do not silently erase history or count cancelled orders as completed sales.
- Do not invent historical costs or prices when backfilling existing records.
- Receiving a purchase must record the cost and update the stock workflow without creating duplicate purchase events.

### Implementation status
Requirements only. No schema, API or UI implementation has been started for the purchase/sales economics in this checkpoint. The almost-full-screen overlay behaviour is also a confirmed design requirement, not yet an implementation claim.
