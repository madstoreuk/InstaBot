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
