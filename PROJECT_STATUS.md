# InstaBot — Project Status

**Last reviewed:** 8 December 2026  
**Repository:** `madstoreuk/InstaBot`  
**Branch:** `feature/admin-foundation`

## Overall status

<badge>Planning / foundation stage</badge>

The project direction has been reset to **admin-first**. The shared internal admin is the foundation; modules will be designed and implemented gradually, each with its own requirements document.

The customer-facing bot is postponed to a later phase. Instagram customer conversations are currently handled manually by the mother and aunt in Instagram Direct.

## Current confirmed scope

- Shared internal admin for the mother and aunt.
- Central shop product data and manager-controlled stock.
- Customer order form and shared order records.
- Manual bank transfer; manager verifies payment.
- Dispatch records for Nova Poshta and Ukrposhta.
- Future OLX feasibility investigation for two separate accounts, with strict separation of shop and personal sales.

Detailed business rules for the order form, statuses, deposits, returns and stock movement are not finalised.

## Repository state observed

### Application code
- Next.js app scaffold exists.
- `app/page.tsx` contains an early admin UI prototype.
- `app/api/telegram` and `lib/telegram.ts` contain previous Telegram bot prototype code.
- `app/api/instagram` and `lib/instagram/` contain previous Instagram automation/restock-related code.
- These are legacy prototype areas relative to the current admin-first scope. They have not yet been removed or replaced.
- No claim is made here that the current UI is complete or that the legacy integrations work in production.

### Database / migrations
- Supabase project for InstaBot is separate from MadStore.
- The repository contains two dated migrations for previous Instagram restock/conversation functionality.
- Existing database state and whether each migration has been applied must be checked before any schema cleanup.
- Do not delete migration files merely because the related feature is postponed. Applied migration history must be preserved and changed only through a deliberate forward migration.

### Integrations
- Instagram account inspection is documented; no live API integration is confirmed.
- OLX API integration has not been connected or implemented.
- No customer order form or complete order/payment/accounting workflow is confirmed as implemented.
- No deployment or production readiness is asserted by this status file.

## Documentation structure

- `MASTER_PROJECT_PROMPT.md` — collaboration rules and durable project boundaries.
- `docs/PROJECT_ARCHITECTURE.md` — high-level system architecture.
- `PROJECT_STATUS.md` — current state and next work.
- `docs/DECISIONS_AND_OPEN_QUESTIONS.md` — confirmed decisions and open questions.
- `docs/requirements/` — detailed requirements for individual admin sections/stages.
- `docs/ideas/` — unapproved proposals and later-phase ideas.
- `docs/WORKING_DISCUSSION_LOG_2026-12-08.md` — historical discussion record.

## Current next step

Continue discussing the overall admin foundation and decide its first section together. Do not begin implementing a new module until its scope and requirements have been discussed and recorded.

## Important working rule

The user's preference is to rebuild obsolete application code cleanly rather than spend time patching the old bot-first prototype. This is a direction for the rebuild, not permission to delete code or alter the database blindly. First establish what data, routes and deployed behaviour depend on the existing code; then replace it in controlled stages and remove superseded code after the replacement is verified.
