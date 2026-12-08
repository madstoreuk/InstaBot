# Expected stock and possible pre-orders

**Status:** Parked idea — not approved for implementation.

**Origin:** User discussion, 8 December 2026.

## User's idea

A manager may have only a small physical stock balance while already ordering additional units from a supplier. Example:

- 2 units are physically available in the shop.
- 15 more units have been ordered from the supplier but have not arrived.

The admin should eventually be able to record the expected 15 separately from the 2 physically available. When the delivery arrives, the manager records receipt and the units move into actual stock.

The user also mentioned that this could later make a pre-order workflow possible, where customers can order goods that have not yet arrived.

## Boundary for the current phase

- Recording expected supplier stock is part of the Products requirements being discussed.
- Customer-facing pre-orders are **not** approved for the current phase.
- Do not let expected stock appear as physically available stock.
- Do not allow customer orders against expected stock unless a future pre-order policy is explicitly designed and approved.

## Questions for a later review

- Should expected quantities be grouped by supplier order/delivery, with an expected arrival date and notes?
- Can customers reserve or pre-order expected units, and under what payment/refund rules?
- What happens if the supplier delays, partially fulfils or cancels the shipment?
- How are customers informed about expected arrival dates?
- How does a pre-order affect stock reservation, sales reports and accounting?

Revisit this idea during a later product/order workflow review. It is not permission to build pre-orders now.
