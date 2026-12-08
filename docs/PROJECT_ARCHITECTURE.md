# InstaBot — current project architecture

**Last updated:** 8 December 2026  
**Status:** current working direction. This document supersedes the older Telegram-first and customer-facing-bot architecture.

## 1. Product purpose

Build one shared internal admin system for the shop so the mother and aunt can manage products, stock, orders, payments and delivery records in one place.

The existing Instagram professional account remains the main customer-facing shop and conversation channel. The managers continue answering customers themselves in Instagram Direct.

The bot is **postponed to a later phase**, not part of the current implementation scope. Do not build customer-facing automated conversations, comment-to-DM automation, automated Direct replies or bot-driven handoff now.

Do not build a separate public webshop or online card checkout by default.

## 2. Main users and access

- Two managers: the user's mother and aunt.
- Both use the same admin and shared shop records.
- Each manager must have an individual authenticated account; do not share one login or expose credentials.
- Permissions and authentication details need to be designed before production access is enabled.

## 3. Admin modules — working structure

### Products
- Central database of shop products, independent of the sales channel.
- Product source information (e.g. AliExpress and Temu), images, descriptions and attributes.
- Flexible supplier options/variants; managers choose which options the shop actually sells.
- Selling prices entered manually in UAH.
- Manager-controlled stock/availability.
- Supplier data and approved shop data remain distinct.
- Imported products start as drafts and are never published automatically.

### Orders
- Customer conversations happen manually in Instagram Direct.
- When the customer is ready, the manager sends a focused order-form link.
- The customer submits product/variant/quantity and recipient/delivery details.
- The submitted order appears in the admin for review and acceptance.
- Payment is by manual transfer to shop requisites; no payment gateway is in the current scope.
- The customer may indicate that payment was sent; a manager must verify receipt before the order is marked paid.
- Managers record dispatch carrier and tracking number.
- Delivery services currently in scope: Nova Poshta and Ukrposhta.
- Exact statuses, form fields, deposits/prepayment, returns, refusals and notifications remain to be agreed.

### OLX — research and possible integration
- There are two independently owned OLX Ukraine accounts: one used by the mother and one by the aunt.
- Each account contains both shop-product listings and personal-item listings.
- Investigate official OLX Partner API support for connecting both accounts, listing management and buyer messages.
- Keep account ownership and authorisation separate.
- Shop-related OLX sales may connect to the central shop product/order/accounting records.
- Personal-item sales must remain separate and must not affect shop products, shop stock, shop revenue or shop order reports.
- Do not promise OLX inbox integration or automate the consumer website unless official API access and permissions are verified.

### Settings and reports
- Shop payment requisites and approved payment instructions.
- Manager access and account connections.
- Delivery defaults and other shared shop settings.
- Shop-only sales, stock and payment reports/exports.
- Personal OLX activity must be excluded from shop accounting.

## 4. Data boundaries

Keep these concepts distinct:
- Product catalogue: what the shop sells.
- Stock: quantities/availability controlled by managers.
- Order: a customer's request to buy shop products.
- Payment instruction: details sent to the customer.
- Payment confirmation: manager-verified receipt of funds.
- Fulfilment: dispatch carrier, tracking and delivery state.
- Personal OLX listing/sale: private property of one manager, outside shop accounting.

Never mark an order paid merely because payment details were sent or the customer says they transferred money. Never add a personal OLX sale to shop revenue or decrement shop stock for it.

## 5. Technical principles

- Keep InstaBot independent from MadStore: separate repository, Supabase project, Vercel project, credentials and integrations.
- Use one shared application/database for the shop's central records, with proper manager authentication and server-side authorization.
- Prefer official APIs and documented integration routes.
- Do not scrape or bypass platform access controls.
- Do not assume OLX API access, message scopes or multi-account approval until verified.
- Keep supplier source data separate from manager-approved Ukrainian product copy, UAH price and stock.
- Do not introduce paid services or recurring costs without comparing cost and value first.
- Do not make production/customer-facing changes without explicit approval.

## 6. Deferred scope

- Customer-facing Instagram bot and automatic replies.
- Telegram bot as a manager interface (legacy prototype may remain, but do not expand it).
- Instagram comment-to-Direct automation and automated restock messages.
- Automated payment processing/card checkout.
- Public webshop.
- Reels/video editing helper.
- OLX integration until official API capabilities and approval requirements are verified.

## 7. Immediate sequence

1. Audit existing repository, database schema and current admin prototype against this direction.
2. Define manager authentication and shared access for two people.
3. Finalise product/stock data model and product editor.
4. Define order form fields, order states, payment verification and delivery workflow.
5. Implement the shop order lifecycle and shop-only reports.
6. Investigate OLX Partner API for two separately authorised accounts and personal-vs-shop separation.
7. Revisit the bot only after the admin and accounting workflow is useful and stable.

## 8. Document authority

- This file: current architecture and scope.
- `ADMIN_ORDER_ACCOUNTING_DIRECTION.md`: detailed user-confirmed workflow and unresolved order rules.
- `PRODUCT_IMPORT_AND_VARIANT_MODEL.md`: product import, manual pricing and selectable variants.
- `OLX_RESEARCH.md`: OLX API research and questions, updated for two accounts and personal listings.
- `INSTAGRAM_ACCOUNT_INSPECTION.md`: dated observations from the existing Instagram account.
- `WORKING_DISCUSSION_LOG_2026-12-08.md`: historical discussion record. Older ideas in it are not current requirements unless reaffirmed in the current architecture or decision record.
