# OLX Partner API — research notes for future integration

**Research date:** 15 December 2026  
**Status:** Official documentation reviewed; integration is NOT started. This is a technical research record, not approval to connect an account or change the application.  
**Target site:** OLX Ukraine (`www.olx.ua`)  
**API documented version:** Partner API v2.0

## 1. Official documentation

Use OLX's live documentation as the authoritative source; endpoint schemas and access rules can change.

- Documentation home: https://developer.olx.ua/docs
- API reference: https://developer.olx.ua/api-reference
- OpenAPI 3.0.2 specification (YAML): https://developer.olx.ua/swagger/v2/partner_api.yaml
- Getting access / app approval: https://developer.olx.ua/docs/getting-access-to-api
- Partner, Application and User concepts: https://developer.olx.ua/docs/partner-application-user
- OAuth authorization: https://developer.olx.ua/docs/authorization-in-api
- Advert and order status synchronization: https://developer.olx.ua/docs/status-synchronization
- Developer portal: https://developer.olx.ua/

The OpenAPI YAML is maintained by OLX at the official URL above. This repository note links to the authoritative live specification rather than copying a potentially stale generated snapshot. Re-check it at implementation time.

## 2. What the official API documents

The Partner API describes capabilities for:
- publishing, reading, updating and deleting adverts;
- reading advert details and working with advert status changes;
- accessing OLX user/account information;
- reading buyer conversation threads and messages, and posting messages;
- retrieving shared reference data such as categories and locations using application-context authorization;
- reading OLX account-related information such as account balance and available OLX payment methods.

Relevant documented API areas include:
- `/api/partner/adverts` and advert-specific endpoints;
- `/api/partner/status/adverts` for changed-advert status feed;
- `/api/partner/threads`, `/threads/{threadId}`, `/threads/{threadId}/messages`;
- `/api/partner/users/me`, `/users/me/account-balance`, `/users/me/payment-methods`.

**Important distinction:** the public API overview uses broad wording such as handling orders, but the reviewed reference is clearly organised around adverts, status changes and buyer messaging. Do not assume that it provides a complete e-commerce order object with customer checkout, payment confirmation, delivery and fulfilment lifecycle equivalent to this project's internal order card. Verify exact endpoints and schemas in the OpenAPI reference before designing an importer. The project's own order card remains the source of truth for shop fulfilment.

The OLX `account-balance` and `payment-methods` endpoints refer to OLX account/platform information. They are not the shop's bank account, Ukrainian FOP account, or proof that a buyer transferred money to the shop.

## 3. Access and authorization

- The Partner must register in the OLX Developer Portal, accept the Partner API terms, provide partner/company and contact information, register an application and specify an HTTPS redirect URI.
- OLX reviews the application. An approved application receives `client_id` and `client_secret`. Approval is not automatic or guaranteed.
- For OLX Ukraine, the API host shown in the docs is `https://www.olx.ua/api/partner`.
- Partner API calls require the `Version: 2.0` header and an OAuth bearer access token.
- User-context authorization uses OAuth `authorization_code`; the seller signs in to OLX and authorizes the application. Refresh tokens are used to renew user-context access.
- `client_credentials` creates an application-context token for shared reference data (such as categories/locations); it cannot act on behalf of a seller to manage that seller's adverts or messages.
- Access and refresh tokens must be stored securely server-side, never in browser code or Git.

The official docs explain multi-user integrations: one application can serve multiple OLX users, but each OLX user authorizes it separately and the application stores the corresponding tokens. A user can disconnect the application from their OLX account.

## 4. Account separation relevant to this shop

Earlier project discussion identified separately owned OLX accounts and the need to keep personal OLX activity separate from shop activity.

For any later integration:
- connect each OLX account only with its owner's explicit consent;
- store and use credentials/tokens per connected OLX account;
- associate every imported advert/thread/message with the correct connected account;
- do not merge personal listings or personal sales into the shop catalogue, stock, orders, revenue or financial reports;
- define explicitly which account represents shop activity and who is allowed to manage it.

The API's `GET /users/me` response documents an `is_business` field. This can help inspect the connected account's reported type, but does not establish that a business account is required for Partner API access. The current requirement for a business OLX account remains **unconfirmed**; do not buy an OLX business package on this assumption.

## 5. Required project behaviour before API integration

The shared admin order workflow must work without OLX connectivity:
- an administrator can manually create an internal order card;
- the administrator can mark the order source as OLX;
- the order uses the same shared product, quantity, price, payment and fulfilment model as other shop orders;
- the order can be reviewed and progressed in the admin without importing anything from OLX.

This is a confirmed project requirement recorded in `docs/requirements/INVENTORY_AND_ORDERS.md`. The manual path lets the team use and test order cards before any API approval or integration.

When OLX integration is eventually implemented, imported OLX information should populate or assist creation of the same internal order card. Preserve external IDs and source-account identity for traceability. Avoid duplicate internal cards when polling or retrying imports (idempotent mapping required).

Do not assume that an OLX chat message automatically constitutes a confirmed order. The administrator may need to review the conversation and create/confirm the internal order card.

## 6. Integration questions to investigate later

1. Which OLX account(s) will be connected, who owns each, and which is authorised for shop operations?
2. Does OLX approve the Partner application for this use case, and what scopes/endpoints are granted?
3. Which OLX entities actually represent a buyer's purchase/intent in this account and category: thread/message, advert status, or any separately documented order endpoint?
4. Can the required customer and item details be reliably obtained from the API, or will the administrator still need to complete parts of the order manually?
5. What are the current rate limits, polling intervals, pagination/cursor rules, webhook availability (if any), and API approval conditions?
6. What is the permitted handling/retention of buyer messages and personal data?
7. How should the app handle disconnects, token revocation, expired refresh tokens and account ownership changes?
8. Which account's adverts and messages are shop-owned, and how are personal listings excluded?

## 7. Explicit non-actions

As of this research:
- no OLX Developer Portal app was registered;
- no Partner API application approval was requested;
- no OLX account was connected or authorized;
- no client credentials or access tokens were obtained;
- no OLX API calls were made against a seller account;
- no application code, database schema, environment variables or deployment were changed for OLX.

The next step is not coding. First use the manual OLX order-source path as part of the shared order-card requirements. Return to this research during the dedicated OLX integration stage and re-check OLX's then-current official docs and approval requirements.


## 8. Additional official FAQ findings

- There is **no OLX API sandbox**. OLX recommends testing with a separate OLX account connected to the application. This is a major reason to keep manual order entry usable first and not experiment against a live personal/shop account.
- An application can read/manage only adverts belonging to OLX accounts that explicitly connected the app through `authorization_code`; it cannot read arbitrary users' adverts.
- Each country/site has separate API credentials. Ukraine credentials are specific to `olx.ua`.
- The FAQ currently documents a request limit of 4,500 requests per IP address per 5 minutes; exceeding it can result in a 30-minute IP block. Re-check the current limit and polling guidance before implementation.
- OLX app approval is reviewed and may be active or declined. The app form asks for company details, tax ID, purpose, activity area, website and contacts; the redirect URI must be HTTPS and publicly reachable.
- The advert schema includes `advertiser_type` values `private` and `business`, and `GET /users/me` exposes `is_business`. These fields are useful for investigation but do not prove that a business account is required to use the API.

Official FAQ: https://developer.olx.ua/docs/faq
