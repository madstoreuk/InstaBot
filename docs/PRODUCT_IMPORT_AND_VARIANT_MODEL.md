# Product import, manual pricing and selectable variants

**Status:** requirements captured on 8 December 2026. This document records the confirmed direction and a proposed implementation model. It does not authorize public Shop publication or any MadStore changes.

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
- Existing product-level price remains the default selling price.
- Optional combination-level selling price override is manually entered and is blank unless the manager needs a different price for that combination.
- Extracted supplier price and currency are kept separately as source/reference data and are never shown to customers as the shop's price.
- No automatic sale/discount price generation.

### Availability
- Product-level availability remains manager-controlled.
- Combination availability is also manager-controlled and applies only to combinations the shop has selected to sell.
- Do not automatically decrement stock or assume supplier availability equals the shop's availability.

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
