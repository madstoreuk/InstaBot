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

These are working records. Confirm their current status and open questions with the user before implementation.

## Future document slots

Create these only when each topic is discussed:
- OLX integration and personal-vs-shop separation.
- Settings and reports.

The list is an organisational guide, not approval to implement every item.
