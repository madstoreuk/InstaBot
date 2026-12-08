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

The Telegram webhook foundation is in place on `feature/admin-foundation`:
- `POST /api/telegram/webhook` with webhook-secret validation and manager ID allowlist.
- `/start`, `/menu`, and `/products` commands.
- Product list and inline availability controls backed by the InstaBot Supabase database.

See `.env.example` for the required environment variable names. No credentials are stored in the repository. The bot is not connected until its secrets are configured and the Telegram webhook is registered. Build and live verification are still pending.
