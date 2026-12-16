# InstaBot

Private shared admin and operations workspace for the shop. The current priority is a reliable internal product catalogue and manual Active Orders workflow. This is not a public webshop.

## Start here

1. [Master Project Prompt](MASTER_PROJECT_PROMPT.md) — collaboration rules and project boundaries.
2. [Project Status](PROJECT_STATUS.md) — current state and exact next task.
3. [Full project audit](docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md) — verified code, database and infrastructure state.
4. [Migration reconciliation](docs/architecture/SUPABASE_MIGRATION_RECONCILIATION_2026-12-16.md) — why seven DB migrations exist and how Git differs.
5. [Nova Poshta API research](docs/requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md) — confirmed capabilities and future integration plan.
6. [Project Architecture](docs/PROJECT_ARCHITECTURE.md) — high-level architecture.
7. [Documentation map](docs/README.md) — requirements, decisions, research and ideas.

## Active requirements

- [Products and hierarchical variants](docs/requirements/PRODUCTS_AND_VARIANTS.md)
- [Inventory and Active Orders](docs/requirements/INVENTORY_AND_ORDERS.md)
- [Orders, status lifecycle and delivery details](docs/requirements/ORDERS_PAYMENTS_AND_DELIVERY.md)
- [Daily money register and product economics](docs/requirements/FINANCIAL_TRACKING.md)
- [Decisions and open questions](docs/DECISIONS_AND_OPEN_QUESTIONS.md)

## Later / deferred

- [Ideas folder](docs/ideas/README.md)
- [OLX research](docs/OLX_RESEARCH.md)
- [Instagram account inspection](docs/INSTAGRAM_ACCOUNT_INSPECTION.md)
- No customer-facing chatbot is planned. The private admin is intended to include an internal assistant/helper for administrators (details to be defined). Manual order entry comes first; Instagram integration is the planned second intake mode in the same admin/order system; OLX is later and conditional.
- Passkey hardening remains deferred to the final Production/account-creation stage.

## Development boundaries

Work only on `feature/admin-foundation`. Do not touch Production or MadStore. Do not use TinyFish. Preview auto-deployment must not run after ordinary commits; deploy Preview manually and separately only when a complete stage is ready for end-to-end testing. Preserve existing database records and migration history.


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


## Authoritative scope update — 16 December 2026

The active project is the complete private shop admin, not only the product register and not only Active Orders. Delivery sequence: **catalogue + inventory (with the visual foundation) → full order workflow → money register/product economics**. Nova Poshta waybill creation is included in current order development; manual TTN entry remains required for shipments created under the aunt's account.

For the verified current state, blockers and migration drift, read [the full project audit](docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md) and [current project status](PROJECT_STATUS.md). The audit is read-only and does not claim untested functionality is working.


## Latest scope corrections — 16 December 2026

- The catalogue does **not** have a selling-price field. Selling price is entered per line only when creating an order card. Do not add a price to product cards or the catalogue list.
- Screenshot parsing and OpenAI Vision are cancelled for the current workflow. Product data is entered manually. The screenshot-analysis endpoint and its unused UI state have been removed.
- Stock history remains an internal database ledger only; no dedicated history screen is planned.
- Test rows in all 14 public application tables were cleared with the user's permission. Schema, functions and migration history were retained.
- Nova Poshta integration is researched/documented but not connected; there is no API key yet.
