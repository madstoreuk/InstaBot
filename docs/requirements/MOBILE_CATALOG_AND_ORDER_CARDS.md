## Confirmed follow-up — expanded product card and purchase/sales economics (15 December 2026)

### Product card opens as an overlay

This clarification supersedes the earlier ambiguous phrase “expanded inline on the same screen”.

- Tapping a compact product tile opens that product's detail card **above the catalogue**, as a large overlay/window occupying almost the entire available screen.
- The catalogue remains behind it and should still be perceptible at the edges/background so the user understands this is an overlay, not navigation to a separate page.
- The overlay should have a clear boundary/surface distinct from the catalogue.
- The overlay content may scroll vertically when it contains more information than fits on screen. The overlay frame stays in place while its content scrolls.
- Keep a clear, easy way to close the overlay and return to the catalogue.
- Do not turn this into a narrow side panel or a small bottom sheet. Exact animation and dimensions can be decided during UI implementation; the confirmed intent is “almost full screen, layered over the catalogue, internally scrollable”.
- The read-only product view remains the default. Editing is entered deliberately through a separate action.

### Product-level sales and purchase economics

The product card must eventually provide useful sales and purchasing statistics, not merely a sold quantity.

#### Separate transaction records

Maintain two distinct, durable transaction histories/tables:

1. **Purchases / incoming stock records** — each receipt/purchase event is stored separately. When the administrator records an incoming delivery/receipt, they enter the actual purchase cost (UAH) for the received goods, as well as quantity and the applicable product/variant. Preserve transaction date and any useful reference/notes.
2. **Sales records** — each actual sale is stored separately with product/variant, quantity, date and the actual sale price per unit (UAH). The sale price comes from the relevant order-card line, not from a fixed catalogue price.

These are separate business records and must not be collapsed into the physical stock balance or into one generic table that loses the distinction between buying and selling. Inventory movements remain an operational stock ledger; purchase and sale records provide the economic history. The implementation may link them, but must not create duplicate purchase/sale events when a stock movement or order already records the same operation.

#### Averages and indicative margin

- Show total quantity purchased and total purchase spend, plus a **quantity-weighted average purchase price**.
- Show total quantity sold and total sales revenue, plus a **quantity-weighted average sale price**.
- Calculate an indicative unit margin as average sale price minus average purchase price, and an indicative margin percentage where the denominator is meaningful.
- Do not calculate a simple average of transaction prices when quantities differ. Example: buying 10 units at 100 UAH and 2 units at 150 UAH gives a weighted average purchase cost of 108.33 UAH, not 125 UAH.
- The relevant aggregation level should follow inventory identity: product-level for products without variants, and the applicable colour/size variant where stock and transactions are tracked at that level. Product-wide totals may additionally aggregate its variants.
- If there is no purchase-cost history or no sales history, show the statistic as unavailable rather than inventing a zero or a margin.
- These figures are an operational estimate of gross product margin, not full net profit, tax reporting or accounting. They do not automatically include delivery, platform fees, packaging, refunds or other expenses unless those are separately modelled later.
- The user wants to understand approximate margin; do not present it as a tax/accounting report.

#### Data integrity and implementation safeguards

- Record purchase cost at the time the incoming purchase/receipt is entered. Do not overwrite old purchase costs when a later delivery has a different cost.
- Record the actual sale price from each saved order line. Do not use a catalogue price; catalogue prices are not maintained.
- A correction, cancellation, return or reversal must be represented explicitly and linked to the original transaction where possible. Do not silently delete historical economic events or count a cancelled order as a completed sale.
- Before implementation, inspect the existing `inventory_movements`, order/order-line tables and `create_catalog_order` / stock RPCs. Determine exactly where stock changes are recorded and how order lines are represented.
- The order creation transaction must remain atomic and oversell-protected. Sale statistics must be generated exactly once from the canonical sale event/order line; do not additionally count an inventory movement as a second sale if that movement is only the stock consequence of the same order.
- Likewise, receiving stock and recording its purchase cost must not generate duplicate purchase events.
- Design the data model so existing inventory/order history can be reconciled safely. Do not backfill unknown historical purchase costs or sale prices with guesses.
- Keep purchase/sales histories as separate tables (or equivalent clearly separated durable records) and expose simple aggregate statistics in the product detail overlay. Detailed transaction history can be progressively disclosed rather than cluttering the first view.

### Acceptance checks

1. Recording a receipt requires quantity and purchase cost for that receipt; a later receipt can have a different cost without changing the earlier record.
2. Saving an order records each sold product/variant, quantity and actual per-unit sale price once.
3. Weighted averages are correct when transactions have different quantities and prices.
4. Product/variant statistics show purchased, sold, average purchase price, average sale price and indicative margin where data exists.
5. No double-counting occurs between orders, stock movements, receipts and economic transaction records.
6. Product detail opens as an almost full-screen overlay above the catalogue and can scroll internally.
7. No Production resources or data are changed as part of this work.
