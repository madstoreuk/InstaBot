# Instagram notifications and handoff to order form

**Date:** 8 December 2026  
**Status:** User-confirmed product direction; Meta API setup and technical details remain to be investigated.  
**Scope:** Admin-first phase of InstaBot.

## Confirmed customer workflow

1. A customer either sends a message to the shop's Instagram Direct or leaves a relevant comment under the shop's Instagram post/reel (example trigger: «ЦІНА»).
2. InstaBot receives the relevant event through Meta's API/webhooks and creates an admin notification.
3. The administrator opens Instagram and conducts the entire customer conversation manually in the normal Instagram app.
4. When the customer is ready to order, the administrator sends a link to an InstaBot-hosted mobile order form.
5. The customer opens and completes the form.
6. The form submits the order data to the InstaBot backend/database.
7. The submitted order appears in the admin for the administrator to review and process.

## Confirmed by user

- The current Instagram account is a professional Business account; the account's capabilities were checked in earlier project discussions.
- A separate Facebook business Page is not a requirement of the product concept. Do not assume one must be created. Investigate the appropriate Meta API onboarding path for the actual Instagram account; Meta's Instagram API with Instagram Login is a possible route that does not require a linked Facebook Page.
- There is no Meta developer app for InstaBot created yet. Do not claim that an app, permissions, webhooks or App Review have already been configured.
- Customer communication stays in the ordinary Instagram Direct app and is handled manually by the administrator.
- The admin does not need an Instagram inbox, chat UI, full conversation history or message composer.
- Admin notifications are wanted for new incoming Direct messages as well as relevant comments.
- Comment trigger example: «ЦІНА» / «ціна». Exact keywords and matching rules remain open.
- Notifications are for awareness and navigation; they do not send a reply to the customer.
- When possible, a notification should link to the relevant Instagram destination. Exact-thread deep linking is not yet verified. Profile/post fallback is acceptable if a direct-thread link is unavailable.
- The administrator sends the order-form link manually during the Instagram conversation. The form submission, not the Instagram message, creates the order/request record in InstaBot.

## Important distinction: API messaging window

The Meta 24-hour standard messaging window applies to messages sent through the messaging API. The current product direction does not require InstaBot to send customer messages through the API: the administrator replies manually in Instagram. Therefore, the API's 24-hour sending window should not be treated as a blocker for the administrator manually continuing a conversation in Instagram the following day.

The API integration in this phase is intended to receive notifications/events, not to automate or send customer replies.

## Order form — separate capability

The order form is an InstaBot-hosted mobile web form, not necessarily a native form embedded inside Instagram Direct. The administrator shares its URL in Direct. The customer fills it in a browser, and submission is sent to the InstaBot backend/database so the resulting order appears in the admin.

Exact form fields, product selection behaviour, validation and order statuses are separate requirements to define. Do not assume these are already finalised.

Meta Instant Forms used in advertising are a separate product and are not required for this ordinary Direct-to-external-form workflow.

## Explicitly out of scope

- An in-admin Instagram Direct inbox or conversation UI.
- Storing or displaying full Instagram conversation histories.
- Bot conversations, escalation or handoff to a human.
- Automatic replies to comments or Direct messages.
- Sending routine customer replies from InstaBot through the Meta API.
- Requiring customers to fill out an advertising Instant Form.
- Treating the 24-hour API sending window as a restriction on manual replies in the Instagram app.

## Notification information — to investigate / define

The useful minimum is likely to include event type (new Direct message or matching comment), sender username/identifier where available, comment/message preview where permitted, post/product reference for comments and timestamp. Determine which fields are available through the selected Instagram API and permissions.

## Technical and product questions still open

1. Which Meta API onboarding route best fits the already-existing Instagram Business account (including Instagram Login).
2. Which permissions and App Review / Advanced Access steps are required for incoming-message and comment webhooks.
3. Whether the selected API path can receive both new Direct message events and comment events without a linked Facebook business Page.
4. Which exact comment keywords/phrases trigger notifications (starting example: «ЦІНА»).
5. Whether matching should ignore case, punctuation, spaces and common spelling variations.
6. Whether notifications should cover all posts/reels or only selected product publications.
7. Whether one notification is created per matching comment/message and how duplicate webhook events are handled.
8. Which notification fields can be reliably shown.
9. What exact Instagram destination can be opened from a notification (Direct thread, profile or post).
10. Push delivery implementation, permission/onboarding flow and behaviour when notifications are disabled or the device is offline.

## Implementation boundary

Do not build or retain a «Діалоги» module for customer communication. The intended capability is an admin notifications area (final navigation label to be decided) plus mobile push delivery. The order form is a separate customer-facing web form whose submissions create order records in the admin.

No code, database schema, Meta settings, API app, permissions, webhook configuration or deployment changes are authorised by this requirements document alone.

## UI language

Use «адміністратор» for the role throughout the user interface. Do not expose family relationships or personal names/roles in the interface.


## 11. Additional user-confirmed event coverage — 8 December 2026

- The admin activity/notifications view should show **all available incoming comments** on the shop's posts/reels, not only comments containing «ЦІНА». Do not make keyword matching a prerequisite for showing a comment.
- It should also show incoming Instagram Direct message events (message preview/text where Meta makes it available and permitted). The admin is not an inbox: do not build a reply composer or reproduce the full conversation history.
- A Direct message that appears to say the customer has sent payment should be highlighted/labelled as a **customer-reported payment**, associated with the matching order where a reliable relationship exists, and surfaced as an admin notification.
- Wording/keyword detection is only a convenience for prioritisation. It must not mark an order as paid or change stock. The administrator verifies the bank receipt and confirms payment in the order.
- Notifications should retain enough context to identify the customer and relevant order and provide an Instagram navigation action. Prefer a verified exact-thread destination; otherwise clearly use a profile/post fallback.
- The activity feed should distinguish comments, ordinary incoming Direct messages and likely payment-reported messages. Avoid duplicate notifications when Meta retries webhook delivery.
- Keep the 24-hour API messaging-window distinction: InstaBot receives events and prepares/copies message text; the administrator sends messages manually in Instagram. Do not send payment details or tracking messages through the API as part of this workflow.

## 12. Revised technical questions

1. Confirm the supported webhook fields/events for all comments on the shop's Instagram posts/reels and incoming Direct messages under the Instagram Login route applicable to the existing Business account.
2. Confirm what message text, sender identifiers, media/attachment metadata and timestamps are available, and the required permissions/App Review.
3. Verify whether a stable URL can open the exact Direct thread from mobile admin. If not, document the best reliable fallback.
4. Define reliable order-to-Instagram identity matching. Prefer a signed/opaque order-form handoff token tied to the originating Instagram interaction if the platform flow permits; otherwise ask for/collect an Instagram handle and show that matching may require administrator confirmation. Do not silently match orders by display name alone.
5. Implement idempotent event storage/notification handling so webhook retries do not create duplicates.
6. Decide retention/privacy rules for message previews and comment data; store only what the admin needs, not full conversation history.

All of the above remain subject to technical verification against Meta's current API. No Meta app or webhook configuration is yet confirmed as created.


## 13. Meta capability findings checked on 8 December 2026

Official Meta documentation confirms that the Instagram Messaging webhook reference includes a `messages` event with sender/recipient IDs, timestamp and message/attachment data. This supports investigating an incoming-message activity feed; it does not mean the current app is already subscribed or receiving those events.

Official Instagram Login API changelog confirms that Instagram Login is an Instagram-only API route and does not require a Facebook Page for the API connection itself. However, the currently published general Instagram Graph API comments-webhook setup documentation lists Page subscriptions and Page-related permissions as prerequisites, and its limitations state that Reels are not supported for that webhook path. Therefore, **do not promise all-comments coverage for Reels or assume comment webhooks work without a Facebook Page** until the exact Instagram Login comments-webhook route is verified for this account. This is a technical blocker to resolve, not a reason to silently switch the user to Facebook Login or require a new Page.

Meta's 28 October 2026 Instagram Messaging changelog documents an optional `message.handoff_reason` value, including `payment_received`, for Meta Business Agent handoffs. This is not a general guarantee that ordinary customer messages saying they paid will arrive with that field. The first implementation should retain the incoming message text/event and may use cautious text matching to flag likely payment reports; administrator verification remains mandatory.

Official references checked:
- Instagram Login API changelog (Page not required): https://developers.facebook.com/docs/instagram/platform/instagram-api/changelog/
- Instagram Webhooks setup and comments limitations: https://developers.facebook.com/docs/graph-api/webhooks/getting-started/webhooks-for-instagram/
- Instagram Webhooks reference (`messages` and `comments` payload fields): https://developers.facebook.com/docs/graph-api/webhooks/reference/instagram/
- Instagram Messaging changelog (28 October 2026 `handoff_reason`): https://developers.facebook.com/documentation/business-messaging/instagram-messaging/changelog/


## 14. Correction: verified Instagram Login webhook route — 8 December 2026

The earlier note in section 13 mixed the legacy Instagram Graph API / Facebook Login webhook setup with the separate Instagram API with Instagram Login. This distinction is important. The official **Instagram API with Instagram Login → Setup Webhooks Subscriptions** guide was opened and checked directly:

https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login/webhooks

It explicitly documents:
- Instagram Login webhook subscriptions on `graph.instagram.com` using an Instagram User access token.
- The account-level subscription endpoint `POST /<IG_USER_ID>/subscribed_apps` with `subscribed_fields=comments,messages`; this is not the Page `/{page-id}/subscribed_apps` flow.
- `comments` events for comments on media owned by the connected Instagram professional account, requiring `instagram_business_manage_comments`.
- `messages` events for incoming Direct messages, requiring `instagram_business_manage_messages`.
- `instagram_business_basic` is required for all webhook fields.
- Standard Access is sufficient when the app serves the professional account it owns/manages; Advanced Access is required when serving accounts the app does not own/manage.
- App must be in Live mode for Meta to send webhook notifications. The endpoint must handle verification and event notifications, validate signatures, and deduplicate retries.
- Comment event subscriptions are available through the Instagram-only route; the legacy Facebook Login guide's Page-subscription requirement does not apply to this separate route.

**Reels qualification:** the Instagram Login webhook guide does not state the legacy guide's blanket “Reels are not supported” limitation. The legacy Facebook Login / Instagram Graph API webhook guide does explicitly say Reels are not supported, but that statement must not be copied onto the Instagram Login route. The Instagram Login guide describes `comments` on owned Instagram media generally and gives no explicit Reels exclusion. Treat comment events for Reels as supported by the documented general scope but still verify against a real Reel after app setup; do not use the legacy limitation as a blocker.

The Instagram Login guide's sample message payload includes sender-scoped ID, timestamp, text when the incoming message is text, and attachment metadata/URLs for supported attachments. This is enough to implement a lightweight activity feed and flag likely payment reports; it is not a full inbox or bank-payment verification.

The older section 13's statements that the documented comment webhook necessarily requires a Facebook Page and that Reels are unsupported apply to the other/legacy route only. The selected architecture for InstaBot remains **Instagram API with Instagram Login**, not Facebook Login. No Facebook Page should be required for this integration.

Implementation implication: once the user creates the Meta app, configure Instagram Login, request `instagram_business_basic`, `instagram_business_manage_comments`, and `instagram_business_manage_messages`, subscribe to `comments` and `messages`, and subscribe the Instagram professional account via its `/{ig-user-id}/subscribed_apps` endpoint. Then test ordinary post and Reel comments plus incoming Direct messages before considering this integration complete.


---

## Future Instagram Direct product waiting


This is a future Instagram integration requirement, not current implementation scope:
- Keep product-waiting requests attached to the relevant Direct conversation and exact catalogue product/variant; expose them through a filter in the shared conversations inbox, not a separate top-level booking module.
- A waiting request is not an order, sale or stock reservation. When the exact variant becomes available, surface an administrator notification/attention signal while leaving the waiting request open until the administrator follows up or closes it.
- For comments asking «ціна» / information, the intended unavailable-item response should explain that the product is currently unavailable and offer the person a way to register interest/waiting. Verify current Meta permissions, account eligibility and messaging-window rules before implementing automatic replies; retain a manual fallback.
- Do not attach an order status to the conversation. Inbox order filters are views over active associated order cards; waiting is a separate conversation-linked interest state.
- Exact response copy, API trigger feasibility and UI labels remain to be researched/decided during the Instagram integration stage.

