# Nova Poshta API — research and implementation plan

**Status:** researched for a later implementation step. No API key has been requested or added, no carrier account has been connected, and no shipment has been created.

## Confirmed from Nova Poshta

- Nova Poshta provides a public business API. The official integration page says the API key is generated free of charge in the business cabinet: Settings → Security → Create key → Get API Key.
- Official JSON endpoint: `https://api.novaposhta.ua/v2.0/json/`.
- The API supports creating an electronic waybill (ЕН/ТТН) automatically when an order is placed, tracking shipment status, calculating delivery cost, editing shipment data, and managing returns/forwarding.
- Requests must be made server-side. The API key must never be sent to the browser or stored in Git.

Official overview: https://novaposhta.ua/for-business/cooperation/integration/

## Likely API workflow

All requests use the JSON endpoint and a request envelope with `apiKey`, `modelName`, `calledMethod`, and `methodProperties`.

1. **Load reference data** for the sender's account:
   - `AddressGeneral.getCities` — cities/settlements.
   - `AddressGeneral.getWarehouses` — branches and parcel lockers.
   - `Counterparty.getCounterparties` — find the sender counterparty.
   - `Counterparty.getCounterpartyContactPersons` — sender contact.
   - `Counterparty.getCounterpartyAddresses` — sender address/branch where applicable.
2. **Create the waybill** with `InternetDocument.save`.
3. Store both returned values:
   - `IntDocNumber` — human-readable TTN number.
   - `Ref` — Nova Poshta's internal document identifier, needed for later API operations.
4. **Track status** with `TrackingDocument.getStatusDocuments` using the TTN number.
5. Optionally add cost calculation later. It is not required for the first integration.

The exact fields and enum values must be checked against the current developer portal before implementation. Common waybill fields include sender/recipient city and counterparty refs, sender contact/address, recipient phone and branch, payer/payment method, cargo type, weight, number of places, description, declared value, and service type. These values are account-specific and must be retrieved from the mother's business account, never guessed or copied from examples.

Developer portal: https://developers.novaposhta.ua/

## Product decision and required behaviour

- The order is saved in our own database first. A Nova Poshta API failure must not discard or roll back the order.
- From the order card, the administrator can request waybill creation using the mother's Nova Poshta account.
- After successful creation, save the returned TTN number and API document Ref on that order.
- If creation fails, show the error and leave the order intact; allow retry or manual TTN entry.
- Manual TTN entry is mandatory. In approximately 30% of cases the aunt creates the parcel using her own Nova Poshta account and gives the TTN to the mother. We do not need the aunt's API key or access to her account.
- API-created and manually entered TTNs must converge on the same order field and shipment-status workflow. Keep the origin (created by our integration / entered manually) as metadata if useful.
- Do not create a separate order or duplicate order when retrying a failed waybill request.
- Creating a TTN and changing order status should be explicit and auditable; do not silently mark an order as sent before the waybill exists and the parcel is actually handed over.

## Data needed from the mother's Nova Poshta business account

Before coding the sender profile, the administrator must obtain the API key and the account's own reference values through API lookups:
- API key.
- Sender counterparty Ref and type.
- Sender city Ref.
- Sender contact-person Ref and phone.
- Sender branch/address Ref or the configured sender address.
- Default parcel settings, if the account has standard weight, cargo type, number of places or payer settings.

Never hardcode sample UUIDs from tutorials. Do not assume the aunt's account uses the same sender references.

## First implementation scope (when resumed)

1. Add server-only `NOVA_POSHTA_API_KEY` in Vercel Preview for the active branch only.
2. Add a server-side Nova Poshta client with strict timeout, input validation and safe error handling.
3. Add a small sender-profile setup/readiness check based on live account lookups; do not ask the user to type opaque UUIDs manually.
4. Add recipient city/branch lookup to the order form.
5. Add an explicit “Створити ТТН” action on the order card.
6. Save `tracking_number`, `nova_poshta_document_ref`, and source metadata atomically after API success.
7. Keep a manual TTN field available at all times.
8. Add tracking refresh only after basic creation/manual entry works.

## Not in first scope

- No aunt-account API integration.
- No automatic payment/COD reconciliation.
- No printing labels, batch manifests, redirects, returns or cost optimisation.
- No Nova Poshta API key in the current Preview environment yet.
- No Production credentials or deployment.

## Current project integration points

The order table currently has a generic `tracking_number` field, but no Nova Poshta API client, document Ref, sender profile or waybill route. The current order UI is not complete yet. Nova Poshta should be added inside the same order card, not as a separate delivery app.


## Latest user-confirmed scope — create the waybill from order creation (17 December 2026)

**Status:** confirmed product requirement; implementation and account connection are not yet complete. No API key has been added and no shipment has been created.

This supersedes any statement in the 16 December technical checkpoint that Nova Poshta must remain external/manual only.

- The administrator must be able to create the Nova Poshta electronic waybill (ЕН/ТТН) within the same admin workflow used to create the order card. It belongs to the order form/card, not a separate shipping module.
- Keep manual TTN entry available. This covers parcels created in the Nova Poshta app or under another sender's account; no second sender API integration is implied.
- Persist the order in the project's database first. Then, within the same order workflow, offer an explicit waybill-creation action after recipient and parcel details have been reviewed. A carrier API failure must leave the order intact and permit retry or manual TTN entry.
- Delivery details needed by the API may be collected/reused in the order workflow. They are prerequisites for API waybill creation, not a reason to block saving an order that will receive a manually entered TTN later.
- Save the returned human-readable TTN (IntDocNumber), Nova Poshta document Ref, and creation source on the existing order. Manual TTNs use the same tracking field and dispatch workflow; source metadata distinguishes them where useful.
- Generating a waybill is not proof that the parcel has been physically handed to the carrier. Keep waybill creation and actual dispatch/handover distinct in status and audit history.
- Use the configured mother's Nova Poshta business account for API creation unless the user later confirms a different arrangement. Do not request or assume another person's API credentials.
- The API key remains server-only and Preview/active-branch scoped during development. No Production credentials or deployment.
- The feature is in the confirmed order-module scope, but implementation must follow the project's visual-first stage sequence: design/review the order list/card and required data flow first, then implement the connected API/database workflow as a coherent stage.



## Latest scope correction — 18 December 2026

The user postponed Nova Poshta API integration for an unspecified period. Do not configure API credentials, connect an account, implement waybill creation, or make it a dependency of the current manual admin stage.

The future order card must still support manual TTN entry for parcels created externally or under another sender account. Saving an order without a TTN is valid. Entering a TTN only records that the waybill exists; it must not automatically mark the parcel physically dispatched. Physical handover is a separate confirmation.

This postponement does not cancel the integration or invalidate the research above. Resume API feasibility and implementation only when the user reopens the order/delivery integration stage. Current development focus remains Products/product cards.
