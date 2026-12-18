# Continuation Point — 18 December 2026

## Where development stands now

The current development focus is a **fully usable manual way to run and manage the shop through the admin application**. The admin itself is the primary working tool: administrators should be able to manage the shop's day-to-day work manually inside it, without depending on Instagram or carrier integrations.

This is a scope and priority clarification. It does not mean every shop module is being implemented at once. Work proceeds through the current area first:

1. Bring the project documentation up to date with the latest discussions and decisions.
2. Continue the **Products** area: inspect the current product cards/editor and continue creating, editing and completing the product-card workflow.
3. Continue refining the application's visual design in the existing app, based on the user's feedback.

**Products are the current focus. Orders are not the next implementation task yet.** Return to order cards after the product work reaches the appropriate point. Nova Poshta API work belongs to the later order stage, not the current product stage.

## Postponed integrations — separate items

The following integrations are postponed for an **unspecified period**. They are separate capabilities and must not be combined into one integration task:

- **Nova Poshta API integration** — postponed. Do not research/configure/implement API waybill creation as part of the current work. The future requirement for manual shop/order management remains separate; postponing the API does not mean postponing the entire order workflow indefinitely. When order cards are reached, the need for manual TTN entry can be considered independently.
- **Instagram integration** — postponed. The admin must remain useful for manual shop management without Instagram connectivity. Preserve the existing Instagram requirements and research for a possible later stage; do not expose unfinished integration UI or start implementation now.

These are postponed, not cancelled. No target date is set for either one.

## Scope clarification

The active direction is **manual shop management through the admin**. Do not let future integrations define or block the current product workflow. The immediate continuation point is product cards and visual refinement, after the documentation has been reconciled with this update.

This note records the user's latest direction on 18 December 2026 and supersedes older project-status wording wherever it incorrectly makes Nova Poshta API or Instagram integration part of the immediate work. Detailed historical requirements remain available for when those capabilities are resumed.
