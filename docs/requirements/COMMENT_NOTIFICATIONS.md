# Instagram comment notifications

**Date:** 8 December 2026  
**Status:** User-confirmed direction; technical feasibility and exact trigger rules remain to be investigated.  
**Scope:** Admin-first phase of InstaBot. This document supersedes the earlier idea of an in-admin Instagram dialogue workflow.

## Confirmed by user

- Instagram customer conversations remain entirely in Instagram Direct and are handled manually by the administrators.
- The admin does **not** need a «Діалоги» section or an Instagram inbox.
- The required feature is notification-only: alert administrators when a person leaves a relevant comment under an Instagram post, especially comments asking for the price or product information.
- The example trigger phrase is «ЦІНА» / «ціна». The exact trigger words, matching rules and whether other phrases (for example, requests for information) should trigger an alert are still open.
- A relevant comment should create a notification inside the admin.
- A push notification should also reach the administrator's phone, including when the admin is closed.
- From the notification, the administrator should be able to open the relevant Instagram conversation in Direct and reply there manually.
- There is no bot-to-human handoff because there is no customer-facing bot in the current phase.
- There are no automated replies implied by this requirement.

## Explicitly out of scope

- In-admin customer messaging or chat.
- An Instagram Direct inbox inside the admin.
- Storing or displaying full conversation histories.
- Bot conversations, escalation or handoff to a human.
- Automatic replies to comments or Direct messages.
- Moving customer communication from Instagram into the admin.

## Notification information — to investigate / define

The useful minimum is likely to identify the commenter, show the comment text and identify the post/product. Whether Instagram provides a reliable direct link from a comment notification to the exact Direct thread must be verified; do not promise this behaviour until tested against the connected account and approved Meta API capabilities. If a direct thread link is unavailable, determine the best supported fallback that takes the administrator to the relevant Instagram profile or post.

## Technical and product questions still open

1. Which exact comment keywords/phrases trigger notifications (starting example: «ЦІНА»).
2. Whether matching should ignore case, punctuation, spaces and common spelling variations.
3. Whether notifications should cover all posts/reels or only selected product publications.
4. Whether one notification is created per matching comment, and how duplicate webhook events are handled.
5. Whether the notification should include commenter username, comment text, post link/preview and timestamp.
6. What exact Instagram destination can be opened from the notification (Direct thread, profile, or post).
7. Meta account/API permissions, webhook availability, app review requirements and policy limits for comment events.
8. Push delivery implementation, permission/onboarding flow and behaviour when notifications are disabled or the device is offline.

## Implementation boundary

Do not build or retain a «Діалоги» module on the assumption that it is needed for customer communication. The intended admin capability is a notifications area (final navigation label to be decided) plus mobile push delivery. No code, database schema, Meta settings or deployment changes are authorised by this requirements document alone.

## UI language

Use «адміністратор» for the role throughout the user interface. Do not expose family relationships or personal names/roles in the interface.
