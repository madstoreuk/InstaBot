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

## 3. Instagram-native Shopping — research and rollout

**Preferred direction to investigate:** Meta product catalogue and Instagram Shopping, where the account, country and Meta eligibility allow them.

Keep these separate:
- **Meta catalogue:** product data stored in Commerce Manager.
- **Instagram Shop:** public shopping surface on the Instagram profile.
- **Product tags:** product links attached to eligible Instagram posts/Reels/stories.
- **Comment-to-Direct automation:** separate messaging workflow; it does not require a public Shop to be published.

### Initial visibility requirement — approved

**At the beginning, Instagram Shop must not be visible to customers at all.**
- Do not publish the Shop.
- Do not expose a Shop tab/button or product tags during initial development and testing.
- Products may be prepared in InstaBot's own database and, if useful, in a Meta catalogue that is not published as a customer-facing Shop.
- Keep the public Shop disabled until the owner explicitly approves launch after reviewing the products and confirming Meta eligibility.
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

## 4. Internal web admin

A small mobile-first web panel is for the manager, not a replacement customer storefront.

First useful scope:
- Create, edit, publish/unpublish and archive products in InstaBot's own catalogue.
- Product name, price, short description, availability, photos and optional variants.
- Link a product to relevant existing Instagram post/Reel(s), so comments can resolve to the right product.
- View incoming orders and their status.
- View conversations needing a human response; pause automation during human takeover.
- Simple settings for approved trigger words and customer-facing answers.
- Payment settings for manager-maintained payment instructions; manual confirmation of payment.
- Keep Meta Shop visibility behind a separate explicit launch control; adding or editing products must never publish the Shop automatically.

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
- **One application:** mobile admin interface plus server-side API/webhooks.
- **One Supabase project:** product, image, variant, order, conversation and webhook data already provisioned for InstaBot.
- **Vercel:** hosting for the application and server-side routes.

Use official Meta APIs and documented permissions. Never try to bypass Instagram privacy or messaging restrictions. Record delivery/API errors and provide a public fallback prompt asking the customer to message the account themselves.

## 7. Data and workflow principles

- One product record is the source of truth for the bot and admin.
- Instagram content links connect existing posts/Reels to products.
- Product availability is manually managed.
- Store only the customer/order data needed to fulfil an order.
- Never claim a private reply was delivered unless the API confirms success.
- When a user asks for unavailable photos, video, measurements or an unusual answer, hand over to a manager instead of inventing details.
- Keep customer-facing text Ukrainian, friendly and concise.
- Shop publication is a deliberate launch action, never a side effect of saving a product.

## 8. Implementation order

1. Verify the current GitHub branch and starter files; do not assume an earlier status message was accurate without checking.
2. Build the smallest working admin: authentication, product list, create/edit product, photo upload and manual availability.
3. Connect the existing Supabase tables safely; review RLS and storage access before exposing any data.
4. Connect the Instagram account using official Meta authorization and webhooks.
5. Implement comment trigger → private reply → Direct conversation, including failed-delivery fallback.
6. Implement manager takeover and the basic order flow.
7. Investigate Meta catalogue / Instagram Shopping eligibility in Commerce Manager, but keep the Shop unpublished and invisible.
8. Only after explicit owner approval, configure and publish the Shop and enable product tagging where eligible.
9. Test with a small set of products and real account permissions before expanding.

## 9. Out of scope unless explicitly approved

- MadStore resources or code.
- A separate public webshop.
- Telegram admin bot.
- Rebuilding the Instagram profile or migrating its existing content.
- Automatic stock reduction, discounts or promotions.
- Public Shop visibility before explicit launch approval.
- OLX integration in the first Instagram release (OLX is a separate research track; see OLX_RESEARCH.md).

## 10. Current infrastructure notes

These are project-specific identifiers; do not expose secrets in documentation:
- GitHub: madstoreuk/InstaBot
- Vercel project: instabot
- Supabase project ref: pycwcdtvuqvtgekponkq

No credentials, access tokens, service-role keys or secrets belong in Git.
