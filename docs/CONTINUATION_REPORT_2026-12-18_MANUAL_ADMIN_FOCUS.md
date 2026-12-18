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

Order cards are deferred, but the following user-confirmed direction must be preserved for that later stage:

- **Shared across administrator accounts:** an order is not trapped in the account that created it. Administrators work with the same shared order record from their own accounts. Do not hard-code a two-account limit.
- **Handoff between administrators:** for example, Olya may receive a request and create/complete the order card, then hand that same order to the mother. The mother can open it in her account, handle dispatch and confirm the dispatch action. The aunt may also hand an order over before a waybill exists if the mother will be shipping it.
- **Manual waybill entry:** Nova Poshta waybills are created outside the admin for now. The admin must allow the tracking/waybill number to be entered manually, whether the number was created by the mother or someone else. It can be entered while creating the order or later; it must not block order creation or handoff.
- **No current carrier API:** Nova Poshta API integration is postponed for an unspecified period. This is separate from manual waybill entry, which remains a requirement.
- **No current Instagram integration:** Instagram integration is also postponed for an unspecified period and is separate from Nova Poshta. The manual admin/order workflow must work without either integration.
- **Statuses and contextual actions:** when order work begins, review the status model and make the workflow convenient and partly automated. Prefer clear contextual buttons for meaningful actions (such as confirming dispatch) over making administrators manually change every status. Entering a waybill alone must not automatically be treated as proof that the parcel was handed to the carrier. Exact transitions and permissions remain to be designed.

The detailed, authoritative addendum is [ORDER_HANDOFF_AND_MANUAL_WAYBILL_CLARIFICATION_2026-12-18.md](requirements/ORDER_HANDOFF_AND_MANUAL_WAYBILL_CLARIFICATION_2026-12-18.md). It supersedes the 17 December requirement for Nova Poshta API waybill creation as part of order creation. API integration is postponed; manual TTN entry remains required.

## Separate postponed integrations

- **Nova Poshta API:** postponed, not cancelled. Do not build or configure it during the current stage.
- **Instagram integration:** postponed, not cancelled. Do not build or configure it during the current stage.

These are two independent future capabilities, not one combined integration phase. Neither is a dependency for the current manual admin.

## Boundaries

- Keep work on `feature/admin-foundation` and Preview.
- Do not touch Production or MadStore 2.0.
- Do not start external account/API configuration or database-destructive work.
- Keep the interface simple and mobile-friendly; refine it from the user's feedback rather than imposing a large redesign.
