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


## User clarification — actual shop assortment and current catalogue UI increment

- The assortment is primarily toys, especially larger soft toys. It is not a broad general household-goods store.
- There may occasionally be practical household items such as a kitchen grater/plate and rarely clothing such as pyjamas. These are exceptions, not the organising principle for the catalogue.
- Do not overbuild a generic product-attribute system around many unrelated retail categories. Keep the product form centred on toys while allowing a few optional facts that also work for an occasional household item or garment.
- Do not require care instructions or package contents as standard fields. Do not force a separate filling field; where useful, filling can be included within the material information.
- The current UI increment uses a short description plus optional individually named facts (initial examples: **Матеріал** and **Розмір / габарити**). Administrators can add or remove fact rows. Each populated fact and the description has its own one-tap copy action in product details; no text selection is required.
- The current UI increment also changes colour handling: a single-colour product does not display a lone colour selector in its product detail. If multiple colours exist, show circular swatches. In the editor, colours are selected from a visible palette; adding another colour exposes every colour group, including the first, and saving is blocked until each group has a palette colour.
