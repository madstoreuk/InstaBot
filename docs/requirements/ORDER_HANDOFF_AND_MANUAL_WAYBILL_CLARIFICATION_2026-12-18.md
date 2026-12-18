# Order handoff and manual waybill clarification — 18 December 2026

**Status:** User-confirmed requirements for the future order-card stage. This document records requirements only; it does not authorise implementation now. Detailed status names, assignment mechanics and safeguards will be designed separately when order cards become the active task.

## Transfer of responsibility between administrator accounts

- An order is not permanently tied to the account that created it. It can be transferred between administrator accounts so another administrator can continue the work from their own account.
- **Transfer means responsibility and access move to the receiving administrator.** After a successful handoff, the previous administrator should no longer have ordinary working access to that order. Do not interpret this as both administrators continuing to edit the same order independently.
- Example: Olya receives the request and creates/prepares the order card. She transfers it to the mother; the mother then opens it from her own account and handles the next steps, such as dispatch and confirming that she sent it.
- Transfer should be possible at different stages of the order, including before a waybill number exists. The exact interaction, confirmation step, accidental-transfer protection, permissions and any exceptional/re-transfer flow are deliberately left for the order-design stage.
- Do not hard-code a two-account limit. The model should support the intended multi-administrator setup, while each order has a clear current responsible administrator.
- The interface must make transfer deliberate and hard to trigger accidentally. Do not invent complex restrictions that make the normal handoff difficult.

## Order card and manual waybill entry

- There is no Nova Poshta API integration in the current scope. Waybills are created separately, outside this admin, by whichever administrator handles shipping.
- The order card can be saved before a waybill number exists. This is a valid saved order, for example in a status such as **«Очікує відправлення»**.
- A missing waybill number means the shipment details are not yet completed: the responsible administrator knows that they still need to arrange dispatch and enter the waybill number.
- The admin must allow a normal manual entry of the waybill/tracking number, regardless of which person or external account created it. The number can be added after the order card has been saved.
- The waybill number is needed to complete the shipment information / move the order through the appropriate dispatch workflow. The exact status transition and whether further confirmation is required will be designed later.
- Do not treat a saved order without a waybill as invalid. Do not treat entering a waybill number by itself as proof that the parcel has physically been handed to the carrier.
- Transfer of responsibility must not depend on the waybill already being entered.
- Do not confuse manual waybill entry with Nova Poshta API integration. The API is a separate, postponed capability.
- Instagram integration is also separate and postponed. Neither integration should be required for manual order creation, handoff or status management.

## Order statuses and manual/semi-automatic workflow

- The order lifecycle and exact Ukrainian status names must be reviewed and designed when development reaches order cards.
- The user wants a convenient, partly automated experience: the system should reflect meaningful progress and offer clear contextual actions (for example, a button to confirm that an order has been sent), rather than requiring the administrator to manually type or select every status at every step.
- A saved order awaiting dispatch, an order with a waybill entered, and an order confirmed as physically dispatched are conceptually different stages. Do not collapse them into one state.
- The workflow must support the real handoff: one administrator can prepare the order, transfer responsibility, and another can enter the waybill and/or confirm dispatch from their own account.
- Exact status transitions, which actions trigger them, required fields, safeguards against accidental actions, and who may perform each action remain open for the order-card design stage.

## Deferred until order-card work

Do not implement these requirements during the current product-card work. When the order stage begins, revisit:
1. current responsible administrator and exclusive working access after transfer;
2. deliberate transfer between accounts, including protection against accidental transfer;
3. transfer at different order stages, including before a waybill exists;
4. saving an order without a waybill in a clear awaiting-dispatch status;
5. manual waybill entry after saving the order;
6. distinct status/action for waybill entered versus parcel physically dispatched;
7. contextual buttons and a simple Ukrainian status model.

This addendum supersedes the 17 December 2026 requirement that the Nova Poshta API should create a waybill as part of order creation in the current planned order workflow. API integration is postponed for an unspecified period. Manual TTN entry remains required and is independent of that API.


## User clarification — statuses derived from workflow, not manually toggled (18 December 2026)

- The order status should be **semi-automatic / derived from the actual workflow**. Administrators should not have to keep manually clicking status selectors just to describe what is happening. The application should reflect the current stage from the order's saved information and completed actions.
- The order-creation process itself has stages: what information is still missing, what has already been entered, and what needs to happen next. The order card should make the current stage and next required action visible.
- If no waybill number has been entered, the order is awaiting dispatch preparation. The previously discussed Ukrainian status **«Очікує відправлення»** can represent this pending state, while the card separately indicates the next required step: **create the waybill outside the admin and enter its number**.
- Entering the waybill number records that the waybill has been created/added. It does **not** mean the parcel has been sent. The mother normally creates the waybill before physically handing over the parcel, so these events must remain distinct.
- After a waybill is entered, the order should show that the waybill is present and that physical dispatch is still pending. Actual dispatch must be confirmed as a separate event/action when the parcel is handed to the carrier. The app can then reflect the dispatched stage.
- Therefore, do not design a single manually toggled status field as the entire workflow. Design the order card around the real stages, data entered and explicit actions, with statuses displayed from those facts. Keep exact Ukrainian status labels, transitions and action design open for the dedicated order-card design stage.
- This clarification does not change the current development priority: order cards remain deferred while work continues on products.


## User clarification — compact waybill warning and dispatch gate (18 December 2026)

This clarification replaces any earlier suggestion to show a long next-step instruction or to change the displayed order status when the waybill number is entered.

- If no waybill number has been entered, the order still exists as a saved order. Do not treat the absence of a waybill as meaning that there is no order.
- The displayed order status remains **«Очікує відправлення»** while the parcel has not been physically handed to the carrier. This status does not change merely because a waybill number is added.
- When the waybill number is missing, show a small, immediately understandable warning in the order card: a red warning-triangle/exclamation icon with a short Ukrainian label. Preferred wording to refine for naturalness: **«Накладну не додано»**. Avoid awkward wording such as «Потребує накладну» and avoid long explanatory text.
- Once a waybill number is entered, remove that warning. Do not replace it with another verbose instruction or make the card noisy.
- The **«Відправлено»** action must be unavailable until a waybill number has been entered. It must never be possible to mark an order as dispatched before the waybill is recorded.
- Adding the waybill number is not dispatch confirmation. The order remains **«Очікує відправлення»** until physical handover to the carrier is separately confirmed.
- Keep the interface concise: short labels, small contextual hints/tooltips where genuinely useful, and no large blocks of hidden explanatory text. The user likes helpful, unobtrusive hints, but they must not clutter the card.
- This is a future order-card requirement; current development remains focused on products.


## User correction — order lifecycle, payment and delivery are separate dimensions (18 December 2026)

Important correction: **«Очікує відправлення» is not the permanent or universal status of an order.** It describes only the relevant delivery/dispatch stage. The order has a broader lifecycle with other stages and outcomes, which must be designed and documented separately.

Do not compress every aspect of an order into one status field or one linear list. Keep these concepts distinct in the order card:

1. **Order processing / lifecycle:** the general stage of the order as it moves through work. It must include more than shipping and delivery; exact stages and Ukrainian labels are not yet fully agreed.
2. **Payment state:** separate from the order lifecycle and shipment. The card must distinguish whether the order is unpaid, partially paid, or paid (using the recorded order total and amounts actually received). Do not make «Оплачено» / «Не оплачено» the same kind of status as «Очікує відправлення».
3. **Delivery / shipment state:** a separate dimension. For example, «Очікує відправлення» concerns dispatch, a waybill being entered is only a recorded waybill, and physical handover to the carrier is a separate confirmed event. The compact «Накладну не додано» warning appears only while the waybill number is absent; it disappears after entry. «Відправлено» must remain unavailable until a waybill exists.
4. **Order outcome / exception actions:** the workflow must include an explicit refusal outcome/action (the user described a button for refusal), not only successful delivery. Do not assume every order ends as delivered. Exact handling and labels for refusal, cancellation, return or other exceptional outcomes remain to be clarified; do not silently merge them or invent their business rules.

The order card should present these as clearly separated, compact pieces of information (or grouped indicators), not a confusing pile of interchangeable statuses. The interface should make it immediately clear what stage the order is in, whether payment is complete, and what happened with delivery/outcome. Use concise Ukrainian labels and small contextual hints where useful.

Known related context: order records already need to preserve the total, prepayment and remaining balance; amounts received and the payment state must remain distinguishable. A prior finance clarification about how the full order sum is recorded in «Приход» even when only a prepayment has been received was left unresolved and must not be silently reinterpreted here.

This correction supersedes any wording in the preceding waybill clarification that could be read as saying the order's overall status is always «Очікує відправлення». That phrase applies only to the delivery/dispatch dimension. Detailed lifecycle stages, refusal flow, payment labels/calculation presentation, and how these groups appear in the UI still need a dedicated design pass before order implementation.


## User clarification — one operational order flow with payment amounts and queues (18 December 2026)

This clarification refines the previous section about separate lifecycle/payment/delivery dimensions. **Do not present the order card as several unrelated status systems or independent status selectors.** The user wants one understandable operational progression: the order moves through the work that actually needs to happen. Payment and delivery facts inform that progression; they should not look like competing overall statuses.

### Main order flow and work queues

- The primary status / queue should communicate the order's current operational stage and what work is pending.
- Use practical work queues (tabs/views) to group orders that need the same next kind of attention. Candidate examples for design: **«Очікують оплати»**, **«До відправлення»**, **«Відправлені»**, **«Доставлені»**, with refusal shown as a separate outcome/view. These are design candidates, not a final approved complete list.
- A transition from the payment queue to the dispatch queue should happen when the responsible administrator confirms that the order is ready to proceed, based on the agreement with the customer in Instagram Direct. The admin is not expected to verify a bank transaction or connect to a payment provider.
- Do not make «Оплачено» / «Не оплачено» a second competing master status that sits beside the order's operational stage. Payment progress is reflected by recorded amounts and can inform whether the order is eligible to move to the next queue.
- A partially paid order must be representable. Whether a particular partial prepayment is enough to release an order to dispatch is a business decision/administrator confirmation, not an assumed universal rule.

### Amounts and financial records

- Preserve the order total, amount received as prepayment / payments, and remaining amount due.
- Example presentation inside the order card: total **750 ₴**, prepayment received **150 ₴**, remaining **600 ₴**. The exact visual treatment should be compact and immediately readable.
- Payment confirmation happens between the customer and administrator in Instagram Direct. The admin records the agreed/received amount and deliberately moves the order forward when appropriate; do not imply that the app independently verifies the payment.
- The user expects financial data to be collected in a **separate table** for later accounting/reporting. The exact table structure, event granularity, links to orders, and accounting rules have **not yet been specified or implemented by this clarification**. Do not assume that a single prepayment field on the order replaces the separate financial records requirement.
- Existing project context already includes order total, prepayment and remaining balance on order records. This new clarification adds the need to preserve a separate financial-records dataset/table; before implementation, inspect the current schema and docs to determine what exists and design the missing part without duplicating or overwriting existing data.
- A previously raised question about whether the full order total should appear in «Приход» when only a prepayment has actually been received remains unresolved. Do not record the unpaid balance as money received or decide this accounting rule by assumption.

### Card and list presentation

- The order list should primarily help the administrator process work: queues/views show which orders need attention now.
- The order card should show the current stage, concise next action, and compact payment breakdown (total / received / remaining). The payment figures are information, not a pile of extra independent statuses.
- Delivery details remain part of the same order journey: missing waybill shows the compact **«Накладну не додано»** warning; adding a waybill removes the warning but does not mark the parcel sent; physical handover must be confirmed separately.
- Keep refusal as a distinct outcome/action. Do not assume every order ends in delivery. Exact refusal, cancellation and return rules remain open.
- Small contextual hints/tooltips are welcome when they clarify an action; avoid long hidden explanations and clutter.

### Reference pattern researched

Shopify's order administration is a useful UX reference, not a template to copy literally: it offers saved order views based on filters (including unpaid and unfulfilled queues), while payment and fulfillment information remain visible in order lists/details. This supports the proposed pattern of **work queues + one order card with payment amounts and delivery facts**, rather than forcing administrators to manage several unrelated status selectors. See Shopify Help Center: [Filtering orders](https://help.shopify.com/en/manual/fulfillment/managing-orders/viewing-orders/filtering-orders), [How order statuses work](https://help.shopify.com/en/manual/fulfillment/managing-orders/order-status), and [Searching and viewing orders](https://help.shopify.com/en/manual/fulfillment/managing-orders/viewing-orders/searching-orders).

This remains requirements/design documentation only. Order-card implementation is deferred while the current development focus remains product cards.


## User clarification — payment scenarios and FOP / non-FOP routing (18 December 2026)

The order card must support the following real-world payment patterns. This is manual recording by the administrator; it does not require bank or NovaPay integration. The mother chooses which card/account receives transfers.

- **Full amount in advance:** record whether the amount is routed through **ФОП** or **Не ФОП**.
- **Small advance around 100 ₴ / delivery-sized amount:** this is not invariably routed through ФОП; the administrator must be able to record **ФОП** or **Не ФОП**.
- **Usual fixed prepayment around 150 ₴:** the user clarified that this prepayment is **always ФОП**. Keep it separately recorded from the remaining balance.
- **No prepayment, cash on delivery (наложенный платёж):** currently handled through NovaPay and routed through **ФОП**, according to the user's description.

### Required future order-card control

Provide a compact two-choice **ФОП / Не ФОП** control for classifying the route of the remaining amount / applicable incoming amount. The choice must feed the future financial register's overall ФОП and Не ФОП totals. It is a manual classification only; do not connect NovaPay, banks or payment APIs.

Do not treat the 100 ₴ delivery-sized advance and the 150 ₴ usual prepayment as the same fixed rule. Amounts are examples/current practice, not hard-coded constants.

### Open point to preserve

The user also mentioned a ФОП / Не ФОП selector for cash-on-delivery, but immediately clarified that NovaPay cash-on-delivery is always routed through ФОП. Preserve ФОП as the current COD route and confirm at implementation whether any selector is needed in that case. Do not expose a contradictory non-ФОП COD option by assumption.

The exact moment when the route is selected (intended destination versus actual received route), ledger row timing, formulas and refund accounting remain for the user's later explanation. Do not implement or invent them now.


## Superseding correction — delivery prepayment and route classification (18 December 2026)

This section supersedes the immediately preceding payment-scenario section wherever they conflict.

- There is **one delivery prepayment**. Its amount is entered manually by the administrator and is not fixed (do not hard-code 100 ₴ or 150 ₴). It is collected to cover delivery if the customer refuses the parcel, so the mother does not have to pay that delivery cost herself.
- The delivery prepayment is **always counted as ФОП**. The prepayment field itself has no ФОП / Не ФОП selector.
- The remaining balance has a compact **ФОП / Не ФОП** selector because the family chooses where the remainder will be received.
- If the **full order amount is paid in advance**, use a **ФОП / Не ФОП** selector for that incoming amount.
- If there is **no prepayment** (prepayment = 0) and payment is by **наложенный платёж**, use a **ФОП / Не ФОП** selector for the incoming COD amount too. Do not assume COD is always ФОП; it may be either.
- The amount collected as delivery prepayment and the actual carrier delivery cost are separate values. The actual delivery cost varies: e.g. collect 100 ₴ and pay 80 ₴ (20 ₴ remains), or pay 130 ₴ (mother covers 30 ₴). The future financial table must account for this difference. Exact calculations and ledger entries are deliberately deferred until the user explains them during implementation.

The previous section's distinction between a ~100 ₴ advance and a ~150 ₴ usual prepayment, and its assertion that NovaPay COD is always ФОП, are incorrect and superseded.


## Latest clarification — minimal payment fields in the order card (18 December 2026)

The user confirmed the selector is in the **order card**, not the product card.

Keep the UI concise:
- Enter **Повна сума**.
- Enter **Передоплата**.
- Show/use a **ФОП / Не ФОП** selector for the calculated remainder.

Rules:
- **Залишок = Повна сума − Передоплата**.
- Whatever amount is entered as **Передоплата** is always counted as **ФОП**.
- The remainder is counted as **ФОП** or **Не ФОП** according to the selector in the order card.
- If prepayment is zero, the full amount is the remainder and follows the selector. This also covers the no-prepayment / COD case.

Example: total 750 ₴; prepayment 100 ₴ → 100 ₴ is ФОП, remaining 650 ₴ follows the selector.

This compact calculation replaces separate UI variants for full advance, delivery prepayment and COD. Do not put the selector in the product card. No bank or NovaPay integration. Delivery-cost variance handling remains a later finance-table detail.
