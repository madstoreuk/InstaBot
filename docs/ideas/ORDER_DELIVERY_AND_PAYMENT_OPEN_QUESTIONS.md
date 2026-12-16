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
