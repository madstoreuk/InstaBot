# Project Scope and Module Map

**Last updated:** 17 December 2026  
**Status:** Organising map based on user-confirmed direction and existing requirement documents. This is not a complete specification and does not authorise implementation of every module.

## 1. Product definition

A private, shared, mobile/tablet-first administration application for the shop. It centralises product information, stock, orders, fulfilment and internal money records for the two administrators.

It is not:
- a public webshop or public product catalogue;
- a customer-facing chatbot;
- a replacement for Instagram Direct as the current customer communication channel;
- a formal tax-reporting or statutory accounting system.

The administrator-facing application may eventually include an internal assistant/helper. Its responsibilities and interface are not yet defined.

## 2. Main modules

| Module | Purpose | Current place in the plan |
|---|---|---|
| Admin foundation | Navigation, shared access, responsive layout and common interface patterns | Visual foundation; design gradually |
| Products catalogue | Product records, photos/links, descriptions and sellable variants | First visual feature slice |
| Inventory | Physical stock, goods in transit to each administrator/location, receipts, adjustments and stock availability | Designed with catalogue; connect after visual approval |
| Orders | Create and manage internal order cards using catalogue products/variants | Next major operational module after catalogue/inventory |
| Delivery and fulfilment | Dispatch details, Nova Poshta waybill creation, manual TTN entry where needed, delivery progress | Part of the order workflow, not a disconnected standalone workflow |
| Money register | Daily/monthly money entries, categories and FOP / non-FOP indicators | Connect after order rules are reconciled |
| Product economics | Purchase operations, unit cost and other product-level cost information | Separate from the daily money register |
| Instagram integration | Bring relevant customer/conversation context and future order intake into the same admin/order model | Later stage; manual order entry comes first |
| Internal assistant/helper | Reduce repetitive administrator work inside the private admin | Future concept; tasks/UI not yet specified |
| OLX integration | Potential shop-listing integration, keeping personal sales separate | Later and conditional on official API feasibility |
| Settings and access | Administrator accounts, permissions, operational settings and eventual security hardening | Designed when required; Passkey gate remains a final Production-stage task |
| Reports and exports | Useful stock, order and money summaries for administrators | Define from real workflows and records; do not build speculative dashboards |

## 3. Main relationships between modules

These relationships guide planning and help avoid contradictory data models:

1. **Products → variants → inventory:** stock belongs to the product or the selected sellable variant. Supplier availability is not shop stock.
2. **Inventory → orders:** an order references catalogue products/variants. Order creation, reservation and physical stock deduction are separate events and must follow the confirmed order workflow.
3. **Orders → delivery:** waybill/tracking details and dispatch responsibility belong to the order. Nova Poshta creation should be available from the order workflow when the integration is ready; manual TTN entry remains a required fallback for shipments created under the other administrator's account.
4. **Orders → money register:** agreed order value, prepayment and actual money movements are distinct concepts. Their exact posting rules must be consistent across the order and finance requirements before financial automation is implemented.
5. **Purchases → product economics and inventory:** purchase cost records support product economics; physical receipt updates inventory. Do not mix product quantities/details into the daily money-only register.
6. **Instagram → existing orders/products:** future Instagram intake must use the same customer/conversation associations, catalogue, order records and lifecycle where applicable. It must not create a second product or order database.
7. **OLX → shop catalogue only where classified as shop activity:** personal listings and personal-item sales remain outside shop stock, orders and money records.

## 4. Intended development order

This is the agreed high-level order, not a promise that every later module will be implemented immediately:

1. Overall product structure and cross-section requirements.
2. Admin visual foundation and catalogue/product screens.
3. Inventory presentation and workflows alongside the catalogue.
4. Orders and the complete manual order-card workflow.
5. Delivery and Nova Poshta waybill workflow as part of orders.
6. Money register and product economics, after reconciling the order-to-money rules.
7. Later integrations and support features: Instagram, internal assistant/helper, OLX if feasible, reporting refinements and final Production security hardening.

Within each module, follow the feature cycle described in DEVELOPMENT_PROCESS_AND_PHASES.md: requirements → visual prototype → user review → technical/data design → implementation → testing.

## 5. Items to reconcile before their implementation stage

These are documentation/design tasks, not new requirements:

- **Catalogue and variants:** some older product-import notes describe generic supplier option groups and automatic extraction. The latest basic workflow is manual product entry and the current product/variant structure must be reconciled against the latest user decisions before more catalogue work.
- **Inventory locations:** confirm that the visual model clearly distinguishes physical stock from goods in transit to each administrator/location. Do not treat a legacy aggregate expected quantity as two separate balances.
- **Orders and stock:** align temporary order-card lifecycle, active reservations, physical deduction at dispatch, cancellation/refusal and order closure across the requirements and existing database functions.
- **Orders and money:** reconcile older actual-cash-movement wording with the later confirmed daily-register behaviour for order creation, delivery and refusal. Do not automate finance until one consistent rule set is documented.
- **Delivery:** keep Nova Poshta API creation and manual TTN entry within the order workflow; verify the exact API/account capabilities before connection.
- **Shared access:** keep the two administrator identities, order responsibility, physical stock location and person who hands over the parcel as separate concepts.
- **Existing technical state:** previous audit and implementation documents are dated snapshots. Re-inspect the current branch, schema and migrations before making new code or database changes.

## 6. Scope control

- A module appearing in this map does not mean it is approved for immediate implementation.
- Detailed requirements are expanded when a module approaches its development stage.
- Unapproved ideas stay in docs/ideas/.
- Facts and platform capabilities that need checking stay marked for investigation.
- Open business rules are not guessed or silently automated.
- Production, MadStore, account settings and external integrations remain protected by the project boundaries in MASTER_PROJECT_PROMPT.md.


## Authoritative scope correction — scalable accounts and inventory (17 December 2026)

The project-wide account model is no longer limited to the mother and aunt as exactly two administrator accounts. The shop/workspace remains shared, but the application must support an arbitrary number of independent user accounts. Shared catalogue and explicitly shared business functions remain common; inventory balances are scoped to their owner/account and visible to authorised users, while each user may modify only their own assigned balance.

This supersedes the opening description of “the two administrators” as a permanent system limit, the two-location assumption in the inventory module summary, and the two-identities wording in the shared-access reconciliation list. Those phrases may remain as historical examples of current participants, not as architecture constraints. User identity, workspace membership, stock owner and physical location are separate concepts until explicitly resolved.

Nova Poshta waybill creation belongs in the same order-creation workflow, with manual TTN entry retained. See the 17 December latest-decision continuation report and the authoritative order/integration requirements. The 16 December external/manual-only description is superseded.



## Current stage and integration timing correction — 18 December 2026

The immediate implementation stage is manual Products and product-card refinement, as recorded in [Manual Admin Focus — 18 December 2026](CONTINUATION_REPORT_2026-12-18_MANUAL_ADMIN_FOCUS.md). Order cards follow only after Products is complete.

Nova Poshta API waybill creation and Instagram integration are both postponed for an unspecified period and are independent future capabilities. Manual TTN entry remains required in the future order card; recording a TTN is not proof of physical dispatch. This supersedes any wording above that could be read as authorising current Nova Poshta API implementation.
