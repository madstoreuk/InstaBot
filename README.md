# InstaBot

The shared internal admin and operations system for the shop. The admin is the foundation; sections and integrations are designed gradually, one at a time.

The mother and aunt currently handle customer conversations manually in Instagram Direct. The customer-facing bot is postponed to a later phase. This is not a public webshop, and no payment gateway is in the current scope.

## Start here

1. [Master Project Prompt](MASTER_PROJECT_PROMPT.md) — project rules, boundaries and collaboration approach.
2. [Project Architecture](docs/PROJECT_ARCHITECTURE.md) — high-level structure.
3. [Project Status](PROJECT_STATUS.md) — what currently exists and the next step.
4. [Documentation map](docs/README.md) — where decisions, requirements, research and ideas belong.

## Current requirements and research

- [Decisions and open questions](docs/DECISIONS_AND_OPEN_QUESTIONS.md)
- [Products, variants and source import](docs/requirements/PRODUCTS_AND_VARIANTS.md)
- [Orders, manual payments and delivery](docs/requirements/ORDERS_PAYMENTS_AND_DELIVERY.md)
- [OLX Ukraine research](docs/OLX_RESEARCH.md)
- [Instagram account inspection](docs/INSTAGRAM_ACCOUNT_INSPECTION.md)

## Ideas and history

- [Ideas folder](docs/ideas/README.md) — later-phase ideas, not approved current work.
- [Working discussion log](docs/WORKING_DISCUSSION_LOG_2026-12-08.md) — chronological background; current decisions take precedence.

## Development

Work on branch `feature/admin-foundation`. Before changing code or database structure, read the Master Project Prompt, Project Architecture, Project Status and the requirements for the specific section being worked on.

The existing app includes earlier bot-first prototypes. The agreed direction is to rebuild the application cleanly in controlled stages rather than extend obsolete flows. Do not delete code or database history blindly; inspect dependencies and preserve data/migration history.
## Current continuation note — 9 December 2026

The current product name is being reconsidered; a replacement has not yet been chosen. Do not treat the existing repository/service identifiers as the final product name or rename infrastructure before the user approves a new name. See [Project Status](PROJECT_STATUS.md) for the current Temu permission request, Playwright/Vercel feasibility investigation and next steps.

The Temu investigation concerns permission for our own limited browser-based scraper to visit individual public product pages—not a request for Temu API access. The shop's commercial activity is in Ukraine; the developer lives in the UK and provides family technical support. No Temu request has been sent and no permission has been granted.
