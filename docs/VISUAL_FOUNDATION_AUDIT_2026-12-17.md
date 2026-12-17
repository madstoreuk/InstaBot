# Visual Foundation Audit — 17 December 2026

**Repository:** madstoreuk/InstaBot  
**Branch:** feature/admin-foundation  
**Scope:** read-only inspection of the current catalogue UI source.  
**No code, database, environment variables or deployments were changed by this audit.**

## 1. Current entry point

- `app/page.tsx` renders `ProductsWorkspace` from `app/products-workspace.tsx`.
- `app/layout.tsx` imports `app/globals.css`.
- The catalogue component contains substantial component-scoped styling in its own JSX, in addition to the global stylesheet.

## 2. Current visible catalogue structure

The current source implements:
- A top header with a menu trigger, Fayniy Svit identity and «Каталог товарів».
- A slide-out navigation drawer with «Товари» and «Замовлення».
- A product grid with product photo, name, supplier-source badge, physical stock and expected stock.
- A full-size «Додати товар» tile appended to the grid.
- Product detail in a bottom sheet on mobile / side sheet on larger screens.
- Product editing and creation in a shared sheet.
- A mobile-first grid: two columns on smaller screens, three at medium widths, four on wider screens.
- Colour groups and nested sizes in the editor and detail view.
- Stock receipt and adjustment actions.
- An «Додати до замовлення» action and an order-composition sheet in the same component.

These are implementation facts observed in source code, not a claim that every workflow has been accepted visually or runtime-tested.

## 3. Current visual language observed in code

The current catalogue uses a light, muted palette with:
- pale warm-grey page background (`#f7f7f5`);
- white product tiles and sheets;
- dark green primary actions and navigation drawer;
- thin light-grey/green borders;
- green stock availability indicators and beige expected-stock indicators.

The current global stylesheet also contains an older purple/white dashboard style. The actual catalogue component has its own newer green visual styling. This coexistence should be reviewed during a deliberate visual cleanup so that unused or conflicting styles do not remain confusingly active.

No new palette is approved by this audit. The user previously said the overly light/white appearance feels washed together; the next visual pass must address separation and contrast, but the assistant must not invent a final palette without user input.

## 4. Existing server dependencies inside the visual component

The current component is not a backend-independent prototype:
- It loads catalogue records on mount through `GET /api/products`.
- Product creation/editing saves through the existing product API.
- Receipt/stock adjustment actions call the inventory movement API.
- The component contains order composition and order-creation behaviour.

The code and backend already exist and must be preserved. The visual-first decision applies to new design work: do not add new server dependencies or expand business logic before the screen is reviewed. If the visual redesign needs isolated sample data, keep it clearly separated from real records and do not overwrite or mix mock records with the live catalogue.

## 5. Requirements/design mismatches to resolve in the visual stage

1. **Location-aware inventory:** the current detail sheet shows a single physical quantity and a single expected quantity. It even contains a note that recipient detail will be added later. This does not yet represent the later confirmed requirement for one shared catalogue with physical and incoming stock balances at two separate locations, active-order commitments and combined availability.
2. **Catalogue price:** the current editor does not show a selling price, consistent with the latest 16 December requirement that sale price is entered on each order line rather than in the catalogue.
3. **Order controls in catalogue:** the current detail sheet exposes «Додати до замовлення» and the component includes an order composer. The catalogue visual stage should decide how much order interaction belongs here versus in the dedicated order workflow; do not expand this behaviour now.
4. **Source and variant fields:** the current form shows AliExpress/Temu source, supplier URL, description, product photo URL, colours and optional nested sizes. These fields reflect the latest 16 December active product stage and should not be reverted to the earlier name-only MVP wording.
5. **Visual clarity:** the catalogue currently uses a pale background and white surfaces. Improve visual separation and hierarchy in the visual design, but agree the direction with the user before locking colours.

## 6. Recommended next action

Continue with the visual foundation, not backend work:

1. Review the current catalogue screen as the baseline.
2. Collect the user's visual notes gradually, beginning with the overall feel/colour contrast rather than asking for a complete design specification.
3. Agree the catalogue list, product card, product detail and add/edit sheet as one coherent visual system.
4. Implement the visual revision using isolated sample data/client-side state where needed; do not call or mutate real APIs from the prototype.
5. After the user approves the screen, separately plan how to connect it to the existing APIs and how to represent the confirmed two-location stock model safely.

Do not deploy automatically. Do not modify Production, reset data or change the existing database as part of visual work.
