# Archived earlier-stage idea: Instagram Direct product and restock flow

**Status:** Postponed; not current requirements.  
**Archive date:** 8 December 2026  
**Reason:** Project priority has shifted to the shared internal admin. The customer-facing bot and Instagram automation are deferred.

The material below is preserved for historical context only. It must not be implemented unless the user explicitly reopens this phase and confirms updated requirements.

---

# Instagram Direct: product answers and restock notifications

**Status:** owner-confirmed product-flow requirements; implementation not started.  
**Updated:** 8 December 2026  
**Repository:** `madstoreuk/InstaBot`, branch `feature/admin-foundation`

This document records the customer-facing Direct behaviour that must not be lost when planning the Meta API integration.

## 1. Product discovery and price / information requests

- A customer may comment a trigger such as **«ЦІНА»** or **«ІНФОРМАЦІЯ»** on a shop post/Reel.
- InstaBot must identify the exact product associated with that Instagram content and send the customer a relevant private reply in Instagram Direct.
- The Direct reply must include a link to the **specific product detail card in Instagram Shop** when the Shop/catalogue is eligible, published and the product link is available. This is the intended customer destination, not a separate public webshop and not merely a generic profile link.
- The message should also include a concise answer to the trigger (for example, price and current availability), so the customer does not have to open the card just to learn the price.
- The same product-aware response logic must work when the customer asks directly in an open Direct conversation.
- Do not send generic product links detached from the post/product mapping. Do not invent price, variant, stock, delivery or other facts.
- During development, keep the Shop and product cards unpublished/inaccessible to customers as already agreed. Product-card links are used with real customers only after explicit launch approval and confirmation that the exact Instagram Shop product URL works.
- If Instagram Shop/product-card links are unavailable for this account or country, do not silently substitute an external webshop. Flag the limitation and agree a fallback with the owner before launch.
- The user's AliExpress product parser remains a user-originated project requirement and is a planned source of product data; this document does not redefine its detailed scope.

## 2. Questions about the product in the same Direct conversation

After the product link is sent, the customer should be able to continue asking questions in the same Instagram Direct thread without being forced into a separate website or a new support channel.

Examples:
- «Який матеріал?»
- «Які розміри є?»
- «Чим відрізняються ці варіанти?»
- «Яка довжина устілки для розміру 38?»

InstaBot should:
- Resolve the question against the exact product already being discussed, using the conversation's product context.
- Answer from the approved product record/parser results: material, dimensions, size chart, variant differences, included items, care or other recorded specifications.
- Ask a short clarification if the product or size/variant is ambiguous.
- Say honestly when a specification is not known and offer manager handoff; never guess or invent material/measurements.
- Keep the customer in the same Direct conversation and retain the product context while the conversation remains active, subject to Meta's conversation/thread rules.

## 3. FAQ within the product conversation

The experience should include a compact FAQ, but not a large multi-level menu.

- Provide short, useful FAQ entry points for common shop questions (for example delivery, payment, returns/exchanges and contacting the manager), using the existing approved shop information.
- Product-specific FAQ answers should use the current product context (for example available sizes, material, dimensions and what's included).
- Customers must also be able to type a free-form question instead of selecting a FAQ item.
- Reuse Instagram-native FAQ/quick-question features where they are sufficient and available. Do not assume every native FAQ control is exposed through the API or can be dynamically changed per product.
- Where native controls cannot provide product-specific/dynamic answers, handle the question through InstaBot's Direct logic.
- Keep the agreed concise conversational experience; do not build a huge FAQ or force customers through a long menu.

## 4. Out-of-stock product and restock subscription

When the requested product is unavailable:

1. Tell the customer that it is currently unavailable.
2. Offer a clear action: **«Повідомити мене, коли товар з'явиться»**.
3. When the customer selects it, save a subscription for that customer and that exact product.
4. Prevent duplicate subscriptions and provide a way to cancel.
5. When the manager changes the product to **«В наявності»** in the Telegram manager bot, automatically queue notifications for the subscribed customers.
6. Record queue state, send attempts, provider/API result, timestamps and delivery outcome. Never report a message as delivered unless the channel confirms success.

Instagram Direct remains the only customer-facing notification channel. Do not silently switch to email, SMS, WhatsApp or another channel.

## 5. Meta messaging policy: design around the real windows

The standard Instagram messaging window is generally **24 hours from the customer's qualifying interaction**. A new customer message can open/refresh the window. A customer clicking a restock-interest button is not, by itself, a blanket exemption from the policy; the integration must verify the actual qualifying event and current window before sending.

Important separate cases:

- **Comment private reply:** Meta documents a limited opportunity to send one private reply to a commenter within seven days of the comment. This is not permission for an ongoing sequence. Further conversation requires the customer to respond and then follows the normal messaging window.
- **Click-to-Direct ads:** Meta's changelog (28 September 2026) says the standard window may extend up to seven days for conversations started when a person clicks a Click-to-Direct ad and sends their first message. Other entry points remain within 24 hours.
- **Human Agent:** Meta documents a Human Agent message tag/permission for a human representative to respond to a user's inquiry outside the standard 24-hour window, up to seven days. This is for human support, not a loophole for automated stock alerts or promotional messages. Do not build automated restock delivery around this permission.
- **Marketing Messages / recurring notifications:** Meta documents an Instagram Professional Account opt-in mechanism for messages outside the standard window. It is a separate capability with opt-in requirements and Page ID / Page access token / Facebook Login / `pages_messaging` requirements in the documented flow. Meta describes it as an optional premium feature. It is not the same as a normal Instagram Login messaging permission, and the shop's lack of a confirmed Facebook Page plus account/app eligibility means it must be treated as an optional research path, not a baseline assumption.

Official Meta references:
- Standard messaging window and message types: https://developers.facebook.com/docs/messenger-platform/send-messages/
- Instagram Messaging API changelog, including the 28 September 2026 Click-to-Direct ad window update and Human Agent history: https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/
- Marketing Messages / opt-in requirements and Page-token prerequisites: https://developers.facebook.com/docs/messenger-platform/marketing-messages/

## 6. Required fallback when Instagram cannot send the restock DM

If the customer has opted in to restock alerts but Meta does not permit an automated Direct message at the time the product returns:

- Keep the subscription pending; do not discard it.
- Create a manager notification in the Telegram admin bot.
- The notification should identify the product, customer/Instagram conversation reference, and reason automatic sending is unavailable (for example, messaging window closed or API rejected the send).
- Prepare the exact Ukrainian message text for the manager.
- Provide a **copy-ready message** that the manager can copy and send manually from the Instagram app.
- Important UI constraint: a normal Telegram Bot API message cannot directly write arbitrary text into the phone's clipboard. The simplest reliable first version is to send the prepared text as a separate Telegram message that the manager can copy using Telegram's native text-selection/copy action. A true one-tap clipboard button would require a suitable Telegram Mini App/client-side interface and is not assumed for the initial bot.
- Track the fallback as **awaiting manual send** until the manager confirms it was sent; do not mark it delivered automatically.
- Avoid flooding the manager: group or batch pending restock alerts where practical, while preserving a clear per-customer send state.

Suggested message (copy-ready, subject to final shop tone):
«Вітаємо! Ви просили повідомити, коли товар знову буде в наявності. Раді повідомити, що він уже доступний. Якщо товар ще актуальний для вас, напишіть нам у відповідь 💛»

## 7. Minimal customer experience and human handoff

- Keep the Direct interaction conversational and compact.
- The product answer should lead with the information the customer asked for, then the exact Instagram Shop product-card link.
- The out-of-stock path should have one obvious restock action.
- The bot must hand over unusual questions or requests it cannot answer from approved shop data.
- When a manager takes over a conversation, pause bot automation for that customer and resume only deliberately, while respecting Meta's current Conversation Routing/thread-control rules.

## 8. Implementation gates

Before production sending:
1. Create the Meta app only after the required products and permissions are mapped.
2. Verify Instagram Login messaging and comment permissions, webhook subscriptions, app review/access level and exact account eligibility.
3. Verify private reply behaviour for the selected comment types and the 24-hour conversation window.
4. Verify whether this account can create/publish an Instagram Shop product catalogue and generate stable, customer-accessible product detail links; confirm the exact link opens the intended product card.
5. Keep Shop publication disabled during development; do not expose links to customers before explicit launch approval.
6. Verify which FAQ controls are native-only and which dynamic product questions can be handled through the Messaging API.
7. Investigate Marketing Messages only if its Page/Facebook Login requirements can be met and it is worth the added approval/complexity.
8. Implement policy-aware send eligibility checks and the Telegram copy/send fallback before enabling restock subscriptions for customers.
9. Test with owner/tester accounts; do not send real customer notifications during development.

No Meta settings, app, permissions, tokens, webhooks, deployment or customer-facing behaviour were changed by writing this requirements record.
