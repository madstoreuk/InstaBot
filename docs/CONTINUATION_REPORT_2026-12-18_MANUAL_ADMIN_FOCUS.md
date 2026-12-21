# Continuation Point — 18 December 2026

## Immediate work: products and visual refinement

The current stage remains the **Products** area. Resume by inspecting the existing manual product-creation flow and current product-card UI, then refine what is already there: correct the parts the user dislikes, improve usability and visual clarity, and continue completing the product cards. Do not redesign the whole process or invent a new product workflow without discussing it.

The near-term sequence is:
1. Keep project documentation aligned with the latest confirmed discussion.
2. Inspect the existing product creation/editing flow and product card; make the agreed focused corrections and visual refinements.
3. Continue completing the product-card functionality.
4. Return to order cards only after the product work reaches that point.

Do not start order-card implementation as part of this current product task.

## Future order workflow — important requirements already captured

Order cards are deferred, but the following direction must be preserved for that later stage:

- **Transfer between administrator accounts:** an order can be handed from one administrator to another. Transfer moves responsibility and ordinary working access to the receiving administrator; after successful transfer, the previous administrator should no longer continue working on that order. Do not model this as unrestricted simultaneous editing by both administrators.
- **Deliberate handoff:** for example, Olya can create and prepare an order card, then transfer it to the mother. The mother opens it in her own account and handles dispatch. Transfer should be possible at different stages, including before a waybill exists. The exact transfer interaction, confirmation and accidental-action protection will be designed separately during order work.
- **Manual waybill entry:** Nova Poshta waybills are created outside the admin for now. The admin must allow the number to be entered manually, regardless of who created it or under whose external account. The order can be saved first and the number entered later.
- **Order without a waybill:** a saved order without a number is valid, for example with status **«Очікує відправлення»**. This indicates that shipment details still need to be completed. Entering the number completes the shipment information, but by itself must not be treated as proof that the parcel was physically handed to the carrier.
- **Statuses derived from workflow:** when order work begins, design the status display around actual stages and saved data, not a status selector administrators must constantly click. The card should show what stage the order is at and what needs to happen next. Without a waybill, it is awaiting dispatch preparation and should clearly prompt the administrator to create the waybill externally and enter its number. Entering the number means the waybill exists; it does not mean the parcel has been sent. Physical handover to the carrier is a separate event/action, after which the app reflects dispatch. Exact Ukrainian labels and transitions remain open.
- **No current carrier API:** Nova Poshta API integration is postponed for an unspecified period. This is separate from manual waybill entry, which remains required.
- **No current Instagram integration:** Instagram integration is also postponed for an unspecified period and is separate from Nova Poshta. The manual admin/order workflow must work without either integration.

The detailed requirements are in [ORDER_HANDOFF_AND_MANUAL_WAYBILL_CLARIFICATION_2026-12-18.md](requirements/ORDER_HANDOFF_AND_MANUAL_WAYBILL_CLARIFICATION_2026-12-18.md). This clarification supersedes the 17 December requirement for Nova Poshta API waybill creation as part of order creation. API integration is postponed; manual TTN entry remains required.

## Separate postponed integrations

- **Nova Poshta API:** postponed, not cancelled. Do not build or configure it during the current stage.
- **Instagram integration:** postponed, not cancelled. Do not build or configure it during the current stage.

These are two independent future capabilities, not one combined integration phase. Neither is a dependency for the current manual admin.

## Boundaries

- Keep work on `feature/admin-foundation` and Preview.
- Do not touch Production or MadStore 2.0.
- Do not start external account/API configuration or database-destructive work.
- Keep the interface simple and mobile-friendly; refine it from the user's feedback rather than imposing a large redesign.


## Latest order-card clarification — concise waybill warning (18 December 2026)

The latest user clarification narrows the waybill/status presentation described above:

- A saved order **exists even without a waybill number**. Missing waybill does not mean there is no order.
- The visible status stays **«Очікує відправлення»** until physical dispatch is confirmed. Entering a waybill number does not change this status.
- While the number is missing, show only a compact red warning triangle/exclamation icon and a short natural Ukrainian label, with **«Накладну не додано»** as the current wording candidate. Do not use awkward «Потребує накладну» or a long next-step instruction.
- Once the number is entered, hide the warning. No verbose replacement message is needed.
- Disable/prevent **«Відправлено»** until a waybill number exists. After the number is entered, dispatch still requires a separate confirmation of physical handover to the carrier.
- Use concise labels and small, unobtrusive contextual hints/tooltips only where useful; no large hidden text blocks.

This clarification supersedes the earlier idea of changing the visible status when the waybill is entered or showing a long «create waybill and enter number» instruction. Order cards are still deferred; the current implementation focus remains products.


## Correction — order statuses are grouped by meaning, not one universal status (18 December 2026)

Do not read the waybill note above as saying every order always has the overall status «Очікує відправлення». That wording applies only to the **delivery/dispatch stage**. The order needs a broader lifecycle with several stages and outcomes.

Keep separate in the future order-card design:
- **Order lifecycle / processing stage:** more than shipping and delivered; exact stages and Ukrainian labels still need to be mapped.
- **Payment state:** unpaid, partially paid, paid, based on order total and amounts actually received. Payment is not the same status dimension as dispatch.
- **Delivery state:** waybill missing / waybill entered / physical handover confirmed are distinct facts. «Накладну не додано» is a compact warning only while the number is absent; hide it after entry. «Відправлено» cannot be selected before a waybill exists, and adding the number alone is not dispatch.
- **Outcome / exception:** include a separate refusal action/outcome. Orders do not all end in successful delivery. Cancellation/return and their exact rules/labels are not yet decided; do not invent them.

The card should show these groups clearly and compactly, rather than forcing unrelated facts into one status selector. Preserve order total, prepayment and remaining balance as separate financial facts. A previous question about recording the full order amount in «Приход» when only a prepayment was received remains unresolved; do not change that rule by assumption.

This correction is a documentation requirement only. Order implementation remains deferred while the current focus is product cards.


## Latest order workflow clarification — one flow, work queues and financial records (18 December 2026)

Do not interpret the earlier note about distinct payment and delivery facts as a request for several unrelated status systems. The user wants **one operational order progression** whose current stage tells the administrator what needs to be processed next.

- Use work queues/views to group orders by the next work to do. Candidate labels to explore: **«Очікують оплати»**, **«До відправлення»**, **«Відправлені»**, **«Доставлені»**, plus a separate refusal outcome/view. These are examples for the future design pass, not a finalized exhaustive status list.
- Payment is discussed and confirmed between the customer and administrator in Instagram Direct. The app records the amount and administrator's confirmation; it does not verify bank transfers or require a payment-provider integration.
- The card must preserve and compactly show **order total, prepayment/payments received, and remaining balance** (e.g. total 750 ₴, prepayment 150 ₴, remaining 600 ₴).
- A partially paid order must be representable. Do not assume every partial prepayment is enough for dispatch; the administrator deliberately confirms when the order is ready to move from the payment queue to the dispatch queue.
- Do not show «Оплачено» / «Не оплачено» as a second competing master status. Payment amounts are recorded facts that inform the operational stage.
- User explicitly expects financial data to be collected in a **separate table** for later accounting/reporting. Existing context says order records already contain total/prepayment/balance, but the exact separate financial table/schema and its event model are not yet specified. Inspect current schema before implementation; do not assume the existing order fields fulfil this requirement.
- The accounting rule for whether the full order total belongs in «Приход» when only a prepayment has actually been received remains unresolved. Do not invent it or count an unpaid balance as received money.
- Delivery remains part of the same journey: show **«Накладну не додано»** only when no waybill number exists; adding the number removes the warning but does not mean the parcel was handed to the carrier. Confirm physical handover separately before «Відправлено».
- Keep «Відмова» as a distinct outcome. Exact cancellation/return rules are still open.
- Shopify's saved order views and filters are a useful UX reference for queues, not a design to copy literally. Detailed reference and citations are in the requirements document linked from this continuation report.

Order-card work remains deferred. Current focus is product cards.


## Payment routing note saved for the future order-card stage — 18 December 2026

The user has described the payment patterns that the future order card must represent: full amount in advance (route may be ФОП or Не ФОП); a small ~100 ₴ / delivery-sized advance (also may be ФОП or Не ФОП); usual ~150 ₴ prepayment (always classified as ФОП); or no prepayment with NovaPay cash-on-delivery (currently always routed through ФОП). The future order card needs a compact ФОП / Не ФОП selector for applicable incoming amounts, especially the remaining balance, and this classification must feed the finance register's overall ФОП / Не ФОП totals.

This is manual classification only. No bank/NovaPay integration, automatic payment verification, formulas or ledger automation are part of the current stage. The user will explain exact financial logic during implementation. COD selector behaviour remains an explicit clarification point because the user mentioned a selector and also stated COD is always ФОП.

**Current development priority is unchanged: continue implementing and refining product creation/product cards.** Do not switch to orders or finance implementation yet.


## Critical correction — payment scenarios (18 December 2026)

The previous payment-routing note in this report contained misunderstandings. Use this correction instead:

- There is one **delivery prepayment**, entered manually at whatever amount the administrator decides. It is collected to cover delivery if the customer refuses the parcel. It is **always counted as ФОП**; no selector is needed for this field.
- The **remaining balance** has a **ФОП / Не ФОП** selector because the family decides where it will be received.
- **Full amount paid in advance:** choose **ФОП / Не ФОП** for that amount.
- **No prepayment** (prepayment remains zero), payment by **наложенный платёж:** also choose **ФОП / Не ФОП** for the incoming amount. Do not assume this is always ФОП.
- The collected delivery prepayment and actual delivery cost are separate. Delivery cost varies; the difference may be positive (e.g. 100 collected, 80 paid) or negative (100 collected, 130 paid). The future finance table must account for that difference, but the exact formula/entries will be explained by the user later.

Do not use the former incorrect distinction between separate 100 ₴ and 150 ₴ prepayment types, and do not hard-code any amount or force COD to ФОП.

No bank/NovaPay integration or automatic payment verification is requested. Product-card work remains the current priority; order/finance implementation stays deferred.


## Latest payment UI simplification — confirmed selector location (18 December 2026)

The user confirmed: the ФОП / Не ФОП selector is in the **order card**, not the product card.

Minimal order-card fields:
- **Повна сума** — entered manually.
- **Передоплата** — entered manually.
- **ФОП / Не ФОП** — selector for the calculated remainder.

Rule: **Залишок = Повна сума − Передоплата**. The entire entered prepayment is always counted as **ФОП**. The remainder is counted according to the selector. If prepayment is zero, the entire amount follows the selector (including COD without prepayment).

Example: 750 ₴ full amount, 100 ₴ prepayment → 100 ₴ ФОП; 650 ₴ follows the order-card selector.

This is the confirmed compact UI model; do not add a selector to product cards or create separate payment UI flows. No bank/NovaPay integration. Delivery-charge versus collected-prepayment difference is still a later finance-table logic detail. Product-card work remains the current implementation priority.


## Latest product-form decision — remove product source entirely (18 December 2026)

The user explicitly rejected any separate product-source concept. The product form, product API, database and current product requirements must not expose, require or store a source/platform field. Products may have any number of plain supplier/product URLs, including multiple AliExpress and Temu links mixed in one card. The URL list starts empty; «＋ Додати посилання» is always below the rows and each press adds one row. No parsers or supplier APIs are involved. A tiny AliExpress/Temu mark may be derived locally from a clearly matching URL hostname as a visual convenience only; omit it if unreliable or unnecessarily complex. Product facts are approved and must not be changed. Order development remains deferred.


## UI simplicity clarification — 18 December 2026

- Do not add microphone icons, tooltip bubbles, onboarding hints or explanatory popovers beside ordinary, clearly labelled controls such as «＋ Додати характеристику».
- The admin will personally explain the interface to the two administrators. Keep the interface uncluttered; add contextual help only if real use reveals a specific point of confusion.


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


## Work completed after the user's latest phone review — 18 December 2026
- Product form photo heading is «Фото», with repeatable URL rows added only through «＋ Додати фото».
- Each colour can have multiple photo URLs; photos are attached to the colour, never to a size.
- Removed example/placeholder text from all product-form inputs.
- Added database support for product-level photo galleries and separate colour photo galleries; first product photo remains the representative card image.
- Applied migration `20261218190000_add_multiple_product_and_color_photos` to the InstaBot Supabase project. Rollback-only RPC test confirmed 2 product photos and 2 colour photos are saved correctly and left no test product.
- Per-administrator inventory is a confirmed requirement and a verified implementation gap. Current live stock columns remain aggregate. The Preview deployment is intentionally held until the account-keyed inventory model, UI and movement/receipt behaviour are completed, so the next phone review does not use a misleading stock screen.


## Account-based stock implementation completed — 18 December 2026
- Correct model: admin accounts are dynamic; no fixed two-admin fields. Each Supabase auth user is provisioned into `admin_profiles` by a database trigger, and receives separate physical/in-transit balances for each inventory target.
- The product API sends the actual account list and account-scoped balances. The form displays two quantities per existing account. Only one actual account currently exists in the database, so only one row should appear; do not create fake accounts to fill a second row.
- Product-level, colour-level and size-level stock edits persist against the account ID. Inventory receipt/adjustment movements use the signed-in account. New catalog orders are attributed to their creator; stock reservation and shipment deduction stay within that account.
- Applied migrations: `20261218193000_admin_scoped_inventory`, `20261218194500_save_admin_inventory_balances`, `20261218200000_admin_profile_self_access`, `20261218201000_admin_scoped_orders`, `20261218201500_grant_admin_profile_self_select`.
- Verified DB state: one admin profile, zero balances because there are currently no products, account-creation trigger present, authenticated self-profile SELECT privilege and RLS policy active.
- Rollback-only DB checks passed for product-level inventory save, account-attributed order creation/shipment, movement history, and variant-specific colour/size inventory. These checks created no persistent test records.


### Preview build after account-scoped inventory and photo updates — 18 December 2026
- Preview deployment: https://instabot-1kkd64mw6-mad-project.vercel.app
- Stable branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- Deployment ID: `dpl_7FHmhwwKGLCrYdddGMREJw9Tmm7L`; state `READY`; branch `feature/admin-foundation`; source commit `b59d557fe19578b8bf381130ff8f63e1f37e5b8c`.
- Vercel build passed: Next.js compilation, lint/type validation, static page generation (11/11), and deployment packaging. Only the existing lockfile/SWC dependency warning remained.
- This is the first Preview build containing the repeatable product/colour photo URLs and dynamic account-scoped stock UI/API, plus account-attributed order reservation/shipment logic.
- No phone/browser visual acceptance test has been performed yet. Next step is the user's manual review of this new Preview. Production and MadStore were not changed.


### Latest Preview deployment — 18 December 2026 (supersedes earlier Preview build)
- Current Preview deployment: https://instabot-ghop2c65u-mad-project.vercel.app
- Stable branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- Deployment ID: `dpl_3oLZAGGvEQo9AVTZqgQXkZDwg6mm`; state `READY`; branch `feature/admin-foundation`; source commit `f3c5d0ed8bad4031af5d22a28369eda3a043ba9d`.
- Build passed compilation, lint/type validation, all 11 static pages, and deployment packaging. Only the existing lockfile/SWC dependency warning remains.
- The authentication page was checked through the live Preview response: it now says «Вхід адміністратора» and «Fayniy Admin», with no «менеджер» or old «InstaBot» brand text on that screen.
- Product cards now show a separate physical and in-transit quantity for every existing administrator account; detail and edit screens also show account-specific balances. Account rows remain dynamic and are not hard-coded to two.
- Manual phone/browser visual acceptance is still pending. Production and MadStore were not changed.


### Production deployment audit — 18 December 2026
- A GitHub file-create call accidentally omitted the target branch and wrote a temporary SQL migration to `main`. Vercel automatically attempted a Production build for that commit. The file was then deleted from `main`, which triggered a second Production build attempt.
- Both attempts ended in `ERROR` before deployment: `NEXT_NO_VERSION` because the `main` branch did not contain a detectable Next.js dependency/package root. No new Production deployment reached `READY` and no successful deployment was promoted.
- The last successful Production deployment record remains `dpl_9FUb49Ec4L6NenrG7Ytu58CLBZ1L` (`4b88a0e`, Initial commit). A direct check of its Vercel URL returned 404, so a functioning Production app endpoint is not confirmed; this is not a newly successful deployment from this work.
- The accidental file is deleted from `main`. All actual application and migration work remains on `feature/admin-foundation`; all Supabase migrations were applied to the InstaBot Supabase project. Do not make any further changes or deployments to Production or MadStore.


## Superseding photo correction — 22 December 2026

The earlier photo bullets in this 18 December snapshot that mention multiple photo rows or repeatable product/colour photo galleries are superseded. The user clarified that the intended rule is one optional photo for a product with no colours, or one optional photo per colour when colours exist. There is no separate product gallery alongside colour photos. Photos are not shown on catalogue tiles; they are viewed inside the expanded product card. File upload is a possible later enhancement, not current scope. See the authoritative correction in `docs/requirements/PRODUCTS_AND_VARIANTS.md` and the 22 December update in `docs/CONTINUATION_REPORT_2026-12-21_AUDIT_AND_PRODUCT_FIXES.md`.
