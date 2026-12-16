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
