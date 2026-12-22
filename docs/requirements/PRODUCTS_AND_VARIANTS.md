<!-- Moved into the section requirements folder on 8 December 2026. This document is a working requirements record; confirm current status before implementation. -->

# Product import, manual pricing and selectable variants

**Status:** requirements captured on 8 December 2026. This document records the confirmed direction and a proposed implementation model. It does not authorize public Shop publication or any MadStore changes.



### Additional product photos — confirmed 22 December 2026

- Keep one required primary photo for an uncoloured product, or one required primary photo per colour when colours exist.
- In addition, provide a separate optional **Дополнительні фото** section in the product create/edit form. Add each item with a plus control (`＋ Додати фото`), using the same repeatable-row interaction as product characteristics. Each row is a photo URL for now; do not assume or implement file upload.
- Additional photos are independent of the primary product/colour photo. They are intended as reference photos administrators can show when customers ask for another view or detail.
- Show them only inside the expanded product card in a compact horizontal slider. Never show them on catalogue tiles and do not combine them with the primary-photo display.
## Confirmed by user

- InstaBot must not calculate a selling price using a multiplier or other automatic pricing formula.
- The manager/shop owner enters the final selling price manually.
- Supplier price may be extracted for reference, but it must not be converted automatically into a selling price or treated as the approved customer price.
- Suppliers may offer many colours, sizes, models or other option values, but the shop does not necessarily sell every value.
- The manager must be able to choose which option values and which actual combinations the shop will offer, conveniently in the admin interface.
- The product assortment is mixed (different toys, sometimes pyjamas and other products), so option names cannot be hard-coded to only Color and Size.

## Proposed product preparation flow

1. Manager submits one supplier product URL.
2. Import stage extracts the supplier's page data, images/video, option groups/values, and real supplier SKU/combination data where available.
3. Imported information is shown as a **draft proposal**, not published product data.
4. Manager chooses which option groups and values the shop will offer.
5. The UI presents only combinations supported by the supplier data where that data exists. The manager can disable unwanted combinations individually. If the source only provides independent option lists and no reliable combination matrix, the UI must clearly label combinations as inferred/potential and require manager review before they become sellable.
6. Manager enters the final selling price manually. A single product price can be used by default; an individual combination may have its own manually entered price only when needed.
7. Manager reviews product copy, photos, selected options, prices and availability, then explicitly saves the product as a draft. Saving never publishes an Instagram Shop or sends customer messages.

## Admin interaction proposal

### Option selection
- Show each extracted option group as a section, e.g. Колір, Розмір, Модель, Комплектація, or another supplier-provided label.
- Each value has a clear include/exclude control. Start with all source values unselected or visibly marked as suggestions; the manager deliberately selects the values the shop will sell.
- Provide simple group-level actions such as Обрати всі / Зняти всі, while preserving the ability to choose individual values.
- Do not force the manager to create every theoretical Cartesian combination.
- Show actual supplier combinations as rows with their option values, source SKU/reference if available, source price (reference only), and a manager-controlled Продавати toggle.
- The manager can exclude a colour/model/size or one specific combination without deleting the supplier's original source data.
- If a supplier has no combination-level stock or SKU data, do not fabricate it. Allow the manager to define only the combinations they confirm.

### Manual pricing
- Product selling price is entered by the manager; no multiplier, rounding formula, automatic markup, or currency conversion.
- All customer-facing selling prices are entered in Ukrainian hryvnia (UAH, ₴). No GBP fields or automatic currency conversion.
- Existing product-level price remains the default selling price.
- Optional combination-level selling price override is manually entered in UAH and is blank unless the manager needs a different price for that combination.
- Extracted supplier price and currency are kept separately as source/reference data and are never shown to customers as the shop's price.
- No automatic sale/discount price generation.

### Availability and stock editing
- Availability and stock must be editable in the product editor, not left for a later separate workflow.
- Product-level availability remains manager-controlled for products without variants.
- Every selected sellable combination has its own manager-editable availability and stock quantity.
- A combination with quantity 0 remains in the product data and is shown as out of stock; do not delete or silently hide it.
- The manager can change a combination from out of stock to available by editing its quantity/status.
- Do not automatically decrement stock in the first version unless a later order workflow explicitly implements and verifies it. Do not assume supplier availability equals the shop's stock.
- If the shop does not track an exact quantity for an item, allow a simple in-stock / out-of-stock state rather than forcing a fabricated number.

## Proposed data model direction (not yet implemented)

The current database has products.price and a simple product_variants table with one label/value row and optional price_override. That shape is not sufficient to represent an explicit multi-axis combination matrix cleanly.

A normalized extension should distinguish:
- **Imported source data:** raw/extracted supplier option groups, values, SKU/combination records, source prices/currency and diagnostics. Preserve what the parser found, including values the shop does not sell.
- **Shop option groups and values:** the subset the manager elects to offer.
- **Shop combinations:** explicit sellable combinations, each linking to the selected option values that form it; each has its own enabled/availability state and optional manually entered price override.

The exact table names, migration plan and compatibility path for existing product_variants references must be designed after reviewing the current database schema, RLS policies and migration history. Do not drop or repurpose the existing table blindly.

## Guardrails

- Category-neutral: no fixed Color/Size-only schema.
- No automatic selling-price formula.
- Never silently turn supplier options into active shop variants.
- Never invent combinations, source prices, stock, dimensions, materials or other product facts.
- Preserve source values for audit/review; manager choices are separate from parser findings.
- Keep InstaBot independent from MadStore's database, UK/GBP assumptions, code deployment and Make scenario.
- Keep customer-facing Shop products unpublished until the owner explicitly approves launch.

## Next implementation slice

1. Review the existing InstaBot product schema, RLS and migration history.
2. Design a backward-compatible schema extension for option groups, option values and explicit combinations.
3. Build the mobile-first product editor selection experience against that model.
4. Add the supplier URL import pipeline with Ukraine as the target destination, preserving source locale/currency and reporting redirects or missing data.
5. Test a real supplier product with non-rectangular / partially selected variants before declaring the import flow ready.


## Database review findings — 8 December 2026

Read-only inspection of the InstaBot Supabase project confirmed:
- products.price is required and has a non-negative check; it is suitable as the manager-entered default selling price.
- product_variants currently stores one label/value per row and optional price_override. It cannot by itself encode which multiple option values form one exact combination.
- product_images and product_variants reference products.id. Existing order_items also references products, so preserve current product IDs and relationships.
- The relevant product tables have RLS enabled, but the read-only inspection returned no policies for products, product_variants or product_images. Do not expose direct browser access or add public policies as a shortcut. Keep privileged access server-side and design authenticated manager authorization/RLS deliberately before enabling product editing.
- The live database has the product/order/restock tables, while the migration history visible through Supabase lists only the two 3 December restock/conversation migrations. The origin of the pre-existing product schema is not represented in the listed migration history. Reconcile schema provenance before applying migrations; do not assume a clean migration baseline.
- No schema, policy, table or data was changed during this inspection.

This confirms that the next change should be a backward-compatible schema design plus a proper migration baseline review, not an immediate destructive rewrite of product_variants.


## Additional confirmed corrections — 8 December 2026

### Currency
- The shop's selling currency is Ukrainian hryvnia (UAH, ₴), not GBP.
- The manager enters all final selling prices manually in UAH. No automatic pricing formula, markup, rounding or currency conversion.
- Supplier source prices may be preserved separately with their original currency/context for reference only.

### Stock and availability in the editor
- The product editor must include stock/availability controls as part of the same variant editing experience.
- For each selected combination, the manager can set its own quantity and/or a simple in-stock/out-of-stock state.
- Quantity 0 means out of stock, but the combination remains saved and can be re-enabled by editing its stock.
- For products without variants, provide product-level stock/availability controls.
- Supplier stock must not overwrite shop stock. Automatic stock decrement is not part of the first implementation slice unless separately approved and tied to verified order events.

### Parser cost and approach
- Do not make the paid MadStore Make.com/Scrape.ly pipeline a prerequisite for InstaBot.
- Do not rebuild the same paid dependency under a different name.
- Investigate a low-cost, preferably free-first assisted import approach before choosing a provider:
  1. Fetch the supplier URL server-side and inspect page metadata, embedded structured data and available page text where legally and technically accessible.
  2. Extract image/video URLs and option/SKU data when present in the page response.
  3. Use lightweight parsing and normalization for common fields; preserve raw source data and report missing/uncertain fields.
  4. Consider optional image text/visual analysis only if it materially reduces manual work and its actual API cost/free quota is known. Do not assume paid Gemini or another AI API is free.
  5. Provide a practical review/edit form so the manager only fills missing or uncertain fields instead of retyping everything.
- Investigate AliExpress region/language handling separately: Ukraine destination, source locale (Russian/Ukrainian to be confirmed), original URL preservation, and price currency/context. The user's UK browser redirect must not set the shop's market.
- Compare realistic access, reliability, maintenance burden and cost of direct page parsing versus any third-party service. Do not bypass login, CAPTCHA, DRM, anti-bot controls or other access restrictions. If page extraction is blocked or incomplete, return a clear diagnostic and allow assisted manual completion.
- No parser provider, paid plan, Make scenario or API subscription is approved yet.

### Status
- UAH selling prices: **Confirmed by user**.
- Per-combination stock/availability editable in product editor: **Confirmed by user**.
- Avoid making paid MadStore parser pipeline mandatory: **Confirmed direction from user**.
- Specific free/low-cost extraction technology: **To investigate; not selected**.


## Additional source platforms — 8 December 2026

### Confirmed by user
- The shop sources products not only from AliExpress but also from Temu.
- The import capability must therefore not be designed as AliExpress-only.

### Product-source design
- The manager should be able to submit a product URL and the system should identify the source platform where possible.
- Use source-specific import adapters behind one common, category-neutral product draft format. Initial source candidates include AliExpress and Temu; keep the design extensible for additional supplier websites.
- The shared draft format should cover title, source description/text, image/video references, general attributes, option groups/values, actual combinations/SKU data when legitimately and reliably available, source price with original currency/context, original URL, resolved URL and extraction diagnostics.
- Do not assume the same extraction method, page structure, locale controls or available fields work on both platforms.
- Do not invent missing fields or combinations. The manager reviews and completes only what could not be extracted.
- Store manager-approved Ukrainian product copy, UAH selling price, selected sellable combinations and shop stock separately from supplier-source data.

### Terms and access constraints to investigate
- Temu's published Terms of Use include restrictions on automated access/crawling/scraping and on commercial use of information/content from its services without permission. The exact applicable terms depend on the relevant market/entity and must be reviewed before implementing any automated Temu extraction.
- Do not build a Temu adapter that bypasses access controls, anti-bot systems, login, CAPTCHA or other technical restrictions, or that violates applicable platform terms.
- Investigate whether Temu offers an expressly permitted affiliate, seller, partner, export or other product-data route suitable for this use. If no permitted automated route exists, use a user-assisted import path (e.g. URL plus manager-provided product details/media or a permitted export) rather than pretending direct scraping is approved.
- AliExpress and Temu must be evaluated separately for access permission, technical feasibility, region/language handling, reliability, maintenance and cost.

### Status
- AliExpress and Temu as product sources: **Confirmed by user**.
- One universal product draft format with separate source-specific adapters: **Assistant technical proposal**.
- Automated Temu extraction: **Not approved / legal and platform-terms feasibility to investigate first**.


---

## Product list, expanded product card and stock tracking — discussion started 8 December 2026

**Status:** Discussing. This section records the user's direction for the Products area only. Orders and sales workflows are explicitly out of scope here.

### Confirmed by user in this discussion

#### Product list and card interaction
- Products is one section within the internal web admin application.
- The Products list has an obvious **Add product** action.
- After a product is added, it appears in the list as a product card.
- The card shows the current physical stock quantity.
- Selecting a card expands its details inline within the admin interface; it does not navigate to a separate public product page.
- The expanded card contains the product's full information, organised into blocks. The exact block structure remains to be discussed.
- Relevant text blocks (for example, characteristics) have their own Copy action, so the manager can copy only that block without selecting text manually on a phone.
- The interface must be mobile-first and touch-friendly.
- The expanded card has a Delete action with a confirmation prompt. Whether used products should be archived rather than permanently deleted remains undecided.

#### Product availability and supplier stock expected
- The product record/card shows the current physical stock.
- The product editor/card allows the manager to record quantity ordered from a supplier but not yet received (example: 2 physically available, 15 expected).
- Expected quantity is separate from physical stock and must not be presented as available stock.
- When the delivery arrives, the manager records receipt so the quantity becomes physical stock.
- The product area needs a simple way to mark a product unavailable / out of stock.

### Assistant proposals — not approved

- Consider an optional stock movement history later, but it is **not currently a confirmed requirement**. The user asked whether it is necessary; no decision has been made.
- Consider archive instead of permanent deletion for products already used elsewhere, to preserve historical references. The deletion/archive rule remains open.
- Keep the admin database as the source of truth. If spreadsheet output is needed later, consider exports rather than two independently editable stock lists. No Google Sheets integration is approved.

### Explicit boundary: Products versus Orders

The Products section is limited to creating and maintaining product information, availability, physical stock and expected supplier quantities.

The following belong to the separate **Orders** section and must not be specified or implemented as part of Products:
- receiving or accepting customer orders;
- recording sales;
- decreasing stock because an order was sold;
- reserving stock for orders;
- cancellations, returns and order-related stock reversals;
- order-linked accounting.

The point at which an order changes stock, if and when that workflow is designed, belongs in the Orders requirements. Reserved stock and pre-orders are not part of the current Products scope.

### Open questions for the Products discussion

- What exact blocks should appear in the expanded product card, and in what order?
- Which fields are mandatory when adding a product, and which can be completed later?
- Should expected stock be a simple quantity, or should the manager be able to record separate incoming supplier deliveries?
- What should Delete do for a product already referenced elsewhere: permanent deletion, archive, or a context-dependent rule?
- Is stock movement history worth adding, or is a simpler current-quantity plus expected-quantity model sufficient?

### Scope reminder

This section does not define order handling, sales, accounting, Instagram comment automation, notifications, OLX or customer-facing pre-orders. Those topics must be discussed separately and added to their own documents only when appropriate.


## Clarification — internal visual product register, multiple supplier offers (8 December 2026)

This clarification supersedes any wording above that could imply a customer-facing catalogue, online shop publication, or an AI-generated import workflow.

### Confirmed by user
- The Products area is an **internal visual product register inside the admin**, intended to replace the practical role of an Excel product/stock table. Product cards are for the managers' own reference and organisation; they are not public product pages.
- There is no product publication or customer-facing visibility status in this Products workflow. The earlier use of the word “draft” was misleading: saving a product simply means saving its internal admin record. It does not publish anything anywhere.
- One shop product may have **multiple supplier/seller links**, including different AliExpress and Temu sellers. Managers compare offers, inspect sellers and look for promotions/temporary deals. Multiple links are reference options for the same product, not an instruction to purchase from every seller.
- The internal product record is also a source of prepared information for later social-media content. Managers may copy the product name, selling price, variants, description and characteristics from the admin when preparing TikTok or Instagram posts/videos.
- Final shop selling price is entered manually in UAH. Product options/variants are recorded when applicable. Physical stock and expected incoming quantity remain separate.
- No AI service or AI-generated product copy is currently wanted as a requirement. Managers may write or edit descriptions themselves. Do not add AI as an assumed part of product creation.

### Product record implications
- Support a repeatable list of supplier offers/links under one internal product, with enough context to distinguish seller/source and compare the offers. Exact fields (e.g. seller name, observed supplier price, promotion note, checked date) remain to be discussed.
- Preserve the distinction between supplier reference information and the shop's own manually managed selling price, product details and stock.
- Product copy blocks should be easy to copy individually on a phone for use outside the admin.
- Product cards and their expanded details remain internal admin UI only.

### Terminology correction
Use “saved product record” or “internal product card”. Do not use “Draft” to imply publication state, and do not describe a publish/unpublish action for these internal cards.


### Further clarification — supplier links only (8 December 2026)
- A product may have multiple saved supplier URLs, simply listed under that product.
- Do not add seller-rating fields, verification labels, promotion/discount status, notes, reminders, last-checked metadata or other supplier-evaluation features. Managers will open the saved links and inspect offers themselves.
- The requirement is only to keep the URLs conveniently available on the internal product card.


## Lightweight visual supplier-page parser — latest discussion, 8 December 2026

**Status: investigation proposal; not yet an approved implementation requirement.**

The user wants the next discussion to start by thinking through a small visual parser for AliExpress, rather than adopting a large scraper/parser pipeline.

Initial intended direction:
- The input is one product URL.
- Investigate opening/rendering the visible product page in the **UK AliExpress storefront/market**, regardless of whether the administrator is physically in Ukraine. Do not let the administrator's physical location silently determine the target market.
- Inspect the page visually and read visible text/images, including AliExpress-generated product content only where it is actually displayed and accessible.
- Extract useful product information for the internal product record. Price, discounts and other commercial data are explicitly not the purpose of this lightweight parser.
- Translate the collected information into Ukrainian.
- Product variants/options are to be added manually by the administrator. Automatic option/variant extraction is not a requirement for this lightweight parser.
- Preserve the original URL and make extracted information reviewable before it is saved to the product record.
- Do not bypass login, CAPTCHA, anti-bot controls or other technical restrictions. If the page cannot be accessed through an allowed route, report the limitation and leave a manual fallback.

Feasibility questions for the investigation:
- Can the tool consistently request/render the UK market when the administrator is in Ukraine?
- How do cookies, account state, delivery destination, language and regional redirects affect the rendered page?
- Can a lightweight browser-rendered page plus visual/text analysis provide enough useful information without a full scraping pipeline?
- What is the simplest permitted and maintainable technical approach, and what are its real operating costs?

This proposal supersedes earlier parser discussion that assumed extraction of all supplier prices/options or a Ukraine-market target for this specific lightweight visual-parser idea. It does not change the separate requirement that AliExpress, Temu and other sources may be supplier links. Temu feasibility remains a separate investigation.

### Manual variants — latest clarification
For the current Products workflow, the administrator will add product variants/options manually. Do not make automatic variant extraction or combination-matrix parsing a prerequisite for the first Products implementation. The exact variant editor fields and layout remain to be discussed.

## Confirmed variant hierarchy — 9 December 2026

**Status: confirmed mandatory requirement.** This section supersedes any earlier proposal in this document that describes a flat list of every option combination or requires the manager to manage a Cartesian combination matrix.

### Required structure
- Product variants must be represented hierarchically, not as a flat list of every possible combination.
- **Colour is the primary selector and grouping level.** Each colour has its own distinct block/section in the product editor.
- **Size is a secondary, nested selector inside its relevant colour block**, and is added only when that product/colour has sizes.
- Different colours of the same product may have different available size sets. Do not assume every size exists for every colour and do not generate missing colour-size pairs.
- If a product has colours but no sizes, show colour blocks only; do not create an empty size selector.
- If a product has sizes but no colours, show a standalone size selector/group without a colour level.
- If a product has neither, use product-level price and stock/availability controls.
- Stock/availability belongs to the lowest actual level that exists: the colour block when there are no sizes, or the specific size nested within a colour when sizes exist; for size-only products, the size itself.
- Price may be set at product level by default and overridden manually at the actual variant level when needed. Do not create artificial combination records merely to hold a default price.
- Do not create a separate card, block or user-facing row for each theoretical colour × size combination. The interface must visually group sizes inside their colour.
- Variants are entered manually by the manager. The lightweight supplier-page parser does not create variant groups or combinations.

### Examples / acceptance criteria
- A product with three colours and different size availability is displayed as three colour blocks; each block contains only the sizes that actually exist for that colour.
- A product with colours only displays colour blocks and their stock, without size controls.
- A product with sizes only displays a single size group, without colour controls.
- A colour-size combination that does not exist is never generated or shown as an available option.
- Database design, product create/edit UI and stock display must all preserve this hierarchy; do not flatten it during storage or rendering.


## Product information capture — purpose of supplier-page assistance (9 December 2026)

### Confirmed user intent
The purpose of supplier-page parsing/assisted import is not merely to make the product card look complete. It is to stop managers from having to reopen AliExpress or another supplier page later whenever someone asks for a product characteristic. Product facts must be captured and saved in the internal product record at the time the product is first added, so the team can answer questions from the saved record rather than searching the supplier site again.

### Required behaviour
- Treat supplier-page assistance as a way to capture useful product information at intake and retain it in the product record.
- Prioritise the product's AI-generated supplier/platform overview when it is visibly available, plus relevant visible product text and product images that help establish characteristics.
- Pass both text and images/visual material to the selected AI model for analysis where supported; do not assume text alone is sufficient.
- Prepare structured Ukrainian product information (description, characteristics and useful product details) and save it for later reference, subject to manager review.
- Preserve uncertainty: do not turn unsupported supplier claims into confirmed facts. Mark missing, ambiguous or contradictory characteristics rather than inventing answers.
- The saved product record must be the team's reference point. Managers should not need to revisit AliExpress just to answer routine questions about a product.
- Do not collect supplier prices, discounts, coupons, sold counts or tax details as part of this information-capture goal. Shop selling prices remain manually entered in UAH.
- Product variants remain manually entered using the approved hierarchical colour/size structure; supplier parsing must not generate a flat combination matrix.

### Implementation status
The need to capture and retain product information at intake is confirmed. The exact provider/technical route (Make, cloud browser, third-party parser and AI model), cost and feasibility are not yet selected. Do not treat the absence of an approved provider as a reason to discard the requirement or to force managers back into repeated manual supplier searches.


## Product-image text and visual information extraction (9 December 2026)

Supplier-assisted product information capture must analyse product images as information sources, not merely as illustrations. The system should inspect all relevant available product images, including secondary images and infographics, and extract readable text/numbers from them (OCR/vision), such as product dimensions, size charts, measurements, material labels, package contents, feature callouts and usage instructions. Important facts may appear only as text embedded in an image and may be absent from the written product description.

The AI analysis should combine the supplier AI overview, relevant page text and image-derived information; distinguish what each source supports; identify contradictions between sources; and mark unclear/unreadable or unverified claims instead of guessing. Save useful extracted facts in structured Ukrainian fields in the product record for later reference. This image analysis does not authorise automatic creation of product variants: colour and size options continue to be entered manually under the approved hierarchical structure.


## Product-card photos and colour-level stock visibility — confirmed 9 December 2026

The user clarified how product photos and colour variants should appear in the internal admin:

- The compact product card in the Products grid should normally show only one representative product photo. Do not fill the grid card with a gallery of every supplier image.
- Additional variant photos are needed when the product has distinct colour options: associate the relevant photo with its colour block so managers can visually identify each colour. Do not add multiple photos merely because the supplier page contains many angles or duplicate promotional images.
- When a product has no colour variants, one suitable product photo is sufficient for the normal admin view. Other supplier images may still be analysed as information sources during product intake (including OCR/visual analysis), but that does not mean all of them must be displayed in the product card.
- When a manager opens/expands a product card, show the colour structure clearly. Each colour should have its own visual block with its associated photo and its own physical stock and expected incoming quantity.
- Different colours may be ordered in separate supplier purchases/deliveries and may therefore have different physical and incoming quantities. Do not show only one misleading product-wide expected quantity when the quantities belong to individual colours.
- If sizes exist within a colour, show the sizes nested inside that colour and track physical/expected quantity at the lowest actual level (the size within that colour). If there are no sizes, track the quantities directly on the colour. For size-only products, track quantities by size. Products without variants retain product-level quantities.
- On receipt, the manager must be able to record the received quantity against the matching colour/size level, converting that expected quantity into physical stock at that same level. Expected stock is never presented as currently available stock.
- The compact grid card may show an overall physical-stock summary; detailed colour/size quantities and incoming amounts belong in the expanded product card. Exact compact summary presentation remains a UI design detail.

### Expanded-card variant selector — confirmed clarification (9 December 2026)

The expanded product card must NOT display all colours simultaneously as separate stock blocks or a colour-by-colour stock table. Use a familiar customer-style variant selector inside the admin:

- Open the product card with one colour selected by default (the default-selection rule can be chosen during UI implementation, e.g. the first configured colour).
- Show the photo and stock information for the currently selected colour only.
- Show the available colour choices in a compact selector (e.g. swatches or labelled chips) beneath/near the photo. Selecting another colour updates the displayed photo and the stock details in place.
- If the selected colour has sizes, show a size selector beneath the colour selector. Selecting a size updates the displayed physical and expected quantities to that exact colour/size.
- If a colour has no sizes, show its own physical and expected quantities directly; do not show an unnecessary size selector.
- For size-only products, show a size selector without a colour selector. Products without variants show product-level stock.
- Do not show the stock quantities for unselected colours or sizes in the normal expanded-card view. The manager can inspect them by switching the selector.

The selector is for internal admin stock management and is not a customer checkout or order workflow. The exact visual control (swatches, chips, etc.) is a UI implementation detail; the behaviour above is confirmed.


This is an admin information and stock-visibility requirement. It does not introduce customer-facing product galleries, photo sharing/DM delivery, automatic supplier variant extraction, or order reservations. How managers may later download/share selected photos is explicitly left for a separate discussion and is not part of this requirement.


## Implemented database foundation — 9 December 2026

An additive Supabase migration has been applied and committed as `20261209103237_add_hierarchical_product_variants_and_stock.sql`.

- `products.stock_quantity` and `products.expected_quantity` hold physical and incoming quantities for products without variants.
- `product_colors` stores each colour under its product, its optional colour-specific image, and its own physical/expected quantities for colour-only products.
- `product_sizes` stores sizes either as standalone size-only options (`color_id IS NULL`) or nested under a specific colour (`color_id` set). Each size has its own physical/expected quantities.
- Quantities are non-negative; colour/size names are non-empty; duplicate names within the same relevant group are prevented by unique indexes.
- Existing `product_variants`, `product_images`, product IDs and order references were preserved. No data was deleted or migrated because the inspected tables were empty.
- RLS is enabled on the new tables. No browser-role policies or grants were added; service-role access is granted only for future server-side use. Product CRUD must wait until the shared-manager authorization/RLS design is implemented and tested.
- Expected quantity is currently a simple aggregate per product/colour/size level, not a separate incoming-delivery ledger. A detailed delivery-record workflow remains a separate decision.

The database foundation is in place; product UI, manager-safe data access and inventory receipt actions are not yet implemented.

## Supplier delivery receipt action — confirmed clarification (9 December 2026)

Expected stock is not just a read-only number. The manager needs a quick receipt action when supplier goods arrive:

- At the relevant stock level (product, colour, standalone size, or size nested under a colour), provide a clear **Received / Получено** action.
- Confirming receipt moves the received quantity from expected stock to physical stock automatically: physical stock increases by the received amount and expected stock decreases by the same amount. The total must not be double-counted.
- Support both receiving the full remaining expected quantity in one action and partial receipt. For partial receipt, the manager enters/confirms the quantity actually received; only that amount is transferred, and the unreceived balance remains expected.
- Example: physical 3, expected 5. Mark all 5 received → physical 8, expected 0. If only 3 arrive → physical 6, expected 2.
- The action applies only to the currently selected product/variant leaf shown in the expanded-card selector. It must not accidentally receive stock for another colour or size.
- Validate that the received quantity is positive and does not exceed the expected quantity. Do not allow negative expected stock.
- This is supplier-stock receipt inside Products. It is not a customer order, sale, order reservation, or automatic sales stock decrement.

For now, expected quantities may remain aggregated at each product/colour/size level. Separate incoming-delivery records (with individual shipment dates, tracking, or multiple batches) are not required for this first implementation and remain an open future decision. The simple receipt action and partial-receipt support are required regardless.

## Compact stock receipt UI — confirmed presentation direction (9 December 2026)

The user confirmed that the receipt workflow should remain functionally available but be visually minimal and pleasant to use. Do not make the expanded product card feel like a warehouse/accounting system.

- In the currently selected product/colour/size view, present physical stock and expected stock as a compact summary.
- Keep the **Получено** action visually secondary and unobtrusive beside the expected quantity; do not add permanently expanded receipt forms, delivery tables, or multiple always-visible controls.
- On activation, open a small contextual confirmation/input. Default the received quantity to the full remaining expected amount; allow editing it for partial receipt.
- Apply the confirmed transfer to the currently selected stock level only.
- Keep the ordinary product-card view clean. Additional receipt details appear only when the manager chooses the receipt action.

This is a presentation constraint on the already-confirmed receipt behaviour, not a change to the stock accounting rules.

## Progressive disclosure for product variants — confirmed UI rule (9 December 2026)

Most products in the shop are expected to be simple items (for example, toys) with no colour/size variants. The data model must support hierarchical variants, but the default product experience must not be designed around variants or make them visually prominent when they are unused.

- A new product starts as a simple product with no variant selectors or empty variant sections visible.
- For a product without variants, show only its ordinary product information and product-level physical/expected stock.
- If the manager explicitly adds sizes, show a size selector and size-level stock only.
- If the manager explicitly adds colours, show a colour selector and colour-level stock; if sizes are added within a particular colour, show the nested size selector only for that colour.
- Do not show empty colour/size controls, placeholder variant panels, or variant-related stock actions for products that do not use them.
- Variant controls and their stock/receipt actions appear progressively only after the manager has configured the relevant variant structure.
- Keep the full hierarchical data capability available for future products without imposing its complexity on today's ordinary products.

This is a confirmed interface-priority requirement. It does not remove or simplify the underlying support for colour-only, size-only, colour-with-nested-sizes, or no-variant products.

## Lightweight visual supplier-information parser — clarified scope (9 December 2026)

### Confirmed by user
The parser is a focused visual product-information assistant, not a full-featured clone of Scrape.ly and not a general supplier-data/SKU importer. Its purpose is to collect only useful product facts that managers otherwise have to look up again when answering customer questions.

The intended flow is: submit a supplier product URL; open/render the product page in a browser; inspect the visible page as a person would, including relevant text, page sections and product imagery/infographics; use Gemini Vision (or another approved vision model) to extract and structure the relevant facts in Ukrainian; show the result for manager review and saving to the product record.

### Information to collect
- Materials and composition.
- Product dimensions and measurements (length, width, height, diameter, etc.).
- Weight, when stated.
- Size charts and measurement tables.
- Contents/package completeness and number of items.
- Product properties, functions, features and technical characteristics.
- Use, care and maintenance instructions/recommendations.
- Other concrete product facts useful for answering ordinary customer questions, including facts printed on product images and infographics.

### Explicit exclusions
- Do not reproduce the full scope/output of Scrape.ly.
- Do not collect supplier prices, discounts, coupons, sales counts, seller ratings or supplier stock for this information-capture task.
- Do not generate marketing copy or invent missing facts.
- Do not extract or generate SKU/variant combinations; product variants remain manually configured in the admin according to the separate approved model.
- Do not add warehouse, order, inventory or stock workflows to the parser.

### Technical direction and acceptance
- Preferred direction: a self-managed visual browser workflow (e.g. Playwright) plus Gemini Vision for focused fact extraction, avoiding a paid Scrape.ly dependency or another paid scraper subscription.
- The goal is high coverage of the listed useful facts, not identical output to Scrape.ly. Do not claim guaranteed 100% extraction before testing real supplier pages.
- The browser should inspect the page visually, including scrolling through relevant sections and reviewing available product images/infographics, rather than relying only on raw HTML.
- If access is blocked by CAPTCHA or another access restriction, do not bypass it. Report that the page could not be inspected; preserve any facts already obtained and allow a normal retry or manager completion.
- AliExpress and Temu access/terms and technical feasibility must be evaluated separately. Do not assume identical behaviour on both platforms.
- Provider/model choice, actual free quota, cost, and implementation feasibility remain to be tested. No paid service or subscription is approved.

## Parser integration in the existing product editor — implementation direction (9 December 2026)

The supplier parser is part of the real Products create/edit flow in the existing admin on `feature/admin-foundation` Preview. Do not create a separate demo app, temporary test UI, or parallel product workflow. The user-approved workflow is: enter supplier URL in the product editor, run visual extraction, review the returned product facts in that editor, then save the product and facts together. Preview is the development/testing environment; Production remains untouched until a deliberate release.


## Product information hierarchy and multiple supplier offers — confirmed clarification (9 December 2026)

The product editor must not split the product's customer-relevant information into an unrelated "characteristics" area and a separate "information for the buyer" area. These are parts of one coherent product record:

- **Product name:** entered/maintained by the manager.
- **Selling price:** entered/maintained manually by the manager in UAH (₴); never generated by the parser.
- **Description:** may be captured from the supplier page where available, then reviewed and edited by the manager.
- **Characteristics / product facts:** extracted by the supplier parser (e.g. material, dimensions, weight, package contents, functions, care/use instructions and other factual details), then reviewed and editable by the manager. The manager may correct, remove or add facts manually.
- **Product photos:** may be selected or captured from suitable supplier images; photo selection/management remains part of the product record, not a separate customer-information category.

Description and characteristics are distinct content types within the same product information hierarchy. Do not create a redundant top-level "buyer information" section that duplicates the name, price, description and characteristics. Parser output must populate editable product fields/content, not remain only as an opaque read-only result blob. Manual editing must remain possible for every parsed text/fact field.

### Multiple supplier sellers and links

One internal shop product can have multiple supplier offers, including several different sellers on AliExpress and/or Temu. The editor must support a repeatable list of source entries, not one supplier URL field only:

- Each source entry represents one seller/offer and contains its own platform/source and product URL (with any seller/offer label only if useful and available).
- Provide an **Add source / Додати джерело** action that adds another independent source-entry row/section with its own URL.
- The manager can open and compare these seller links independently; multiple sources belong to the same internal product record and do not create duplicate shop products automatically.
- The parser workflow must be usable from an individual source entry so the manager can inspect a selected seller's product page. Facts can then be reviewed and saved into the shared product information record; preserve source attribution where practical and do not silently overwrite manager-approved content with a later seller's conflicting claim.
- Do not limit the product to one AliExpress link, one seller, or one source platform.

This clarification supersedes any editor proposal that makes a single supplier URL the only source field or treats "buyer information" as a separate duplicate content section. It does not approve automatic seller scoring, seller ratings, purchase selection, or automatic supplier-order workflows.


## Correction: supplier platform is fixed per product — confirmed 9 December 2026

The previous wording that allowed one product record to mix AliExpress and Temu sources was incorrect and is superseded by this clarification.

- Each internal product is sourced from **one platform only**: either AliExpress or Temu.
- A product may have multiple seller/offer URLs on that same platform (for example, several AliExpress sellers for one AliExpress-sourced product, or several Temu sellers for one Temu-sourced product).
- Do not allow or design a mixed AliExpress + Temu source list within one product record. If the shop separately stocks what is effectively the same item from the other platform, it is managed as a separate product record.
- The source-entry UI therefore has one platform/source setting for the product and a repeatable list of URLs/sellers belonging to that platform. **Add source / Додати джерело** adds another link for the already selected platform; it does not offer a different platform for each row.

### Temu parser requirement
Temu must have its own source-specific page-inspection/parser adapter, alongside the AliExpress adapter, and must collect the same approved product-information categories: supplier description where available, materials/composition, dimensions/weight, size information, package contents, features/technical facts, care/use instructions, and facts visible in product images/infographics. Use the same product-information output structure so the manager reviews and edits the result in the same product editor. Do not assume AliExpress and Temu pages work identically. Temu automation must first be checked against applicable platform terms and permitted access methods; do not bypass access controls or claim the Temu adapter is implemented until built and tested.

## Product source badge and Temu API investigation — 9 December 2026

### Confirmed by user
- In the compact Products grid, each product card must show a small, unobtrusive platform badge identifying its single source platform: **AliExpress** or **Temu**.
- The badge is derived from the product's selected source platform. It is not inferred from an individual seller URL and does not allow mixed platforms in one product record.
- This is a priority UI requirement alongside investigating and implementing the Temu product-information parser.

### Temu API research findings
- Temu has an official Open Platform with an EU API endpoint that covers the United Kingdom: `https://openapi-b-eu.temu.com/openapi/router`.
- The documented Product API is primarily for merchants/ISVs to manage products in a Temu seller store (catalogue inquiry, product creation and listing management). This is not evidence of a public API that accepts an ordinary Temu consumer product URL and returns arbitrary supplier product details.
- Temu also documents a Research API, but access requires an approved research project and issued app key, app secret and app token. It is not an automatically available general product lookup API.
- Temu's consumer Terms of Use restrict automated crawling/scraping and commercial use of service content without permission. Therefore, do not implement browser scraping or automated page extraction as the default Temu route unless a permitted basis is confirmed for this use.
- Next investigation: determine whether an eligible partner/research/affiliate route can lawfully provide the limited product facts needed by this internal shop admin, and what registration, approval, permissions and costs apply. If not, use a compliant assisted workflow rather than bypassing access restrictions.
- Temu parser remains required, but implementation method is **not yet selected**. Do not claim that the seller Product API solves consumer-product extraction.

### Temu parser implementation route — 9 December 2026

Official API review completed:
- The EU Open Platform endpoint is `https://openapi-b-eu.temu.com/openapi/router` and includes the UK.
- The merchant Product API manages a seller's own Temu catalogue; it is not a buyer-side arbitrary product URL lookup API. It requires partner app credentials and seller authorization.
- The Research API method `temu.research.mall.goods.query` accepts `mallName`, `countryCode` and `pageNo` (1000 results/page), returning basic fields such as goods ID/name, price values and review/sales metrics. It does not document full product-page characteristics, images, size charts or lookup by product URL. This is a candidate only if Temu confirms that the specific project/API scope may be used commercially for this purpose.
- Research API use requires an approved research project and issued credentials. Separately, Temu's DSA Data Access Portal terms restrict that researcher-access route to the approved research purpose and exclude commercial product/service development. The public documentation does not establish whether the Partner Platform Research API has a separate commercial permission path; this must be confirmed with Temu in writing before InstaBot uses it.
- Temu Affiliate Program materials describe referral links, selected products and promotional assets; no official affiliate product-details API was found that supplies the required specifications.
- Consumer Terms prohibit automated crawling/scraping and commercial use of Temu service information without prior permission.

Implemented provisional Temu input path in the existing editor:
- Temu URLs are kept as source references, but the automatic Playwright page-inspection function is restricted to AliExpress.
- A separate authenticated `/api/products/parse-temu` route analyses manager-uploaded seller-provided images/infographics and seller-provided text using the existing Gemini configuration.
- The UI opens the Temu product link, accepts up to 8 supplier-provided images and optional seller-provided text, then fills the same editable facts/description fields.
- This is not automatic extraction from Temu. Do not upload/copy Temu page content for commercial reuse unless Temu has granted permission. Preferred inputs are materials the seller sends directly or the manager's own photos/measurements.
- Fully automatic Temu URL parsing remains blocked pending written permission or an official API entitlement that explicitly covers this use. Do not use undocumented endpoints, reverse-engineered APIs, CAPTCHA bypasses or paid scraping providers without approval.

## Supplier parser scope clarification — 9 December 2026

### Confirmed by user

The manager supplies the original AliExpress or Temu product URL. The parser must not redundantly extract or return that URL as product content; the entered URL is already the source reference attached to the product.

The parser's purpose is to capture useful **general product facts** for the internal product record. It does not need to download, store or populate product-gallery photographs. If visual inspection/OCR of supplier-page infographics is technically and permissibly used to read factual information (for example, a dimension diagram), those images are analysis inputs only and are not saved as product photos.

Distinguish two different meanings of "size":

- **Physical product dimensions** — length, width, height, diameter and similar measurements, normally with units such as cm. These are general product characteristics and should be extracted when present.
- **Selectable variant sizes** — S/M/L/XL, clothing/shoe sizes and similar option values. These are not part of the parser's required output; the manager adds the shop's actual size options manually in the product editor.

Colours are also selectable shop variants and are added manually by the manager. The parser must not create colour or size selectors, variant values or combinations automatically.

The focused parser fact set remains: materials/composition, physical dimensions, weight, package contents, properties/functions, technical characteristics, use/care instructions and other concrete facts useful for answering customer questions. Do not collect supplier prices, discounts, sales counts, seller ratings/stock, marketing copy or variant/SKU data.

### Open question — variant imagery and source references

Investigate separately whether, and how, a manager may associate a source-provided colour image or colour-specific source link with a manually created colour selector. This is not permission to auto-create colours or variants, and it must not be confused with extracting physical product dimensions. No behaviour is approved yet.

## Future investigation — optional automatic variant discovery (9 December 2026)

**Future idea; not part of the current implementation commitment.**

If supplier-page access is available and reliable for AliExpress and Temu, investigate a later enhancement in which the parser detects the source's available colour and selectable-size options and proposes them in the product editor. The manager could initially see all reliably detected options selected, then quickly deselect colours/sizes the shop does not intend to sell before saving.

Guardrails for any future implementation:
- Never activate or publish every detected option without manager review.
- Do not invent values or combinations. Distinguish actual supplier-provided combinations from option lists where the relationship between values is unknown.
- The manager must be able to deselect unwanted options and correct the detected list.
- Keep the current first-version behaviour: variants are added manually; parser does not create them.
- Only proceed after separately verifying permitted access, technical feasibility and extraction reliability for each platform (AliExpress and Temu). Access on one platform does not imply access on the other.
## Temu source adapter — permission-first browser access and hosting investigation (9 December 2026)

The intended Temu route under consideration is our own limited Playwright browser scraper visiting a single public product URL supplied by the administrator. This is **not** a request for Temu API access, seller APIs, an official Temu integration, or Temu to deliver data to us.

The proposed output remains limited to factual product information already in the approved parser scope: product description and concrete facts such as materials, physical dimensions, weight, package contents, features/functions, technical specifications and care/use instructions. The administrator reviews and edits the result before it is saved. Do not collect seller prices, discounts, coupons, sales counts, seller ratings or stock; do not create variants; do not download/store supplier gallery images as product assets.

Permission conditions:
- Obtain Temu's written approval for this specific, limited automated access and the intended commercial use in the Ukrainian shop before enabling automated Temu page access.
- Ask Temu how it wants the scraper identified (for example, an agreed User-Agent or other identifier).
- Ask whether IP registration/allowlisting is required and which hosting arrangements are acceptable.
- Follow Temu's approved rate limits and technical requirements.
- Do not bypass CAPTCHA, bot protections, login requirements or other access restrictions. If access is blocked or permission is not granted, stop and use an allowed manual/seller-supplied-information route.

Business context to describe accurately: the shop is a Ukrainian business operated in Ukraine by a Ukrainian sole proprietor (ФОП); sourcing, supply to Ukraine, resale, commercial operations and tax matters are in Ukraine. The developer lives in the UK and helps the family business with software development. Do not describe the shop as a UK business or conceal the developer's location. If verification is requested, Ukrainian business documents may be offered with the owner's agreement.

Hosting context: GitHub stores the code; Vercel runs the application/server-side functions; Supabase provides database services. The team does not own a physical server or independently assigned IP. Temu's observed source IP depends on the actual server-side browser egress path. Supabase database IPs must not be mistaken for the browser's outbound IP. Stable Vercel egress/static IP support, plan eligibility, runtime compatibility and cost must be verified before promising allowlisting.

Playwright is an open-source browser automation library; that does not make hosted browser execution automatically free. Investigate Vercel runtime compatibility, browser binary/deployment constraints, execution duration, memory, concurrency, cold starts, egress and any external browser-hosting costs. No paid browser provider, proxy, static-IP plan or hosting migration is approved. This is a feasibility investigation, not an implementation approval.

No Temu request has been sent and no permission has been received as of this note.
### Playwright licensing and current hosting feasibility — research update (9 December 2026)

Playwright itself is open source under Apache 2.0 and has no per-use licence fee. The browser binary and server-side execution still require compute and may incur hosting costs.

The linked Vercel team is currently on Hobby (free). Standard Node.js Functions have a 250 MB uncompressed bundle limit, 2 GB Hobby memory and up to 300 seconds under Fluid Compute. Vercel Large Functions public beta supports up to 5 GB for Node.js/Python and is explicitly intended to accommodate browser automation dependencies. However, Vercel states Large Functions are not currently supported with Static IPs.

Vercel Static IPs are a paid Pro feature listed at $100 per project/month, with private data transfer starting at $0.15/GB (in addition to the Pro plan). Do not enable or purchase them without explicit approval.

This creates two possible paths, neither yet proven:
- If Temu accepts a scraper identifier and does not require IP allowlisting, test Playwright in a Preview-only Vercel function on the current Hobby plan, using standard or Large Functions as appropriate.
- If Temu requires a fixed IP, investigate a separate browser worker/hosting arrangement rather than assuming Vercel Large Functions and Static IPs can be combined.

Actual Playwright+Chromium deployment, launch, resource use, Temu page compatibility and total cost remain untested. No paid plan/provider, proxy, Static IP add-on or infrastructure change is approved.
### Browser runtime hosting options — 9 December 2026

The browser runtime does not have to run on the same provider as the admin application. Current repository dependencies include `playwright-core` and `@sparticuz/chromium`, but they have not been proven to launch in a deployed host.

Cloudflare Browser Run supports Playwright through Cloudflare's `@cloudflare/playwright` integration. Its Free allowance is 10 browser minutes/day, up to 3 concurrent sessions and a 60-second timeout; Browser Run traffic is identified as bot traffic. This could support a limited technical test, but may not be enough for routine parsing and must not be used against Temu until Temu approves this identified access method.

Do not assume standard Playwright+Chromium dependencies can be moved unchanged into Workers. If the admin app is hosted on Netlify and browser automation on Cloudflare, the two services can communicate through an authenticated server-to-server request, subject to the approved Temu access terms. No such split has been implemented.


## Lightweight supplier import — approved first implementation (9 December 2026)

The user approved a simple first version and asked to begin implementation. Do not block this stage on AliExpress Open Platform registration, a seller/business account, an Affiliate API application, or paid scraping services.

### First-version workflow
1. The administrator enters an AliExpress product URL in the existing product editor.
2. The server-side Playwright browser opens the public page.
3. It collects rendered page text while scrolling so lazy-loaded visible sections have a chance to load; a small number of screenshots provide additional visual context for facts embedded in infographics.
4. Gemini extracts the approved factual product fields and returns Ukrainian text.
5. The result fills the editable description/facts fields in the same product editor.
6. The administrator reviews and edits the result, then saves the product.

The parser must not collect supplier prices, discounts, coupons, sales counts, seller ratings/stock, SKU data or selectable variant combinations. The source URL is already stored by the product editor and is not parser output. The manager enters selling price and variants manually.

### Platform boundary
- Automatic AliExpress page inspection is the first implemented route.
- Automatic Temu page inspection remains disabled pending a permitted access route. The existing assisted Temu path accepts seller-provided/manager-owned materials and does not fetch or scrape Temu pages.
- Do not bypass CAPTCHA, login requirements, anti-bot protections or other access restrictions. If a page is blocked, return a clear message and allow manual completion.
- No claim of complete page capture is allowed: hidden/non-rendered content, inaccessible frames and some dynamic blocks may not be included. AI Review/Overview availability in the captured text remains unverified.

### Current implementation record
- `lib/supplier-parser.ts`: added scroll-based rendered-text collection and included AI Review/Overview in the extraction instruction; retained screenshot-based visual context and existing access-block detection.
- `app/page.tsx`: supplier summary now populates the description field when it is empty; parsed facts remain editable in the product editor.
- Runtime/Preview verification is pending. No database changes or Production deployment were made.


## Product information input — screenshots uploaded manually (9 December 2026)

**New confirmed direction; supersedes the AliExpress server-side Playwright and bookmarklet capture approaches for the product editor.**

The administrator uses the AliExpress or Temu mobile app normally, takes screenshots of the product description, specifications, dimensions, package contents and relevant infographics, then uploads multiple screenshots directly in the product add/edit form. The admin sends those user-selected images to Gemini Vision for OCR and factual extraction. The result is returned in Ukrainian as editable description/fact fields for administrator review before saving.

Requirements:
- Provide a multi-image picker that works from a phone/tablet gallery and supports selecting several screenshots in one action.
- Show selected-image previews and allow removing/reordering images before analysis.
- Send images directly from the admin to the authenticated server endpoint; do not require browser bookmarks, page capture, product-page scraping, or supplier app integration.
- Gemini must read both visual content and text/numbers printed inside infographics (measurements, labels, size charts, package contents, feature callouts).
- Extract only the approved factual product information: materials/composition, physical dimensions, weight, package contents, properties/functions, technical characteristics and use/care instructions.
- Do not extract supplier prices, discounts, coupons, sales counts, seller ratings/stock, SKU or selectable colour/size variants. Variants remain manually entered.
- Preserve uncertainty; never infer missing measurements or invent facts. Return a clear warning when a screenshot is unreadable or information is contradictory.
- The administrator reviews and edits all generated content. AI output must not silently overwrite already approved product information.
- Screenshots are transient analysis inputs by default, not product gallery assets. Do not persist supplier screenshots unless a separate storage requirement is approved.
- This is a manual screenshot upload workflow and does not bypass CAPTCHA or any supplier access restriction: the administrator only captures material visible to them in the supplier app.

The prior Playwright/bookmarklet implementation may remain temporarily in the branch while the replacement is planned, but it is no longer the approved product workflow. Remove or disable obsolete parser UI/API code as part of a controlled implementation change after checking dependencies. No Production change is authorised.


### Optional link handoff for UK-side AI Review — 9 December 2026

In addition to direct screenshot upload by the administrator, the administrator may share the product URL with the developer/user for manual review through their UK-side AliExpress experience, where the AliExpress AI Review may be visible. The person reviewing the link can capture relevant AI Review/specification/infographic content as screenshots and upload those images through the same admin screenshot-analysis flow. The URL is a reference/handoff only: do not automatically fetch the page or assume the AI Review exists for every product/account. This is optional and must not block ordinary screenshot upload or manual fact entry. No location spoofing or automated access workaround is required.

### Correction: supplier URL handoff — screenshots are made by the developer/user (9 December 2026, 18:50 UTC)

**This correction supersedes the mistaken wording in the preceding screenshot and UK-side AI Review sections that assigned screenshot capture to the administrator.**

The confirmed workflow is:
1. The administrator sends the developer/user **only the AliExpress product URL**. The administrator does not take, select, upload or manage screenshots.
2. The developer/user opens the link using their own UK-side AliExpress access, where AI Review may be available.
3. The developer/user personally takes the required screenshots of AI Review, specifications, description and relevant infographics.
4. The developer/user uploads those screenshots into the product screenshot-analysis flow in the admin.
5. Gemini Vision extracts factual information and OCR text/numbers into editable Ukrainian fields; the administrator reviews the resulting product information as part of the normal product workflow.

The screenshot-taking responsibility belongs exclusively to the developer/user in this handoff path. Do not design an administrator screenshot-upload task for this path. The administrator's only handoff action is sending the product URL. This does not guarantee AI Review is available for every product/account. The direct screenshot workflow is not a substitute assumption for this link-handoff path; any separate workflow must be explicitly discussed before being added.

## Current implementation correction — URL handoff + developer-owned screenshots (9 December 2026, 18:53 UTC)

This is the authoritative current workflow and supersedes earlier wording wherever it says the administrator captures or uploads screenshots.

- Administrator action: send only the AliExpress product URL to the developer/user. No screenshots are taken, selected, or uploaded by the administrator.
- Developer/user action: open the URL using UK-side AliExpress access; personally capture screenshots of AI Review, specifications, description and infographics where available; upload those screenshots in the product editor for Gemini Vision analysis.
- The product editor now has a multi-image picker, preview list, reorder/remove controls and an explicit analysis action. The upload control is labelled as a developer task.
- Screenshots are sent to the authenticated server endpoint and are not written to Supabase Storage or saved as product photos.
- Current endpoint limits: 1–8 images, JPG/PNG/WebP, maximum 5 MB per image and 12 MB total.
- Gemini returns Ukrainian title/summary/factual facts/warnings in structured JSON. It is instructed to read infographic text/numbers and exclude prices, discounts, seller ratings/stock, sales counts, SKU, selectable variants and unsupported claims.
- Returned facts are editable in the product form. Review is required before saving. Existing non-empty fields are not automatically replaced.

Implementation on feature/admin-foundation:
- app/api/products/analyse-images/route.ts — authenticated Gemini Vision analysis endpoint.
- app/page.tsx — replaced page parsing, bookmarklet and Temu screenshot parsing controls with the developer-owned screenshot upload flow.
- Removed obsolete app/api/products/parse/route.ts, app/api/products/parse-capture/route.ts, app/api/products/parse-temu/route.ts and lib/supplier-parser.ts.

Important: screenshot analysis is implemented in code but has not yet been build-verified or tested in a live Preview session. The API requires Preview GEMINI_API_KEY and an authenticated Supabase session. No Production deployment or database changes were made.


## Product intake UX and image-storage decision — 11 December 2026

**Confirmed by user; this section supersedes earlier requirements that imply a large blank product form must be completed before image analysis.**

### Add-product flow

1. Before analysis, keep the form minimal: supplier source (AliExpress or Temu), supplier product URL, and one large multi-image upload area. Do not show empty fields for title, description, materials, dimensions, weight or other extracted facts before analysis.
2. The administrator/developer adds the relevant screenshots to the upload area and starts Gemini Vision analysis.
3. After successful analysis, reveal a populated product-information form with the extracted title and factual characteristics. All generated values remain editable and must be reviewed before saving.
4. If analysis cannot extract a field, leave it blank or show a clear uncertainty/warning; do not invent a value.
5. Colour, selectable sizes and other shop variants are always created manually after analysis. Gemini must not auto-create variant groups, values, combinations or stock records.
6. The administrator manually associates colour/variant photos or image URLs with the relevant manually created variant when needed. If a usable image URL is not available, the image can be added as an uploaded file only after a storage solution is selected.

### Product image references and storage

- Prefer storing an external image URL/reference rather than downloading and duplicating a supplier image.
- Product-card representative image and colour/variant images must be referenced independently from temporary analysis screenshots.
- Do not assume a supplier image URL is permanent, public, hotlinkable, or stable; verify URL accessibility and licensing/permission before relying on it.
- If a photo must be downloaded/uploaded, it needs durable object storage. Supabase Storage is the first existing-project candidate to investigate, subject to current bucket configuration, access policies, quotas and Free-plan limits. Do not store image binaries in PostgreSQL rows, GitHub, Vercel deployment files, or browser memory as a permanent solution.
- Keep screenshot-analysis inputs transient: send directly to Gemini and do not persist them by default.
- Do not enable a Storage bucket, change policies, incur paid storage, or migrate providers without checking current project configuration and documenting the actual cost/limits first.

### Scope boundary

This is the approved interaction direction for the next Products UI revision. It does not itself authorise a database migration, Storage setup, or public image hosting. The existing Gemini endpoint/build remains a separate runtime-verification task.


## Clarification — manual variants and screenshot-first intake (11 Dec 2026)

- Gemini Vision must extract only general product facts that apply across the product: material/composition, physical dimensions, weight, package contents, functions, technical characteristics, use and care.
- Gemini must NOT detect, propose, create, or populate colour/size variants, variant combinations, variant photos, or variant stock. All shop variants are entered manually by the administrator after image analysis.
- Variant editor is hierarchical: add colours; each colour may have its own photo URL, stock and expected stock, and its own sizes with separate stock/expected quantities. For products without colours, sizes can be added directly. Products without variants use product-level stock.
- New-product intake remains minimal before analysis: product name, supplier source/link and screenshot handoff/upload area. Price, product photo URL, description/facts, stock and manual variant controls appear only after analysis. Existing products open in full edit mode.
- A Gemini 503/429 overload is temporary provider unavailability, not evidence of invalid screenshots. The interface should offer a clear retry action.
- No supplier page parser is being built now; this clarification does not authorize AliExpress/Temu scraping or gallery automation.


## AI provider change — 11 Dec 2026

- Product screenshot analysis is moving from Google Gemini to OpenAI Vision.
- Selected Preview model: `gpt-6.1-terra`, via OpenAI Responses API; selected for visual reasoning and detailed image/text reading. The model supports image input and Structured Outputs.
- The AI's scope is unchanged: extract only general, confirmed product facts (material, physical dimensions, weight, package contents, functions, technical details, use/care). It must never create or infer shop variants, colours, selectable sizes, variant photos, or stock.
- Images are sent as transient base64 inputs to the model API; the application does not persist analysis screenshots.
- OpenAI requests use strict JSON Schema output and original image detail for legible infographic text/OCR. Retry transient rate-limit/server errors once and return a clear retry message if still unavailable.
- Preview environment variable `OPENAI_VISION_MODEL=gpt-6.1-terra` is configured for branch `feature/admin-foundation`. `OPENAI_API_KEY` is still required and must be added as a secret to Preview only before live testing. No Production environment variables were changed.
- Gemini is no longer called by the analysis endpoint; its old Preview secret is retained temporarily until OpenAI runtime verification is complete.


## OpenAI Vision analysis boundary and current Preview configuration — 11 December 2026
The screenshot-analysis provider is OpenAI Responses API (not Gemini). The server route reads `OPENAI_API_KEY` and `OPENAI_VISION_MODEL`; Preview is configured with model `gpt-6.1-terra` for `feature/admin-foundation`. Do not expose or record the key value in documentation.

The analysis receives administrator/developer-supplied screenshots only. It extracts general facts common to variants: material/composition, dimensions, weight, package contents, functions, technical properties, usage and care. It must not infer or create colour/size options, combinations, variant images or stock. Those remain manual administrator inputs. Screenshot uploads are transient and are not product-photo storage.

A successful Vercel build is not proof of successful Vision runtime. An authenticated Preview screenshot request and response review are still required. Current deployment and test status: see `docs/CONTINUATION_REPORT_2026-12-11_OPENAI_VISION_AND_FULL_AUDIT.md`.


## MVP scope reset — 14 December 2026

This document contains historical/future product requirements as well as the current first-stage scope. **For the first usable MVP, the current authoritative scope is a simple manual product database.** The administrator should be able to add, view, edit and maintain products without AI, screenshots or supplier parsing.

### First-stage manual product record
- Product name (required).
- Optional description/notes.
- Selling price entered manually in UAH.
- Optional product photo URL.
- Simple physical stock quantity entered manually.
- Supplier/source reference is optional and should be included only if it does not make the form harder to use.

Keep the form compact and mobile-friendly. Basic product creation must not depend on any external service or AI request. Do not require colours, sizes, expected stock, stock receipt workflow, supplier links, screenshots, OpenAI Vision or variant photos in this first stage.

### Extensibility boundary
Previously agreed capabilities — AliExpress/Temu supplier references, own-product source, expected stock, hierarchical colour/size variants, stock movement history and OpenAI-assisted common product facts — remain possible future extensions. They are not requirements for the first manual register and must not be implemented pre-emptively. Prefer a simple core product record and add related optional data only when a later stage is approved.

Where older sections below describe screenshot-first intake, mandatory AI analysis or full hierarchical variants as the immediate next implementation, treat them as superseded for the first MVP by this dated scope reset. Preserve them as historical context for later stages.



## Requirement status register — 14 December 2026

This file intentionally preserves the full product roadmap. The simple manual product register is the only active first-stage implementation target. The following requirements are **POSTPONED, NOT CANCELLED** and must remain available for later implementation:

- Supplier/source selection and references for AliExpress, Temu and «власний товар», including one or more supplier links where appropriate.
- OpenAI Vision analysis of user-provided screenshots, OCR of text/numbers in infographics, Ukrainian factual product summaries and administrator review.
- Common product facts such as material, dimensions, weight, package contents, functions, technical characteristics and care instructions.
- Hierarchical variants: colours as primary groups; optional sizes nested under each colour; standalone sizes; colour/variant photos; no flat colour-size combinations.
- Physical and expected stock at product/colour/size level, receiving expected stock into physical stock, sale/decrement actions and stock-movement history.
- Separate representative product-card photo and colour-specific photos; durable image storage if external URLs prove insufficient.

For the current MVP, none of these is required to add or save a product. The current basic record remains: required name, optional notes/description, manual UAH selling price, optional photo URL and simple physical stock. Future requirements above must not be removed or treated as rejected. Resume them as additive stages after the basic register is usable and the user reprioritises them.



## Current active product and inventory scope — 14 December 2026, 14:37 UTC
The simple manual product record remains active: required name, optional notes/description, manually entered UAH selling price and optional product photo URL. Inventory is now part of the active phase:

- **Physical stock:** quantity currently available in the shared shop stock.
- **In transit to mother:** quantity ordered/being transported for the mother's receipt.
- **In transit to aunt:** quantity ordered/being transported for the aunt's receipt.
- Provide a simple receipt action for each destination. The administrator enters how many units arrived; that quantity is subtracted from that destination's in-transit balance and added to physical stock automatically.
- Support partial receipt so a shipment can arrive in more than one batch.
- Record receipt date, destination and quantity in a simple history/audit trail.
- Do not conflate in-transit quantities with physical available stock. Do not let order fulfilment consume goods still in transit.

The first release still does not require supplier scraping, AI, screenshots, variants or expected-stock-per-variant. Those remain POSTPONED. Detailed rules for corrections, damaged/lost parcels and over-receipts remain open. The previously documented hierarchical variants and other advanced product requirements remain preserved as postponed roadmap items.

## Current code/schema reconciliation — 15 December 2026

- The current app/schema contains product facts, primary product images, supplier URL storage, hierarchical colour/size records, and product/variant physical plus aggregate expected quantities. There is no product-source field.
- The database currently has aggregate expected_quantity fields, but the confirmed recipient-specific in-transit workflow (mother/aunt balances, partial receipts and receipt history) is not represented in the inspected live schema. This is a real implementation gap, not a UI-only omission. Design a forward migration that preserves current quantities and records before claiming recipient-specific tracking works.
- Product create/edit currently persists the product row, image row and variant rows in separate statements. A failure after the product row update can leave a partial save. Product save must become transaction-safe (single RPC/transaction or explicit rollback-safe service) before being called reliable.
- The product edit form now sends the edited colour/size arrays and product photo URL; API persistence was added for the primary image. These edits are in code but have not yet been runtime-tested in Preview.
- Keep screenshot analysis and OpenAI Vision out of the basic manual save path; a product must remain creatable/editable without an AI request.


## Authoritative clarification — initial stock and incoming goods (16 December 2026)

This section supersedes the earlier 14 December destination-specific wording where it conflicts.

- When an administrator creates a product, they enter the quantity already physically available. This is the product's opening physical stock.
- When more units are ordered from a supplier, the administrator records the quantity as **in transit**. It is not included in available physical stock.
- When the shipment arrives, the administrator presses **«Доставлено»** for the arrived quantity. That quantity moves from in-transit to physical stock. The flow should support partial arrival when only part of a shipment arrives.
- Do not split incoming quantities into separate balances for mother and aunt unless the user later explicitly asks for that distinction.
- Keep the interface focused on these understandable actions. Do not introduce a separate complex stock-history screen or make administrators interpret technical movement records. Any technical audit records remain an implementation detail.
- Existing product/color/size hierarchy remains: initial and incoming quantities must be stored at the appropriate product or variant level. Do not flatten colour/size combinations.
- Preserve existing stock values and records during any schema changes.

## Visual direction — catalogue-first (16 December 2026)

The product list and product card are the first screens whose visual language will establish the admin design. Make this stage visually coherent before copying its patterns into orders and finance. The interface must be mobile/tablet-first, visually separated (not a flat all-white surface), calm, compact and easy for a non-technical administrator. Avoid dense spreadsheet-like forms and unnecessary technical labels. No new UI theme should be imposed without reviewing the current implementation and making a coherent catalogue design pass.



## Active implementation stage — product creation and catalogue UX (16 December 2026)

This dated section is the current implementation direction and supersedes earlier MVP wording that postponed all variants and stock-at-variant-level. The work is now being completed incrementally in the existing catalogue, rather than delaying implementation until every future module is specified.

### Catalogue presentation
- Use a responsive card grid: two product cards per row on phone, a similar multi-column card grid on tablet, and more columns on wider screens where that improves fit.
- The **Add product** action is itself a full-size tile in the grid, visually consistent in dimensions with product cards. It is always the last tile; when the catalogue is empty, it is the first/only tile.
- The tile uses a restrained surface, centered plus symbol and a clear «Додати товар» label. Do not add a separate oversized add button above the grid.
- Product cards open the product detail view. The add tile opens the same card-based editing surface in create mode; existing product cards open it in edit mode.
- Keep primary navigation in a compact slide-out drawer rather than a permanently occupying side panel. Do not let navigation consume the catalogue's working area.

### Active product form and data
- Required product name.
- No product-source field or selector. The administrator adds plain product URLs as optional links; a product may have multiple links from any combination of websites.
- Optional supplier URL, representative photo URL and description.
- Opening physical quantity and expected/in-transit quantity are entered during creation when the product has no variants.
- Hierarchical variants are active for this stage: colours are primary groups; each colour can have its own stock and expected quantity, or its own sizes with separate physical/expected quantities. Size-only products are supported. Do not create flat colour-size combinations or mix standalone sizes with colour groups.
- Product, colour and size quantities are saved at their proper level. A product with variants does not also hold a second duplicate product-level stock balance.
- The product catalogue does not store a selling price. Sale price remains entered manually on each order line, as already agreed.
- A «Доставлено» action accepts the actual arrived quantity, supports partial receipts and moves that quantity from expected to physical stock at the selected product/variant level.
- Product photos remain URL references for this stage. Do not create a Storage bucket or persist screenshot-analysis images as product photos without a separately reviewed storage decision.
- OpenAI Vision/screenshot analysis, supplier scraping, Instagram, order/finance integrations and Nova Poshta remain outside this current product-creation increment.

### Persistence and data safety
- Saving the product row, primary image reference and all colour/size records must be one database transaction. A partial failure must roll back the entire save.
- Existing colour/size IDs must remain stable on edit so order-line and inventory-movement references are not broken.
- Removing a variant from the editor must deactivate it without deleting historical stock/order references. Do not hard-delete referenced variant rows.
- The database save function is called only from the authenticated server route using the service-role client; it is not exposed for anonymous or direct browser execution.
- The save operation must calculate product availability using active variant stock as well as product-level stock.

This is the active product stage. Continue adding and validating functionality against the working catalogue instead of extending the roadmap indefinitely.


## Authoritative development-stage update — visual-first sequence (17 December 2026)

This section supersedes older dated instructions that say to continue adding product functionality immediately. It does not cancel the existing product requirements; it changes the order in which new work is carried out.

- The product/catalogue area remains the first visual feature slice.
- First inspect the current catalogue and product editor as they actually exist in the branch. Then agree the visual language, screen hierarchy, product cards, product detail/edit surface and add-product experience with the user.
- The current user-approved development process requires a reviewable visual prototype before adding new server-side logic, database operations, API dependencies or integrations for this slice.
- Basic client-side interactions and clearly identified sample data may be used to demonstrate the interface. Do not present mock values as live shop records.
- Preserve the existing catalogue backend, database schema, migrations and data. Do not reset, replace or extend them merely to create a visual prototype.
- The visual design must account for the latest confirmed stock model: one shared catalogue, two physical stock locations, location-specific physical quantities, location-specific incoming quantities, active-order commitments and combined availability. Exact presentation and neutral location markers remain for visual review.
- Keep the product selling price out of the catalogue. It is entered manually on each order line, according to the latest active product-stage clarification.
- The next step is visual inspection and design, not further parser, AI, supplier import or backend implementation.



## User review corrections — 17 December 2026

The user has reviewed the current Preview catalogue and supplied the following active design/product requirements:

- Visual direction: light cream/beige background, not the previous dark green page treatment. The user may supply exact colour codes later; keep the palette easy to adjust.
- The main navigation must be visible directly in the header, not hidden in a slide-out drawer.
- Admin product name/brand in the interface: **Fayniy Admin**.
- Use a softer, smoother visual language with more rounded cards, panels, fields and controls, including on tablet layouts. Avoid square-looking surfaces.
- Do not add a product-source field, selector, badge, or source concept to the product record. Optional tiny AliExpress/Temu marks may be shown only when a saved URL hostname clearly matches that website; they are derived per link, not stored as product data. If domain recognition is uncertain, show no mark.
- A product may have multiple supplier links, with the ability to add additional link rows. The same item may be purchased from more than one supplier. This requires a proper persisted multi-link model; do not silently overwrite the existing single `supplier_url` field or discard old links.
- Product photography should be selectable/uploadable directly from the phone/tablet photo library, not limited to pasting an AliExpress image URL. Review existing Supabase Storage setup and permissions before implementation; do not create a bucket or change Storage policy without inspection.
- Replace the single generic description field with structured product-information blocks. Initial candidate blocks: Description, Material, Dimensions/size, and other seller-provided specifications where applicable. Keep facts separate, optional and editable; do not invent missing values. The product detail card must offer one-tap copy for each individual block, so the administrator can copy only the information needed for a customer.
- The account/settings area may eventually allow changing the admin background colour. Treat this as a planned user preference, not as a reason to add a new settings screen before the current visual direction is agreed. A sensible default is the approved cream theme; exact palette codes may be supplied later.

### First product stock entry with two administrators

- Create one shared product record, not one duplicate per administrator.
- Initial stock setup must allow the administrator to enter the known physical quantity separately for each of the two stock locations (mother and aunt), and incoming supplier quantities separately for the intended destination.
- Do not assume the first administrator knows the other location's quantity. Allow a location's opening quantity to remain explicitly **not counted / unknown** until confirmed; do not silently convert unknown to zero.
- The two administrators work in the same shared catalogue. Stock location is a property of inventory, not product ownership or a separate product catalogue.
- Exact first-entry UI and the treatment of opening balances need to be reviewed before implementation. Existing generic `stock_quantity` and `expected_quantity` must not be misrepresented as location-specific balances.

These are product/UI requirements. Multi-link persistence, image upload, structured fact persistence and location-specific opening balances require separate schema/API/storage review before implementation.


## Final correction — product links, no source field (18 December 2026)

This is the current authoritative requirement and supersedes every earlier product-source, single-platform, source-selector, and source-badge proposal in this document:

- A product has **no source/platform field**. Do not ask the administrator where the product comes from and do not store or require a source value.
- Product links are optional, start with zero rows, and are added only through the button **«＋ Додати посилання»** placed below the current rows. Each click appends one new row. A product can have any number of links, including multiple AliExpress and multiple Temu links in the same product card.
- Links are ordinary URLs. No scraper, parser, platform API, or supplier-specific workflow is part of this feature.
- Optional visual convenience only: inspect the URL hostname locally and show a tiny AliExpress/Temu mark next to the link or on the product card when the domain is an unambiguous match. This must not create or imply a product-source field. If it adds complexity or cannot be detected reliably, omit the mark and keep the URL unchanged.
- The database and product API must not contain or require a product-source column/value. The old column has been removed by a forward migration; historical migration files remain immutable history.
- Product facts/characteristics remain unchanged. Orders are deferred and are not part of this product-form task.


## Authoritative product-form and per-administrator inventory correction — 18 December 2026

This section is the latest user-confirmed direction and supersedes conflicting older wording about one shared stock balance, two physical locations, or not separating administrators' quantities.

### Photos
- Rename the awkward «Фото — посилання» field/label. The product-form section should be titled «Фото».
- A product can have multiple photo URL rows. Start with no visible empty URL input; add a row only after pressing «＋ Додати фото», matching the existing repeatable characteristics/links interaction.
- Photos may also be associated with a specific colour. Each colour block has its own initially empty repeatable photo-URL list and its own «＋ Додати фото» button.
- These are colour-level photos, not size-level photos. Do not add photo fields to sizes.
- A product with one colour can have multiple photos for that colour. When multiple colours are used, each colour's photo list belongs only to that selected colour.
- For now this means URL references, not binary uploads or a Storage integration. Do not create a Storage bucket.
- Keep the first product photo as the representative catalogue image unless the user later specifies a different selection rule.

### Form simplicity
- Remove placeholder/example text from inputs and textareas throughout the product form. Labels provide the field meaning; do not rely on truncated placeholders.
- The product-name field remains labelled «Назва товару» and does not need an example placeholder.
- Keep the existing clean add-row interaction: no empty rows before a button is pressed.
- Do not add tooltip bubbles, microphone controls or onboarding hints.

### Per-administrator inventory — authoritative correction
- Product stock is not one shared total and is not divided into two fixed physical locations. Each administrator account has its own independent stock balance for the same shared product/colour/size.
- For each administrator and each applicable inventory target (product without variants, colour without size children, or an individual size), track two separate quantities: physical stock and incoming/in-transit stock. Thus, with two current administrators, the UI has four values: Admin 1 physical + Admin 1 in transit; Admin 2 physical + Admin 2 in transit.
- The two administrators' figures must not be merged or overwritten by one another. The product itself remains one shared catalogue record.
- The model must be account-driven and dynamic: when another administrator account is added, that account receives its own stock/in-transit balances automatically. Do not hard-code two administrators or create fixed columns named Admin 1/Admin 2 in the database.
- UI labels may temporarily use neutral placeholders such as «Адміністратор 1» and «Адміністратор 2» until account names are available. Do not label the stock by family relationship or physical location.
- Preserve partial receipt semantics: «Доставлено» reduces that administrator's incoming quantity and increases that same administrator's physical quantity. It must not alter another administrator's balance.
- Existing aggregate products/product_colors/product_sizes stock_quantity and expected_quantity fields do not satisfy this requirement. The live schema inspection on 18 December 2026 confirmed there is no administrator dimension in inventory. This is a schema/API/RPC gap, not just a missing UI control.
- Before declaring this complete, implement and test an account-keyed inventory model, including account creation/default balance initialization and authenticated ownership/authorization. Preserve product, colour, size, order and inventory history references. Do not silently reinterpret the old aggregate fields as administrator-specific balances.


## Account-scoped stock — implementation details (18 December 2026)

- The administrator dimension is the authenticated Supabase account ID (`auth.users.id`), not a fixed Admin 1/Admin 2 enum and not a warehouse/location field.
- `admin_profiles` is provisioned automatically by an `auth.users` trigger. Each newly created auth account receives an administrator profile and independent balances for every existing product/colour/size target. The trigger also runs for future accounts; no fixed two-account schema exists.
- `admin_inventory_balances` stores `physical_quantity` and `in_transit_quantity` per account and per inventory target. Products remain shared catalogue records.
- The product API returns the currently existing admin accounts and account-specific balances. The UI displays one pair of values per existing account. If only one account exists, only one row is shown; do not seed or fabricate extra admins for layout/testing.
- Product editing saves account-specific balances. Stock movements are attributed to the signed-in account. Receipt transfers quantity from that account's in-transit balance into its physical balance.
- Catalog orders are attributed to the creating admin account. Reservations are checked against that account's stock; shipment deducts from the same account and writes an account-attributed movement.
- Legacy aggregate stock columns remain for compatibility only and are not the source of truth for the admin UI/order workflow.
- Verified on 18 December 2026: one real admin profile exists in the connected project, zero inventory rows exist because the product catalogue is empty, and the auth-user trigger is installed. Do not create a second dummy account just to show a second row.
- Rollback-only database tests passed for product-level stock save, order attribution, shipment deduction, movement attribution, colour-level stock, size-level stock, and multiple colour photo URLs.



## Current implementation audit — 21 December 2026

This section records implementation status, not new user requirements. The latest confirmed product-form rules remain the 18 December sections above.

### Implemented in the current branch

- The product source/platform field has been removed from the live schema and current product form. Supplier references are optional repeatable URLs; the current API stores the entered list as newline-separated text in the existing `supplier_url` field.
- Product-level photo URLs and colour-level photo URLs have separate database tables and are saved separately. Sizes do not have photo fields.
- Product facts remain optional repeatable label/value entries.
- Colour/size structure is hierarchical. Product-level, colour-level and size-level inventory balances are stored by administrator account.
- The catalogue reads and displays balances for all existing administrator accounts. It must not fabricate accounts to fill a layout.

### Corrections made on 21 December

- Other administrators' inventory fields are now read-only in the product editor.
- The product API now filters product-level, colour-level and size-level inventory rows to the authenticated administrator before passing the payload to the service-role save RPC. This is required because hiding/disabling fields in the browser alone is not an authorization boundary.
- Product-level photos are no longer moved into the first colour during edit. They remain available in the product form even when colours exist, and the save payload preserves the product gallery independently from colour galleries.
- The expanded product card shows the product gallery and, when both exist, the selected colour's own gallery separately.

### Verification still required

The Preview build completed successfully and is READY. A signed-in browser review on phone/tablet is still required before treating these changes as accepted. Test product-level photos and colour photos together, then edit and save repeatedly to confirm neither gallery is deleted or reassigned. Test that the signed-in administrator can change only their own physical/in-transit quantities while other account balances remain visible and unchanged.

No binary photo upload or Supabase Storage integration is included. Do not create a Storage bucket. Orders remain deferred until the product-card stage is complete.



## User correction — 22 December 2026 (authoritative photo rule)

This section explicitly supersedes every earlier requirement or implementation note in this document that describes multiple product photos, separate product and colour galleries, or photo galleries intended for catalogue display. The earlier 18 December repeatable photo-row wording was not the intended final behaviour and must not be followed.

- If a product has **no colour variants**, it may have one optional product photo.
- If a product has colour variants, it may have **one optional photo per colour**. There is no additional general/product gallery alongside the colour photos.
- If there is only one colour, that colour has one optional photo.
- A photo is never mandatory. A product and any of its colours can be saved without a photo.
- Catalogue tiles do not display product photos. The photo is viewed inside the expanded product card; when a colour is selected, show that colour's photo.
- Photo file upload / storage may be considered later as a separate enhancement. It is not required now; the current optional URL field is sufficient for this stage.
- Reuse the existing product/colour image storage tables. Do not create a migration or storage bucket just to implement this rule.

### Current code correction

The product editor now has one optional URL field for a product without colours, or one optional URL field inside each colour block. The save API caps product and colour photo arrays at one entry. The catalogue tile image has been removed. The expanded card renders only the selected product/colour image, if present.


### Mandatory primary photo and separate extra photos — 22 December 2026

- Primary photo is required: exactly one primary photo for a product without colour variants, or exactly one primary photo for every colour variant. Products with colours do not use a product-level primary photo.
- The editor must prevent saving when the required primary photo URL is missing or invalid. The server validates this too; client-side required attributes alone are not sufficient.
- Additional photos remain optional and separate from the primary photo. Add them as repeatable URL rows in the dedicated `Дополнительні фото` section. Show them only in the expanded product card in a horizontal slider; never on catalogue tiles.


## Product-card stock presentation correction — 22 December 2026

This is a Products-area display requirement. It supersedes any earlier wording that could be read as saying reserved quantity must never appear in Products: the reservation workflow and its rules remain in Orders, but the resulting reserved quantity must be displayed in the product card. It does not authorise implementation or redesign of Orders.

- The product card must distinguish **physically available**, **reserved**, and **incoming / in-transit** quantities. These are separate figures and must never be presented as one undifferentiated stock number.
- The available quantity is the physical quantity minus the quantity currently reserved. Example: physical quantity 5, reserved quantity 3 → show 2 available and 3 reserved; do not show 5 as freely available. Incoming quantity is displayed separately and is not included in available stock.
- Apply the same distinction to the relevant product / colour / size selection, rather than showing a misleading product-level number when variants have different balances.
- The reservation figure depends on the future Orders workflow and its reservation rules. Orders are explicitly postponed; do not implement, modify or test order creation, reservation, reassignment or stock deduction as part of the current Products work. For now, record this as a required product-card presentation outcome for the later Orders stage.
- Existing Products UI currently displays physical and in-transit quantities by administrator but does not yet display a reserved quantity or derive a free-available quantity. This is an implementation gap, not a reason to start Orders work now.

## Cross-module account model — principle recorded, implementation postponed — 22 December 2026

The shared architectural principle for future modules is a **common model of accounts, permissions and responsibility for actions**. Account scope must not be reduced to visibility/editability of inventory balances. It will eventually govern ownership, responsibility, allowed actions and handoff/transfer workflows across the application.

Examples to design in their own implementation stages include transferring responsibility for an order between administrators and transferring stock between administrator accounts. These are separate workflows under the common model, not features to implement in the current Products slice. No order code, existing database functions or schema are to be changed during the current product-card work.


## Product-card and colour-picker refinement — 22 December 2026

- A collapsed catalogue tile shows exactly one primary photo: the photo belonging to its currently selected colour. The colour can be switched directly on the collapsed tile, before opening it; the tile photo updates with that selection. The expanded card follows the same selected-colour photo rule.
- Collapsed tiles show a compact aggregate stock summary across administrators. Physical available stock, quantity in processing, and incoming/in-transit quantity are calculated as distinct components, but the visual treatment should remain compact rather than turning each into a large standalone panel.
- Expanded cards show the per-administrator breakdown of those quantities.
- Avoid the UI word “reserved”. Use a more natural label for stock currently held/in processing; exact wording remains open.
- Additional photos must be hidden by default behind a compact expandable/sliding control. They appear only after the user taps the control; do not render an always-visible horizontal gallery.
- Current immediate priority is completing product creation and refining collapsed/expanded product cards. Orders remain out of scope.
- The colour picker should not be visible before the user asks to create colours. First show a “Створити кольори” action; reveal the palette only after it is pressed. Use a compact grid of smaller, closely spaced square swatches. This is an initial visual pass, not a final approved design.
