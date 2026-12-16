# Product catalogue implementation handoff — 16 December 2026

## Working direction

The user explicitly asked to stop extending the future roadmap indefinitely and start implementing the current stage. The active focus is product creation and catalogue usability. New requirements should be introduced as their development stage is reached.

## Implemented

### Catalogue UI
- Replaced the top-level add-product button and empty-state block with a full-size «Додати товар» tile inside the product grid.
- The add tile is appended after all product cards. When there are no products, it is the first/only tile.
- Two columns on phones, three on tablet-width screens, four on wide desktop screens.
- Product cards show image URL if supplied, name, source, physical stock and expected stock.
- Main navigation is a compact slide-out drawer.
- Product detail and create/edit use the same sheet/card design language. The add tile opens create mode; a product card opens detail, then edit mode.

### Product form
- Required product name and source (AliExpress or Temu).
- Optional supplier URL, representative image URL and description.
- Initial physical and expected/in-transit quantities for products without variants.
- Manual hierarchical variants: colours with optional sizes nested under each colour; size-only products supported.
- Physical and expected quantities are entered at the correct product/colour/size level. A product with variants does not duplicate their stock at product level.
- Product selling price is intentionally not stored in the catalogue; it remains manual on each order line.
- Product detail «Доставлено» action prompts for actual received quantity, allowing partial receipt.

### Persistence and inventory safety
- Product, primary image, colour and size persistence is now one Postgres transaction through public.save_catalog_product(jsonb).
- Existing colour/size IDs are updated in place.
- Removed variants are marked inactive instead of hard-deleted, preserving historical order and inventory references.
- Availability status considers active variant stock.
- Atomic stock movements now ignore inactive variant rows when checking whether a colour/product-level stock target is valid.
- The server API requires an authenticated administrator and calls the RPC using the server-side service client. The RPC is not granted to anonymous or browser-authenticated roles.
- Image handling remains URL-only; no Storage bucket was created.

## Database migrations applied

The Supabase migration history currently contains these product-save changes:
- 20261216205920_save_catalog_product_transactionally
- 20261216210019_save_catalog_product_transactionally (same SQL was applied a second time during setup; both applied versions are retained in the repository so migration history matches the database)
- 20261216210429_refresh_catalog_product_availability
- 20261216210703_respect_inactive_variants_in_stock_movements

The repository migration filenames have been reconciled to those exact applied versions. No existing products or stock rows were deleted.

## Tests completed

- Tested creation of a product with a colour and nested size through the save RPC.
- Tested editing the same product to remove/deactivate the old size and restore colour-level stock.
- Tested a partial receipt against that colour after the old size was deactivated.
- Confirmed the resulting stock and expected quantities and that product availability became in-stock.
- Both SQL tests ran inside explicit transactions and were rolled back. Follow-up queries confirmed there are no test products remaining.
- Current catalogue, order and inventory tables were verified empty before/after the test; no user data was seeded or reset.

## Build / Preview

- Next.js production build completed successfully on Vercel for branch feature/admin-foundation.
- Compilation, lint/type checking, static page generation and serverless function packaging completed.
- Non-blocking warning remains: Next.js reports missing SWC dependencies in the lockfile. Build still succeeds.
- Production was not touched. No Production deployment, alias promotion, or Production environment change was performed.
- Preview is protected by Vercel SSO at project level; user should use their authorized Vercel session.

## Next validation step

Use the current Preview with an authenticated administrator session to verify:
1. Empty catalogue: only the add tile is shown.
2. Add a simple product with product-level stock.
3. Add a colour-only product with colour-level stock.
4. Add a colour with different sizes and separate stock for each size.
5. Add a size-only product.
6. Edit each type and confirm IDs/stock remain stable.
7. Record a partial «Доставлено» receipt and confirm expected stock decreases while physical stock increases.
8. Remove a variant and confirm it is hidden from active selection but its historical rows remain.
9. Check the two-column phone layout and tablet layout.

OpenAI Vision screenshot analysis, supplier scraping, Instagram Direct, finance and Nova Poshta remain outside this current product increment. Do not divert to those modules until the catalogue creation flow is validated.


## Preview result

Preview deployment is READY at https://instabot-f5rgs2xk5-mad-project.vercel.app
- Deployment ID: dpl_GZ2Xh2mYUdHErFKesiMBnY145UcU
- Built commit: 0cfb72a03bc3329356dfc00c4d4253236b200700
- Build passed: compile, lint/type checks, static page generation and serverless function packaging.
- Vercel project SSO protection is enabled; use an authorized Vercel session.
- Authenticated interactive browser testing of create/edit/receipt and phone/tablet appearance remains pending.
- Production was not changed.
