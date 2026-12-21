# Project documentation map

Read current state before implementation. Dated superseding sections take precedence over older historical passages.

## Reusable development method

- [Universal Development Playbook](../DEVELOPMENT_PLAYBOOK.md) — project-independent principles and stages to reuse alongside any project's Master Project document.

## Source-of-truth order

0. [Development Process and Project Phases](DEVELOPMENT_PROCESS_AND_PHASES.md) — agreed development sequence and visual-first feature cycle.
0. [Project Scope and Module Map](PROJECT_SCOPE_AND_MODULE_MAP.md) — overall product scope, modules, dependencies and development order.
0. [Visual Foundation Audit — 17 December 2026](VISUAL_FOUNDATION_AUDIT_2026-12-17.md) — actual catalogue UI source, styling, API dependencies and design gaps.

1. [Master Project Prompt](../MASTER_PROJECT_PROMPT.md) — collaboration rules and hard boundaries.
2. [Project Status](../PROJECT_STATUS.md) — current implementation state and exact next task.
3. [Project Architecture](PROJECT_ARCHITECTURE.md) — system structure and boundaries.
5. [Decisions and Open Questions](DECISIONS_AND_OPEN_QUESTIONS.md) — confirmed decisions and unresolved implementation details.
6. [Section requirements](requirements/README.md) — detailed acceptance requirements.
7. [Ideas](ideas/README.md) — unapproved proposals and later-phase concepts.
8. [Working Discussion Log](WORKING_DISCUSSION_LOG_2026-12-08.md) — historical context only.

## Active requirement documents

- [Products, supplier links, AI facts, photos and hierarchical variants](requirements/PRODUCTS_AND_VARIANTS.md)
- [Inventory and Active Orders](requirements/INVENTORY_AND_ORDERS.md)
- [Orders, temporary cards and lifecycle](requirements/ORDERS_PAYMENTS_AND_DELIVERY.md)
- [Daily money register and product economics](requirements/FINANCIAL_TRACKING.md)

## Other records

- [Administrator authentication](requirements/ADMIN_AUTHENTICATION.md) — Passkey gate deferred until final Production/account-creation stage.
- [OLX research](OLX_RESEARCH.md) — later feasibility reference; no current integration.
- [Instagram account inspection](INSTAGRAM_ACCOUNT_INSPECTION.md) — reference only; no current integration.

## Documentation rules

- Keep user-confirmed requirements separate from assistant proposals and open questions.
- When a decision changes, update its source-of-truth document and mark older conflicting wording as superseded.
- Update `PROJECT_STATUS.md` and affected requirements/architecture documents alongside every meaningful code change.
- Report only verified commits, tests and deployments.


## Latest full-project checkpoint — 16 December 2026

Before implementation, read [Full Project Audit — 16 December 2026](CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md). It supersedes the narrower 15 December Active Orders handoff as the latest project-wide technical checkpoint and records live Git/Supabase/Vercel verification, migration drift, current blockers and safe implementation order.


## Current technical handoffs

- [Current Audit and Product Corrections — 21 December 2026](CONTINUATION_REPORT_2026-12-21_AUDIT_AND_PRODUCT_FIXES.md) — latest verified code/database/Preview audit and current product corrections.
- [Full project audit — 16 December 2026](CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md)
- [Supabase migration reconciliation](architecture/SUPABASE_MIGRATION_RECONCILIATION_2026-12-16.md)
- [Nova Poshta API research](requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md)


## Latest decisions checkpoint — 17 December 2026

Read [Latest Decisions Continuation Report — 17 December 2026](CONTINUATION_REPORT_2026-12-17_LATEST_DECISIONS.md) before resuming. It supersedes conflicting 16 December Nova Poshta/manual-only wording and fixed-two-user inventory assumptions. It records the scalable N-user inventory ownership model, Nova Poshta waybill creation in the same order workflow with manual TTN fallback, current boundaries and the next audit sequence.


## Latest audit and resume protocol — 21 December 2026

For the current technical state, start with `PROJECT_STATUS.md` and [Current Audit and Product Corrections — 21 December 2026](CONTINUATION_REPORT_2026-12-21_AUDIT_AND_PRODUCT_FIXES.md). That report records the verified repository, live Supabase state, migration-history mismatch, security findings and product fixes.

The latest user-directed feature scope remains [Manual Admin Focus — 18 December 2026](CONTINUATION_REPORT_2026-12-18_MANUAL_ADMIN_FOCUS.md): refine and complete the existing manual product creation/editing and product cards. Order-card work is deferred until Products is complete. For the future order stage, use [Order Handoff and Manual Waybill Clarification — 18 December 2026](requirements/ORDER_HANDOFF_AND_MANUAL_WAYBILL_CLARIFICATION_2026-12-18.md). Nova Poshta API and Instagram integration are separate postponed capabilities; neither is cancelled.

Older 16–17 December audits and continuation reports remain historical evidence. Their next-task instructions must not override the 18 December product focus or the 21 December verified technical audit.
