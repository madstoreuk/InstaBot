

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


## 14. Fayniy Admin brand header, add-on-demand variants, and two-account ownership — 17 December 2026

### Brand header direction
- Keep the current page colours.
- Give **Fayniy Admin** its own full-width header band at the top of the workspace, across phone/tablet/desktop.
- Use a harmonising soft pastel pink, rounded corners and a gentle shadow; keep the text simply “Fayniy Admin”.
- No subtitle and no “Панель адміністрування”.
- This is a shared app-shell requirement for Products, Orders and the other existing sections, not an isolated page style.

### Product variant creation interaction
- Start with add actions only: **“Додати колір”** and **“Додати розмір”**. Do not render blank selectors/rows before the user chooses to add them.
- “Додати колір” creates a colour group and then reveals its compact square-tile palette. Each colour group contains its own sizes.
- “Додати розмір” with no colour groups creates a size-only structure; it must not force a colour selection.
- Multiple colour groups and multiple sizes must be supported. No fake “без кольору” palette choice.
- The selected colour must be visually clear and its name understandable. Reconcile this UX with existing variant records/IDs; no destructive recreation.

### Two separate administrator accounts and permissions
- The system has one shared shop catalogue, but two distinct administrator accounts.
- Some actions/data are shared; some actions are restricted to the account that owns/manages the relevant stock location/resource.
- Initial product setup may let the creating administrator enter both locations' known opening balances. This does not grant unrestricted rights to perform later location-owned operations.
- Confirming goods received and moving quantity from in-transit to physical stock is restricted to the account associated with that destination location. Backend enforcement is required, not just hiding UI controls.
- Keep both location balances visible in the shared product card; keep physical and in-transit amounts separate and calculate combined totals.
- Record the acting account, timestamp, location, product/variant and quantity for stock receipt/movement audit.
- Do not guess the full permission matrix. Design and document shared versus account-restricted actions before implementation. Receipt ownership is confirmed.
- Order fulfilment must eventually identify the responsible stock location/account. Do not silently allocate deductions to either account or invent FIFO; define the assignment rule before implementing stock deductions.

### Implementation gate
These requirements must be reconciled with authentication, database schema, APIs/RPCs, inventory movements and order workflow as one coherent design. No cosmetic four-field stock form or frontend-only permission checks. Preserve existing IDs/history. No implementation or Preview deployment is implied by this documentation update alone.


## Latest correction — colour variants require at least two colours (17 December 2026)

This is the current authoritative rule and supersedes earlier text in this report that allowed a single colour group.

- Ordinary product: no colour group. If the item has one actual colour, do not model it as a colour variant and do not show a colour selector/swatches. Add product-level sizes only if needed.
- Size-only product: no colours; sizes are attached directly to the product.
- Multi-colour product: selecting “Додати колір” means there are at least two colour options. Colour-variant mode requires at least two assigned palette colours before saving.
- A one-colour colour-group structure is invalid. If deleting a colour leaves one group, require adding another or exit colour-variant mode and safely return to an ordinary product structure.
- In multi-colour mode, sizes belong inside each colour group. In ordinary/size-only mode, sizes belong at product level. Never mix the two.
- Keep this variant logic separate from the pastel full-width Fayniy Admin header and separate from the two-location stock/permission model.

The detailed source of truth is docs/requirements/CATALOGUE_UX_AND_STOCK_CLARIFICATIONS_2026-12-17.md.
