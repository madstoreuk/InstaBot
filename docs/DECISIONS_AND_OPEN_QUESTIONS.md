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

## To investigate — outbound notification channels

- Instagram Direct is the first channel, but later automated messages are subject to Meta's messaging window and permitted message types. A restock opt-in does not guarantee that Instagram will permit a later automated message outside the allowed window.
- Keep restock notification logic channel-neutral so a separate compliant channel can be added.
- Investigate email, SMS or WhatsApp Business as possible independent channels only if needed. No channel/provider is selected or approved yet.
- Any alternate channel requires the customer to provide the contact detail voluntarily and explicitly opt in to receiving restock notifications on that channel. Assess provider costs, privacy/data handling and applicable messaging rules before choosing.
- Do not send cross-channel messages using Instagram identity alone or silently collect phone/email details.

