# Human handoff: Instagram Direct to the admin panel

**Status:** confirmed product direction from the owner, 8 December 2026.  
**Scope:** customer asks for a human; manager continues in the native Instagram app. The admin panel is the manager's main workspace. Telegram is notification-only for this workflow.

## Confirmed customer and manager flow

1. A customer is talking with InstaBot in Instagram Direct.
2. The customer taps/types the option to contact an administrator, or the bot offers a human when it cannot answer reliably.
3. InstaBot creates a handoff record linked to the Instagram-scoped customer ID and conversation ID, and pauses automated replies for that conversation.
4. The handoff appears in the **Dialogs** section of the InstaBot web admin panel. Show the customer's available Instagram name/username, latest message and time, handoff reason, and current state.
5. The admin panel provides an **Open Instagram profile** link when a usable username/profile URL is available from Meta. The link opens the customer's Instagram profile; the manager taps Message/Написати in Instagram and continues the conversation there. Do not promise a deep link to the exact existing thread.
6. The manager handles the conversation in the native Instagram app. The admin panel remains the source of truth for handoff state.
7. When the manager is finished, they explicitly choose **Resume bot** in the admin panel. Only then may automation resume, subject to the current Meta conversation/thread-control state and messaging window.

## Admin panel responsibilities

The admin panel is the main management workspace, not a public storefront:
- Products and variants.
- Orders and manual statuses (manager confirms payment and fulfilment).
- Dialogs / human handoffs.
- Store settings, including payment instructions and approved customer-facing information.

For a handoff card, show:
- Instagram display name and username when available.
- Instagram-scoped user ID and conversation ID for internal correlation (not as a substitute for a profile link).
- Latest customer message, timestamp and reason.
- Status: Waiting for manager, Manager handling, Bot resumed, or Closed.
- Open Instagram profile action when the profile URL can be constructed from a username returned by an approved Meta API.
- A deliberate Resume bot action. Do not automatically resume because time passed or a Telegram notification was opened.

If Meta does not provide a usable username, show the available identity and explain that the profile shortcut is unavailable; do not fabricate a URL.

## Telegram's role

Telegram is an auxiliary notification channel, not a second admin:
- Send a concise alert when a handoff needs attention.
- Include the customer display name/username if available, a short latest-message excerpt, and a link to the corresponding handoff record in the web admin.
- Do not require the manager to change order or handoff statuses in Telegram.
- Avoid duplicate/noisy alerts for every message in an already-open handoff.

## Meta/API implementation constraints — verify before production

- Receive relevant Instagram messaging webhooks and persist the sender/customer ID, conversation reference, username/profile fields when Meta makes them available, latest message and event timestamps.
- Use the official Instagram Messaging API and required app permissions/review.
- A profile URL such as https://www.instagram.com/{username}/ is a profile shortcut, not a guaranteed deep link to the existing Direct thread.
- Do not assume a Messaging API webhook by itself grants every profile field. Verify the supported user-profile lookup for the chosen login/auth mode and app access level.
- Pause local bot processing immediately after handoff. Also respect Meta's current Conversation Routing/thread ownership model where required; a local Supabase flag alone must not be treated as proof that Meta has transferred thread control.
- Resume only after the manager explicitly requests it and the app has valid control/permission to send.
- Respect the standard messaging window and all other Meta messaging policies. Human handoff is not a general exemption for automated messages outside the allowed window.

## Explicit non-goals

- No full custom Instagram Inbox or complete historical message archive is required for this flow.
- No promise of a direct link to the exact Instagram conversation thread.
- No customer-facing website or public product catalogue is required for human handoff.
- No requirement to answer customers in Telegram.
- No automatic takeover or automatic resumption based only on elapsed time.

## Implementation status

**Specified, not implemented or live-verified.** The current web admin is still a prototype. The existing Dialogs navigation item is a placeholder. No Instagram webhook, handoff persistence, profile lookup, Telegram notification or live resume control is claimed by this document.
