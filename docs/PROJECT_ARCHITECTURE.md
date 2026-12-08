# InstaBot — project architecture

Status: working draft, 3 December 2026  
Scope: Instagram shop automation and its internal management panel. This is a standalone project. Do not mix it with MadStore.

## 1. First rule: keep it simple

- Build only what is needed for the first usable version.
- Prefer the fewest services, screens, tables and moving parts that solve the real task.
- Telegram is the manager's admin interface; keep its workflows compact. Do not add a separate public webshop, extra integrations or complex automation unless a confirmed need justifies them.
- Do not invent requirements. Mark unknowns as **To investigate** and proposals as **Proposal**.
- Preserve decisions already approved; discuss material changes before implementing them.

## 2. Product goal

Help the shop sell through its existing Instagram business account:
- A customer comments under a Reel/post with a trigger such as “ціна”, “хочу” or a product name.
- The system identifies the linked product, replies publicly where appropriate and attempts an allowed private reply in Instagram Direct.
- If the customer replies or starts a Direct conversation, the bot can continue with product information and the order flow.
- A human manager can take over conversations and later resume automation.
- The manager manages the shop through a compact Telegram admin bot. Do not assume a separate web admin is required for the first version.

The existing Instagram account, audience, posts and Reels remain in place. This project does not rebuild the Instagram presence.

## 3. Instagram-native Shopping — research and rollout

**Preferred direction to investigate:** Meta product catalogue and Instagram Shopping, where the account, country and Meta eligibility allow them.

Keep these separate:
- **Meta catalogue:** product data stored in Commerce Manager.
- **Instagram Shop:** public shopping surface on the Instagram profile.
- **Product tags:** product links attached to eligible Instagram posts/Reels/stories.
- **Comment-to-Direct automation:** separate messaging workflow; it does not require a public Shop to be published.

### Initial visibility requirement — approved

**During development, Instagram Shop must remain unpublished and inaccessible to customers. After launch, customer access should be controlled and may begin through a product link sent in Direct (for example, after a “ЦІНА” comment) or another deliberate shared link, rather than exposing a prominent Shop surface on the profile by default.**
- Do not publish the Shop or expose customer-facing product links during development and testing.
- At launch, enable only the agreed access path. A direct product link should be tested on the real account; do not assume that hiding the profile Shop surface also hides or enables direct product links.
- Products may be prepared in InstaBot's own database and, if useful, in a Meta catalogue that is not published as a customer-facing Shop.
- Keep the public Shop disabled until the owner explicitly approves launch after reviewing the products and confirming Meta eligibility. Launch approval must specify whether access is limited to shared product links or also includes a visible profile Shop surface.
- Do not mistake a hidden/unpublished Shop for a disabled Instagram account or disabled Direct automation. Comment-to-Direct automation can be developed and tested separately, subject to Meta permissions.
- If Meta requires shop submission/review before a Shop can remain unpublished, verify that exact workflow before submitting anything. Do not submit or publish assets without explicit approval.

### What Meta's documentation indicates

- Commerce Manager supports creating a catalogue without adding products immediately.
- Shop Builder supports previewing the storefront before publishing.
- Publishing is a distinct action: the Shop becomes customer-facing when the owner publishes it.
- Individual products can be hidden from the Shop inventory.
- Meta's current general flow requires business eligibility, a catalogue, a connected professional Instagram profile / Page assets, business details and review.
- Product tagging and checkout capabilities vary by country and account eligibility. A catalogue does not guarantee in-app checkout.
- Meta's current public Shop guidance describes shoppers browsing products on Instagram and being sent to the seller's website to complete checkout in supported offsite flows. Do not assume native Instagram checkout.

Official references:
- https://business.facebook.com/business/goals/enable-shopping-on-meta-technologies
- https://en-gb.facebook.com/business/learn/lessons/how-to-set-up-a-shop-in-commerce-manager
- https://business.facebook.com/business/news/instagram/upcoming-changes-commerce-eligibility-requirements/

### Country/account eligibility — not yet confirmed for this shop

Meta's availability is country- and account-dependent and may change. Public Meta materials direct sellers to check availability and eligibility in Commerce Manager. Secondary current reporting indicates the UK has limited/beta Shop availability and Ukraine has more limited functionality, but this must not be treated as a final decision for this account.

Before enabling anything, check the actual commerce account country, Instagram professional account, connected Facebook Page/business portfolio, Commerce Manager eligibility status, available Shop surfaces, product tagging and checkout destination. The user's physical location alone does not establish the shop's country.

### Not approved

A separate public website/storefront is not a default requirement. Do not build one by default. Revisit only if Instagram/Meta limitations or a clear business need make it necessary.

## 4. Telegram manager admin

Telegram is the manager-facing admin interface, not a customer sales channel. Keep it mobile-friendly and simple. Do not build a parallel web admin unless a concrete limitation makes it necessary.

First useful scope:
- Manage product availability (В наявності / Уточнити наявність / Немає в наявності); product creation and photo-heavy editing can use a simple supporting interface only if Telegram proves unsuitable.
- View incoming orders and their status; perform the few essential manager actions.
- Receive useful, low-noise notifications for new orders, conversations needing a human, and important Instagram/API delivery failures.
- Open a conversation and take over; pause automation during human handling and resume it afterwards.
- Maintain payment instructions and manually confirm payment.
- Keep Meta Shop publication behind a separate explicit launch action; adding or editing products must never publish the Shop automatically.

Availability values:
- В наявності
- Уточнити наявність
- Немає в наявності

No automatic stock decrement. The manager controls availability manually.

Do not add complex analytics, promotions/discounts, Telegram admin, bulk import of old Instagram posts, or elaborate roles unless later approved.


## 5. Payments — manual at first, provider undecided

**Approved initial approach:** payment method is not decided. The working assumption is that the manager will send payment details to the customer manually or through a prepared admin action in Instagram Direct.

- Do not integrate a payment provider or online card checkout in the first version.
- Add an admin settings area where the manager can maintain payment instructions/details and edit them without code changes.
- Make it convenient to copy or send the current payment instructions in the customer conversation; do not hard-code bank details into bot prompts or source code.
- The exact payment methods, currencies, recipient details and wording remain **To investigate / not decided**. Do not invent or prefill them.
- The bot must not mark an order as paid automatically. Payment is marked/confirmed manually by the manager.
- Keep payment instructions separate from order status: sending details does not mean payment was received.

## 6. Main system pieces

Keep the initial system to:
- **Instagram / Meta APIs:** account connection, comment events, allowed private replies, Direct messaging, and catalogue integration if eligible.
- **One application:** Instagram integration, server-side API/webhooks and the customer messaging logic; Telegram bot is the manager interface.
- **One Supabase project:** product, image, variant, order, conversation and webhook data already provisioned for InstaBot.
- **Vercel:** hosting for the application and server-side routes.

Use official Meta APIs and documented permissions. Never try to bypass Instagram privacy or messaging restrictions. Record delivery/API errors and provide a public fallback prompt asking the customer to message the account themselves.

## 7. Instagram Direct customer experience

Keep the customer experience short and conversational; do not build a large FAQ or a multi-level menu.

- After a matching comment such as “ЦІНА”, send a friendly Ukrainian greeting and, once launch is approved, a direct link to the relevant product card.
- During development, test the flow without making the Shop or product cards publicly accessible.
- Offer a small set of actions: “Запитати про товар” and “Доставка та оплата”. The customer can also type a question freely at any time.
- Place “Написати менеджеру” inside the “Запитати про товар” flow rather than as a prominent top-level menu item. The bot may also offer a manager when it cannot answer reliably or the request is unusual.
- When a manager takes over, pause automated replies for that customer until the manager resumes automation.
- Answer from approved product/store information only. Do not invent availability, product details, delivery terms or payment facts.

## 8. Data and workflow principles

- One product record is the source of truth for the bot and admin.
- Instagram content links connect existing posts/Reels to products.
- Product availability is manually managed.
- Store only the customer/order data needed to fulfil an order.
- Never claim a private reply was delivered unless the API confirms success.
- Answer ordinary product/store questions from the shared store information source. Do not create separate photo/video request workflows; Reels and Stories are the shop's video content. Escalate only when the bot cannot answer reliably or a genuinely exceptional case needs a human.
- Keep customer-facing text Ukrainian, friendly and concise.
- Shop publication is a deliberate launch action, never a side effect of saving a product.

## 8A. Meta-native capabilities — audit required before duplicating features

See [Meta capabilities audit](META_CAPABILITIES_AUDIT.md). Meta Business Suite Inbox already documents labels, filters, customer notes/reminders, simple automations and Inbox-created order records with manually updated statuses. Do not reproduce these features in InstaBot unless inspection of the actual account shows a concrete gap.

Before implementing local order/order-item workflows, inspect how the shop currently creates orders and what “payment” means. The Inbox order status is not proof that Meta processes payment. Use Commerce APIs only if the actual account has an eligible Commerce account and the required reviewed permissions.

Before implementing a custom AI responder, check whether Meta Business Agent is enabled/available for this Instagram Professional account. Meta announced Instagram rollout in 2026 but says availability is initially limited to selected businesses. Use it if it meets the approved customer-support requirements; otherwise proceed with InstaBot AI.

For custom Instagram human handoff, use current Conversation Routing/thread-control semantics, not the retired Instagram Handover Protocol. Respect conversation ownership, Meta Business Agent handoffs and messaging windows. A comment Private Reply (one message within seven days) is distinct from the standard 24-hour conversation window.

## 9. Implementation order

1. Verify the current GitHub branch and starter files; do not assume an earlier status message was accurate without checking.
2. Build the smallest working admin: authentication, product list, create/edit product, photo upload and manual availability.
3. Connect the existing Supabase tables safely; review RLS and storage access before exposing any data.
4. Connect the Instagram account using official Meta authorization and webhooks.
5. Implement comment trigger → private reply → Direct conversation, including failed-delivery fallback.
6. Inspect the real account's existing Inbox/Commerce order and payment workflow. Implement local order/order-item handling only if Meta's existing workflow is insufficient and the required data/actions are accessible through an approved API. Implement manager takeover using the current Conversation Routing model.
7. Build the compact Telegram manager bot and its essential notifications/actions.
8. Investigate Meta catalogue / Instagram Shopping eligibility in Commerce Manager, keeping the Shop unpublished and inaccessible during development.
9. Only after explicit owner approval, enable the agreed customer access path (shared product links and/or a visible profile Shop surface) and test it on the real account.

## 10. Out of scope unless explicitly approved

- MadStore resources or code.
- A separate public webshop.
- Rebuilding the Instagram profile or migrating its existing content.
- Automatic stock reduction, discounts or promotions.
- Public Shop/product-link access before explicit launch approval.
- OLX integration in the first Instagram release (OLX is a separate research track; see OLX_RESEARCH.md).

## 11. Current infrastructure notes

These are project-specific identifiers; do not expose secrets in documentation:
- GitHub: madstoreuk/InstaBot
- Vercel project: instabot
- Supabase project ref: pycwcdtvuqvtgekponkq

No credentials, access tokens, service-role keys or secrets belong in Git.


## 8. Implementation progress — 3 December 2026

The first Telegram admin slice has been added to `feature/admin-foundation`:
- Server-only Supabase client in `lib/supabase-admin.ts`, using the service-role key only on the server.
- Telegram Bot API helpers in `lib/telegram.ts`.
- Telegram webhook at `POST /api/telegram/webhook`, protected by Telegram's webhook secret header and an explicit numeric manager allowlist.
- `/start` and `/menu` open a compact menu; `/products` lists up to 30 products from Supabase.
- Inline buttons let the authorized manager set a product to `in_stock`, `check` or `out_of_stock`; the change is written to `products.availability_status`.
- Orders menu is intentionally a placeholder for the next implementation slice.

This is code groundwork, not a connected live bot yet. The required environment variables are listed in `.env.example`. No bot token or service-role key has been added to GitHub, no webhook has been registered with Telegram, and no Vercel environment variables or deployment settings have been changed. Build/runtime verification and the first live Telegram test remain pending.


## 9. Telegram product management and notification policy — approved 3 December 2026

### Product management
- Product creation, photo upload, editing and availability changes are handled through the Telegram manager bot. Do not create a separate web admin for routine product management.
- Use a short guided conversation: start a new product, send its photos, enter name and price, optionally add a short description, set availability, review a summary, then explicitly save.
- Editing an existing product should be available from the product list in Telegram.
- The bot must make it clear when a product is a draft and must not publish anything to Instagram Shop as a side effect of saving.
- Photo storage and public image URL handling must be implemented safely before relying on uploaded photos in a Meta catalogue. Telegram file IDs alone are not a permanent public product-image URL; investigate/implement secure transfer into project storage.
- Keep product entry compact; optional details can be added later by editing the product.

### Notification policy
- Avoid a noisy Telegram feed. Menu and product/order management actions are initiated by the manager; ordinary actions do not generate separate notification messages.
- Send notifications only for actionable events: a new order and a customer conversation that needs human attention.
- Important integration failure may generate one alert when the problem starts and one recovery alert when it is resolved; suppress repeated identical failure alerts while the incident remains active.
- Do not notify on every customer message, product edit, availability change, payment-instruction send, or routine status update.
- Notification preferences (at minimum enable/disable actionable event categories) should be manageable without code changes. Start with conservative defaults and keep the menu quiet.


## 10. Customer information, persistent Direct shortcuts and restock notifications — approved 3 December 2026

### One shared information source
- The bot answers customer questions using the shop's shared, maintained information: product details, price, variants/availability, delivery, payment, returns/exchanges and other store policies.
- Do not create separate customer workflows for requesting extra product photos, close-ups, individual toy parts or videos. Existing Reels and Stories are the shop's video content; customers can be directed to relevant existing content where useful.
- Customers may ask naturally in free text. The bot should answer concisely from known information and must not invent missing facts.

### Always-available Direct shortcuts
- Keep a small set of persistent/static quick-access buttons visible in the Direct experience where Instagram's supported UI permits: **Доставка**, **Оплата**, **Повернення**, **Зв'язатися з менеджером**.
- These are shortcuts to concise answers, not a large FAQ or multi-level menu.
- The actual presentation/persistence must be verified against the supported Instagram Messaging API capabilities; do not promise a permanently pinned custom menu if Meta does not expose that UI for this account.

### Out-of-stock response and restock subscription
- When a customer asks about a product that is out of stock (including a price/comment trigger), the bot must clearly say that it is currently unavailable; it must not present it as purchasable/available.
- Offer an explicit opt-in action such as **Повідомити мене, коли товар з'явиться**.
- On consent, save a subscription linked to the Instagram customer identity and exact product ID. Prevent duplicate active subscriptions for the same customer/product and allow cancellation.
- When the manager changes availability to **В наявності** in Telegram, the system should automatically find active subscribers and enqueue a restock notification. The manager must not manually message each person or maintain a separate list.
- Track notification state (queued, sent, failed, unavailable channel/window) and do not claim delivery unless the channel confirms it.
- Send one restock notification per subscription/product availability cycle; avoid duplicate sends. If the product goes out of stock again and later returns, a new notification may be sent only according to a renewed/active subscription policy.

### Messaging channel and delivery restrictions
- Keep notification logic separate from the Instagram conversation logic, behind a channel-neutral notification service. Instagram Direct is the first channel where policy and messaging window permit it.
- Instagram Direct is the only approved customer messaging and restock-notification channel. Do not add email, SMS, WhatsApp or other external notification channels.
- Keep a separate internal notification mechanism inside InstaBot: store customer-to-product subscriptions, detect a manager's availability change in Telegram, queue eligible notifications, send only through Instagram Direct, and record delivery/failure outcomes.
- Meta's Instagram messaging window and permitted message types still apply. A restock opt-in does not guarantee that Instagram will permit a later automated DM after the standard window expires. Never bypass Meta restrictions or mark an undelivered message as sent.
- If Instagram cannot send a restock message at that time, preserve the subscription and record it as pending/blocked by the messaging window. Do not switch to another channel.



## 9. Updated manager workspace — owner clarification, 8 December 2026

**This section supersedes the earlier Telegram-first manager-interface assumption in Sections 1, 2 and 4 where they conflict.**

- The **web admin panel is the main manager workspace**. It is an internal tool, not a customer-facing storefront.
- The manager uses the admin panel for products/catalogue, variants and stock, orders and manual statuses, dialogs/human handoffs, and store settings.
- Customers continue to communicate and place orders in Instagram Direct with the bot.
- **Telegram is supplementary and notification-only** for the agreed first workflow: new orders, human handoff requests and important integration failures. Telegram notifications should link to the relevant record in the admin panel. Do not build a second full admin in Telegram.
- When a customer requests a human, pause bot automation for that conversation, show the handoff in the admin panel, and provide an Instagram profile shortcut when Meta supplies a usable username. The manager continues in the native Instagram app; the admin panel tracks the handoff and provides an explicit Resume bot action.
- Do not promise a deep link to the exact existing Direct thread. A profile link is sufficient; the manager can tap Message in Instagram.
- See [Admin dialogue handoff](ADMIN_DIALOG_HANDOFF.md) for the detailed approved flow and API constraints.
