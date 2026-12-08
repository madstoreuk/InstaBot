# InstaBot

Instagram shop automation and a lightweight mobile management panel.

## Project documents

- [Admin dialogue handoff](docs/ADMIN_DIALOG_HANDOFF.md) — approved human handoff from Instagram Direct to the admin panel, with Telegram notifications.\n- [Project architecture](docs/PROJECT_ARCHITECTURE.md) — simple system design, Instagram-native Shopping direction, admin scope and implementation order.
- [Decisions and open questions](docs/DECISIONS_AND_OPEN_QUESTIONS.md) — confirmed direction separated from items still requiring investigation.
- [Meta capabilities audit](docs/META_CAPABILITIES_AUDIT.md) — existing Meta Business Suite capabilities and API comparison.
- [Instagram account inspection](docs/INSTAGRAM_ACCOUNT_INSPECTION.md) — features and settings verified directly in the shop's Instagram app, current connection state, and next checks.
- [Instagram restock notifications](docs/INSTAGRAM_RESTOCK_NOTIFICATIONS.md) — official Marketing Messages opt-in flow, prerequisites and restrictions.
- [OLX Ukraine research](docs/OLX_RESEARCH.md) — aunt's OLX account type, Partner API access, approval and validation plan.
- [Working discussion log — 8 December 2026](docs/WORKING_DISCUSSION_LOG_2026-12-08.md) — today's Reels helper proposal, sales-recording concern, unresolved points and rules for preserving future discussions.

## First principle

Keep the first version simple. Build only what is needed for the Instagram workflow. Do not mix this project with MadStore.

## Current work

See branch feature/admin-foundation.

## First implementation slice

The project includes an earlier Telegram webhook prototype on `feature/admin-foundation` (protected webhook, manager allowlist, product commands and availability controls). **This is not the approved manager workflow anymore**: the web admin is the main manager workspace and Telegram is for notifications with links into the admin. Do not expand the Telegram product-management interface unless the owner changes this decision.

The current Dialogs screen is a static handoff prototype only. Instagram webhooks, Supabase handoff persistence, profile lookup, Telegram notifications and pause/resume actions are not connected yet. See `.env.example` for environment variable names; no credentials are stored in the repository.
