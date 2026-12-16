# Order delivery, payment and unclaimed parcels — open questions

**Date:** 8 December 2026  
**Status:** Discussion notes only. No final accounting rules or implementation approved.

## Confirmed direction

- Sales/inventory accounting is based on the administrator confirming receipt of payment for the goods, not on dispatching the parcel.
- The administrator explicitly marks payment as confirmed in the admin. At that point the goods count as sold, even if they have not yet been shipped.
- Dispatch and tracking-number entry happen later and are separate from the sale-recognition event.
- Customer order details are expected to arrive in the admin through an order form / order-submission workflow. Exact form experience remains unresolved.
- The customer may need to choose a delivery carrier, currently discussed examples are Nova Poshta and Ukrposhta.
- Payment/delivery arrangements may include full prepayment, partial prepayment, or cash on delivery (наложений платіж). These are possibilities raised for later definition, not a final approved list.

## Unclaimed parcel / return scenario

A customer may fail to collect a parcel. This must not silently erase the original order or payment history. It should eventually be possible to record an unclaimed parcel/return as a separate event or outcome.

Still unresolved:
- Whether the customer receives a refund for the goods, and under what circumstances.
- Whether any delivery prepayment is retained, refunded or used against carrier charges.
- Whether the carrier charges delivery in both directions, and who ultimately bears those charges.
- How returned goods are checked and restored to physical stock.
- Whether a parcel is returned to sender automatically or requires another action.

Do not implement carrier-cost deductions, reverse-delivery charges or refund calculations until the actual carrier rules and shop policy are checked.

## Delivery amount and order total — open question

The user raised the possibility that the order total may already include delivery, or that a separate delivery prepayment may be collected. This must be confirmed with the shop administrator before defining totals or accounting.

The data model should not assume that product revenue, delivery amount paid by customer, delivery prepayment and carrier charge are the same amount. Keep these concepts distinguishable in the eventual design, but do not settle the accounting treatment yet.

## Research required later

- Check current Nova Poshta and Ukrposhta rules for cash on delivery, sender/recipient payment of delivery, return-to-sender delivery charges and unclaimed parcels.
- Confirm the shop's actual payment arrangements and what the administrator records as product payment versus delivery prepayment.
- Confirm whether customer order form should offer full prepayment, partial prepayment and/or cash on delivery.
- Define when an order becomes a sale, when physical stock is decremented, and how returned goods are restored. The currently confirmed rule is that sale accounting begins when the administrator confirms payment for the goods; detailed stock movement timing still needs an explicit decision.

## Scope boundary

These are open business/accounting questions, not implementation instructions. Do not change database schema, payment logic, stock logic, carrier integrations or order statuses based only on this note.


## User clarification — current and future workflow (16 December 2026)

- Do not require manual recipient name, phone, city or branch/address in the current order form. The mother creates the Nova Poshta waybill separately in the Nova Poshta app.
- Preserve recipient/customer fields as future integration data, not mandatory manual MVP inputs.
- Planned Instagram workflow: open a conversation in the admin → choose Create order → build an order card from catalogue products → link that order to the exact conversation/customer.
- Populate customer details from the conversation where possible. If details are missing, allow the administrator to send a prepared request to the customer rather than manually re-entering data already available. Exact message wording and chat UI are open.
- Current Nova Poshta workflow remains manual in the official app. Store the manually created TTN on the order and provide search by TTN.
- No direct Nova Poshta API integration is approved for the current stage. It can be considered later if it improves this same order workflow.
- Do not decide the final order-number scheme without further user confirmation.


## Authoritative correction — Instagram order continuation flow (16 December 2026)

This section supersedes the earlier vague wording above about checking for missing recipient data and conditionally requesting it.

- Instagram will be embedded inside the admin. The administrator will work in the relevant buyer conversation there; this is not a separate customer-facing chatbot.
- After discussing the purchase, the administrator creates the order from that conversation, selects products/variants and quantities, and enters the sale price on each order line.
- On the **first** press of «Продолжить», the system sends the buyer a prepared message requesting the delivery details needed for Nova Poshta. This request is part of the intended first-time order flow; it is not conditional on a prior completeness check.
- The buyer replies in the Instagram conversation.
- After the reply arrives, the administrator presses «Продолжить» again. That explicit action starts message parsing: the system extracts the delivery details from the buyer's message and fills the corresponding order/customer fields.
- The next stage may be Nova Poshta waybill preparation/creation. The exact steps, validation and API integration are still to be designed; do not assume that parsing itself automatically creates a waybill.
- Do not make the administrator manually retype the recipient details as the intended normal flow.
- Keep the order linked to the exact Instagram conversation/customer.
- The exact state names and whether the in-progress order is represented as a draft, waiting-for-reply order, or another state remain undecided. Do not invent these mechanics.
- This is a future Instagram-integrated workflow, not a requirement to add recipient fields to the current manual order form. Nova Poshta API is not approved for immediate connection; the current manual TTN storage/search requirement remains separate.


## Further clarification — one order card, delayed waybill creation and batch processing (16 December 2026)

- The administrator can add the already-known product(s), variants, quantities and prices to the order card immediately, while the system is waiting for the buyer to send delivery details. The order card is not held up until recipient details arrive.
- When the buyer's reply arrives, the administrator sees the notification/reply and can continue working on that order. The message parser fills the recipient details into the same order when the administrator explicitly starts that step.
- «Создать накладную» is a later, separate action. The administrator does not have to create a waybill during the conversation or immediately when the buyer sends their details.
- In the intended workflow, the order is considered fully formed after the waybill has been created and attached to it. The earlier product-filled card is a prepared/in-progress order, not yet a fully formed shipment order.
- The same order card must remain available to resume later. The workflow should support collecting several orders during the day and creating their waybills together when the administrator is ready, for example while packing parcels for next-day dispatch.
- Do not create a duplicate order when resuming a prepared card to add recipient details or create its waybill.
- Exact state labels and queue/list organization are open design decisions. Do not force immediate waybill creation or invent a final state machine yet.
- This is a future Instagram-integrated flow; it does not add recipient fields to the current manual MVP form and does not approve connecting the Nova Poshta API now.


## Authoritative correction — persistent order workspace, optional waybill and shared responsibility (16 December 2026)

This section supersedes any earlier wording that implies every order must have a Nova Poshta waybill to exist or be considered a valid order.

### Persistent order card

- As soon as an administrator starts forming an order, the system creates and saves its persistent order card. It is not a temporary unsaved form.
- The card remains saved if the administrator closes the order, leaves the admin, signs out, or the buyer has not yet supplied delivery details. A later buyer reply/notification must let the administrator return to that same card.
- The administrator can finish the order as soon as the buyer's details arrive, or leave it for later and return in the evening/another work session. There is no requirement to finish it immediately.
- Adding products, variants, quantities and sale prices can happen before recipient details arrive. Later message parsing and/or waybill creation updates the same order; it must never create a duplicate.
- A Nova Poshta waybill is a separate shipment action, not a prerequisite for creating or retaining an order. Most orders may use the mother's Nova Poshta workflow, while in a small minority the aunt may dispatch using her own Nova Poshta account/process. The system must therefore allow a valid order to exist and be marked as sent without a waybill created by this admin.
- Keep manual TTN entry and the ability to mark an order as sent for a shipment arranged outside the mother's account. The exact UI and final statuses remain to be designed.

### Chat as the order workspace

- In the future integrated admin, the Instagram conversation is the primary work context for creating and managing the related order card. Chat is not merely a notification inbox.
- Keep the order card accessible from its conversation and keep a simple separate order list/search so the administrator can return to an order even after leaving the conversation.
- The intended interaction is a small number of clear, sequential actions. Do not turn the chat/order screen into a dense CRM or expose every technical state at once.
- OLX may be added later as another manually/integration-supported conversation or intake source, but it is not part of the current Instagram-first implementation. Keep the architecture capable of more than one channel without adding visible OLX complexity now.

### Two administrators — ownership and safe handoff

- Both administrators may have access to the same Instagram account and the same admin.
- When one administrator takes responsibility for working on a conversation/order, the other must clearly see who is handling it.
- The other administrator must not accidentally enter edit actions and interfere with the active handler. A simple read-only indication is preferred over a complicated permission UI.
- Responsibility must be visible across both the conversation and its order card, and there must be a deliberate way to hand the work to the other administrator.
- Do not assume that merely creating an order permanently assigns it to its creator. The user is describing who is currently handling the work; the exact assignment/release rules and exceptional override behavior remain open.

### Before Instagram integration exists — temporary manual bridge

- The current manual admin must still let the administrators move between Instagram Direct and the admin without losing an in-progress order.
- Use a persistent internal order number/reference and a searchable order list. Keep the customer identity in the order using the Instagram username/handle when known, so the administrator can find the correct card again without copying the entire conversation into the admin.
- The order reference is for internal navigation and identification, not a code the buyer must type or send.
- Prefer a simple workflow: start/save the order in the admin, record/select the buyer's exact Instagram handle, then return to Direct; later find the card by that handle or internal reference and continue it. Avoid asking the administrator to transfer all customer messages or details manually.
- The exact order-number format and the simplest way to open the matching Direct conversation before integration remain open design decisions. Do not invent an Instagram deep link or assume account/API access that is not yet connected.

### Visual simplicity

- The system can support persistent drafts, multiple channels, notifications and shared responsibility behind the scenes, but the interface must remain visually quiet.
- Prefer one clear next action at a time, compact ownership cues and a simple list of work needing attention. Avoid adding many status columns, nested queues, dashboards or separate screens unless they prove necessary in actual use.
- Preserve unfinished work without requiring the administrator to remember to save or keep the admin open.


## Authoritative clarification — manual and Instagram order modes are separate (16 December 2026)

This section supersedes earlier discussion notes wherever they mix the two order-intake modes.

### Manual mode is complete and independent

- The first order-intake mode is fully manual. Administrators create and manage orders directly in the admin; Instagram is not involved and is not required for this mode to work.
- This manual mode must remain a complete, useful way to run the shop even after Instagram integration is added. It is not a temporary placeholder and must continue to support work from channels that are not integrated.
- The second mode is the future Instagram-integrated workflow: the administrator works from the relevant Instagram conversation and its linked order card. Instagram is private admin functionality; customers do not see or access the admin.
- Both modes use the same shared catalogue, order records, inventory and operational database. Do not create separate order stores or duplicate order lifecycles by channel.

### Nova Poshta API — investigate whether it can be included in manual mode

- The manual order workflow must work without Nova Poshta API access, retaining manual TTN entry and the ability to mark an externally arranged shipment as sent.
- The user is open to adding Nova Poshta API waybill creation to the manual admin now if the official connection process is genuinely simple and does not require disproportionate verification/approval.
- First verify the current official API onboarding, key/account requirements, sender identity and reference data, waybill creation method, and any access restrictions. Do not assume that connection is effortless or already approved.
- The mother's and aunt's Nova Poshta accounts/processes must not be conflated. If the aunt uses her own account to dispatch, the order must still be markable as sent without pretending the mother's API created that waybill. Any future multi-account API design must keep each credential scoped to its own sender account.
- Keep credentials server-side. API failure must never prevent saving or retaining the order; manual TTN entry and retry remain available.

### OLX — two separate account connections, one shared admin database

- OLX is a later, separate integration; it is not required for the current manual mode or the first Instagram integration stage.
- The mother and aunt use two different OLX accounts. If OLX's official API/access model permits it, each administrator should connect their own OLX account in the admin's OLX area using that account's own authorization/key/credentials.
- Actions made through one connection must use only that connection's account credentials and permissions. Do not use the mother's key to act on the aunt's account or vice versa.
- The admin's catalogue, customers and orders remain shared. Separate OLX account connections are channel credentials/identities, not separate business databases.
- The exact OLX authorization model is unknown. Research whether personal/seller accounts can obtain API access, whether partner/application approval is required, and whether authorization is via OAuth, API key or another method. Do not promise that every account can simply generate a key.
- Keep OLX controls hidden until access and scope are confirmed. Do not add technical integration complexity to the current UI prematurely.

### Interface constraint

The underlying system may support manual intake, Instagram conversations and later two OLX account connections, but the everyday interface must stay simple. Do not expose all channels, credentials or technical states on the order card. Add only the channel controls that are functional and needed at the current stage.


## Authoritative correction — one unified workflow with manual, Instagram and OLX intake (16 December 2026)

This section supersedes any previous wording that treats the three paths as separate systems, or describes Instagram and OLX as unrelated modes/products.

There is one admin, one shared operational database and one order workflow. Work can enter through three paths:

1. **Manual:** an administrator creates and manages an order directly in the admin, with no Instagram or OLX connection required. This is the first path to complete and must remain fully useful after integrations are added.
2. **Instagram:** an integrated conversation/intake path inside the same admin. The administrator can communicate with the buyer and create/manage the linked order in that workspace.
3. **OLX:** another integrated channel inside the same admin, introduced gradually at a later stage after API access and the actual workflow are researched and confirmed.

Instagram and OLX are both part of the integrated-channel direction for the same admin. They are not separate applications, separate order systems or separate databases. Manual entry is the independent path that remains available alongside them.

Every path converges on the same catalogue, customer/order records, inventory, shipment handling and financial records. Avoid duplicate orders and divergent business rules. The administrator should experience one coherent, visually simple workflow, not three separate applications or dense channel-specific dashboards.

The mother and aunt may eventually connect their own separate OLX accounts, each using its own account-scoped authorization/credentials if the official OLX access model permits it. Those connections remain separate from the shared shop data. Do not assume the exact OLX authorization method or availability before official research.

Build in stages: make the manual foundation complete first; add Instagram within the same admin; then introduce OLX incrementally when feasible. Do not build all integrations at once or expose unfinished channel controls.

## Authoritative correction — two separate admin spaces, shared catalogue and controlled cross-visibility (16 December 2026)

This section supersedes the previous “one unified workflow” wording wherever it says there is one shared admin or implies that the mother and aunt can see or operate each other's OLX accounts.

- The mother and aunt have **two separate admin spaces/accounts**. Each registers and signs in with her own credentials/password. This is not one shared admin workspace with two user logins.
- Each has her own OLX account connected only to her own admin space. Neither administrator may see or act through the other's OLX account, listings or credentials.
- The shop catalogue and stock are shared: products are entered once, and shared product/stock facts are visible in both admin spaces. Do not create duplicate personal catalogues or separate stock databases.
- Relevant supplier-order/replenishment events must be visible to both when coordination requires it. For example, if the aunt places a supplier order, the mother can see that it was placed and follow its progress.
- Visibility is not action permission: the mother can see the aunt's supplier-order event/status but cannot submit, edit or confirm the aunt's account-specific action. The same rule applies in reverse. The administrator who owns an external/account-specific action controls it; the other sees only the coordination information needed.
- When goods arrive and shared stock is updated, the resulting stock balance is visible in both admin spaces.
- Instagram, when integrated later, must follow this boundary: separate administrator spaces and account identities, shared catalogue/stock, and only the cross-visibility needed for coordinated work.
- The exact permission model and jointly editable non-account-specific fields remain open implementation details. Do not collapse the two spaces into one admin to simplify implementation, and do not isolate the catalogue/stock into two copies.

This correction changes the architecture boundary, not the current implementation/deployment scope. No Production change or external account connection is authorized by this note.


## Authoritative clarification — Instagram handling and OLX shop-vs-personal conversations (16 December 2026)

This section refines the earlier channel notes. It does not authorize implementation or external account connection now.

### Instagram is one shared shop channel

- Both administrators work with one shared Instagram shop account and its conversations.
- When one administrator accepts/takes a conversation and its order, that administrator is the active handler. The other can view the same order card and see «Ведёт другой администратор» / «Заказ принят другим администратором», but cannot enter conflicting edit/handling actions while it is being handled.
- The exact handoff, release and exceptional override behavior remains open. The purpose is simple: one active handler for a conversation/order at a time, with visibility for the other administrator.
- Instagram activity, shop catalogue, stock and shop orders are shared; do not create separate Instagram shop accounts or separate order databases for the two administrators.

### OLX has separate inboxes; listings are never imported

- Each administrator connects only her own OLX account and sees only her own OLX chats/account-private activity. The two OLX inboxes remain isolated.
- **No OLX advertisements/listings are imported into the shop catalogue, by any import mechanism.** The shop catalogue is maintained independently and is the source of truth.
- An OLX advertisement for an existing shop product is associated with that existing catalogue product by its article/code. An OLX conversation/order matched to a shop product can create a normal shared shop order, with the usual shared stock and financial accounting. The receiving OLX account does not change ownership of the shop data.
- An administrator's personal OLX item is not in the shop catalogue/database. She may discuss it in her own OLX inbox through the admin, but it creates no shop order card, stock movement or shop financial record, and remains invisible to the other administrator.
- Do not treat every OLX conversation as a shop order. Only an intentional match to an existing shop catalogue product enters the shared shop workflow. The article/code format and confirmation UX remain open.

### OLX Delivery versus Nova Poshta

- A shop order from OLX may be fulfilled using OLX Delivery or sent separately through Nova Poshta. These must be represented as distinct shipment paths, not collapsed into one TTN flow.
- Research the official OLX Delivery lifecycle, labels/documents, statuses, payment/settlement and API capabilities before designing or implementing it. Keep the existing Nova Poshta path conceptually separate.
- OLX remains a later stage; no OLX controls, account connections or integration are to be exposed in the current release.
