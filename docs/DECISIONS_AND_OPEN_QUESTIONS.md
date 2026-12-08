# InstaBot — decisions and open questions

Status: living project record.  
Last updated: 3 December 2026.

## Confirmed direction

- The project is **InstaBot**, separate from MadStore.
- The existing Instagram business account and its existing content remain in use.
- Customer-facing communication is Ukrainian, friendly and concise.
- The first product goal is Instagram comment-to-Direct automation plus a compact Telegram bot as the manager admin interface.
- The manager manually controls availability: В наявності, Уточнити наявність, Немає в наявності.
- No automatic stock decrement, discounts or promotions.
- Unusual questions and requests for extra photos/video/measurements go to a human manager.
- The manager can pause automation during a human takeover and resume it afterwards.
- Instagram-native Shopping/catalogue is the preferred option to investigate, subject to Meta country/account eligibility.
- **During development, customer access to Instagram Shop/product cards is disabled:** do not publish the Shop or expose customer-facing product links. After explicit launch approval, the intended initial access can be via direct product links sent in Direct after a matching comment such as “ЦІНА” or via a deliberately shared link. Whether to also expose a Shop tab/profile surface is a separate launch choice.
- Product catalogue preparation and comment-to-Direct automation can be developed independently of public Shop publication.
- **Payments are manual at first; provider and method are undecided.** The manager is expected to send payment details to the customer. Provide a convenient admin setting to maintain/edit those details and a simple way to copy/send them in Direct. No payment gateway/card checkout in the first version. The manager confirms payment manually; the bot must not infer that sending details means the order is paid.
- A separate public webshop is not a default requirement.
- Telegram is the approved manager admin interface; do not build a parallel web admin unless a real limitation justifies it.
- OLX Ukraine is a separate research track, not a dependency for the Instagram release.
- Keep the architecture simple; avoid speculative features and unnecessary services.

## Confirmed — customer Direct experience

- Keep Direct simple and conversational; no large FAQ or multi-level customer menu.
- After a matching comment (e.g. “ЦІНА”), send a short friendly Ukrainian greeting and the relevant product-card link, but only after the owner approves launch and the link is verified.
- The compact entry actions are “Запитати про товар” and “Доставка та оплата”. Customers can type free-form questions without navigating a menu.
- “Написати менеджеру” belongs inside “Запитати про товар”, not as a prominent top-level button. The bot can also offer a manager when it cannot answer confidently or the request is unusual.
- During manager takeover, pause automation for that customer; manager can resume it.
- Bot answers only from approved product/store information and must not invent facts.

## Confirmed — Telegram manager admin

- Telegram bot is the manager-facing admin, not a customer sales channel.
- Manager controls product availability, reviews/orders and conversations needing attention.
- Keep notifications useful and low-noise (e.g. new order, manager handover needed, important Instagram/API delivery failure); do not notify on every ordinary message.
- Keep manager actions compact. Do not build a parallel web admin unless Telegram proves unsuitable for a necessary workflow.

## To investigate — Instagram / Meta

- Which country is set for the actual Commerce account? Do not infer it from the user's physical location.
- Which Instagram account and Facebook Page are connected to the business portfolio?
- What does Commerce Manager show for this exact account's eligibility and available features?
- Is Instagram Shopping available for this commerce account, and are product tagging, Shop surfaces and checkout available?
- If eligible, can the catalogue and Shop be prepared/reviewed while the Shop remains unpublished and invisible?
- Confirm whether any review/submission step itself creates public visibility. Do not submit or publish without explicit approval.
- What purchase destination is offered: website, Direct or another supported checkout path?
- Which official permissions and Meta app review steps are required for comment webhooks, private replies and messaging?
- What happens for users whose message-request settings prevent delivery? Confirm actual API error/delivery behavior and design a compliant public fallback.
- Which account permissions and Meta app review steps are needed before production?

## To investigate — payments

- Which payment methods and currencies will the shop actually use?
- What exact payment details and customer-facing instructions should be stored in admin settings?
- Should the manager send instructions manually, or use a one-tap prepared message from the conversation screen?
- What manual order statuses are needed to distinguish awaiting payment, payment confirmed and fulfilment? Do not implement additional states until the order workflow is specified.

## To investigate — OLX Ukraine

See OLX_RESEARCH.md. In particular:
- Is the aunt's account personal/private or business?
- Can that exact account authorize an approved Partner API application?
- Does account type affect API permissions, categories, fees or listing operations?
- What approval and partner details does OLX require from the integration owner?

## Architecture guardrails

- One application and one database for the first Instagram use case.
- Use official APIs; no privacy bypasses, scraping or fake delivery claims.
- No public customer access to the Shop/product cards during development. At launch, the owner must explicitly approve the access path: shared product links only, or shared links plus a visible profile Shop surface.
- Telegram manager admin is approved; keep it simple and avoid duplicating it with a web admin.
- Keep OLX credentials and data separate from Instagram credentials and permissions.
- Never put API secrets or tokens in GitHub.
- Suggestions are not approved requirements until explicitly accepted.
- Payment provider integration is not approved for the first version; payment instructions are manager-maintained and payment confirmation is manual.
- Saving/editing a product must never publish the public Instagram Shop.

## Change log

### 2026-12-03
- Clarified Instagram Shop rollout: keep it inaccessible during development; after launch, customer access may initially be through product links sent in Direct after “ЦІНА” or other shared links. A visible profile Shop surface is a separate decision.
- Approved Telegram as the manager admin interface (not a customer channel); keep management and notifications compact, and avoid a duplicate web admin unless needed.
- Approved a concise, conversational Direct experience instead of a large FAQ/menu: free-text questions, “Запитати про товар” and “Доставка та оплата”; put “Написати менеджеру” inside the product-question flow, with automatic handover when the bot cannot answer reliably and pause/resume automation during human takeover.
- Initial architecture and research records created.
- Instagram-native Shopping identified as a feature to investigate, not a guaranteed capability.
- OLX Ukraine Partner API identified as a potential integration, pending account-type and app-approval checks.
- User explicitly requested that Instagram Shop remain completely invisible to customers at first; added an unpublished-by-default rollout rule.
- User clarified that payment method is undecided and likely handled by the manager sending payment details; documented manual payment instructions managed through admin, with manual payment confirmation and no initial payment gateway.


## Implementation status — 2026-12-03

- Added the first Telegram admin code slice on `feature/admin-foundation`: protected webhook, manager ID allowlist, product listing, and three-state availability updates through Supabase.
- Added server-only Supabase client and Telegram API helper modules.
- Added `.env.example` documenting required secrets without including actual credentials.
- Not yet connected to a Telegram bot: token, webhook secret, manager Telegram numeric ID, Supabase server credentials, webhook registration, build verification and live test are still outstanding.
- Orders, customer handover controls and notifications are not implemented yet.

 
## Confirmed — Telegram product management and quiet notifications

- Products are created, photos uploaded, edited and availability managed through the Telegram admin bot. No separate web admin for routine catalogue management.
- Product creation should be a short guided flow with a review-and-save confirmation. Saving a product never publishes Instagram Shop.
- Uploaded photos must be moved into durable project storage and have usable image URLs; Telegram file IDs alone are not treated as permanent public product image URLs.
- Keep Telegram notifications low-noise: notify for new orders and customer handover to a human; send a single alert when an integration incident starts and a recovery alert when resolved, suppressing repeats.
- No notifications for every message, product edit, availability change, payment instruction or routine order status change.
- Notification categories should be configurable in admin settings.



## Confirmed — unified customer information, Direct shortcuts and restock alerts (3 December 2026)

- No separate customer request flow for extra photos, close-up photos of toy parts or videos. Reels and Stories are the shop's video content.
- The bot answers ordinary questions from one shared shop information source: products, prices, variants, availability, delivery, payment, returns/exchanges and store policies. Free-text questions remain supported; answers must be grounded in maintained information.
- Keep small persistent/static Direct shortcuts visible where Instagram supports them: **Доставка**, **Оплата**, **Повернення**, **Зв'язатися з менеджером**. These are quick answers, not a large FAQ/menu. Verify actual UI support; do not promise a pinned menu if the API does not support it.
- If a customer asks about an out-of-stock product, say it is unavailable and offer **Повідомити мене, коли товар з'явиться**.
- On explicit opt-in, save a subscription for that customer and exact product. Avoid duplicate subscriptions; support cancellation.
- When the manager changes product availability to **В наявності** in Telegram, automatically queue restock notifications to subscribed customers. No manual contact list or individual manager messages.
- Track actual delivery results, prevent duplicates, and never claim a notification was delivered unless the channel confirms it.

## Approved — customer notifications stay in Instagram Direct

- Instagram Direct is the only customer-facing messaging channel for the bot, including restock notifications. No email, SMS, WhatsApp or other external channel.
- Use a separate internal InstaBot notification mechanism to save product subscriptions, detect availability changes made by the manager in Telegram, queue messages, send through Instagram Direct when Meta permits, and track delivery outcomes.
- A customer's restock opt-in does not override Meta's messaging window. If a later DM is not permitted, keep the subscription pending and do not claim delivery or switch channels.
- Open technical question: identify whether Meta offers an approved Instagram-specific opt-in/notification capability for this account and use case. Until verified, do not promise guaranteed out-of-window restock DMs.



## Meta capability audit — 3 December 2026

A public-documentation audit was added at [META_CAPABILITIES_AUDIT.md](META_CAPABILITIES_AUDIT.md). It confirms that Meta Business Suite Inbox already provides labels, filters, customer notes/reminders, simple automations, and an Inbox order record with manual Paid/Shipped-style status updates. The documented Inbox order action is not proof of payment processing.

**Revised implementation guardrail:** do not build duplicate CRM, labels, notes, Inbox filters, simple auto-replies or order-status management until the actual account workflow has been inspected. Existing `orders`, `order_items` and `customer_conversations` tables are empty schema groundwork; leave them in place, but defer implementing the local order workflow. No data migration is currently needed.

Before building a custom AI responder, check whether the account has access to Meta Business Agent, announced for Instagram in 2026 but initially limited to selected businesses. If it is available and adequate, prefer using it for basic product questions and human handoff; otherwise evaluate InstaBot's own AI responder.

Meta's current Instagram messaging architecture uses Conversation Routing; the older Handover Protocol is no longer supported for Instagram. Any custom handoff must respect thread ownership and current routing controls. Also distinguish the one-message Private Reply opportunity after a comment (within seven days) from the normal 24-hour messaging window after the customer starts/replies to a conversation. Click-to-Instagram-Direct ad conversations have a documented extended window up to seven days.

The account-specific checks remain open: actual Commerce country/eligibility, how the mother creates orders, whether payment is collected or merely marked Paid, catalogue/shop availability, Meta Business Agent access, and approved API permissions. No Meta settings, tokens, webhooks, deployment, customer-facing assets or Supabase schema were changed during this audit.


## Instagram account inspection — 3 December 2026

A direct inspection of the shop's Instagram Professional account was recorded in [INSTAGRAM_ACCOUNT_INSPECTION.md](INSTAGRAM_ACCOUNT_INSPECTION.md). The account owner reports that the app exposes native saved replies, a first-contact automatic response, a separate welcome message, up to four FAQ questions with automatic answers, and message-request settings. The **Allow access to messages** control under Connected tools is currently OFF.

**Implementation decisions from this inspection:**
- Prefer Instagram-native first-contact greeting and static FAQ answers. Do not build duplicate greeting/FAQ settings in InstaBot unless a specific API or workflow gap is demonstrated.
- Do not enable both first-contact greeting mechanisms without testing; they may create duplicate greetings. Leave account settings unchanged during development.
- Keep dynamic product lookup, variant/availability checks, comment-to-Direct routing, product-specific restock subscriptions, and compliant notification orchestration in InstaBot, subject to approved API access.
- Do not switch on **Allow access to messages** until the Meta app, permissions, asset access and webhook configuration are ready and the owner explicitly approves the connection.
- The connected Facebook identity visible in Accounts Center belongs to the user's mother. The user reports that there is no separate Facebook Page for the shop. This does not by itself block the Instagram Login API route, but it leaves the Page-dependent Marketing Messages/restock path unresolved.
- The user will personally complete Meta for Developers registration. App creation, asset linking, permission requests, webhook registration and customer-facing changes remain separate steps requiring deliberate approval.

**Still unverified:** whether the professional account subtype is Business or Creator; whether a Facebook Page is linked anywhere outside the inspected screens; the precise controls/limits available in FAQ configuration beyond the observed four-question limit; account eligibility for Instagram Messaging API, Marketing Messages and Meta Business Agent; and whether the built-in FAQ/automation tools can be managed through an API.



## Confirmed — web admin as the main workspace and Instagram human handoff (8 December 2026)

**This decision supersedes the earlier 3 December Telegram-first manager-admin statements in this file.** Telegram is now notification-only; the web admin is the main workspace.

- The web admin panel is the manager's main workspace; it is internal-only, not a public shop or customer catalogue.
- The admin panel owns product/catalogue management, orders and manual statuses, dialog/handoff tracking, and store settings.
- Instagram Direct remains the customer-facing conversation and order channel.
- Telegram is for supplementary notifications (for example new orders, human handoff requests and important integration incidents) with links into the admin panel. Do not build a parallel full Telegram admin.
- When a customer asks for a manager, create a handoff record in the admin, pause the bot for that conversation, and notify the manager in Telegram.
- Provide a link to the customer's Instagram profile when a usable username is available. The manager can open the profile and tap Message in Instagram. A deep link to the exact existing Direct thread is not required and must not be promised.
- The manager handles the conversation in Instagram and uses the admin panel to explicitly resume the bot afterwards.
- The exact profile-field availability and Conversation Routing/thread-control implementation remain subject to official Meta API verification before production.

See [Admin dialogue handoff](ADMIN_DIALOG_HANDOFF.md).

