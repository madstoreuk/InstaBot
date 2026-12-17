# Shared visual theme and user/account settings — 17 December 2026

**Status:** Confirmed direction and future design requirements. This document does not authorise changes to authentication, database or deployment by itself.

## 1. One shared visual language

The same visual system applies to the entire application, including:
- email/password login and account-related screens;
- every admin section and shared navigation;
- dialogs, forms, buttons, inputs, menus and notifications;
- empty, loading, error, success, focus and disabled states.

The login screen must not retain a separate blue/navy visual identity.

### Agreed visual direction
- Main working surfaces: calm beige/cream.
- Shared brand header: separate full-width soft pastel-pink band, rounded corners and subtle shadow.
- Header text exactly: “Fayniy Admin”, without a subtitle.
- Pink belongs to the distinct header band; do not turn every page/card pink.
- Avoid unrelated blue/navy accents.

### Implementation rules
- Establish one central set of reusable theme tokens and shared components.
- Use the same tokens for all routes and states.
- Keep contrast and visual separation clear.
- Consolidate the styling into one coherent source of truth. Do not append override blocks over old rules.
- Remove obsolete/conflicting declarations after checking their use and dependencies.
- Audit every screen, not only Products and Orders.

## 2. User accounts: same product, same capabilities, different connections and access

This is a multi-user design requirement, not a design for exactly two fixed administrator accounts.

The system must support a third or later user registering without changing the product's basic functionality or requiring a special hard-coded account setup. Each user should receive the same application structure and the same general feature set, subject to permissions and available integrations.

### Shared resources
Some integrations and data belong to the shared shop/workspace and are available to authorised users. Example: the Fayniy Svit Instagram connection is a shared connection, not a separate Instagram connection that every administrator must configure.

### Personal connections
Other integrations belong to an individual user and must be isolated from other users. Example: one user may connect their own OLX account using their own API credentials in their account settings. Other users must not see, use or retrieve those credentials or that connection. A third user can connect a separate OLX account and receive the same OLX feature through their own connection.

The examples illustrate the intended distinction; the complete list of shared and personal integrations is not yet final.

### Required model
- A user identity is not the same thing as a shop/workspace identity.
- Shared shop resources and personal user connections must be represented separately.
- Each integration must have an explicit ownership/scope: shared workspace or individual user.
- Credentials/tokens must be stored securely and never exposed to other users or sent to the client unnecessarily.
- Server-side authorization must enforce ownership and access. Hiding a button in the UI is not security.
- A user's personal connection must not overwrite or replace the shared connection.
- The same feature should resolve the correct connection based on its declared scope and access rules.
- The design must allow more users without adding account-specific hard-coded branches.
- Account settings should explain simply which services are shared and which are connected personally.

### Other access boundaries
Some shop data/actions may be shared, while some are restricted by role, ownership or physical stock location. Existing two-location stock and receipt restrictions remain a separate domain rule and must be reconciled with the general user/workspace model. Do not assume every user maps permanently to one of two accounts or that every integration follows the stock-location rule.

### Not decided yet
- Exact roles and permission matrix.
- Who can invite, approve, suspend or remove users.
- Whether users can manage shared integrations or only workspace owners can.
- Which integrations are shared versus personal, beyond the confirmed examples above.
- Credential rotation, reconnect, disconnect and recovery flows.
- Whether users can belong to more than one workspace/shop.
- Exact account/settings screen layout and wording.

Do not build a complex enterprise administration panel. First map the scopes and propose a small, understandable settings experience.

## 3. Authentication and security boundaries

- Preserve the application's existing email/password authentication unless a separate decision changes it.
- Do not confuse Vercel deployment protection with application authentication.
- Do not reset passwords, create/remove accounts or alter Supabase Auth settings as part of this documentation task.
- Enforce access to shared and personal integrations on the server/backend.
- Keep secrets out of browser-visible code, logs and ordinary user-facing settings.
- Design any future passkey/session/recovery work as a separate explicit security task.

## 4. Work sequence

1. Complete a full audit of project documentation, repository code, database schema/RPCs, authentication/authorization, integrations, deployment configuration and Preview behaviour.
2. Produce a factual inventory of implemented, partially implemented, duplicated, conflicting, obsolete and missing functionality.
3. Reconcile documentation: identify the authoritative requirement for each area, resolve contradictions, mark superseded requirements and remove stale instructions only after confirming they are no longer needed.
4. Design the shared-workspace versus personal-user connection model, including server-side access boundaries.
5. Consolidate the visual theme and apply it to login, settings and all admin sections.
6. Prepare a dependency-aware cleanup/refactor plan. Remove obsolete code/styles/components rather than layering replacements over them.
7. Implement and verify coherent batches in Preview only. Keep Production and MadStore untouched.

A full audit and its report are the first planned work phase. Do not start broad destructive cleanup before the inventory, dependency checks and data-preservation plan are complete.
