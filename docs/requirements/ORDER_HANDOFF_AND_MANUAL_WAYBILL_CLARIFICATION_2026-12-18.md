# Order handoff and manual waybill clarification — 18 December 2026

**Status:** User-confirmed requirements for the future order-card stage. This document records requirements only; it does not authorise implementation now.

## Shared work across administrator accounts

- Orders and their records are shared across administrator accounts. The workflow must not isolate an order inside the account that first created it.
- Any authorised administrator who can access the shared admin should be able to continue working with the same order from their own account.
- Example: Olya receives the request, creates and completes the order card, then hands the order over to the mother. The mother opens that same order from her account, prepares/handles dispatch and confirms the relevant action there.
- Handover must be possible before a waybill/tracking number has been entered. For example, the aunt may create and prepare an order while the mother will create the shipment and enter the waybill under her own Nova Poshta account.
- The order should make clear who created it and, where relevant, who it is currently handed to / who performed an important action. Exact assignment UI, permissions, notifications and audit details remain to be designed; do not invent a fixed two-account limit. The system should support the intended multi-administrator model.

## Waybill / tracking number — manual entry

- There is no Nova Poshta API integration in the current scope. Nova Poshta waybills are created separately, outside this admin, by whichever administrator handles shipping.
- The order card must allow a normal manual entry of the waybill/tracking number, regardless of which person or external account created it.
- The number may be entered during order creation or later. It must not be a prerequisite for creating the order or handing the order to another administrator.
- Do not confuse manual waybill entry with Nova Poshta API integration. The API is a separate, postponed capability.
- Instagram integration is also separate and postponed. Neither integration should be required for manual order creation, handoff or status management.

## Order statuses and manual/semi-automatic workflow

- The order lifecycle and status names must be reviewed and designed when development reaches order cards.
- The user wants a convenient, partly automated experience: the system should reflect meaningful progress and offer clear contextual actions (for example, a button to confirm that an order has been sent), rather than requiring the administrator to manually type or select every status at every step.
- Do not assume that saving a waybill alone proves the parcel was physically handed to the carrier. Waybill creation/entry and actual dispatch confirmation are distinct events unless the later workflow design explicitly establishes otherwise.
- The workflow must support the real handoff: one administrator can prepare the order, another can dispatch it and confirm dispatch from their own account; the shared order then reflects that confirmation for everyone.
- Exact status transitions, which actions trigger them, who may perform each action, and whether any transition can be inferred from saved data remain open for the order-card design stage.

## Deferred until order-card work

Do not implement these requirements during the current product-card work. When the order stage begins, revisit:
1. shared order visibility and cross-account handoff;
2. manual waybill entry at creation or later;
3. assignment/transfer before a waybill exists;
4. status model and contextual action buttons;
5. dispatch confirmation by a different administrator from the one who created the order.

This addendum supersedes the 17 December 2026 requirement that the Nova Poshta API should create a waybill as part of order creation in the current planned order workflow. API integration is postponed for an unspecified period. It also clarifies that manual TTN entry is independent of the API and remains required.
