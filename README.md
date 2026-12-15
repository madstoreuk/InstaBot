# InstaBot

Private shared admin and operations workspace for the shop. The current priority is a reliable internal product catalogue and manual Active Orders workflow. This is not a public webshop.

## Start here

1. [Master Project Prompt](MASTER_PROJECT_PROMPT.md) — collaboration rules and project boundaries.
2. [Project Status](PROJECT_STATUS.md) — current state and exact next task.
3. [Active Orders continuation handoff](docs/CONTINUATION_REPORT_2026-12-15_ACTIVE_ORDERS_HANDOFF.md) — latest technical audit and implementation checklist.
4. [Project Architecture](docs/PROJECT_ARCHITECTURE.md) — high-level architecture.
5. [Documentation map](docs/README.md) — requirements, decisions, research and ideas.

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
- Customer-facing bot and Instagram/OLX integrations are postponed, not part of the current implementation stage.
- Passkey hardening remains deferred to the final Production/account-creation stage.

## Development boundaries

Work only on `feature/admin-foundation`. Do not touch Production or MadStore. Do not use TinyFish. Preview auto-deployment must not run after ordinary commits; deploy Preview manually and separately only when a complete stage is ready for end-to-end testing. Preserve existing database records and migration history.
