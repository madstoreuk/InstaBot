# OLX Ukraine — API research and integration assessment

**Last updated:** 8 December 2026  
**Status:** research only. No OLX integration has been approved, connected or implemented.

## 1. Current user need

There are two independently owned OLX Ukraine accounts:
- The mother's OLX account.
- The aunt's OLX account.

Each account is used for two kinds of listings:
1. Products sold as part of the shop.
2. The account owner's personal belongings sold privately.

The user wants to investigate whether both accounts can be managed from the shared InstaBot admin, potentially including listings and buyer conversations. The two account owners must remain distinguishable.

**Critical accounting rule:** only shop-product activity may feed the shop catalogue, stock, orders, revenue and reports. Personal-item listings and sales must remain outside shop accounting.

## 2. Official OLX API starting points

OLX Ukraine publishes an official Partner API:
- Documentation: https://developer.olx.ua/docs
- API reference: https://developer.olx.ua/api-reference
- Developer Portal: https://developer.olx.ua/

The public documentation describes API capabilities for advert management and communication with OLX users through OLX's internal messaging system. Exact current endpoints/scopes, approval requirements and availability for this use case must be rechecked before implementation.

## 3. Two-account authorisation model — to verify

Investigate whether:
- One approved application can support two separate OAuth authorisations.
- The mother can authorise only her OLX account and the aunt only hers.
- Each account's tokens can be stored and used separately and securely.
- The admin can show which account owns each listing and conversation.
- Account owners can revoke access without affecting the other account.

Never ask either person to share an OLX password. Do not automate login or bypass OLX's authorisation flow.

## 4. Required capability checks

Check the current official API docs and, if necessary, ask OLX Developer Support about:
- Listing/ad read, create, update, archive and delete.
- Existing listing import and media/photo management.
- Buyer conversation/message read and reply.
- Notifications or webhooks for new messages, orders or listing changes.
- Order/transaction data, if OLX exposes it for the relevant categories/account types.
- Category attributes, posting limits, paid listing rules and fees.
- Whether personal/private seller accounts and business accounts have different access.
- Whether an approved app may connect two separately owned accounts under one admin product.

Do not assume that all capabilities described generally by the API are available to every account, category or approved app.

## 5. Shop vs personal classification

Every connected listing must be classified explicitly:
- **Shop product:** link to a central product record. If a real shop order/sale is created, it may feed shop stock and accounting according to the agreed order workflow.
- **Personal item:** owned by the relevant manager and kept in a separate personal-sales area. It must not create a shop product, shop order, shop revenue or shop stock movement.

Do not infer that a listing belongs to the shop merely because it appears in one of the two OLX accounts. Do not merge personal proceeds into shop revenue. Keep account owner, listing type and any linked shop product visible.

## 6. Fallback if OLX API access is limited

- If listing management is available but messaging is not, manage listings in the admin and continue conversations in the native OLX app/site.
- If the API cannot connect both accounts, do not share passwords or use unofficial browser automation; report the limitation and keep the unsupported account in its native app.
- If API approval is declined or too costly, keep OLX separate and allow managers to record only shop-originated orders in the admin using the standard order workflow.
- Never scrape OLX or bypass platform protections as a substitute for an approved API.

## 7. Suggested investigation sequence

1. Re-read current official Partner API access and OAuth documentation.
2. Build a capability matrix for adverts, media, messaging, notifications and order data.
3. Confirm whether one app can support two independent seller authorisations.
4. Confirm account-type and category requirements with OLX.
5. Estimate partner approval effort, implementation complexity, rate limits and fees.
6. Present findings and limitations before requesting either manager to authorise an account.
7. Only after approval, test with one account and a low-risk listing; add the second account after the first flow is verified.

## 8. Sources

- OLX API introduction: https://developer.olx.ua/docs
- Getting API access: https://developer.olx.ua/docs/getting-access-to-api
- Partner, Application and User definitions: https://developer.olx.ua/docs/partner-application-user
- API reference and OAuth details: https://developer.olx.ua/api-reference
- OLX FAQ: https://developer.olx.ua/docs/faq

Re-check the official docs and current partner terms before implementation. This document records research targets, not a promise that the integration is available.
