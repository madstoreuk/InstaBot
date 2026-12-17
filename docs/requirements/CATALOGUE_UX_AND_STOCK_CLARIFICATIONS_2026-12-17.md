# Catalogue UX and product setup clarifications — 17 December 2026

**Status:** Confirmed direction from the user. This document supplements the existing product and inventory requirements. It records requirements only; it does not authorise code changes, database changes or deployment.

## 1. Colour selection and variant structure

- Colour values must not be entered only as free-form text. The administrator should choose a colour from a visual palette.
- A selected colour is represented in the interface by a circular colour swatch showing the actual selected colour. A readable colour name may accompany the swatch where useful.
- One product can have multiple colour groups. The editor must allow adding another colour repeatedly; adding one colour must not lock the product to a single colour.
- Each colour is a parent group. Inside that colour group, the administrator can choose whether the colour has sizes and, if so, add/select its available sizes.
- Each colour may have a different set of sizes and different stock quantities. Do not assume every size exists in every colour.
- Products that have sizes but no colours must still be supported. Products that have colours but no sizes must also be supported.
- The UI must make the hierarchy clear: product → colour → sizes belonging to that colour. Do not flatten all colour/size combinations into an unintelligible list, and do not allow orphan size entries that are disconnected from the relevant colour/product structure.
- The current add/edit interaction is not acceptable if it permits one colour but cannot add a second, or if size creation is detached from the selected colour. Redesign the interaction around the hierarchy above.
- Preserve the existing product/variant records and relationships. Any schema or API changes require prior inspection and a backward-compatible migration plan.

## 2. Product information fields: research before deciding the final set

- Do not invent an arbitrary list of product-information fields based only on assumptions.
- First inspect representative product listings from common suppliers/sellers (including the relevant AliExpress and Temu product pages, and other representative seller listings if useful) to identify the standard information sellers actually provide.
- Use those common seller-facing information categories as the basis for the admin product information fields. The goal is to store the same kinds of information that sellers normally publish, not to create an unusual custom specification system.
- Likely examples to investigate include product description, material, dimensions/measurements, contents/package details, care instructions and other specifications where they are commonly supplied. This is an investigation list, not a final mandatory schema.
- Keep fields appropriate to the product type. Do not force irrelevant values onto every product.
- Each saved information block/field must have its own one-tap Copy action in the product detail view.
- Preserve the distinction between verified supplier information and administrator-written/edited text. Never invent missing facts or silently fill unknown values.
- The final field list and layout must be shown for discussion before implementation.

## 3. Initial stock and incoming quantities

- Product creation must not become an unnecessarily complicated two-person stock-count ceremony.
- One administrator may create the shared product record and enter the quantities known to her, including information supplied by the other administrator through their normal communication.
- The product's stock must still distinguish the two physical holding locations; it must not collapse into one undifferentiated quantity.
- For each location, keep the concepts simple and separate:
  - physically present quantity;
  - quantity ordered / in transit and expected for that location.
- Goods that have not physically arrived must not be counted as physical stock or presented as currently available stock.
- Incoming quantities should be associated with the intended receiving location. The administrator can record that goods are on the way before they arrive.
- When goods arrive, the administrator records the quantity actually received; the received quantity moves into physical stock for that location. Partial receipt must be possible.
- Either administrator may enter the information for both locations if she has been given the figures. Do not require the other administrator to log in and separately confirm the opening balance just to finish creating a product.
- Do not introduce mandatory approvals, repeated confirmations, complex onboarding steps or a large stock setup wizard for this.
- If a quantity is genuinely not yet known, preserve an explicit unknown/not-counted state rather than silently treating it as zero. This is a data-integrity fallback, not a reason to burden the normal product-creation flow.
- Keep the product setup screen compact. Detailed stock movements and receipt handling should appear only where they are useful, not as a wall of fields on every product.

## 4. Work and release process for this area

- The user has explicitly asked that code not be repeatedly rewritten and Preview deployments not be started after each incremental clarification.
- Collect and reconcile all current catalogue/product-card requirements first.
- Update the written requirements and present the consolidated interaction/field proposal for user review.
- Do not change application code, database schema, Storage, API behaviour or start a Preview deployment for these clarifications until the user has reviewed and approved the consolidated plan.
- When implementation is later approved, make a coherent batch of changes and deploy Preview only after that batch is ready for review. Never touch Production as part of this work.

## User correction and clarification — 17 December 2026

This section refines the requirements above and takes precedence wherever an earlier summary is ambiguous.

### Colour and size relationship

- A product with one colour and multiple sizes is still modelled as **one colour group containing its sizes**. “Sizes without colours” must not be interpreted as a product whose sizes float independently while the product's actual colour is ignored.
- A product can have one colour group or several colour groups. Each colour group contains its own applicable sizes and stock quantities.
- The product editor must support adding more than one colour group, while also making a single-colour product straightforward to enter.
- Every colour group uses the visual colour-palette/swatches described above.
- Whether a single-colour product should display a visible colour selector in the compact product card, or simply show its one colour swatch without an interactive selector, is **not decided yet**. Do not hard-code either behaviour before the visual interaction is reviewed.
- A genuinely size-only product (where colour is not a meaningful product option) may still be supported, but this is distinct from a product that has one known colour.

### Seller information fields — exact intent

- The requirement is explicitly to create **separate structured fields**, not one combined description field.
- The reason for researching AliExpress and Temu is practical: administrators will copy product information from those seller listings into Fayniy Admin. Our fields should therefore correspond as closely as reasonably possible to the information categories and labels those platforms/sellers commonly provide.
- Investigate the actual product-detail/specification sections on both AliExpress and Temu. Identify the recurring fields/categories and how they are labelled or grouped; do not rely only on generic e-commerce assumptions.
- Then map those source fields into our own separate structured fields. Examples already raised by the user include material, product size/dimensions, package contents, filling/stuffing (when relevant), description and other seller-provided characteristics. These examples are not a substitute for the platform research.
- The same field should be independently copyable with one tap, so an administrator can quickly answer a customer asking specifically about material, filling, dimensions, etc.
- Fields should be optional where the supplier does not provide the information or it is irrelevant to that product. Preserve the supplier's actual information; do not fabricate missing values.
- Present the researched field list and proposed mapping for approval before coding.

### Location-specific physical stock and incoming goods

- There is one shared product/variant catalogue and one combined shop view, but two separate administrator accounts / physical stock locations.
- The product card must show, at a glance:
  - combined physical stock for the shop;
  - physical stock at each administrator's location separately;
  - combined supplier quantity in transit;
  - supplier quantity in transit to each administrator/location separately.
- On opening the full product card, the per-location breakdown must remain visible: how many units are physically with each administrator and how many units are on the way to each one.
- When entering initial quantities or a new supplier replenishment, the administrator must be able to record both types of quantity against the correct destination:
  - already physically on hand at that location → physical stock;
  - ordered / travelling to that location → in-transit quantity for that destination.
- For example, if 12 units are on the way to one administrator and 7 to the other, record these as two destination-specific incoming quantities, not as one generic expected quantity.
- Each administrator can enter/update the quantities for the location she manages through her own administrator account. If one administrator has been given the other administrator's figures, she may enter those figures too; do not force a separate login/confirmation just to create the product.
- The shared product card must reflect updates from either administrator and calculate the combined shop totals from the two location balances. The per-location values must never be hidden by the combined total.
- When goods arrive, the actual received quantity is transferred from that destination's in-transit quantity into that same destination's physical stock. Partial receipt remains supported.
- Goods in transit are never included in physical stock or current available-to-sell stock.
- Keep this presentation compact: summary totals in the product list/card, with the clear two-location breakdown in the expanded product card. Do not create a cumbersome stock wizard or require both administrators to complete separate onboarding steps.


## User clarification — compact single-colour display and copy-friendly information draft

### Single-colour product display

- The data hierarchy remains product → colour group → sizes belonging to that colour. This remains true even when the product currently has only one colour.
- In the compact product card, when there is exactly one colour group, do not show a redundant colour selector or a lone decorative swatch. Present it visually as one ordinary product.
- If a second colour is added later, show the colour swatches/selector for the available colours, including the original colour. The original colour does not need a permanently visible swatch while it is the only colour.
- This is a presentation rule only; it does not detach sizes from their colour group or change the underlying variant structure.

### Copy-friendly product information — provisional example, not final field schema

The user wants information to be easy to copy when answering customer questions. Do not make the administrator select/highlight part of a long text field.

For an initial example layout, use separate compact information blocks such as:

- **Опис** — a short general product description.
- **Матеріал** — what the product is made of.
- **Розмір / габарити** — dimensions or measurements.
- **Наповнювач** — filling/stuffing, when applicable (for example, a soft toy).
- **Комплектація** — what is included in the package.
- **Догляд** — washing/care instructions, when supplied.

Each block should contain a clear field label, the complete saved value, and its own one-tap **Копіювати** action. Tapping Copy copies the entire value of that one field; no text selection, manual highlighting, or copying the whole product description is required.

The word “характеристики” should not become one large unstructured text box. It is only a general label for the product facts; the actual facts should be split into individually named fields as in the examples above.

This list is deliberately provisional and is only a concrete example to help review the interaction. It is not the final mandatory field set and does not replace the planned research of real AliExpress and Temu product-detail/specification sections. Keep fields optional and show only relevant/populated fields in the customer-facing copy area. Never invent a value when the supplier has not provided it.


## User clarification — colour assignment when adding a second colour

- Keep the underlying structure as product → colour group → sizes.
- If the product has only one colour group, the compact product card should not show a redundant single-colour selector or lone swatch.
- When an administrator adds a second colour group, switch the product into multi-colour presentation and show a swatch for every colour group, including the original one.
- If the original colour group has no palette colour assigned yet, make that omission explicit in the editor (for example, a visible **“Выберите цвет”** prompt on that first group). Do not silently leave the first swatch blank or assume the administrator will remember it.
- Do not allow saving a multi-colour product while any colour group lacks its required palette colour. Guide the administrator directly to the incomplete group.
- Once all colours are assigned, show the swatches/selector for all colour groups. This is a usability safeguard to prevent an incomplete multi-colour setup.

## User clarification — product information should suit the actual merchandise

- The shop's assortment includes large soft toys and practical household items/accessories (for example, kitchen graters), with occasional clothing such as pyjamas. Do not design the information form as if every product were a plush toy or garment.
- Avoid making fields such as care instructions or package contents mandatory or universally prominent. Include them only when useful and when the supplier provides the information.
- Filling/stuffing should not automatically be a separate top-level field for every product. Where relevant, it can be represented as part of the material information, for example **Зовнішній матеріал** and **Внутрішній матеріал / наповнювач**.
- Keep the field set flexible and optional, suitable for both toys and household goods. The final structure still requires the planned review of actual AliExpress and Temu listing attributes before it is finalised.
- The immediate UI example should prioritise easy one-tap copying of a complete individual fact, without requiring text selection. Avoid an oversized generic “Характеристики” text area.


## User clarification — shop assortment and implemented copy/colour interaction

- The shop mainly sells toys, particularly larger soft toys. Occasionally it has a practical household item (for example, a grater plate) and rarely pyjamas. It is not a broad general household-goods assortment.
- Keep the catalogue centred on toys and do not make care instructions or package contents universal/required fields. Filling can be part of material information when relevant.
- The product form now has a short description and optional individual information rows (initial examples: **Матеріал**, **Розмір / габарити**). Administrators can add/remove rows. The product detail has a separate one-tap copy action for the description and each populated fact.
- A single-colour product hides the redundant colour selector in product details. Multiple colours display circular swatches.
- In the editor, colours are selected from a palette. Adding further colours reveals all existing colour groups, including the first; each group must have a palette colour before saving.


## User feedback from Preview review — 17 December 2026

The following corrections are confirmed requirements. They must be reconciled with the whole-app visual foundation; do not implement them as isolated styling patches on the product page.

### Product creation interaction
- Opening the new-product sheet from the add (+) action must not automatically focus an input or open the device keyboard.
- The keyboard must appear only after the administrator explicitly taps an input.
- Do not auto-select or auto-focus the first field on create or edit unless the user explicitly requests it.

### Colour palette interaction
- A native text `select` is not an acceptable colour picker. It opens a platform-sized text menu and does not provide the intended visual interaction.
- Replace it with an in-app visual palette rendered inside the product editor. The palette must show coloured circular swatches; selecting a swatch assigns that colour to the relevant colour group.
- The visual palette must be available for every colour group, including the first. Multi-colour products must show each assigned swatch and prevent saving any unassigned colour group.
- Keep the existing product → colour group → sizes hierarchy. Do not use a full-screen native selector for colour selection.

### Initial location stock during product creation
- The product creation workflow must provide a clear way to enter initial quantities by each of the two administrator stock locations, rather than only a combined/general stock figure.
- For each location, distinguish:
  - physical quantity currently held there;
  - quantity ordered / in transit to that same location.
- Both locations' values must be enterable by the administrator creating the shared product record; do not require the other administrator to sign in to complete creation.
- The values may be entered when known. If a quantity is not yet known, preserve an explicit unknown/not-counted state; do not silently convert it to zero.
- The combined shop totals may be calculated and displayed, but they must not replace or hide the two location-specific breakdowns.
- In-transit quantities must not count as physical or available-to-sell stock. Receiving goods later moves the actually received quantity into physical stock at the same destination; partial receiving remains supported.
- This is a required part of the product/inventory workflow, not a later optional enhancement. Before coding, inspect the existing schema, APIs and movement history and preserve IDs/history; do not introduce destructive delete-and-recreate behaviour.

### Product facts editor
- Do not create default fact rows automatically (including “Матеріал” and “Розмір / габарити”).
- The facts area starts empty. The administrator adds a row only by tapping “Додати характеристику”, then enters its label and value.
- Keep “Опис” as its own separate field and retain one-tap copy for each saved description/fact.

### App header and shared visual foundation
- Centre the “Admin” brand/title in the application header.
- Refine its typography and treatment with a considered font, weight, spacing and alignment. The result should be restrained and polished, not oversized or decorative.
- These changes must be designed as part of one shared visual system for the entire application. Existing sections (including Orders and other already-present pages) must not remain on an older visual treatment while Products is styled separately.
- Before further isolated page-level changes, audit the current app shell and all existing sections, define shared tokens/components (backgrounds, surfaces, text contrast, typography, controls, cards, spacing, navigation and responsive behaviour), then align the existing pages to that foundation in a coherent batch.

### Review and release gate
- The user has not created product records in Preview yet; do not ask them to create test products until the interaction corrections and agreed design are implemented.
- Do not deploy after each clarification. First reconcile these points with the existing catalogue, inventory and app-wide requirements; present one coherent plan for review. Implement only after approval, then deploy to Preview for a focused check. Production and MadStore remain out of scope.


## Further user clarification — stock layout, compact palette, supplier links and light checks

This section is the latest clarification and takes precedence over any earlier conflicting wording in this document.

### Colour choosing versus colour display

- The **colour chooser** is a compact in-app palette made of reasonably sized **square colour tiles**. It is not a text select, a native full-screen menu, or a huge professional colour picker.
- Provide a sensible, limited set of commonly useful colours. Tiles must be large enough for comfortable finger tapping on a phone/tablet.
- After a colour is chosen, represent the selected colour in the product's colour group and product card using a neat **circular swatch**. The square tile is for choosing; the circular swatch is for displaying the selected colour.
- Keep the product → colour group → sizes hierarchy and the existing validation that every colour group in a multi-colour product must have a selected palette colour.

### Required initial stock entry and exact layout

- All four initial quantities are required when creating a product. Do not offer an unknown/not-counted or blank state for these four initial values.
- The administrator entering the product must enter:
  1. physical quantity held by administrator/location 1;
  2. physical quantity held by administrator/location 2;
  3. quantity in transit to administrator/location 1;
  4. quantity in transit to administrator/location 2.
- If there is no quantity for a category, enter **0**. Do not leave it unknown or blank.
- Do not ask for a separate combined/overall stock value. Calculate any combined totals from the four location-specific values; the combined figure must never replace the breakdown.
- Visual layout in the product form: two columns. Top row: physical stock for administrator 1 on the left and administrator 2 on the right, each with its input directly underneath. Bottom row: in-transit quantity for administrator 1 on the left and administrator 2 on the right, each with its input directly underneath.
- Labels may use neutral administrator/location names rather than personal names. Do not hard-code family-role labels.
- Preserve the distinction between physical stock and in-transit stock. In-transit goods are not available-to-sell physical stock. Later receiving moves the actually received quantity from in-transit to physical stock at the same destination, including partial receipts.
- Before implementation, inspect the existing schema, APIs and inventory movement history. Preserve existing IDs and movement history; no destructive delete-and-recreate save strategy.

### Supplier product links

- Rename the supplier-link section/field label to **“Посилання на товар”**.
- Do not show an empty URL input by default with an “optional” label.
- Initially show only an action/button **“Додати посилання на товар”**.
- When the administrator adds a link, show its input. Keep an **“Додати ще одне посилання”** action below it so any number of links can be added.
- Retain the existing supported supplier/source distinction (AliExpress and Temu) and backward compatibility with legacy supplier URL data. Do not add unrelated source types.

### Product facts

- The facts editor starts with no rows. Do not pre-create “Матеріал”, “Розмір / габарити” or any other fact label.
- The administrator adds a fact explicitly using **“Додати характеристику”**.
- Preserve the separate description field and the one-tap Copy action for each populated description/fact.

### Lightweight contextual checks

- Add only occasional, relevant validation or confirmation prompts where they prevent a likely mistake (for example, a missing colour assignment or inconsistent stock/in-transit entry).
- Keep checks short, contextual and non-blocking where possible. Do not turn routine product entry into a multi-step wizard or a barrage of confirmations.

### Whole-app visual consistency and release

- The centred, refined “Admin” header and shared visual foundation apply to the entire app, not only the product editor. Existing Orders and other sections must be brought into the same shared design system.
- The user has asked to deploy the coherent set of changes for Preview review. This does **not** authorise a docs-only deployment presented as a completed UI update.
- Before a Preview deployment, implement the agreed UI and workflow changes in the existing application, verify the relevant APIs/data model and preserve existing data/history, then build and deploy to Preview only. Production and MadStore must remain untouched.

## Latest correction — supplier link button wording

- The section label remains **“Посилання на товар”**.
- The add button must say exactly **“Додати посилання”** — not “Додати посилання на товар”.
- Start with no URL input. After adding one link, keep the add action available below so more links can be added.
- Do not add source/platform selectors, source restrictions, explanatory paragraphs, seller labels, or other extra UI around these links. A link is simply a URL; do not invent additional requirements.

## Implementation progress — first UI slice

The following code changes have been committed to the existing Preview branch:
- Removed automatic focus from the product-name field when opening the editor.
- Removed automatically-created Material and Size fact rows; the facts section starts empty.
- Replaced native text colour selects with a compact in-app square-tile palette; circular swatches remain the display treatment in product details.
- Changed supplier links to an initially empty repeatable list, with the exact add button text **“Додати посилання”**. Multiple URLs are stored in the existing legacy supplier_url text field as newline-separated values for backward compatibility; the API validates each URL separately.
- Updated the existing Orders page branding and dark visual treatment to align it with Products.

### Still not implemented in this slice
- Four required per-administrator inventory quantities and their persistent storage.
- Location-specific stock display and receiving/movement handling.
- A complete shared component/token layer across every existing route.

The active Preview Supabase project is pycwcdtvuqvtgekponkq (the branch-scoped Preview NEXT_PUBLIC_SUPABASE_URL points to this project). Its current schema has only aggregate stock columns on products, colours and sizes, plus aggregate in-transit quantities; no per-administrator inventory table exists. The project currently has zero product and movement rows. Before adding the per-location model, reconcile how order shipment stock deductions are assigned to one of the two administrator locations so that the location balances cannot drift from aggregate stock. Do not display four fields as if they are saved until the backend model and receiving/order movements support them.

### Follow-up implementation details
- The supplier-link action is exactly **“Додати посилання”**; saved URLs are also visible in the expanded product card as simple links.
- The Fayniy Admin header remains centred on desktop and mobile in both Products and Orders.


## 2026-12-17 — Шапка приложения: единая адаптивная структура

**Требование:** убрать надпись «Панель адміністрування» полностью; бренд Fayniy Admin должен иметь собственную отдельную строку/зону и оставаться визуально центрированным. Навигация «Товари / Замовлення» находится в отдельной зоне, кнопка выхода закреплена справа. На телефоне бренд располагается отдельной центрированной строкой над навигацией; на планшете и компьютере бренд остаётся по центру шапки, навигация и выход — справа. Одинаковая структура на страницах каталога и заказов.

**Причина предыдущего дефекта:** в компонентах были независимые структуры header и несколько последовательных блоков CSS с конфликтующими правилами, включая абсолютное позиционирование бренда и мобильную перестройку шапки в колонку. На странице заказов оставалась отдельная шапка с другой навигацией.

**Изменение:** обе страницы используют одинаковые семантические зоны app-brand, app-nav, top-signout; адаптивные правила заданы единым заключительным блоком с явным приоритетом. Подпись «Панель адміністрування» удалена из JSX. Заголовки самих страниц («Товари», «Замовлення») остаются в контентной области, отдельно от шапки.

**Проверка:** требуется сборка Preview и визуальная проверка на телефоне и планшете. Production не затрагивать.


## User clarification — separate pastel brand header, add-on-demand variants, and account-owned inventory actions (17 December 2026)

This section records the latest user direction and takes precedence over earlier conflicting presentation details.

### Fayniy Admin brand header

- Keep the existing page colour palette; the user is generally happy with the current colours.
- Move the **Fayniy Admin** brand into its own distinct header band at the very top of the workspace.
- The header band should span the full available page/workspace width on phone, tablet and desktop; it must not be squeezed into the same row as page navigation/content.
- Use a soft pastel pink surface that harmonises with the existing application palette.
- Give the band generously rounded corners and a soft, restrained shadow. The overall treatment should feel smooth, gentle and polished, not sharp, flat or heavily decorative.
- Keep the brand text simply **Fayniy Admin** for now. Do not add a subtitle or the removed “Панель адміністрування” text.
- Navigation and account actions must remain clearly separated from the brand band and retain a coherent responsive layout.
- This is an app-wide shell/header requirement, not a Products-only decoration. Review Products and Orders together and use one shared implementation/design rule.

### Add colour and size only when requested

- The product editor must not open with an empty colour selector or empty size selector already displayed.
- Initially offer clear add actions: **“Додати колір”** and **“Додати розмір”**.
- When the administrator taps **“Додати колір”**, create a colour group. Only then show the compact in-app square-tile colour palette for that group. The selected colour is displayed as a circular swatch where appropriate.
- Each created colour group owns its own sizes. The administrator can add sizes inside that colour group; do not detach those sizes or flatten colour/size combinations.
- When the administrator taps **“Додати розмір”** without creating colour groups, create a size-only product structure: show the size controls/list directly, without forcing the administrator to create or choose a colour first.
- Do not show a pre-created colour group, blank palette, or empty size row before the corresponding add action.
- The editor must support repeated additions: multiple colours, and multiple sizes in the relevant size-only product or individual colour group.
- Keep the interaction compact and intuitive. The user specifically objected to the current undersized/poor selector and to colour options that do not visibly show their colour names. The revised palette must make the selected colour and its name understandable; do not leave colour choices as unexplained blank-looking tiles.
- Do not add a “colourless”/“без кольору” pseudo-colour as a normal palette option. A size-only product is represented by not creating colour groups, not by selecting a fake colour.
- Preserve existing product → colour group → sizes data relationships and IDs when implementing. Reconcile the new add-on-demand UX with existing saved products rather than destructively rebuilding variants.

### Two administrator accounts and ownership-scoped actions

- The application is one shared shop/admin system with one shared product catalogue and shared information where appropriate, but it will have **two separate administrator accounts**.
- Each account has an identity and a defined set of permissions. Some functions/data/actions are common to both accounts; other actions are restricted to the account that owns or is responsible for the relevant resource/location.
- Do not treat the two accounts as merely two labels in the stock form. Account identity and permissions must be represented in the application/backend access model.
- The two stock locations are associated with the two administrator accounts. The product's shared card can show both locations and their combined totals, but the ownership of each location's stock remains explicit.
- The initial product setup may allow the creating administrator to enter both administrators' known opening quantities (as already specified above). This is an explicit exception for shared setup/data entry; it does not mean that all subsequent location-specific actions are unrestricted.
- A location-specific receipt action — confirming that goods have actually arrived and moving quantity from “in transit” to “physical” — must be performed by the administrator account that owns/manages that destination location. For example, the account associated with location 1 confirms receipts for location 1; the account associated with location 2 confirms receipts for location 2.
- The backend must enforce ownership/permission checks; hiding a button in the UI alone is not sufficient.
- Shared actions and account-restricted actions must be deliberately classified. Do not invent the full permission matrix yet; document and design it before implementation, with the receipt ownership rule above treated as confirmed.
- Order fulfilment and stock deduction must eventually identify the responsible stock location/account. Do not silently deduct from administrator 1, administrator 2, or use FIFO. The order workflow must provide a clear assignment/selection rule before location-specific stock deduction is implemented.
- Keep the required four quantities for every relevant product/variant: physical at account/location 1, physical at account/location 2, in transit to account/location 1, in transit to account/location 2. Combined totals are calculated, never separately entered. Receiving transfers the actually received amount from that same account/location's in-transit balance to its physical balance; partial receipt is supported.
- Preserve auditability: location-specific receipt and stock changes should record which administrator account performed the action, when, for which product/variant/location, and the quantity change.

### Implementation/review gate

- These are confirmed requirements to incorporate into the consolidated product, inventory, authentication and permissions design.
- Do not implement this as four cosmetic fields or a frontend-only permissions check. First inspect and design the database model, APIs/RPCs, authentication identity mapping, inventory movement history, receipt workflow and order stock allocation together.
- Keep the existing shared catalogue and preserve product/variant IDs and movement history.
- Record shared actions versus account-owned actions separately in the future permission matrix. The receipt ownership rule is already confirmed; other restrictions need deliberate review rather than assumptions.
- Do not deploy a documentation-only change as if these UI/workflow features were implemented. Code and Preview deployment remain subject to the consolidated design/review gate already recorded above.


## Separate clarification — current product editor defects observed by the user (17 December 2026)

This is a report of defects in the current Preview form, separate from the new add-on-demand colour/size interaction specified above.

- After a colour has been selected, the old colour selector remains visible. In the redesigned interaction, the chooser should not remain open as a redundant persistent selector after the choice is made. The selected colour should be represented clearly, with an intentional action to change it if needed.
- Stock quantity inputs currently appear in the middle of the colour-selector block. This is a misplaced layout: stock entry must have its own clearly separated section and must not interrupt or overlay colour selection.
- An unrelated text input labelled “необов'язково” appears over/on top of the selector. The user does not understand its purpose and it should not be present there. Remove it from that position; do not invent a replacement field. If the field is actually required for a separately confirmed purpose, first identify its data meaning and place it in the correct section rather than overlaying the colour UI.
- These are current implementation defects to inspect in the actual product editor before redesign. Do not assume the user is asking to preserve any of these controls.

## Explicit separation of independent workstreams

The following are separate workstreams and must not be described as one dependent feature or one UI interaction:

1. **Application brand header:** the full-width pastel-pink rounded Fayniy Admin header is an app-wide visual-shell change. It is independent of product variant creation and inventory logic.
2. **Product variant editor:** add colour and size only after the administrator taps the corresponding add action; colour groups own their sizes. This is a product-form interaction.
3. **Inventory and two-account permissions:** four per-location quantities, receipt ownership, shared versus account-restricted actions and backend permission enforcement. This is a data/workflow/security design.

They may be reviewed and implemented in a coordinated project release if useful, but one is not a prerequisite for another. Keep requirements, implementation tasks and acceptance checks distinct for each workstream.


## Final clarification — the two initial variant actions define the product structure (17 December 2026)

- When a new product has no variants yet, show exactly two initial actions: **“Додати колір”** and **“Додати розмір”**. Do not show an empty colour selector, empty size selector, pre-created colour group, or pre-created size row.
- These are two alternative ways to start defining the product's variants:
  - **“Додати колір”** starts the colour-variant structure. It creates the first colour group and makes it possible to add further colour groups. From this point, any sizes belong inside their respective colour groups. Each colour can have its own size list; sizes are not a separate product-level list in this mode.
  - **“Додати розмір”** starts the size-only structure for a product with no colour variants. Sizes are added directly at product level.
- The choice of structure must remain clear and consistent. Do not mix product-level size-only entries with colour-group sizes in the same variant structure.
- In colour mode, show the add-size action within each colour group, not as a detached product-level size list. In size-only mode, show the add-size action at product level.
- The first tap on “Додати колір” does not mean that the administrator must immediately create two colours; it starts a colour-variant structure that supports one or multiple colour groups. The administrator can add another colour when needed.
- This clarification supersedes any ambiguous wording that suggested a free-standing “Додати розмір” action should remain available alongside already-created colour groups.


## Latest user correction — minimum two colours for colour-variant mode (17 December 2026)

This correction supersedes every earlier statement in this document that permits a colour-variant product to contain only one colour group, including the previous clarification that the first colour may stand alone.

- A product with no meaningful colour options has no colour group. It may optionally have product-level sizes (size-only mode).
- A product with exactly one actual colour is also not a colour-variant product: do not create a colour group or show a colour selector/swatches. Treat it as an ordinary product; add sizes at product level only if needed.
- Choosing “Додати колір” explicitly means the product has multiple colour options. The colour-variant structure must contain at least two colour groups.
- The first colour action must guide the administrator through a multi-colour setup, not leave a valid one-colour structure. The administrator must add and assign a second palette colour before the product can be saved in colour-variant mode.
- If a colour group is removed and only one remains, the product cannot remain in colour-variant mode with one group. Require adding another colour or removing the colour-variant structure and returning to an ordinary product, preserving applicable product-level sizes safely.
- In colour-variant mode, sizes belong only inside their respective colour groups. In ordinary/size-only mode, sizes belong at product level. Never mix these structures.
- The two starting actions remain “Додати колір” and “Додати розмір”; the latter creates size-only mode. Do not show blank selectors or rows before an action is chosen.
- Keep this variant rule independent from the Fayniy Admin header and from two-location inventory/permissions.


## User correction — preserve the beige workspace and isolate the Fayniy Admin header (17 December 2026)

- The existing beige/cream visual theme of the workspace is to remain unchanged.
- The only requested colour addition is a separate, wide, full-width **Fayniy Admin** header band at the top of the workspace.
- The header band should use a soft pastel pink that harmonises with the existing beige surfaces, rounded corners and a subtle shadow.
- The header contains only the text **Fayniy Admin**. No subtitle, explanatory label or “Панель адміністрування”.
- Do not apply a green/dark-green re-theme to the catalogue, order cards, product editor, navigation or other work areas.
- This header is shared across the existing admin sections; implement it as one shared visual component/style source rather than independently duplicating page-specific header rules.
- Before adding new visual rules, remove or consolidate obsolete and duplicate CSS declarations that compete for the same selectors. Do not stack another override block or rely on repeated `!important` declarations to hide earlier rules.
- Preserve the existing beige surfaces, card boundaries, typography and contrast hierarchy except where a separate, explicitly approved adjustment is made.
