## Confirmed follow-up — product overlay and unified purchase/sales ledger (15 December 2026)

### Product card overlay and single-open rule

- Tapping a compact product tile opens that product's detail card as a large overlay above the catalogue, occupying almost the entire available screen.
- The catalogue remains behind it. Other product cards may continue below the open overlay in their normal compact size/layout.
- **Only one product card may be open at a time.** Tapping another product must not open a second overlay on top of the first.
- Closing the open card returns it to its normal compact tile in the catalogue.
- The overlay has a distinct surface/boundary and may scroll vertically internally when its content exceeds the available height. The overlay frame stays in place while its content scrolls.
- Do not use a narrow side panel or small bottom sheet. Read-only detail is the default; editing remains a separate deliberate action.

### Product economics: one unified operations table

The user wants to understand approximate product margin from purchase and sale prices, without creating unnecessarily complex per-variant accounting.

- Store purchase and sale events in **one unified durable operations/transactions table**, with an explicit operation type (at minimum purchase/incoming receipt versus sale). Do not create separate purchase and sales tables.
- Each row represents an individual operation/event and preserves its date, product, quantity and per-unit price. Store the operation's total amount or derive it consistently from quantity × unit price. Keep the operation type explicit so purchases and sales are never confused.
- For a purchase/receipt, enter the actual purchase cost per unit when recording that incoming purchase. Save every purchase event separately; a later delivery at a different cost must not overwrite the earlier purchase price.
- For a sale, use the actual per-unit sale price from the saved order line. Do not introduce a fixed catalogue price.
- The average sale price shown in the product detail is the **all-time average per one unit**, recalculated and updated whenever another sale is recorded. It is not limited to the current order/receipt.
- The average purchase price is likewise the all-time average cost per one unit, recalculated from all recorded purchase events.
- Both averages must be **quantity-weighted**: total amount divided by total quantity. Do not take a simple average of event prices. Example: 10 units purchased at 100 UAH and 2 units at 150 UAH produce an average unit purchase cost of 108.33 UAH.
- Show sold/purchased quantities and the all-time average unit sale/purchase prices. An indicative unit margin can be calculated as average sale price minus average purchase price when both histories exist.
- If there is no relevant history, show the statistic as unavailable, not as a fabricated zero.
- This is a practical indicative gross-margin view, not net profit, tax reporting or formal accounting. Delivery, platform fees, packaging and other expenses are excluded unless separately modelled later.

### Product-level economics only

- All purchase, sales, cost and margin statistics are calculated for the **whole product only**.
- Do not split economic records, averages, totals or margin by colour, size or any other variant.
- Variants remain relevant only to physical stock and fulfilment. They do not create separate economic positions.
- Keep the economic UI simple: show total purchase spend, total sales revenue, quantities purchased/sold, average unit purchase cost, average unit sale price and an indicative gross margin/profit for the product.
- Do not add variant-level price flags, thresholds or configuration.

### Integrity and implementation safeguards

- Before implementation inspect the existing `inventory_movements`, order/order-line tables and `create_catalog_order` / stock RPCs.
- Choose one canonical path for creating each purchase or sale operation. An order line and the inventory movement caused by that same order must not become two sale rows.
- Likewise, receiving stock and recording its purchase cost must create one purchase operation, not duplicate records.
- Preserve atomic order creation and oversell protection.
- Cancellations, returns and corrections must be represented explicitly and linked to the original operation where possible. Do not silently erase history or count a cancelled order as a completed sale.
- Do not invent historical purchase costs or sale prices when backfilling existing records.
- Keep the economic operations ledger distinct in purpose from the inventory movement ledger, even though purchase/sale events may be linked to stock movements. Inventory movements track quantity changes; the unified operations table tracks quantity plus economic value.

### Acceptance checks

1. Each incoming purchase is saved as its own purchase operation with date, quantity and per-unit cost.
2. Each completed sale is recorded once with date, quantity and actual per-unit sale price.
3. All-time average purchase and sale prices are quantity-weighted and update after each new operation.
4. All economic totals, averages and margin are product-wide; no variant-level economic tracking exists.
5. The UI does not imply formal net profit or tax accounting.
6. Only one product overlay can be open; it sits above the catalogue, allows internal scrolling, and closing it restores the compact tile.
7. No Production resources or data are changed as part of this work.


## Future idea — attach a product to an active customer conversation (not MVP)

This is a later admin workflow, not an autonomous chatbot and not part of the current product-catalogue MVP.

- While handling a customer's conversation, the administrator can associate/attach a relevant existing product card with that conversation to keep the product context at hand.
- The administrator can open the attached product card during the conversation, quickly find factual product information (for example, size or material), copy the needed information and paste it into the chat manually.
- The feature should support a quick, low-friction workflow; it must not send messages automatically.
- The interface must be exceptionally simple and intuitive for non-technical administrators around 50 years old. Avoid dense controls, jargon, unnecessary steps and visual clutter.
- Exact conversation integration, available product fields, and interaction details are future design work. Do not implement until the current catalogue foundation is agreed and this workflow is discussed further.


## Confirmed navigation and workspace UX — 15 December 2026

- The active workspace (especially Products) should occupy the full available screen on phones and tablets.
- Do not keep a permanently visible left sidebar beside the product workspace. On a tablet this makes the product area unnecessarily narrow.
- Hide/collapse navigation by default. The administrator opens it with a compact menu control only when they need to switch sections.
- The navigation may open as a slide-out drawer/overlay or as a compact top menu. The exact presentation is not yet selected; test the simplest, clearest option. The requirement is that it does not permanently consume workspace width.
- Keep navigation minimal and intuitive. Show only sections that are currently usable; Instagram Chats/Direct is postponed until the Instagram integration stage.
- The intended users are non-technical administrators around 50 years old. Avoid jargon, dense navigation, unnecessary buttons and visual clutter.

## Product economics — simple product-wide view

The product economics view should remain product-wide, with no variant breakdown. It should make these figures easy to understand:
- total amount spent on purchasing this product across recorded purchases;
- total sales revenue across recorded sales;
- total quantities purchased and sold;
- average purchase cost per unit and average sale price per unit;
- indicative gross result/margin for the sold quantity, estimated using the product-wide weighted average purchase cost.

Keep the distinction clear: total historical purchase spend is not itself profit or cost of goods sold for the units already sold. The indicative gross result for sold units is estimated as sales revenue minus (quantity sold × weighted average purchase cost). It excludes delivery, packaging, fees and other expenses, and is not formal accounting or net profit.

## Product economics comparison and optional product-card detail — 15 December 2026

- Provide a central product-economics comparison view in the admin website. It must identify each product using its image and name; this is important for quick visual recognition and comparison across products.
- The view is cumulative/all-time by default and includes both cumulative quantities/spend/revenue and weighted averages:
  - total quantity purchased;
  - total historical purchase spend;
  - weighted-average purchase unit price;
  - total quantity sold;
  - total sales revenue;
  - weighted-average sale unit price;
  - indicative gross result based on sold quantity and product-wide weighted-average purchase cost.
- Keep product economics at product level, not split by colour/size.
- Do not add a separate stock/sold-quantity operational table. Live stock and in-transit quantities already belong in the product catalogue UI.
- From an individual product card, an optional action may open that product's economics details. This is secondary; the central comparison view is needed to compare multiple products at once.
- A separate presentation for gross profit, gross margin percentage and markup percentage may be prototyped for the administrators to review. These are different concepts; do not silently choose one as the final requested "profitability" metric.
- The website is the visual presentation. Whether product-economics records are stored in Supabase or Google Sheets remains an open technical decision pending a scoped comparison. Do not connect Sheets or migrate records merely because it is mentioned.
