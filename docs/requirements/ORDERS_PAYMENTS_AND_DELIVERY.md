<!-- Moved into the section requirements folder on 8 December 2026. This document is a working requirements record; confirm current status before implementation. -->

# Admin-centred shop operations — confirmed direction and working outline

**Discussion date:** 8 December 2026  
**Status:** This document records the user's current direction and separates it from workflow details that still need to be designed. It supersedes older assumptions that the customer-facing bot or Telegram manager bot is the centre of the project.

## 1. Confirmed direction from the user

- There is no customer-facing chatbot in the planned product. The private admin is intended to include an internal assistant/helper for administrators; exact tasks and UI remain to be defined. Manual order entry is first; Instagram integration is the planned second intake mode in the same admin/order system. Do not assume automatic replies or customer-facing bot behavior.
- **The admin panel remains.** It is the internal working system for the shop and its managers.
- The mother and aunt will both have access to the same admin panel and shared records.
- Customer conversations continue manually in the existing Instagram account's Direct messages. The admin panel is not a chat client and does not need to contain customer conversations.
- The main problem to solve is unreliable, fragmented record-keeping: money/sales are tracked one way, stock/quantities another way, and some records are still kept on paper.
- The admin should centralise product/stock records, orders, payment state, delivery information and sales history so that both managers work from the same data.
- No direct card payment gateway or online transaction processing is required at this stage. Customers transfer money manually to the shop's payment details.
- The customer-facing order form is sent manually by the mother/aunt after they have discussed the purchase with the customer in Instagram Direct.
- Shipping options for Ukraine are **Nova Poshta** and **Ukrposhta**. Exact service types, tariffs and integrations are not decided.
- Do not turn this into a separate public webshop by default. The existing Instagram account remains the shop's customer-facing presence; the order form is a focused way to collect order details.

## 2. Proposed high-level customer/order workflow

This is the working outline inferred from the user's explanation. The exact statuses, form fields, notifications and payment rules remain to be agreed.

1. **Manual consultation:** the mother or aunt speaks with the customer in Instagram Direct.
2. **Order form:** when the customer is ready, the manager sends a link to a form. The customer submits the order details.
3. **Admin order record:** the submitted order appears in the shared admin panel with a unique order number and all submitted information.
4. **Manager review:** a manager checks the order and marks it accepted or requests correction/cancellation.
5. **Payment instructions:** the admin displays the correct shop payment details and amount for the manager to send to the customer. The customer makes a manual bank transfer.
6. **Customer payment confirmation:** the customer may use a button/link in the order flow to say that payment has been sent. This is only a customer declaration, **not proof that money arrived**.
7. **Manager payment verification:** the mother/aunt checks the actual incoming payment outside the system and then marks the order as paid in the admin.
8. **Dispatch:** after packing and handing over the parcel, the manager selects Nova Poshta or Ukrposhta, enters the tracking number and marks the order as dispatched.
9. **Order history:** the record remains available for later sales, payment, stock and fulfilment reporting.

## 3. Admin panel responsibilities

### Shared access
- Both managers should see the same products, stock quantities, orders and order history.
- Changes made by either manager must be reflected for the other.
- The system should record which manager created or changed important records, where practical.
- Authentication, access roles and account setup still need design.

### Products and stock
- Keep a shared product catalogue for internal operations.
- Allow managers to correct product information and manage available quantities.
- For products with options/variants, stock should be tracked at the sellable option/combination level where necessary.
- Stock should not be reduced merely because a customer submitted a form. The exact point at which stock is reserved or deducted needs an explicit rule.
- Do not treat supplier stock as the shop's actual stock.

### Orders
- Show a clear order list with status, customer, date, amount and delivery method.
- Order details should include customer-provided contact and delivery information, selected products/options, quantities, prices, payment instructions/status, delivery service and tracking number.
- Preserve a full order history rather than relying on paper notes or chat history.
- Support cancellations/refusals and returns/failed-delivery cases, but the detailed rules are still open.

### Payments
- No payment gateway is part of the current direction.
- Payment details/requisites should be maintained in admin settings and selected/displayed for the relevant order.
- The order should distinguish at least:
  - payment instructions not yet sent;
  - payment expected / instructions sent;
  - customer says payment sent (unverified);
  - payment verified by manager;
  - refund or other adjustment, if later required.
- Never automatically mark an order paid just because the customer clicked “I have paid”.
- Whether payment details vary by payment method, manager, deposit/full payment or order type remains to be decided.

### Delivery
- Initial delivery service choices: Nova Poshta and Ukrposhta.
- The manager enters the tracking number after dispatch.
- The admin should clearly show whether delivery is paid, whether a delivery prepayment/deposit was collected, and any amount still due if the user confirms those rules.
- No shipping API integration or automatic label purchase is assumed in the first version.

## 4. Order form — design later

The user explicitly said the form will be defined during the project. Do not invent a final form or force the user to decide every field now.

Likely fields to evaluate later:
- customer name;
- phone number;
- Instagram username (if useful and voluntarily provided);
- delivery service: Nova Poshta / Ukrposhta;
- city/town;
- branch/post office or parcel locker details as appropriate;
- selected products, variants/options and quantities;
- any delivery/payment choice required by the agreed business rules.

The form should collect only what is genuinely needed to fulfil the order. The final field list, customer privacy notice, validation and whether the form can be edited after submission remain open.

## 5. Automatic customer notifications — open design

The user described the idea that after a manager accepts an order, a confirmation message/email should be sent automatically.

This is not yet a final channel decision:
- An email requires the form to collect and validate an email address.
- Instagram Direct messaging may be constrained by Meta's messaging permissions and messaging windows. Do not assume that an order event gives permission to send an arbitrary Instagram message outside the allowed window.
- The first implementation can show the manager a prepared confirmation message to copy into Instagram, unless a permitted notification channel is agreed and verified.
- The same applies to payment instructions and dispatch/tracking notifications: do not assume they can always be sent automatically through Instagram.

Before implementing automatic notifications, verify the current official Meta API rules and choose a reliable customer contact channel. The admin order workflow must remain useful even if notifications are manual.

## 6. Delivery prepayment, refusals and losses — unresolved business rules

The user explained that delivery is paid and that a parcel may be refused after dispatch, creating a return-delivery cost. The shop sometimes asks the customer to pay an amount in advance approximately equal to the delivery cost to reduce this risk.

This requires a clear policy before implementation. Questions to settle later:
- Is the prepayment always collected, or only for selected customers/orders?
- Is it a delivery deposit, an advance toward the order, or a separate amount?
- Is it refundable, retained against actual delivery/return costs, or applied to the final amount?
- What happens if the customer collects the parcel?
- What happens if the customer refuses/does not collect it?
- How are actual outbound and return shipping charges recorded?
- Who approves a refund or deduction?

The admin should eventually record the amounts and outcome transparently, but it must not invent or automate a deposit policy before the owner defines it.

## 7. Reports and export

The mother's stated need is to have sales and money records available in one place and be able to export them. The aunt needs a reliable quantity/stock record rather than paper tracking.

Candidate reports to define:
- orders by period and status;
- sales totals by period;
- amounts expected, customer-reported and manager-verified as paid;
- delivery/prepayment/refusal/return costs;
- current stock and stock movement;
- export to a spreadsheet format such as CSV or XLSX.

Revenue, cash received, outstanding payments, delivery deposits and profit must not be conflated. Profit reporting requires a trustworthy product cost basis, which is not defined in this document.

## 8. Explicitly out of current scope

- Customer-facing AI/chatbot or automatic Instagram conversation.
- Automatic comment-to-DM sales flow.
- A separate public online shop with cart/checkout.
- Direct card processing/payment gateway.
- Automatic bank/payment verification.
- Automatic shipping-label purchase or courier integration.
- Assuming all customer notifications can be sent automatically through Instagram.
- Reels/video editing helper as a required part of the current admin/order scope.

These may be reconsidered separately only if the user asks.

## 9. Open topics to return to

- OLX: the user said they will explain the OLX topic separately. Bring this up in a future planning conversation; do not assume what integration or workflow is wanted.
- Exact order form fields and whether a customer email is collected.
- Payment methods, requisites, full payment vs partial payment, and how the amount is calculated.
- Delivery prepayment policy and refusal/return handling.
- Order status names and transitions.
- Whether an order reserves stock on submission, acceptance or payment confirmation.
- What the automatic “order accepted” confirmation should be and which channel is permitted.
- Manager access, roles and audit trail.
- Reports and export format.
- Whether product management needs import/parser features in the first admin release.

## 10. Implementation principle

Build this as a simple, mobile-friendly, shared internal admin system. Start with accurate shared product/stock records and a dependable order lifecycle. Do not add a chatbot, a public webshop or payment integrations. Before coding, inspect the current InstaBot repository and Supabase schema and reconcile older documents so that cancelled bot assumptions do not accidentally drive implementation.

**No application code, database schema, Meta settings, production deployment or customer-facing behaviour is changed by this document.**


## 11. User-confirmed order workflow additions — 8 December 2026

The following details were confirmed after the initial outline above and take precedence where earlier wording is less specific.

### Order lifecycle

1. Customer submits the order form; the order appears in the admin and is linked to the Instagram customer/conversation wherever the available Meta identifiers and form handoff allow.
2. Administrator reviews the order and uses a prepared payment-instructions message. The message is visible in the order and can be copied with one tap. The admin also provides an action to open the relevant Instagram conversation/customer destination.
3. Customer sends a Direct message saying that payment has been sent, or otherwise reports payment. The incoming message event must appear in the admin and be associated with the relevant order where reliable matching is possible. Show a distinct state such as **«Покупець повідомив про оплату»** and notify the administrator.
4. A customer statement or screenshot is not proof of receipt. The administrator checks the actual bank transaction and explicitly confirms payment in the admin. Only then is the sale recorded and the applicable shop stock reduced according to the confirmed stock rule.
5. A paid order remains visible as awaiting dispatch. It must not be marked complete merely because payment was received.
6. After dispatch, the administrator selects the carrier, enters the tracking number and uses a prepared tracking message. The message is visible and copyable; an action opens the same customer's relevant Instagram conversation so the administrator can paste and send it manually.
7. Once tracking information is saved and dispatch is confirmed, the order moves to **«Відправлено»** / completed fulfilment state. Preserve its order and payment history.

### Admin-first manual Instagram actions

- Each order must visibly identify the customer and provide an Instagram destination action associated with that order. Prefer the exact Direct thread if Meta exposes a reliable deep link; otherwise use the best verified fallback (profile or relevant Instagram destination) and do not pretend it opens the exact thread.
- Provide one-tap copy controls for prepared messages, at minimum:
  - payment instructions / requisites and amount;
  - optional payment follow-up (wording to be defined);
  - dispatch confirmation with carrier and tracking number.
- Message text should be generated from the order's actual saved fields, shown for review, and copied to the clipboard. The administrator sends it manually in Instagram; do not send it through the Meta API.
- The order screen should make the next required action obvious: review order, send payment details, verify reported payment, prepare/record dispatch, or send tracking details.
- Keep the action context tied to the order (order number, customer, items) so the administrator can return to the correct record after switching to Instagram.

### Status distinctions

At minimum, keep these events/states distinct:
- New order submitted.
- Payment instructions prepared/sent manually (recording the admin action is desirable; do not claim Instagram delivery was verified).
- Customer reported payment sent — unverified.
- Payment verified by administrator.
- Paid, awaiting dispatch.
- Dispatched with carrier and tracking number.
- Fulfilment complete.

Do not collapse customer-reported payment into verified payment. Do not reduce stock twice (payment confirmation is the sale/stock event; dispatch is a separate fulfilment event).

### Meta/API feasibility boundary

Receiving a new incoming Direct message event and showing it in the admin is a required capability to investigate and implement subject to the actual Instagram API product, permissions, webhook subscriptions and App Review. The app may flag likely payment-related wording, but such detection is only a notification aid; it must never automatically verify payment. Do not promise that every message type, attachment or exact-thread deep link is available until tested against the selected Meta API path.

The Meta 24-hour messaging window does not require the app to send these prepared messages: the administrator copies the text and sends it manually in Instagram. This is the intended approach for payment details and tracking updates.

## 12. Explicitly not authorised by this requirements update

This update records product requirements and does not itself authorise database migrations, Meta app creation/configuration, permissions, webhook deployment, changes to Supabase RLS, or Production deployment. Inspect current code, database state and Meta capabilities before implementing each slice. Production remains untouched.


## Superseding order-card direction — 15 December 2026

Read this section together with the latest dated requirements in `INVENTORY_AND_ORDERS.md` and `FINANCIAL_TRACKING.md`. Where this older document describes a customer-submitted form, Instagram-linked order, verified payment workflow, platform-specific source, or permanent order history, those assumptions are not the current agreed order-card workflow.

Current direction:
- One simple internal order card and one shared order lifecycle, regardless of whether the customer first contacted the shop through Instagram, OLX or another route.
- Create and manage cards manually. Do not integrate Instagram or OLX now; do not require a channel selector.
- Current temporary lifecycle: Created → Awaiting dispatch → Sent → Delivered or Refused. The administrator changes statuses manually.
- On Delivered or Refused, safely create the applicable daily-register operation and then remove the temporary order card. The daily register remains; resolved cards are not retained as permanent order history under the current rule.
- The order card includes a simple **ФОП / Не ФОП** classification. It is not a bank-card/account destination and does not select a specific FOP.
- Daily summaries must split the relevant totals into ФОП and Не ФОП.
- Product cards remain shared catalogue records and are selected into order cards; they are not duplicated by customer channel.

Older sections below are retained as project history and background, not as authority where they conflict with this correction.



---

## Authoritative correction — manual temporary order cards (15 December 2026)

**This section supersedes all earlier conflicting order-form, channel-specific, Instagram-linked, payment-reporting and permanent-history assumptions in this document.** The older material remains historical context only.

### Current scope
- The administrator creates order cards manually after a customer conversation.
- All orders use the same workflow regardless of whether the customer came from Instagram, OLX or another source. Do not add a channel selector or source-specific behavior.
- No public/customer order form is required for this stage.
- No Instagram or OLX API integration is part of this workflow.
- The card is temporary operational state, not a permanent order archive.

### Order card fields and actions
- One or more products selected from the existing catalogue.
- Variant selection follows the catalogue hierarchy: colour first, then sizes available within that colour; size-only products show sizes; products without variants need no selector.
- Quantity for each line.
- Manually entered unit sale price in UAH for each order line. The product catalogue does not define a fixed selling price.
- Total calculated from order lines.
- Prepayment amount and calculated remaining amount (total minus prepayment).
- Simple **ФОП / Не ФОП** classification. This is not a bank account, card or specific-FOP selector.
- Tracking number and return-delivery cost where applicable.

### Lifecycle
`Created → Awaiting dispatch → Sent → Delivered | Refused`

- The administrator changes statuses manually.
- Saving a tracking number moves the order to `Sent`.
- Delivered and Refused are final resolution actions.
- The temporary card is removed after the required financial-register writes succeed. Do not retain a permanent resolved-card archive under the current requirement.

### Stock
- Creating a card does not reduce physical stock.
- Active order quantities are tracked separately from physical stock and expected incoming stock.
- Prevent overselling using server/database concurrency-safe logic.
- Editing/cancelling/resolving an order must update its active commitment correctly.
- Do not double-decrement stock when the order is resolved.

### Minimum money-register dependency
The full finance dashboard is a later section, but the minimum daily-register persistence needed to complete order resolution is part of this workflow:
- On card creation, write the full agreed order amount to **Приход** dated on the card creation date, even if only a partial prepayment was received. The card separately retains prepayment and remaining amount.
- On Delivered, do not write income again.
- On Refused, write the unpaid remainder (total minus prepayment) to **Возврат** dated on the refusal date; prepayment remains retained in the currently agreed workflow.
- Record return delivery cost in **Доставка возврата** on refusal date.
- These writes must be atomic and idempotent. Remove the temporary order card only after successful completion.
- Keep one combined daily money register. Show ФОП / Не ФОП summary figures beside it; do not split it into two ledgers.

### Testing
This is a development project and is not in live use. Use ordinary Preview/development order records to test the actual workflow. No separate isolated test-order mode or parallel test architecture is required. Clean up only known test records after testing; never reset or truncate unknown existing data.


## Final roadmap clarification — two intake modes (15 December 2026, 17:23 UTC)

The earlier 15 December sentence saying this section supersedes all Instagram-linked/order-form requirements was too broad. **Do not treat all older Instagram integration requirements as deleted or cancelled.** Preserve compatible customer/order association, Instagram event intake, webhook, notification and administrator-controlled handoff requirements for the planned second intake stage. Older customer-submitted forms and automatic-reply ideas remain historical/proposals unless separately confirmed.

The intended product has two intake modes over one shared order system:

- **Manual mode — current stage and initial use:** administrator creates the card manually. This is the only mode shown to administrators in the current release.
- **Integration-driven mode — future:** Instagram is the first planned integration. Later, eligible Instagram events/customer order submissions may create or associate an order in the same canonical order system. OLX is a later, conditional integration after separate feasibility review and shop-vs-personal-sales separation.

Both modes must use the same order records, catalogue references, status lifecycle, stock commitments and money-register rules. Do not build separate platform-specific order systems.

Unfinished integration controls/screens must remain hidden/disabled and must not be presented as usable UI. Integration functionality can be developed separately and exposed only after it is functional and deliberately enabled.

The current manual-order implementation must not depend on Instagram or OLX being connected. Conversely, keeping integrations out of the current UI does not cancel their future roadmap requirements.


## Authoritative clarification — internal assistant and Instagram integration roadmap (15 December 2026, 17:34 UTC)

This clarification supersedes older wording in this document wherever it conflicts.

- **There is no customer-facing chatbot in the planned product.** Do not describe a customer chat-bot as postponed to a later phase, and do not build a bot chat interface for customers.
- The product is a **private internal admin with an assistant/helper for the administrators**, especially to make the mother's day-to-day shop work easier. This is not a separate Telegram bot or a customer chat. The exact assistant tasks and UI are not yet fully specified; do not invent or implement them before they are defined.
- The order system has two planned intake modes sharing one canonical order model and lifecycle: **(1) manual entry first**, which is the current implementation; **(2) Instagram integration second**, which will bring relevant customer/order context into the same admin and help the administrator work with the conversation and catalogue. Instagram is an integration of the internal admin, not a customer-facing bot.
- Preserve relevant Instagram requirements for event intake, customer/conversation association, product association, notifications and administrator-controlled handoff where they remain compatible with this direction. Do not assume every old customer-submitted form or automatic-reply proposal is approved; retain such material as historical/proposal unless separately confirmed.
- **OLX is later and conditional**, after API feasibility and separation of shop sales from personal-item sales.
- No Instagram/OLX integration controls are exposed in the current manual-first release. This release boundary does not cancel the planned Instagram second stage.
- Both intake modes must use the same products/variants, order records, stock commitments, status lifecycle and financial rules. Do not create separate order databases or parallel workflows.

The historical discussion log may retain older chatbot wording as history, but it must not be treated as current product direction.


## Authoritative development-process update — 17 December 2026

The project now follows the visual-first, incremental process in `docs/DEVELOPMENT_PROCESS_AND_PHASES.md`.

- Manual order entry remains the first order-intake mode; future Instagram intake must use the same canonical order model.
- The order module remains a later feature slice after the catalogue/inventory visual foundation.
- Before implementing order-card screens or changing order APIs/database behaviour, first reconcile the existing confirmed order-card requirements and design the visual order list/card with the user.
- The order card must eventually accommodate delivery/waybill information within the order workflow. Nova Poshta API creation and manual TTN entry are both intended; neither is authorised for implementation during the current catalogue visual stage.
- Existing order, inventory, finance and delivery requirements remain recorded. This sequencing update does not resolve open business rules or authorise new server-side implementation.


## Authoritative user clarification — Nova Poshta within order creation (17 December 2026)

This section is the latest confirmed direction and supersedes the 16 December audit note that described Nova Poshta as external/manual only, as well as any older wording that postpones API waybill creation beyond the order workflow.

- The administrator creates the order card in the admin and should be able to create the Nova Poshta electronic waybill (ЕН/ТТН) as part of that same order-creation workflow. Do not make this a separate shipping application or an unrelated later task.
- The workflow must also retain manual TTN entry. This is required when a parcel is created outside the admin, including under another person's Nova Poshta account.
- The order must be saved in the admin database independently of carrier API success. A failed/unavailable Nova Poshta request must not lose, roll back or duplicate the order; allow retry or manual TTN entry.
- Waybill creation must be an explicit action after the administrator has reviewed the recipient and parcel details. Do not silently create a shipment merely because an order form was opened or saved.
- Recipient/parcel fields needed for API creation should be collected or reused in the same order workflow. They are required to create the carrier waybill, but incomplete delivery details must not prevent saving an otherwise valid order when the administrator intends to enter a TTN manually later.
- API-created and manually entered TTNs converge on the same order tracking field and dispatch lifecycle. Preserve the source (API-created/manual) and Nova Poshta document Ref where available.
- Saving a TTN follows the agreed status rule, but the order must not be treated as physically handed over merely because a waybill was generated. Keep waybill creation and actual dispatch/handover semantically distinct; confirm exact status transition in the order workflow design.
- Use the mother's configured Nova Poshta business account for API creation unless the user later changes this. Do not add or assume API access to another person's account. Never assume sender refs or credentials are interchangeable.
- This is a confirmed requirement for the order module, not permission to implement it during the current visual-foundation stage. Follow the visual-first development process before changing code, database, credentials or deploying.



## Superseding order scope correction — 18 December 2026

Use [Manual Admin Focus — 18 December 2026](../CONTINUATION_REPORT_2026-12-18_MANUAL_ADMIN_FOCUS.md) as the latest user-confirmed order/delivery decision. It supersedes the 17 December Nova Poshta API-in-order-creation wording above.

- Order-card implementation is deferred until the Products/product-card stage is complete.
- Nova Poshta API creation is postponed for an unspecified period. Do not build or configure it now.
- Manual TTN entry remains required. A saved order may have no TTN. Adding a TTN only records that a waybill exists; it does not confirm physical handover or change the order to shipped.
- «Відправлено» requires a separate physical handover confirmation and cannot be inferred from a TTN.
- Order responsibility can be transferred between administrators; after transfer, the former owner should no longer continue working on the order.
- Preserve one operational order progression with work queues, payment amounts, delivery facts and refusal outcome. Do not build competing master status systems.
- Delivery prepayment is manually entered and always counted as ФОП. The remaining balance uses the ФОП / Не ФОП selector. Full prepayment and zero-prepayment/COD follow the selector. Do not assume fixed deposit amounts or automatic payment verification.
- Instagram integration is separately postponed; manual order work must not depend on it.
