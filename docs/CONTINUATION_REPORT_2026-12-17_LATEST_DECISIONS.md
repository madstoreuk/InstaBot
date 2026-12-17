# Continuation Report — 17 December 2026 — Latest Decisions Checkpoint

**Purpose:** preserve the latest user-confirmed decisions and provide a safe resume point.  
**Repository:** `madstoreuk/InstaBot`  
**Branch:** `feature/admin-foundation`  
**Scope:** documentation only. No application code, database schema/data, authentication, credentials, Vercel settings or deployments were changed by this checkpoint.

## 1. Start here

Read in this order:
1. `MASTER_PROJECT_PROMPT.md`
2. `PROJECT_STATUS.md` — read the section titled **Latest authoritative continuation checkpoint — 17 December 2026** first.
3. `docs/README.md`
4. `docs/DEVELOPMENT_PROCESS_AND_PHASES.md`
5. `docs/PROJECT_SCOPE_AND_MODULE_MAP.md`
6. `docs/PROJECT_ARCHITECTURE.md`
7. `docs/requirements/SHARED_THEME_AND_ACCOUNT_SETTINGS_2026-12-17.md`
8. `docs/requirements/INVENTORY_AND_ORDERS.md`
9. `docs/requirements/ORDERS_PAYMENTS_AND_DELIVERY.md`
10. `docs/requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md`
11. `docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md` as a historical technical snapshot, not as proof of current state.

## 2. Latest confirmed multi-user architecture

There is one shared shop/workspace with a shared catalogue and shared business functions/integrations where explicitly designated. Each person has an independent user identity/account. The design must support an arbitrary number of users (N), not exactly two or three.

Inventory rules:
- All authorised workspace users can see the relevant balances for all users/stock owners.
- Each user can change, receive, correct or otherwise mutate only the balance assigned to their own account/scope, subject to the final permission model.
- A newly added user gets a new independent inventory scope automatically. Existing users' balances remain separate and unchanged; the new user does not inherit another person's stock.
- Do not hard-code two administrators, two location columns, a third administrator slot, fixed user emails or per-user database columns.
- Keep user identity, workspace membership, stock owner and physical location as distinct concepts. It is not yet decided whether stock owner and physical location are always the same entity.
- Do not invent initial stock quantities or decide whether an unknown balance should default to zero. Opening-stock setup remains to be designed.
- Backend/database enforcement is required; hiding controls in the UI is insufficient.
- Preserve stable product/variant IDs and historical inventory movements. Audit records should identify the acting user, stock owner/scope, product/variant, quantity, operation and timestamp.
- The OLX personal-connection example was illustrative only. It does not mean a third administrator or third OLX account exists or is planned.

The detailed authoritative source is `docs/requirements/SHARED_THEME_AND_ACCOUNT_SETTINGS_2026-12-17.md`; the inventory and architecture documents now cross-reference this model. Older fixed-two-user/two-location text is historical wherever it conflicts.

## 3. Latest Nova Poshta decision — inside the order workflow

The user clarified that creating Nova Poshta waybills must be part of the same workflow used to create the order card. Manual TTN entry must remain available.

Confirmed behaviour:
- The order is saved in the admin database first.
- In the same order-creation flow/card, the administrator can explicitly create the Nova Poshta electronic waybill through the official API after reviewing recipient and parcel details.
- A carrier API failure must not discard, roll back or duplicate the order. Retry or manual TTN entry remains possible.
- Manual TTN entry is always available for parcels created outside the admin, including under another sender's account. No second sender API integration is implied.
- API-created and manually entered TTNs converge on the same order tracking field/workflow. Store the API document Ref and origin metadata when available.
- Recipient/parcel details are prerequisites for API creation, but an order intended for later manual TTN entry must still be saveable without all those details.
- Generating a waybill is not proof that the parcel was physically handed over. Keep waybill creation distinct from actual dispatch/handover.
- Use the configured shop sender account unless the user later changes this. Do not assume credentials or sender references are interchangeable between people.
- No API key has been confirmed as configured in the last recorded technical audit; verify current Preview configuration before implementation. Never put the key in Git or browser code.

This latest decision supersedes the 16 December audit's later note saying that Nova Poshta would remain external/manual only. The old audit remains a historical snapshot. The updated authoritative sources are:
- `docs/requirements/ORDERS_PAYMENTS_AND_DELIVERY.md`
- `docs/requirements/INVENTORY_AND_ORDERS.md`
- `docs/requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md`

## 4. Other current product/order rules to preserve

- The application is a private admin, not a public shop, public catalogue, customer checkout or customer-facing chatbot.
- The admin is for administrators and may eventually include an internal assistant/helper; exact assistant duties remain undefined.
- Manual order entry is first. Instagram is the planned second intake mode in the same canonical order system. OLX is later and conditional.
- The order workflow must not decrement physical stock when a temporary order card is created. Active order commitments are separate from physical stock and must prevent overselling.
- Product selling price is entered manually per order line; no fixed catalogue selling price or multiplier.
- Product variants remain hierarchical: product → colour group → sizes belonging to that colour. Do not flatten colour/size combinations.
- A single-colour product hides a redundant colour selector in compact details. When multiple colours exist, show swatches for all colours. Every colour group in multi-colour mode must have an assigned palette colour before save.
- New product starts with only the two add actions for colour and size; no empty selector/rows. No autofocus or automatic keyboard on opening create/edit.
- Product facts start empty. Add a fact only when the administrator taps “Додати характеристику”. Description is separate. Each populated fact and description has its own copy action.
- Supplier link/source requirements remain AliExpress or Temu; Temu is link-only, no parser. Current screenshot/OpenAI Vision extraction was removed/cancelled; do not assume it is active.
- Do not conflate product economics, order lines, inventory movements and the daily money register.

## 5. Current development process and boundaries

- Follow the visual-first process in `docs/DEVELOPMENT_PROCESS_AND_PHASES.md`.
- Work only in `madstoreuk/InstaBot`, branch `feature/admin-foundation`.
- Preview only when a complete coherent stage is ready and a deliberate Preview deployment is separately approved.
- Do not auto-deploy after documentation/code commits.
- Do not touch Production, MadStore 2.0, unrelated services or external Meta/Instagram settings.
- Do not use TinyFish.
- Do not reset/truncate the database, delete applied migrations, or erase historical IDs/movements.
- Do not create another application, parallel database or special test mode.
- Distinguish confirmed requirements from proposals, open questions, implemented code and verified runtime behaviour.

## 6. Next session — required sequence

1. Re-read the documents listed in section 1 and reconcile any new user decisions against them.
2. Perform the planned read-only full audit of current docs, repository/code, Preview database/schema/migrations/RLS/RPCs, authentication/authorization, product/order workflows, integrations, Vercel Preview and environment configuration.
3. Treat the 16 December full-project audit as historical evidence only; verify all live state again.
4. Produce a factual inventory of implemented, partial, broken, conflicting, obsolete and missing items.
5. Identify all older fixed-two-user/location and manual-only Nova Poshta passages that may still mislead; mark them as superseded in the correct source-of-truth documents rather than silently deleting historical discussion.
6. Produce a dependency-ordered correction/cleanup plan with data-preservation safeguards.
7. Only then proceed with the active visual-first stage and later order-card design/implementation sequence. Do not start broad code/database cleanup before the audit and plan.

## 7. Documentation commits made for this checkpoint

The following source-of-truth documents were updated on `feature/admin-foundation`:
- `docs/requirements/ORDERS_PAYMENTS_AND_DELIVERY.md` — latest Nova Poshta-in-order-creation decision.
- `docs/requirements/INVENTORY_AND_ORDERS.md` — N-user inventory ownership and latest Nova Poshta workflow.
- `docs/requirements/NOVA_POSHTA_INTEGRATION_RESEARCH.md` — current API/manual TTN scope and safe order-first sequence.
- `docs/PROJECT_ARCHITECTURE.md` — shared workspace and scalable user/stock ownership architecture.

No application code, database, secrets, external integrations, Preview or Production resources were changed.


## 8. Previous technical specifications and handoffs — retained, not replaced

The user also relies on earlier project instructions/specifications. They remain part of the repository and must not be discarded or treated as replaced by this short checkpoint. Consult the relevant original document for its detailed scope, implementation evidence and open issues:

- `MASTER_PROJECT_PROMPT.md` — master project instructions, safety boundaries, collaboration and development rules.
- `DEVELOPMENT_PLAYBOOK.md` and `docs/DEVELOPMENT_PROCESS_AND_PHASES.md` — general and project-specific staged development method.
- `docs/CONTINUATION_REPORT_2026-12-09_HOSTING.md` — hosting portability, free-tier research and constraints.
- `docs/CONTINUATION_REPORT_2026-12-09_SCREENSHOT_HANDOFF.md` — historical product-information screenshot handoff and its then-current technical state.
- `docs/CONTINUATION_REPORT_2026-12-11_OPENAI_VISION_AND_FULL_AUDIT.md` — Vision experiment history and earlier full-audit findings; later manual-entry decision supersedes the Vision workflow.
- `docs/CONTINUATION_REPORT_2026-12-14_API_SUPABASE_SECURITY_AUDIT.md` — API, Supabase and security audit evidence.
- `docs/CONTINUATION_REPORT_2026-12-15_ACTIVE_ORDERS_HANDOFF.md` — detailed active-order requirements and implementation handoff; its old immediate-next-task instruction is superseded by the later project-wide visual-first sequence.
- `docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md` — detailed code/database/migration/security/infrastructure snapshot; verify live state again before relying on it.
- `docs/CONTINUATION_REPORT_2026-12-16_PRODUCT_CATALOGUE_IMPLEMENTATION.md` — catalogue implementation and verification history.
- `docs/VISUAL_FOUNDATION_AUDIT_2026-12-17.md` — current visual foundation findings and design mismatches.
- `docs/WORKING_DISCUSSION_LOG_2026-12-08.md` — chronology and context for decisions.

The 17 December checkpoint does not replace any of these documents. It tells the next session where to start and which later decisions supersede older conflicting instructions. Read detailed source documents when the relevant module is audited or implemented.
