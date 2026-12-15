# Mobile catalogue and internal order-card workflow

**Status:** confirmed direction / design requirements; implementation pending  
**Date:** 14 December 2026  
**Scope:** private mobile-first admin, Preview and `feature/admin-foundation` only.

## Core terminology

- The record is an **internal order card** (`карточка заказа`).
- It is not a customer-facing checkout, shopping cart, customer account, CRM record or Instagram integration.
- Do not label the workflow "My Cart" or imply that a customer is placing an order.
- A draft selection of products is only a temporary composition step used by the administrator to create the internal order card.

## Mobile-first navigation and layout

- Design for phone use first, including large phone screens; desktop sidebar navigation is not the assumed default.
- Navigation placement is not decided. Explore top navigation, bottom navigation or a compact hybrid during visual design.
- Previous text mockups were explanatory wireframes only, not approved visual design.
- Keep screens compact and avoid button clutter. Details should be progressively disclosed rather than showing every capability at once.

## Catalogue as stock view and order-card builder

- The product catalogue is also the place where the administrator checks stock and selects items for an internal order card.
- Opening a product and selecting a colour must immediately show the stock information for that selected colour.
- Where applicable, show physical stock and separate quantities in transit to each named recipient. The recipient labels must be configurable/displayed using the managers' actual names; do not hardcode "mother" and "aunt" in the user interface.
- If the selected colour has sizes, show sizes nested under that colour, with stock/in-transit quantities at the applicable size level. Do not create flat colour-size combinations.
- Size-only products show sizes; colour-only products show colours; products without variants show product-level stock.
- From this same product/variant view, the administrator can add the selected product/variant and quantity to the current order-card draft. Do not require a separate cart page or separate workflow.
- Adding to a draft does not itself decrement physical stock.
- The compact product row/card should surface a concise stock summary, distinguishing physical stock, quantities currently allocated to active order cards ("in processing"), and quantities in transit to each recipient. Do not merge these into one number.
- The exact stock commitment/decrement point is not finalised. Until it is, show active-order quantities separately and do not silently subtract them from physical stock. Make practically available stock understandable.
- In the compact product row, allow quick colour selection and, where relevant, size selection while keeping key stock information visible. Opening a product expands its full product card inline on the same screen; it is not a separate route/page.
- The expanded product card is where full product information/editing, variant management, stock receiving/adjustments and adding the selected variant to an order-card draft are available.
- Receiving stock should be possible directly from the expanded product card: choose the configured recipient and enter the arrived quantity. Confirm before committing stock changes. Manual stock corrections/adjustments also require a clear confirmation prompt to reduce accidental taps.

## Product information and optional capabilities

- Product catalogue prices are not maintained. There is no fixed catalogue price because selling prices vary by sales channel (e.g. Instagram and OLX) and transaction.
- Every order-card line has its own manually entered **sale price**. The price is entered while composing the order card, not copied from a catalogue price.
- The order card may contain multiple different products/variants, each with quantity and its own sale price.
- Preserve the ability to add hierarchical variants: colour is the parent grouping; sizes, if present, belong under their colour and may differ by colour. Colour-only and size-only products are also supported.
- Preserve the ability to save optional product facts such as material, contents/package contents, dimensions and other characteristics.
- Product facts are optional and should be tucked into a quiet secondary/details area. They must not create a crowded form or a wall of buttons.
- Manual entry of product facts should remain possible now. Future AI extraction from screenshots may be added later; do not make it a prerequisite for creating or editing a product.

## Creating an internal order card

1. Administrator browses the catalogue.
2. Administrator selects a product and, where applicable, colour and nested size.
3. The selected variant's physical and in-transit stock is visible in the same view.
4. Administrator adds the selected item to the current draft, then repeats for other products.
5. For each order-card line, administrator enters quantity and the sale price for this particular sale.
6. The system calculates the order-card total from its line items. There is no catalogue price.
7. Administrator enters the received prepayment, if any; remaining amount is calculated from the card total.
8. Administrator creates/saves the internal order card.

Do not add mandatory customer name, Instagram handle, email, phone, address, customer record or carrier tracking number without a separately confirmed business need. Any such details remain open and optional, not assumed.

## Order-card list and expansion

- Show compact order-card summaries in a mobile-friendly list.
- Summary should provide enough operational context at a glance, such as card number, creation date, number of line items, total and current fulfilment state. Do not overload the compact row with every field.
- The inline expand/collapse interaction described for product cards applies to catalogue product cards. Do not confuse it with the order-card presentation; order-card detail interaction can be designed separately and kept simple.
- Expanded order-card details show line items, selected variants, quantities, each line's sale price, total, prepayment, remaining amount and optional notes.
- Search and identifying fields are not finalised. Do not assume Instagram-handle search or customer-based search. Evaluate practical filters such as card number, date, product and (if later added) carrier tracking number after observing the real workflow.

## Card lifecycle and finance relationship

- A saved card is an internal record, not proof that the customer paid the full amount.
- The agreed daily finance method records the **full sale amount as income on the card creation date**, even when only a partial prepayment was actually received.
- If the customer refuses the parcel, record the **unpaid remainder** as a return on the refusal date; the prepayment is retained and is not included in that return under the described example.
- Actual return-delivery cost is recorded on the refusal date as an "Other expenses" entry, using the amount actually paid.
- If the customer receives the parcel, the card is marked delivered/closed; no second income entry is created merely because delivery was confirmed.
- The card should leave the active list when resolved, while its historical record and daily financial entries remain available.
- Exact status wording and the precise action timing should be refined in the prototype. Do not introduce bank-reconciliation or tax-accounting concepts.
- Do not automatically infer stock restoration, refund, prepayment forfeiture or other financial effects beyond the rules explicitly described above.

## Visual design acceptance principles

- Phone-first, touch-friendly, compact and calm.
- Catalogue stock information and add-to-order action coexist in the selected product/variant view.
- No separate customer-facing cart.
- No fixed catalogue prices.
- No mandatory customer profile fields.
- Optional facts and advanced variant editing are discoverable but visually unobtrusive.
- Product cards expand inline on the catalogue screen; compact product rows retain a useful stock summary and quick variant selection.
- Resolved order cards are deleted, not archived. Daily financial entries remain independently.
- The final visual design is not approved by the textual examples in discussion; it needs a dedicated mobile UI design pass.

---

## Visual catalogue and explicit product view/edit modes — 15 December 2026

This is the latest confirmed UX direction and takes precedence over earlier wording that described the catalogue as compact rows with inline quick selectors.

### Catalogue browsing

- The catalogue must be a **visual grid of product cards**, not a spreadsheet-like list or table. The grid adapts to available screen width while remaining comfortable to use on a phone.
- Each compact card should look and behave like a familiar online-shop product tile: product photo (when available), product name and concise product information. It is an internal admin catalogue, not a public storefront.
- Do not show aggregate dashboard counters such as total published products or total in-stock products. They are misleading because stock/availability can differ by colour and size within one product and do not help the administrator's main task.
- Do not show publication-state concepts such as "published products" in this internal catalogue. There is no public product publication workflow here.
- Do not crowd the grid tile with inventory operation buttons, variant editors, technical labels or the full product form.

### Opening a product

- Tapping a product tile opens an easy-to-read **product detail view** (expanded inline on the same catalogue screen, unless a later design decision establishes a better equivalent).
- The initial detail view is a **read/view mode**, designed for quickly understanding the product as a shopper would: photo, name, description/characteristics, price if the relevant workflow has one, and clearly organised variants.
- Show availability/stock only at the applicable product, colour or nested size level. Do not replace this with a misleading product-wide "in stock" status.
- The view mode must not expose the entire editable product form by default.

### Explicit editing

- Editing is a separate, deliberate action, such as an **Edit** button.
- Only after the administrator chooses Edit should editable fields and save/cancel controls appear.
- Ordinary viewing and selecting a product must never activate edit mode or display a wall of inputs.
- Destructive or stock-changing actions must be visually distinct from normal viewing and require confirmation where accidental taps could cause a change.
- Returning from edit mode should return to the read-only product detail view.

### Remove from the current catalogue UI

- Remove aggregate counts/summary tiles that do not support a concrete task (for example, total published products and total products in stock).
- Remove development/test-oriented headings and explanatory copy from the normal administrator-facing catalogue once the test phase is complete.
- Keep stock controls and order-card actions within the relevant product/variant context, revealed when needed rather than displayed on every grid tile.

### Acceptance test

1. Administrator sees a visual product grid, not a spreadsheet/list interface.
2. Administrator taps a tile and gets a clean, readable product detail view.
3. No editable form is visible until Edit is deliberately selected.
4. Administrator can inspect colour/size-specific stock without a misleading aggregate availability label.
5. Grid tiles and detail view contain no irrelevant publication totals or global in-stock counts.


## Preview UI implementation checkpoint — 15 December 2026

The first visual catalogue pass is now implemented on `feature/admin-foundation` (build/runtime verification pending):

- The main route now uses a responsive visual product-card grid rather than the previous row/list layout.
- Opening a tile shows a read-only product detail sheet. The edit form is reached only through the explicit `Редагувати` action.
- The detail view shows colour options immediately. Selecting a colour updates its size options in place; there is no dropdown step. Size-only and no-variant products remain supported.
- Catalogue tiles do not show catalogue prices, publication states or aggregate dashboard counters.
- The order composition sheet can be opened from the selected product. Each order line has its own sale price and quantity; prepayment and remainder are calculated. The existing atomic order API is retained.
- The add/edit form retains manual hierarchical variant editing and the supplier screenshot-analysis workflow.
- Product image URL saving is connected to the primary product image record.

### Explicitly not yet complete

- The current database stores one aggregate `expected_quantity` per product/colour/size. It does not yet store incoming quantities separately for each named recipient. The new detail view therefore labels this aggregate honestly as `Очікується` and does not pretend it is the requested recipient split. A recipient-aware incoming-stock model and UI remain required.
- Active-order quantities ("в обробці") are not yet calculated and shown separately on the tile. Do not interpret physical stock as fully available for new orders.
- The saved-order list/detail lifecycle and the Direct-linked order-creation overlay are not implemented in this UI pass. The catalogue order creation path remains available; the Direct flow must use the same order system when implemented.
- Receipt controls currently need a follow-up to ensure a received quantity is transferred from the selected recipient's incoming balance into physical stock, rather than merely increasing physical stock.
- No authenticated visual/browser session has been used to claim that the mobile interface has been visually tested. Vercel Preview build status is being checked separately.

This checkpoint supersedes the previous main-page row-list/editor-first UI, but does not mark the remaining inventory-recipient and order-management requirements as complete.


## Continuation checkpoint — 15 December 2026, 12:24 UTC

### User feedback: visual direction is not approved

The user explicitly said the current interface still does not match the visual simplicity they want. The visual grid and product-detail sheet are an implementation attempt, **not an approved design**. Do not treat the current layout, colours, cards, sheet, labels, density or navigation as final. Do not keep adding controls to this design merely to make it feel complete.

When the user returns, resume by discussing/observing the desired simplest possible interaction before making another visual redesign. Do not ask the user to explain everything in technical design language. Use a small concrete comparison or one screen at a time only if needed. Keep the user's requirement central: an extremely simple private admin app, not a feature-rich dashboard or storefront.

### Verified Preview deployment

- Branch: `feature/admin-foundation`
- Latest commit at this checkpoint: `9fbea7af1e577020fec9c1d508062d3aebca1fbf`
- Preview deployment: `https://instabot-2lj58kmlr-mad-project.vercel.app`
- Branch alias: `https://instabot-git-feature-admin-foundation-mad-project.vercel.app`
- Vercel deployment ID: `dpl_8fhtM7qLYP1fWmPVMtrHJDqNVv3u`
- Status: **READY**
- Build log confirms successful Next.js compilation, type/lint validation, static page generation and route output.
- Build emitted a non-blocking warning that the lockfile is missing SWC dependencies. No build failure was reported.
- This verifies the build/deployment only. It does not verify authenticated runtime behaviour, real data mutations or mobile visual acceptance.

### Important implementation gaps to preserve

1. Catalogue product price is still present in the underlying product API/form even though the confirmed requirement is no fixed catalogue price. Sale price belongs only to each order-card line. Review and remove the catalogue-price dependency safely without damaging existing data.
2. Expected stock is currently aggregate only, not separated by the two named recipients.
3. Active-order quantities are not yet surfaced separately from physical stock.
4. Saved order-card list/detail and lifecycle are not implemented in the new workspace.
5. Receiving stock is not yet a recipient-specific transfer from incoming to physical stock.
6. The current order creation API path must be checked against the atomic stock protection requirement; do not weaken its transaction/oversell safeguards.
7. The screenshot analysis UI and supplier/source fields are not evidence that the full product import workflow has been tested.

### Safe continuation rules

- Continue only on `feature/admin-foundation` and Preview.
- Do not touch Production, MadStore, or use TinyFish.
- Preserve existing database/auth/order/inventory foundations; no rewrite from scratch.
- Do not ask the user to test until relevant flows have been checked and the visual direction has been agreed.
- At the next session, first read this checkpoint and the current code/status. The next priority is to understand the desired simple visual interaction, not to add more UI features.
