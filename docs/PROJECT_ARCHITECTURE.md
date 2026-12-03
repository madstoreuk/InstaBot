# InstaBot — project architecture

Status: working draft, 3 December 2026  
Scope: Instagram shop automation and its internal management panel. This is a standalone project. Do not mix it with MadStore.

## 1. First rule: keep it simple

- Build only what is needed for the first usable version.
- Prefer the fewest services, screens, tables and moving parts that solve the real task.
- Do not add Telegram administration, a separate public webshop, extra integrations or complex automation unless a confirmed need justifies them.
- Do not invent requirements. Mark unknowns as **To investigate** and proposals as **Proposal**.
- Preserve decisions already approved; discuss material changes before implementing them.

## 2. Product goal

Help the shop sell through its existing Instagram business account:
- A customer comments under a Reel/post with a trigger such as “ціна”, “хочу” or a product name.
- The system identifies the linked product, replies publicly where appropriate and attempts an allowed private reply in Instagram Direct.
- If the customer replies or starts a Direct conversation, the bot can continue with product information and the order flow.
- A human manager can take over conversations and later resume automation.
- The manager maintains products and handles orders from a simple mobile-friendly web admin panel.

The existing Instagram account, audience, posts and Reels remain in place. This project does not rebuild the Instagram presence.

## 3. Instagram-native shopping is the preferred customer experience to investigate

**Target direction:** use Instagram's own product catalogue / Shopping features where the account, country and Meta eligibility allow them.

Potential customer journey:
1. Customer discovers a product on the Instagram profile, Shop surface or a tagged post/Reel (where supported).
2. Customer opens the Instagram product detail.
3. Customer uses the purchase/contact path actually available to that account and country.
4. Separately, comment-trigger automation can send an allowed private reply and continue the conversation in Direct.

Important distinction:
- Instagram Shopping/catalogue is not the same feature as comment-to-DM automation.
- A product catalogue does not guarantee in-app checkout. Checkout and Shopping features vary by country and Meta eligibility.
- Do not promise a Shop tab, product tagging, or native checkout until the actual account's Commerce Manager eligibility and available features have been checked.

**Not an approved requirement:** a separate public website/storefront. Do not build one by default. Revisit only if Instagram/Meta limitations or a clear business need make it necessary.

## 4. Internal web admin

A small mobile-first web panel is for the manager, not a replacement customer storefront.

First useful scope:
- Create, edit, publish/unpublish and archive products.
- Product name, price, short description, availability, photos and optional variants.
- Link a product to relevant existing Instagram post/Reel(s), so comments can resolve to the right product.
- View incoming orders and their status.
- View conversations needing a human response; pause automation during human takeover.
- Simple settings for approved trigger words and customer-facing answers.

Availability values:
- В наявності
- Уточнити наявність
- Немає в наявності

No automatic stock decrement. The manager controls availability manually.

Do not add complex analytics, promotions/discounts, Telegram admin, bulk import of old Instagram posts, or elaborate roles unless later approved.

## 5. Main system pieces

Keep the initial system to:
- **Instagram / Meta APIs:** account connection, comment events, allowed private replies, Direct messaging, and catalogue integration if eligible.
- **One application:** mobile admin interface plus server-side API/webhooks.
- **One Supabase project:** product, image, variant, order, conversation and webhook data already provisioned for InstaBot.
- **Vercel:** hosting for the application and server-side routes.

Use official Meta APIs and documented permissions. Never try to bypass Instagram privacy or messaging restrictions. Record delivery/API errors and provide a public fallback prompt asking the customer to message the account themselves.

## 6. Data and workflow principles

- One product record is the source of truth for the bot and admin.
- Instagram content links connect existing posts/Reels to products.
- Product availability is manually managed.
- Store only the customer/order data needed to fulfil an order.
- Never claim a private reply was delivered unless the API confirms success.
- When a user asks for unavailable photos, video, measurements or an unusual answer, hand over to a manager instead of inventing details.
- Keep customer-facing text Ukrainian, friendly and concise.

## 7. Implementation order

1. Verify the current GitHub branch and starter files; do not assume an earlier status message was accurate without checking.
2. Build the smallest working admin: authentication, product list, create/edit product, photo upload and manual availability.
3. Connect the existing Supabase tables safely; review RLS and storage access before exposing any data.
4. Connect the Instagram account using official Meta authorization and webhooks.
5. Implement comment trigger → private reply → Direct conversation, including failed-delivery fallback.
6. Implement manager takeover and the basic order flow.
7. Investigate and, if eligible, connect Meta product catalogue / Instagram Shopping.
8. Test with a small set of products and real account permissions before expanding.

## 8. Out of scope unless explicitly approved

- MadStore resources or code.
- A separate public webshop.
- Telegram admin bot.
- Rebuilding the Instagram profile or migrating its existing content.
- Automatic stock reduction, discounts or promotions.
- OLX integration in the first Instagram release (OLX is a separate research track; see OLX_RESEARCH.md).

## 9. Current infrastructure notes

These are project-specific identifiers; do not expose secrets in documentation:
- GitHub: madstoreuk/InstaBot
- Vercel project: instabot
- Supabase project ref: pycwcdtvuqvtgekponkq

No credentials, access tokens, service-role keys or secrets belong in Git.
