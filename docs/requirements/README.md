# Section and stage requirements

This folder contains detailed requirements for individual admin sections and implementation stages.

## Rules

- One document per section or clearly bounded stage.
- Do not create a full specification for a section before the user is ready to discuss it.
- Start each document with a status: Draft, Discussing, Confirmed, In progress, Implemented or Verified.
- Separate confirmed user requirements, assistant proposals, questions, edge cases and acceptance checks.
- Do not mark a requirement Confirmed unless the user explicitly approves it.
- Keep high-level architecture in `../PROJECT_ARCHITECTURE.md`; link to it rather than duplicating large passages.
- Update the root `PROJECT_STATUS.md` when implementation progress changes.

## Existing requirement records

- [Administrator authentication and mandatory Passkey gate](ADMIN_AUTHENTICATION.md)
- [Products, source import, variants and stock](PRODUCTS_AND_VARIANTS.md)
- [Orders, manual payments and delivery](ORDERS_PAYMENTS_AND_DELIVERY.md)
- [Inventory and shared internal order cards, including manual OLX-source orders](INVENTORY_AND_ORDERS.md)
- [Internal money tracking, including the confirmed FOP / non-FOP classification and Google Sheets evaluation](FINANCIAL_TRACKING.md)

## OLX research

- [OLX Partner API research and official documentation links](../olx/OLX_PARTNER_API_RESEARCH.md)

The OLX research is preparation for a later integration stage. Manual OLX-source order entry is a requirement for the shared order-card workflow and does not depend on API access.
