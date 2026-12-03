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

## Sources

- Meta Business Suite Inbox, labels, automations and Inbox orders: https://www.facebook.com/business/learn/lessons/meta-business-suite-inbox-insights
- Instagram API with Instagram Login changelog: https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/
- Instagram Messaging API changelog (updated October 2026): https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/
- Instagram webhook reference: https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram/
- Messenger/Instagram messaging windows and Private Replies: https://developers.facebook.com/docs/messenger-platform/send-messages/
- Commerce API permissions: https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started/commerce-onboarding/
- Meta Business Agent announcement: https://about.fb.com/news/2026/06/meta-business-agent/
- Meta Business Agent developer changelog: https://developers.facebook.com/documentation/meta-business-agent/changelog/
