# Meta capabilities audit — InstaBot

**Audit date:** 3 December 2026  
**Scope:** Official Meta/Instagram product capabilities, developer APIs, and comparison with the current InstaBot starter.  
**Status:** Public-documentation review completed; the actual Instagram account has not yet been inspected. Account-specific availability, eligibility, permissions and payment setup remain unverified.

## Executive conclusion

Do not build a second Meta Business Suite, CRM, inbox, label system or payment interface.

Meta already provides substantial manager tooling in Instagram and Meta Business Suite. The first InstaBot release should add only functions that are genuinely missing and are supported for this exact account. Keep the existing database tables for now, but defer implementing a duplicate order/CRM workflow until the account's current order flow is inspected.

A further important check is required before building a custom AI responder: Meta announced **Meta Business Agent** in June 2026, including Instagram rollout. It can answer business questions, recommend products from a catalogue, qualify leads, close sales and hand off to a human. However, Meta says rollout is limited to a selected group of businesses, so availability on this Ukrainian Instagram account must be checked directly.

## 1. What Meta Business Suite already provides

Meta's official Business Suite Inbox learning material documents:

- Combined Inbox for Facebook, Messenger, Instagram and WhatsApp conversations.
- Read and reply to Instagram messages and comments.
- Assign conversations/follow-up work to team members.
- Default and custom labels, including lead stage and order status.
- Filters for labels, unread, follow-up, important, done and spam.
- Customer profile information, notes, activity history and reminders.
- Create an order directly from a conversation by entering amount, currency and description, then send the order as a message.
- Mark that Inbox order as paid and update its status using Ordered, Paid, Shipped or Booked.
- Built-in Inbox automations: away status/messages, first-contact and away replies, and custom rules with conditions such as new message, assignment or label added; actions include send message, add label and mark follow-up.

**Important payment distinction:** the documented Inbox order flow is an order record/message and a manually updated Paid status. This documentation does not establish that Meta collects or processes the customer's money. The account may separately have a payment link, external checkout or other payment integration; inspect the actual flow before deciding.

**Implication:** do not recreate labels, inbox filters, notes, reminders, follow-up flags, simple canned replies or the basic Inbox order status workflow in Telegram/Supabase unless the account inspection reveals a concrete gap.

Official source: https://www.facebook.com/business/learn/lessons/meta-business-suite-inbox-insights

### Instagram app's own inbox (separate from Business Suite)

Meta's Instagram business messaging guidance also documents native Primary, General and Requests folders, unread/flagged filtering, saved replies and suggested replies in the Instagram professional inbox. These may be the tools the owner describes as labels or categories; inspect the exact control in the real account rather than assuming she is using Business Suite's custom labels.

Official source: https://en-gb.facebook.com/business/learn/lessons/instagram-dm-ads

## 2. Instagram APIs: what can be built

### Instagram API with Instagram Login

Meta's Instagram API changelog says this route:
- Does not require a linked Facebook Page.
- Uses `graph.instagram.com`.
- Uses permissions including `instagram_business_basic`, `instagram_business_manage_messages`, `instagram_business_manage_comments` and `instagram_business_content_publishing`.

This is a viable route to investigate for a standalone Instagram Professional account. Do not assume it is automatically the right auth mode for every Meta product or commerce API; select the integration path based on the actual assets and required features.

Official source: https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/

### Messaging and comment automation

The official Instagram Messaging API supports programmatic Direct messaging for eligible professional accounts, subject to permissions, app mode/review, user consent and messaging policy.

The current Meta changelog also documents:
- Instagram Conversation Routing (the older Handover Protocol is no longer supported for Instagram as of 23 October 2025).
- An `is_owner` field to identify whether the app owns a conversation when Conversation Routing is enabled.
- A `messaging_handovers` webhook path for thread-control changes.
- Newer Meta Business Agent handoff webhook fields: optional `message.admin_text` and `message.handoff_reason`, with values such as `purchase_intent`, `payment_received`, `human_requested` and `other`.
- If the business has Meta Business Agent enabled, the app must respect thread ownership and routing; sending without control can fail.

**Comment-to-Direct distinction:**
- A comment can open a Private Reply opportunity: Meta documents one private reply to the commenter within seven days of the comment.
- If the customer replies/starts a conversation, the standard messaging window is generally 24 hours from the user's interaction.
- Conversations initiated through Click-to-Instagram-Direct ads can have an extended window up to seven days under the September 2026 policy update.
- Do not interpret these windows as permission for arbitrary proactive marketing or restock messages.

Official sources:
- https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/
- https://developers.facebook.com/docs/messenger-platform/send-messages/
- https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram/

### Custom labels and persistent menu — API nuance

The Instagram Messaging API changelog records restoration of Custom Labels API access for businesses operating in Europe (October 2023), and records Persistent Menu support for Instagram Messaging (March 2022). These entries show that labels/menu functionality has existed in the platform API, so it would be inaccurate to categorically say there is no API support. However, the changelog alone does not establish compatibility with the newer Instagram API with Instagram Login, the required permission set, or this account's eligibility. Verify the exact endpoint/auth flow before building or promising label synchronization or permanent menu buttons.

Official source: https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/

### Human handoff

Implement handoff only after confirming the account's actual routing configuration. Use the current Conversation Routing/thread-control model, not obsolete Handover Protocol assumptions. If Meta Business Agent is active, first determine whether it owns the thread and whether the app is allowed to take control. Keep the existing user-approved behavior (pause automation while a human is handling the customer; resume only deliberately), but do not assume that a local Supabase flag alone transfers control in Meta.

## 3. Orders, catalogue and commerce APIs

Meta's Commerce onboarding documentation lists separate permissions:
- `catalog_management` for business-owned catalog operations.
- `commerce_account_read_orders` for reading commerce-account orders.
- `commerce_account_manage_orders` for reading/updating commerce-account orders.
- `commerce_account_read_settings` / `commerce_manage_accounts` for commerce account settings/management.

These are separate Commerce API permissions and require the relevant app review/access. They do **not** prove that an order created with the dollar-sign action in a Business Suite Inbox conversation is the same object exposed by the Commerce Orders API.

Keep these concepts separate:
1. **Inbox conversation order:** amount/currency/description sent in Direct, with Inbox status.
2. **Commerce account order:** an order object in an eligible Commerce account exposed through Commerce APIs.
3. **Catalog item:** product inventory data in a Meta catalogue.
4. **Instagram Shop:** customer-facing shopping surface, subject to commerce eligibility and country/account review.
5. **Payment processing:** actual collection of funds, which is not established merely by the Inbox Paid status.

Do not create a duplicate local order workflow until the account inspection establishes which of these the mother currently uses and whether the matching object is accessible through an approved API.

Official source: https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started/commerce-onboarding/

## 4. Meta Business Agent — newly important alternative

Meta announced Meta Business Agent on 3 June 2026 and explicitly included Instagram rollout. The public announcement says the agent can:
- Answer business-specific questions.
- Recommend products from a business catalogue.
- Qualify leads and support sales.
- Hand conversations to a human.
- Be configured with business-specific knowledge and tone.

The announcement says activation is free to start, with paid subscription offerings planned, and that rollout begins with a selected number of businesses across Instagram Pro, Messenger, Meta Business Suite and WhatsApp Business. This is not proof that the feature is available to this account.

The developer changelog through 24 November 2026 adds Instagram-specific agent configuration/FAQ and eligibility information. Some third-party connector/tool capabilities require an approved enterprise capability such as `bizai_ig_enterprise_api_3p_access`; do not assume an ordinary developer app receives it.

**Action:** when the account is available, look for a Meta Business Agent / AI agent activation or eligibility entry in Instagram Professional tools or Meta Business Suite. If available, test it with shop facts and product catalogue before committing to a separate custom AI responder. If unavailable or insufficient, continue with InstaBot's own AI logic using the standard Instagram Messaging API.

Official sources:
- https://about.fb.com/news/2026/06/meta-business-agent/
- https://developers.facebook.com/documentation/meta-business-agent/changelog/

## 5. Country and payment eligibility

The account's business/commerce country is Ukraine; the user's physical location in the UK must not be substituted for the account country.

Public documentation cannot establish the actual account's available checkout, payment, Shop, product tagging or Business Agent features. These are account- and country-dependent. Check the actual account's Professional Dashboard, Commerce Manager and payment/order flow. Do not assume Instagram Checkout is enabled or that a Paid status represents a charge.

## 6. Comparison with current InstaBot implementation

Audit baseline branch: `feature/admin-foundation`, HEAD `197cff41b0074271a0efece55d8917920b0abf8e`. After the audit documentation commits, the branch HEAD is `dd5b8aa0772a978e9496077d429c57488641839c`.

Current GitHub code includes:
- Server-only Supabase admin client.
- Telegram Bot API helper.
- Telegram webhook with secret-header check and manager ID allowlist.
- `/start`, `/menu`, `/products`.
- Product list and three availability-state update buttons.

Not implemented in the current branch:
- Instagram OAuth/login or token management.
- Instagram messaging/comment webhook routes.
- Instagram Send API integration.
- Meta Conversation Routing/thread-control integration.
- Meta Business Agent integration.
- Product create/edit/photo upload workflow in Telegram.
- Order management actions (the Telegram Orders menu is a placeholder).
- Customer conversation history persistence.
- Restock subscriptions/queue/delivery tracking.

Verified Supabase project contains these empty tables (all currently zero rows):
- `products`, `product_images`, `product_variants`, `instagram_content_links`
- `orders`, `order_items`
- `customer_conversations`, `webhook_events`

No data needs migrating at present. The `orders` and `order_items` tables are currently only schema groundwork; they are not a live order system. The `customer_conversations` table only stores basic identity and handoff state, not full message history. All eight public tables have RLS enabled; there are currently zero public RLS policies, zero Storage buckets and zero public-schema functions. The current server-side service-role approach is therefore the only existing database access path; do not expose these tables directly to client roles without designing explicit policies and grants.

No application code or database schema/data was changed as part of this audit. Only project documentation was updated. No Meta account settings, app, tokens, webhooks, deployments or customer-facing assets were changed.

## 7. Revised implementation recommendation

### Keep
- A compact Telegram manager interface.
- Product records and availability as the manager-controlled source of truth for the bot.
- Secure product photo storage once product upload is implemented.
- Official Instagram integration for only the capabilities Meta does not already cover.
- AI answers grounded in approved product/store facts, if Meta Business Agent is unavailable or inadequate.
- Human handoff and safe delivery/error tracking, implemented with Meta's current routing model.

### Use Meta instead of rebuilding
- Inbox, conversation filters, labels, notes, reminders and follow-up flags.
- Simple away messages, greetings and simple keyword/condition-based replies where Meta automations suffice.
- Inbox's own order/status UI if that is what the account already uses and it meets the shop's needs.

### Defer until account inspection
- Local order/order-item workflow and Telegram order management.
- Any custom customer CRM or duplicate notes/labels.
- Payment workflow beyond manager-controlled instructions.
- Meta catalogue synchronization and Shop publishing.
- Custom AI responder, until Meta Business Agent eligibility and quality are tested.
- Restock notifications outside the allowed messaging window; customer opt-in alone does not override Meta policy.

### Account inspection checklist (after the owner logs in)

1. In Instagram Direct, identify whether the mother is changing conversation labels, Lead stage or Order status, and where those controls appear.
2. Open one existing order: determine whether it was created with Inbox's Create order action, an external checkout/payment link, Commerce Manager, or another integration.
3. Determine what “payment works” means: actual payment collected, payment link opened externally, or manager manually marks Paid.
4. Check whether a product catalogue is connected and whether the account has a visible Shop, product tags or checkout destination.
5. Check whether Meta Business Agent / AI agent is offered and whether it can be enabled.
6. Check the business's Meta app/API access and permissions only after the account assets are understood.

No order, catalogue, payment, AI agent, Shop publication or webhook setting should be changed during this inspection.


## 9. Direct inspection of the actual shop Instagram account — 3 December 2026

The account owner inspected the professional account's messaging tools directly in the Instagram mobile/tablet app. Detailed observations are maintained in [INSTAGRAM_ACCOUNT_INSPECTION.md](INSTAGRAM_ACCOUNT_INSPECTION.md). These are account-owner observations, not assumptions based on generic Meta documentation.

### Native features visible in this account

- **Saved replies:** Instagram exposes recommended replies and saved replies.
- **First-contact automatic response:** a toggle, currently OFF, described as sending a greeting to people who message the account for the first time. The screen also offers an option to exclude Story replies (currently OFF). The editable example text is a generic acknowledgement.
- **Welcome message:** a separate toggle, currently OFF. The description says it can send an individual automatic response and images to people who message for the first time. The screen showed a 140-character message field. No button/branching capability was observed.
- **FAQ:** the account can configure up to **four** suggested questions at the start of a chat, each with an optional automatic answer. The observed example text refers to Pacific Time and is only the app's placeholder/example, not the shop's approved hours.
- **Message settings:** message requests from Instagram followers and other users are directed to Requests; group-chat invitation settings are available.
- **Connected tools:** **Allow access to messages** is currently OFF. The screen says approved Facebook Page access, Meta Business Suite, Pages Manager, Business Manager, Creator Studio and third-party apps can view and send messages when enabled.
- **Ads that open messaging:** the account has entry points to create and manage click-to-message ads.
- **Response-time indicator:** Instagram currently shows “Usually responds within a few minutes.” This is a platform response indicator, not a bot capability.

The account owner also reports that a mother's Facebook profile is visible in Accounts Center, but there is no separate Facebook Page for the shop. This does not conclusively establish whether a Page is linked elsewhere in Meta settings.

### Product decision

Use Instagram's own first-contact greeting and static FAQ features where they meet the shop's needs. Do not add duplicate greeting/FAQ configuration to InstaBot. Avoid enabling both first-contact greeting options until tested, because duplicate first-contact messages are possible.

InstaBot remains responsible for dynamic operations that require project data or custom orchestration: identify the product from a comment keyword such as “ЦІНА”, look up the exact product, provide its current price/variants/availability, handle product-specific restock subscriptions, and route uncertain or exceptional conversations to a manager. All such behavior remains subject to Meta permissions, messaging windows, account eligibility and API review.

Do not enable **Allow access to messages** yet. Enable it only after the app and required permissions are configured, the exact account/assets are confirmed, and the owner explicitly approves the connection. Merely enabling the toggle does not register a webhook or connect InstaBot.

### Meta developer onboarding status

The user confirmed on 4 December 2026 that they have registered at https://developers.facebook.com/. This confirms developer registration only. Creation of a Meta app, requested permissions, linked assets and webhook registration are not yet confirmed.

The Instagram Login API route can be used without a linked Facebook Page. However, the currently documented Marketing Messages path for out-of-window restock notifications has separate Page/Facebook Login prerequisites. Because the shop Page/link status and account eligibility are not established, do not promise out-of-window restock delivery. Keep this as an explicit integration decision gate.

### Account metrics snapshot (owner-provided)

For 26 November–2 December 2026, Instagram showed 17.8K views, 573 interactions and 1,687 total followers; published content in that period was 1 post, 17 Stories, 18 Reels and 6 ads. This is a dated snapshot only, not a product requirement or performance target.

## Sources

- Meta Business Suite Inbox, labels, automations and Inbox orders: https://www.facebook.com/business/learn/lessons/meta-business-suite-inbox-insights
- Instagram API with Instagram Login changelog: https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/
- Instagram Messaging API changelog (updated October 2026): https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/
- Instagram webhook reference: https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram/
- Messenger/Instagram messaging windows and Private Replies: https://developers.facebook.com/docs/messenger-platform/send-messages/
- Commerce API permissions: https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started/commerce-onboarding/
- Meta Business Agent announcement: https://about.fb.com/news/2026/06/meta-business-agent/
- Meta Business Agent developer changelog: https://developers.facebook.com/documentation/meta-business-agent/changelog/


## 10. Official Meta capability review — 8 December 2026

This section adds current official Meta learning/documentation pages found during the 8 December review. It is a platform-level capability map, not proof that every feature is enabled on the shop account. Account type subtype, country eligibility, connected assets, app review and rollout availability still need direct verification.

### Instagram professional account: native business tools

Meta's official Instagram business messaging course documents:
- Professional inbox organisation (Primary, General and Requests).
- Message request management and unread/flagged filters.
- Saved replies and suggested replies.
- FAQ and messaging efficiency features for professional accounts.
- Business messaging and click-to-Instagram-Direct advertising.

Sources:
- https://eventsmanager.facebook.com/business/learn/lessons/instagram-dm-ads
- https://en-gb.facebook.com/business/learn/lessons/get-more-instagram-followers-for-your-business

Meta's official Business Suite course documents:
- Unified management of Instagram and other Meta business assets.
- Content calendar / Planner.
- Creating, publishing and scheduling Instagram posts, Stories and Reels.
- Drafts and file manager for creative assets.
- Reviewing scheduled/published content and performance.
- Notifications, account management and team access.
- Suggested posting times based on audience activity.

Sources:
- https://en-gb.facebook.com/business/learn/lessons/introduction-meta-business-suite
- https://en-gb.facebook.com/business/learn/lessons/make-ig-posts
- https://en-gb.facebook.com/business/tools/meta-business-suite/tips

**Design implication:** before adding a content calendar, scheduler, saved replies, simple FAQ, or basic inbox organisation to InstaBot, compare with the actual native Instagram/Business Suite tools the mother can already use. The Reels editing helper is a different problem: a native scheduler does not automatically create the edited video assets the mother needs.

### Insights and analytics

Meta's Insights APIs expose account-level and media-level insights for Instagram professional accounts. The documented endpoints include:
- `GET /{ig-user-id}/insights` for account metrics.
- `GET /{ig-media-id}/insights` for media metrics.
- Reels/video insights endpoints for individual videos.

Meta notes that some features require Advanced Access and App Review; Standard Access may not be sufficient for a public production integration.

Sources:
- https://developers.facebook.com/docs/insights/overview
- https://developers.facebook.com/docs/insights/references/
- https://developers.facebook.com/docs/insights/guides/

### Instagram API with Instagram Login — confirmed platform-level scope

Meta's Instagram API changelog documents the Instagram Login route:
- A linked Facebook Page is not required for this API route.
- API host: `graph.instagram.com`.
- Permissions include `instagram_business_basic`, `instagram_business_content_publishing`, `instagram_business_manage_comments`, and `instagram_business_manage_messages`.
- New apps add the Instagram product during app creation; existing apps can add it in App Dashboard.

Source:
- https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/

This does not mean every Instagram app feature is exposed through the API. Native editing tools, licensed/trending music selection and all in-app creative effects must not be assumed to be automatable through this API.

### Messaging API and current policy

Meta maintains a separate Instagram Messaging developer documentation set covering message types, Send API, webhooks and other messaging features. Access is governed by the relevant permissions, app mode/review, account eligibility and messaging policy.

Sources:
- https://developers.facebook.com/documentation/business-messaging/instagram-messaging
- https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/
- https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram/

### Current known status for this project

- Instagram professional account exists and is the customer-facing shop.
- User confirmed Meta for Developers registration on 4 December 2026.
- A Meta app, its products, permissions, tokens and webhooks are not yet confirmed as created/configured.
- The actual account's precise professional subtype (Business vs Creator) should be confirmed from account settings; user refers to it as a business account.
- On 3 December, user-observed account settings included FAQ (maximum four questions), first-contact greeting OFF, separate welcome message OFF, and **Allow access to messages** OFF. See `INSTAGRAM_ACCOUNT_INSPECTION.md`.
- No settings should be toggled and no app connected during this documentation review.

### Immediate project sequence

1. Finish the native Instagram account capability inventory from the owner's actual account and current UI.
2. Confirm the account subtype and inspect which Meta Business Suite features are actually available to this account.
3. Create/configure a Meta app only after the desired API features and required permissions are mapped.
4. Compare the existing native tools with the mother's real workflow.
5. Define the minimal InstaBot functions that add value beyond Instagram itself.

Do not implement a duplicate inbox, scheduler, analytics dashboard, or order CRM before this comparison is complete.


### Confirmed by owner — 8 December 2026, 16:26 UTC

The owner checked Meta for Developers → My Apps and confirmed that the list is empty: developer registration exists, but **no Meta app has been created yet**. This is the confirmed current state. Do not instruct the owner to register again. App creation remains intentionally deferred until the required Instagram API capabilities and permissions are selected.


## 11. Consolidated capability map and practical direction — 8 December 2026

This section supersedes the earlier suggestion to keep asking the owner to inspect every Instagram dashboard screen before progressing. Use official public Meta documentation for the general platform inventory. Ask the owner for account-specific checks only when an eligibility toggle, connected asset, payment flow or real-world workflow cannot be established from public documentation.

### A. What Instagram / Meta already offers

| Area | Native Meta capability | Consequence for InstaBot |
|---|---|---|
| Content creation and publishing | Instagram app creative tools; Meta Business Suite can plan, draft, schedule and publish posts, Stories and Reels | Do not build a second generic publisher/calendar |
| Content organisation | Business Suite Planner, calendar, drafts, media/file manager, scheduled content | Reuse Meta's planner; the separate video-editing helper remains a potential gap |
| Insights | Account, post, Story, Reel and video insights; Business Suite reporting | Do not build duplicate analytics unless a specific operational report is missing |
| Direct inbox | Instagram inbox and Business Suite Inbox, saved replies, suggested replies, folders, filters and message management | Do not recreate a general inbox or saved replies |
| Simple automation | Native first-contact/away/FAQ tools and Business Suite Inbox automations | Keep simple static greeting/FAQ natively; use custom code only for product-aware logic |
| Comments | Native moderation/replies and official API comment management/webhooks subject to access requirements | API can support keyword-triggered comment workflows, but test the exact endpoint and webhook path before promising automation |
| Advertising | Instagram ad tools, Ads Manager and click-to-message ads | Use Meta Ads tools; InstaBot need not become an ads manager |
| Monetization | Professional dashboard exposes monetization/account status entry points | Availability of each monetization product must be checked separately |
| Commerce/catalogue | Separate catalog/Commerce Manager and Commerce API products, permissions and country eligibility | Not required as a prerequisite for the current manual-payment Instagram shop |
| AI sales agent | Meta Business Agent announced for Instagram; can answer business questions, recommend catalogue products, qualify leads and hand off, but availability/third-party integrations must be verified | Evaluate before building a custom AI responder; do not assume it is available or has the exact data integration we need |

Official Meta sources:
- Business Suite features, content calendar, Planner, drafts, scheduling, file manager and insights: https://en-gb.facebook.com/business/learn/lessons/introduction-meta-business-suite
- Instagram Business setup and professional tools: https://secure.facebook.com/business/instagram/getting-started
- Instagram Story publishing and Insights: https://en-gb.facebook.com/business/learn/lessons/instagram-stories
- Insights API endpoints and access levels: https://developers.facebook.com/docs/insights/overview and https://developers.facebook.com/docs/insights/references/
- Meta Business Agent: https://about.fb.com/news/2026/06/meta-business-agent/
- Instagram API with Instagram Login: https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/
- Instagram Messaging API and changelog: https://developers.facebook.com/documentation/business-messaging/instagram-messaging and https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/

### B. What the official APIs can support

1. **Account/media data and insights:** account-level and media-level insight endpoints exist, including Reels/video insights. Some production capabilities require Advanced Access and App Review.
2. **Content publishing:** the Instagram Login API includes a dedicated content-publishing permission. This does not expose every in-app creative feature (for example, do not assume the API can select licensed trending audio or reproduce the full Instagram editor).
3. **Comments:** the API has comment-management permission and comment-related webhooks/endpoints. Exact webhook setup, access level and supported media types must be checked for the selected Instagram Login route.
4. **Direct messaging:** official Instagram Messaging API supports receiving and sending messages through permissions, webhooks and Send API, subject to account/app eligibility and policy.
5. **Conversation control:** Meta's current Instagram Conversation Routing/thread-control model must be used. Do not build around the obsolete Instagram Handover Protocol.
6. **No Page requirement for Instagram Login:** Meta explicitly states the Instagram API with Instagram Login does not require a linked Facebook Page. This is the preferred candidate for a standalone Instagram professional account, subject to the exact permissions/features we choose.
7. **Messaging windows:** the standard window is 24 hours after the user's interaction. Meta's current changelog says Click-to-Instagram-Direct ad conversations can have up to seven days from the user's first message after clicking the ad. A comment private reply is a separate limited mechanism; it is not blanket permission for repeated promotional messages. Never design arbitrary out-of-window restock marketing on the assumption that opt-in alone overrides policy.

### C. Proposed InstaBot division of responsibilities (working recommendation, not yet user-approved specification)

**Leave to Instagram / Meta:**
- customer-facing profile, posts, Stories, Reels and Live;
- native creative editor, music/effects and publishing surfaces;
- ordinary inbox, requests/folders, simple saved replies and static FAQ;
- scheduling/calendar and standard analytics;
- ads and advertising performance tools;
- any native Meta Business Agent capability that proves available and sufficient.

**InstaBot should add value in areas tied to the shop's own product data and workflows:**
- the user's AliExpress product parser (user-originated requirement; not an assistant suggestion);
- product catalogue maintained for the bot: product facts, images, options/variants, price and availability;
- matching a comment/Direct request to the correct product and its current data;
- product-specific customer flows and restock-interest records, within Meta messaging policy;
- structured sales/order records and export, if the existing Meta Inbox order workflow does not meet the mother's reporting needs;
- human handoff and reliable event/error logging;
- the proposed low-cost Python/FFmpeg Reels assembly helper, separate from the Instagram messaging bot and not an AI video generator.

The Reels helper's workflow and content-source permissions remain to be designed; no scraping, DRM bypass or unlicensed reuse is assumed.

### D. Immediate implementation sequence — no more repetitive screen-by-screen audit

1. **Freeze the scope boundary:** Instagram stays the public shop; no separate public webshop; no payment gateway requirement at this stage; manual payment can remain outside the bot.
2. **Prepare the Instagram API integration plan:** use Instagram Login as the leading candidate because it does not require a Facebook Page; map only basic account access, messaging, comments and (only if needed) publishing permissions. Do not request all permissions by default.
3. **Create the Meta app only when ready to configure the selected product and permissions.** The owner has confirmed there is currently no app in My Apps. Do not ask them to register again.
4. **Build the smallest testable vertical slice:** Meta OAuth connection → receive a test Direct message through webhook → store the event safely → send a permitted reply. This proves the core integration before building advanced bot flows.
5. **Then add the user's parser and product-aware Direct flow**, keeping product data as the source of truth.
6. **Only then decide order capture/export** by comparing the mother's actual order-recording needs with Business Suite Inbox orders.
7. **Treat Reels helper as a separate workstream** with Python/FFmpeg and rights-safe source assets.

No app, token, webhook, permission, account setting, deployment or customer-facing behavior was changed by this documentation update.


## 12. Instagram Shop product-card links and Direct product questions — 8 December 2026

This section records the official-documentation review prompted by the owner's explicit requirement: after a customer comments “ЦІНА” / “ІНФОРМАЦІЯ” or asks in Direct, the bot should send the exact product's Instagram Shop card link, then answer product-specific questions in the same Direct conversation and provide a compact FAQ.

### A. Confirmed: Instagram Login Messaging API can send a normal URL in Direct

The official **Instagram API with Instagram Login → Send Messages** guide states:
- The account does not need a linked Facebook Page for this API route.
- The API host is `graph.instagram.com`.
- Required permissions include `instagram_business_basic` and `instagram_business_manage_messages`.
- The Send API accepts a text message containing a valid URL.
- The customer must first send a message to the professional account before the app can respond.
- The standard messaging window is generally 24 hours; Click-to-Instagram-Direct ad conversations may have up to seven days from the user's first message after clicking the ad.

Official source: https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/messaging-api

**Conclusion:** a product URL can be sent through Instagram Direct using the Instagram Login API. This confirms ordinary link delivery, not a special native Instagram Shop product-card attachment or a guaranteed Shop deep link.

### B. Not confirmed: generating a deep link to the native Instagram Shop product detail page

Meta's current Product Item Graph API reference exposes a product `url` field and describes `mobile_link` as a mobile-optimised external product page. These fields are catalogue product data; the documentation does not identify them as a stable URL to the internal Instagram Shop product detail screen.

Official source: https://developers.facebook.com/docs/marketing-api/reference/product-item

The Instagram Messaging Send API guide documents text links, media, Instagram posts and templates. The Instagram Login Send Messages guide documents links and other supported message content. Neither reviewed guide establishes an API operation that resolves a catalogue item ID into a customer-facing Instagram Shop deep link, or a dedicated native Shop-card attachment that can be sent in Direct.

**Do not implement a guessed URL pattern.** Do not construct links from product IDs, retailer IDs, usernames or catalogue IDs. A link only qualifies as the requested Shop card link after it has been obtained from an official supported surface and opened successfully as the exact product card in a customer account.

### C. Important distinction: Instagram Shop is not a self-contained checkout

Meta's current Commerce Manager learning guide says that shoppers can browse, save and add products to a cart on Instagram/Facebook, then are directed to the seller's website to complete checkout. The same setup guide lists a website where customers can complete their purchase among the prerequisites for creating a Shop.

Official sources:
- https://business.facebook.com/business/learn/lessons/how-to-set-up-a-shop-in-commerce-manager
- https://en-gb.facebook.com/business/learn/lessons/how-to-set-up-a-shop-in-commerce-manager

This matters because the current InstaBot business plan has no separate public webshop and expects manual payment outside the bot. A native Instagram Shop may therefore not be a viable replacement for the missing checkout website under Meta's current documented setup. Do not build the project around an assumption that customers can complete a purchase entirely inside Instagram Shop or Direct.

### D. UK availability: possible, but not guaranteed for this account

Meta's official shopping setup guidance requires checking country availability and commerce eligibility before setting up a Shop:
- https://business.facebook.com/business/goals/enable-shopping-on-meta-technologies?locale=en_GB

A current secondary summary of Meta's supported-country guidance reports that the United Kingdom is in the **open beta** group for Shops, where some sellers may not have all capabilities. This is not a guarantee that this particular account, commerce account or product catalogue will be approved. The business/commerce account country matters; the user's current physical location must not be substituted for it.

Secondary reference (use only as a lead; Meta's account-level Commerce Manager eligibility/review is authoritative): https://www.relevantaudience.com/meta/instagram-shopping-ads/

### E. What this means for the approved customer flow

Keep the owner's requested experience unchanged as the target:
1. Customer comments “ЦІНА” / “ІНФОРМАЦІЯ” or asks in Direct.
2. Bot identifies the exact product from the Instagram content/Direct context.
3. Bot replies in Direct with concise current product information and, if verified, the exact native Instagram Shop product-card link.
4. Customer continues asking about material, sizes, measurements, colours and other product facts in the same Direct thread.
5. Bot answers only from the parser output and approved product data; asks a short clarification if product/variant is ambiguous; hands off if the information is unavailable.
6. A compact FAQ covers delivery, payment, returns/exchanges and manager contact. Customers can also ask free-form questions.
7. The Shop and product cards remain unpublished during development. Publishing and customer-facing link use require explicit owner approval and a successful link-opening test.

### F. Technical decision gates — do not silently substitute an external website

Before implementation, resolve these points:
- Can the account create/receive approval for an Instagram Shop in its actual commerce country?
- Does the Shop onboarding require a checkout website for this account, and can the business meet that requirement?
- Can the owner obtain a real customer-facing URL for one specific product card through an official Instagram/Commerce Manager surface?
- Does that URL open the correct product card for a customer who is not an admin?
- Can the URL be sent as a normal Instagram Login Send API text link and remain an in-app/deep-link experience when opened?
- If the native product-card link is not supported or Shop eligibility fails, ask the owner before proposing any alternative. An external product page, profile link, product post or generic catalogue link is not an equivalent replacement and must not be substituted without approval.

### G. Product Q&A and FAQ architecture direction

The standard Instagram Messaging API can receive and send Direct messages, but product understanding is InstaBot application logic, not an automatic Meta catalogue feature. The planned parser/product records should be the source of truth for:
- material/composition only when explicitly found in supplier data;
- size labels and actual measurements (including insole length where supplied);
- colour/variant differences;
- current price and availability;
- delivery/returns/payment information approved by the owner.

Keep a compact static FAQ in Instagram's native FAQ feature where suitable. Dynamic product answers belong to the bot because they depend on the exact product and variant. Never invent missing specifications.

### H. Implementation status and scope

- This is a documentation/research update only.
- No Meta app was created; the owner confirmed My Apps is empty.
- No Meta permissions, tokens, webhooks, Shop, catalogue, product or publication settings were changed.
- No code, database, deployment or customer-facing behavior was changed.
- The exact native Instagram Shop deep-link mechanism remains **unverified**.
- Sending an ordinary URL in Direct through Instagram Login is **confirmed by official documentation**.


## 13. Country correction — Ukrainian shop, 8 December 2026

**Correction to Section 12.D:** the shop's relevant market is **Ukraine**. The user is physically in the UK, but this does not make the shop British. Do not use UK Shop eligibility, UK commerce-account assumptions or UK customer-market rules for this project.

The account/business context to use for this research is:
- Instagram shop account: Ukrainian account.
- Business and customer market: Ukraine.
- User's temporary/current physical location in the UK: not the shop's country and must not be used as a substitute.

### Ukraine-specific Shop availability

Meta's official Commerce Manager setup material says Shop eligibility is country-dependent and that the business must meet commerce eligibility requirements. The official setup guide also says a Shop requires a catalogue, a business portfolio, an Instagram professional profile and a website where customers can complete purchase:
- https://uk-ua.facebook.com/business/learn/lessons/how-to-set-up-a-shop-in-commerce-manager
- https://uk-ua.facebook.com/business/goals/enable-shopping-on-meta-technologies

The current supported-country list surfaced in secondary summaries of Meta's country guidance places **Ukraine in the limited Shops functionality group**, not the full/open-beta group. The available summary reports limited Shops and no Shops ads for Ukraine. This is a useful current warning, but the authoritative final answer for the actual account is the eligibility result shown by Meta in Commerce Manager; country lists and product rollouts can change.
- Secondary summary cross-check: https://www.relevantaudience.com/meta/instagram-shopping-ads/
- Secondary summary cross-check: https://indm.social/blog/how-to-set-up-instagram-shop

**Working conclusion:** do not assume a Ukrainian account can create a full customer-facing Instagram Shop with product tags and product detail pages. Treat full Shop availability and exact product-card links as **unconfirmed and potentially restricted** for Ukraine until the account's Commerce Manager eligibility result proves otherwise.

### Website and payment implications

Meta's Ukrainian-language setup guide describes the Shop as a product discovery/cart experience that sends the buyer to the seller's website to complete checkout, and lists a website where customers can complete purchase as a prerequisite. This conflicts with the current project constraint of no separate public webshop and manual payment outside the bot.

Do not interpret a catalogue, product feed, product tag, or ordinary URL as proof that the account has an approved Instagram Shop or a native Shop product detail link. Do not create an external checkout/site or substitute another link without the owner's explicit approval.

### Revised next research direction

1. Establish the precise Ukraine-specific Commerce Manager eligibility and supported Shop features from Meta's current country documentation.
2. Separate features that may still be available in Ukraine (catalogue management, catalog-based ads, product data, any limited product tagging) from the full Instagram Shop storefront and native product-card links.
3. Confirm whether the Instagram account can expose any exact product detail URL to a customer in Ukraine.
4. Only then decide whether the user's desired Direct → exact Shop card link can be delivered. If not, present the limitation and request a decision; do not silently replace the requested experience.

No account country, business asset, Commerce Manager setting, catalogue, Shop, product, app, permission, token or webhook was changed.
