# Instagram restock notifications — Meta API findings

**Checked:** 3 December 2026  
**Status:** Meta documents an Instagram Professional Account opt-in and out-of-window Marketing Messages flow. Account/app eligibility and the required Page-linked auth setup remain to be verified on the shop's actual assets.

## What is confirmed by Meta

Meta's Marketing Messages documentation explicitly says a Facebook Page or Instagram Professional Account can send messages outside the standard messaging window after the person opts in.

The flow is:

1. A customer has an active conversation with the business.
2. Within the standard messaging window, the app sends Meta's special `notification_messages` opt-in template.
3. The customer actively presses the consent button.
4. Meta sends a `messaging_optins` Page webhook event (the opt-in payload contains `notification_messages_token`, title, timezone and token status/expiry metadata).
5. The app stores the token securely and associates it with the Instagram-scoped recipient ID and the customer's product-restock subscription.
6. When stock returns, the app sends through `POST /{PAGE_ID}/messages` with `recipient.notification_messages_token`.

Official docs:
- https://developers.facebook.com/docs/messenger-platform/marketing-messages/
- https://developers.facebook.com/docs/graph-api/webhooks/reference/page/
- https://developers.facebook.com/docs/graph-api/reference/page/

## Critical integration requirement

The documented send flow explicitly requires:
- The Facebook Page ID linked to the Instagram Professional Account.
- A Page Access Token for a person with the Page's `MESSAGING` task.
- `pages_messaging` permission obtained using **Facebook Login**.
- The app's `messaging_referrals` webhook subscription.
- Page webhook subscription to `messaging_optins` to receive opt-in events.

This is not the same auth path as the newer **Instagram API with Instagram Login**, which does not require a Facebook Page and uses `graph.instagram.com` plus `instagram_business_*` permissions. The Instagram Login path alone does not satisfy the Marketing Messages prerequisites listed in the send docs.

**Implementation decision:** keep the customer messaging integration capable of using the Facebook Login / linked Page route if the shop has a connected Page and Meta grants the required permissions. Do not promise out-of-window restock messages if the account only has Instagram Login and cannot grant the required Page access. The account owner must confirm the connected Page and app permission availability before enabling this channel.

## Limits and policy

- The opt-in request itself can only be sent inside the standard messaging window.
- Clicking opt-in does **not** reopen or extend the standard messaging window.
- Do not send duplicate opt-in requests with the same title more than once per week to the same person.
- For Instagram Professional accounts, Meta generally allows up to 10 different opt-in request titles per person per 7 days, with a sub-limit of 5 per day.
- The title/image should clearly describe the notification category. Use a dedicated, accurate restock topic, not a misleading generic marketing title.
- A recipient may opt out, block, mute or report the business. Respect token status and Meta errors.
- One marketing message per token per day; check `next_eligible_time` before sending.
- Meta's docs describe optional up to three follow-up messages within two minutes of the first, but that is not needed for the first restock feature.
- Marketing Messages are an optional feature and Meta says it may introduce pricing in the future; current public documentation does not establish the shop's commercial eligibility or whether the feature is free for this account.

## Proposed first-version behavior

- Keep product-specific opt-ins in InstaBot (customer ID + product ID).
- Request Meta's Marketing Messages permission only after the customer explicitly asks to be notified and only while the standard messaging window is open.
- Store Meta's notification token separately from product subscriptions; it represents permission for a defined notification topic, not a single product.
- Encrypt notification tokens at rest; never log or commit them.
- On transition from unavailable/check to in-stock, enqueue one job per active customer/product subscription and stock cycle.
- If a valid Marketing Messages token is available and its next eligible time has passed, send using the token.
- If no Marketing Messages token exists but the ordinary Instagram 24-hour window is still open, send a normal Direct message.
- If neither path is permitted, leave the job pending/blocked with a clear reason. Never use another customer channel.
- Mark sent only after Meta returns a successful message ID. A successful API response is a send acceptance, not proof the person read it.
- Prevent duplicate jobs and sends for the same subscription and stock cycle; support cancellation and Meta opt-out/revocation.

## Still requires account-owner verification

1. Is a Facebook Page linked to this exact Instagram Professional Account?
2. Can the app be configured with Facebook Login and request `pages_messaging` and the required Page webhook fields?
3. Does Meta grant the app access to Marketing Messages for this Page/Instagram account, including opt-in template delivery and `messaging_optins` events?
4. Does the account's country/business portfolio (Ukraine) have any eligibility or feature restrictions?
5. Can a developer-role tester complete the opt-in and receive a Marketing Message in the real account before production use?

Do not create or publish a Meta app, request permissions, connect assets, register webhooks or send a customer-facing opt-in without the owner's explicit account setup/approval.
