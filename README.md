# InstaBot

Shared internal admin and operations system for the Instagram shop.

## Current direction

The mother and aunt continue customer conversations manually in the existing Instagram Direct account. The web admin is the shared internal workspace for the shop's product catalogue, stock, orders, manual payment confirmation, delivery and reporting.

The customer-facing bot is postponed to a later phase. Do not build automated Instagram conversations, comment-to-Direct or Telegram-based product management now.

This is not a public webshop. No payment gateway is required in the current scope. Keep InstaBot separate from MadStore.

## Project documents

- [Project architecture](docs/PROJECT_ARCHITECTURE.md) — current scope, admin modules, data boundaries and implementation sequence.
- [Decisions and open questions](docs/DECISIONS_AND_OPEN_QUESTIONS.md) — confirmed direction and unresolved business rules.
- [Admin-centred order and stock workflow](docs/ADMIN_ORDER_ACCOUNTING_DIRECTION.md) — order form, manual payment, delivery and accounting workflow.
- [Product import and variant model](docs/PRODUCT_IMPORT_AND_VARIANT_MODEL.md) — supplier data, manual UAH prices, selectable variants and stock.
- [OLX Ukraine research](docs/OLX_RESEARCH.md) — official API investigation for two separately owned accounts and separation of shop vs personal sales.
- [Instagram account inspection](docs/INSTAGRAM_ACCOUNT_INSPECTION.md) — dated observations about the existing Instagram account and its native tools.
- [Working discussion log](docs/WORKING_DISCUSSION_LOG_2026-12-08.md) — historical discussion and proposals. Older ideas are not current requirements unless reaffirmed in the current decision documents.

## Current work

See branch `feature/admin-foundation`.

## Existing code status

The repository contains earlier Telegram webhook and Dialogs/handoff prototype code from the previous bot-first direction. These are legacy prototypes, not approved current workflows. Do not expand them as part of the current scope. Before removing or repurposing code, inspect dependencies and confirm a safe implementation plan.

No live Instagram messaging integration, OLX connection, customer order form, or complete accounting workflow should be assumed to be implemented merely because it is described in project documents.
