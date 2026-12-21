# Shared visual theme and multi-user account model — 17 December 2026

**Status:** Confirmed product direction and future design requirements. This document does not itself authorise authentication, database or deployment changes.

## 1. One shared visual language

The same visual system applies throughout the application: login, account/settings screens, every admin section, navigation, dialogs, forms, controls and all interface states. The login screen must not retain a separate blue/navy visual identity.

Agreed direction:
- Main working surfaces: calm beige/cream.
- Shared brand header: separate full-width soft pastel-pink band, rounded corners and subtle shadow.
- Header text exactly “Fayniy Admin”, without a subtitle.
- Pink belongs to the distinct header band; do not turn every page/card pink.
- Avoid unrelated blue/navy accents.

Implementation rules:
- One central set of theme tokens and shared components.
- Consistent tokens across all routes and states, with readable contrast.
- Consolidate styles; do not append override blocks over old rules.
- Remove obsolete/conflicting declarations after checking dependencies.
- Audit all screens, not only Products and Orders.

## 2. Multi-user model: one shared system, independent user accounts

This is a general multi-user architecture. The system must not be designed around exactly two administrators, a fixed number of accounts, or a hard-coded list of users. An arbitrary number of people must be able to have their own accounts in the same application/workspace.

The analogy is ordinary independent user accounts in a shared platform: each person has their own identity and account boundary, while selected information and functions are shared according to the product's rules. This is an architectural analogy only, not a literal copy of a social network.

### 2.1 User account and shared workspace are different things

- The shared workspace/shop is the common business environment: common catalogue, shared integrations and other explicitly shared business data.
- Each person has an independent user account and identity.
- Each user receives the same application structure and general functionality; access to particular actions/data depends on the defined permissions.
- Adding a new user must automatically create/allocate that user's own account-scoped records and default state. It must not require a developer to create a new hard-coded account or manually add columns/tables for “admin 3”.
- The system must support N users, not only the currently known two.

### 2.2 Inventory: shared visibility, individual ownership and editing

The catalogue is shared, but inventory balances are scoped to the individual account/location/stock owner.

- Every authorised user can see the relevant inventory balances for all users/stock locations in the shared catalogue.
- Each user can edit, receive, correct or otherwise change only the stock balance assigned to their own account/location, subject to the final permission rules.
- A user must not be able to change another user's stock, even if they can see it.
- When a new user/account is added, its own inventory scope/balance becomes available automatically in product cards and inventory views. It should appear as a new account/location balance without redesigning the product or manually adding a special “third administrator” field.
- Existing balances belonging to other users remain visible and unchanged. The new user does not inherit ownership or editing rights over them.
- The UI should clearly distinguish whose balance is shown and which balance the current user is allowed to edit.
- Empty/new-user balances need an explicit, consistent initial state; never silently copy another user's stock or merge balances.
- The exact initial quantity/default-zero and any opening-balance entry flow must be specified during the audit/design stage.

This supersedes the old assumption that the inventory system is permanently limited to exactly two administrator/location columns or two fixed accounts. Preserve historical movements and existing balances when migrating to a scalable model.

### 2.3 Shared data versus account-private data

Examples of intended boundaries:
- Shared: one Fayniy Svit Instagram connection and the shop catalogue, available to authorised users.
- User-scoped: that user's identity, credentials, personal settings and own stock balance/editing rights.
- Other business data may be visible across accounts but editable only by its owner. The visibility and edit rules must be explicitly defined per data type.

The OLX example is only an illustration of a personal integration scope. **It is not a confirmed requirement to add a third OLX account, nor does the user assert that a third administrator or third OLX connection currently exists.** Do not treat that example as an actual planned integration or infer a number of OLX accounts.

### 2.4 Authorization and data model requirements

- Separate user identity, shared workspace identity, account-scoped records and stock ownership.
- Model ownership/visibility/edit permissions explicitly and flexibly for N users.
- Enforce all read/write boundaries on the server/database (including RLS and RPCs where applicable), not only by hiding frontend controls.
- A user may have read access to another user's balance while lacking write access to it.
- New account creation must provision its own scoped state through a consistent workflow.
- Do not encode user 1/user 2/user 3 as fixed columns, hard-coded email checks or frontend branches.
- Do not assume every account maps to a permanently fixed physical location. Determine whether account, stock owner and physical location are separate concepts during the audit.
- Keep audit history: acting user, affected owner/scope, timestamp, item/variant, quantity and operation.
- Existing two-account/two-location rules are legacy requirements to reconcile, not proof that the future model has only two slots.

### 2.5 Not yet decided

- Exact roles and who can invite, approve, suspend or remove users.
- Whether users can belong to multiple workspaces.
- Exact read visibility for every business-data type.
- Who can manage shared integrations.
- How new users receive opening stock (zero by default, entered by an authorised person, or another approved workflow).
- Whether stock owner and physical location are the same entity.
- Exact account/settings layout and wording.

Do not invent these decisions or build a complex enterprise permissions console. First map the data scopes and propose a simple interface.

## 3. Authentication and security boundaries

- Preserve the application's existing email/password authentication unless separately agreed.
- Do not confuse Vercel deployment protection with application authentication.
- Do not reset passwords, create/remove accounts or change Supabase Auth settings as part of documentation work.
- Enforce account and stock ownership rules on the backend/database.
- Keep credentials and tokens secret and out of client-visible code/logs.
- Treat passkeys, session controls and recovery as a separate explicit security design task.

## 4. Work sequence

1. Full read-only audit of documentation, repository, database/RLS/RPCs, authentication/authorization, inventory ownership, workflows, integrations, Preview deployment and environment configuration.
2. Produce a factual inventory of implemented, partial, broken, duplicated, conflicting, obsolete and missing functionality.
3. Reconcile documentation: establish one authoritative requirement per subject, identify superseded decisions and remove stale docs only after dependency/reference checks.
4. Design the scalable N-user/shared-workspace/account-scoped data model, including inventory visibility versus edit rights and new-account provisioning.
5. Consolidate the visual theme across login, settings and every admin section.
6. Prepare a dependency-aware cleanup/refactor plan; remove obsolete implementations rather than layering replacements over them.
7. Implement and verify coherent batches in Preview only. Keep Production and MadStore untouched.

The audit and its report are the first planned work phase. No broad destructive cleanup before the inventory, dependency checks and data-preservation plan.


## Implementation audit — 21 December 2026

- Shared Fayniy theme tokens have been added to `app/globals.css`.
- Login and first-account setup now use the cream surface, pastel-pink brand band and brown text/accent treatment; the previous blue/navy identity and login subtitle have been removed.
- Products and Orders headers now use the pastel-pink brand band with the exact title «Fayniy Admin».
- The product detail/editor sheet now opens as a near-full-screen overlay on desktop and phone.
- The Products component still contains several historical CSS override layers, and the global stylesheet still contains legacy prototype rules. The visual direction is partially aligned, but the requested full theme-token/shared-component consolidation is not complete.
- The Preview build is READY; a signed-in visual review on phone/tablet is still required. Do not mark the theme accepted solely because the Preview build succeeds.


## Preview-stage security scope correction — 22 December 2026

The user confirmed that this is a private Preview environment and asked to keep it simple. Do not add complex Production-grade setup authorization, security workflows or hardening as a blocker to current development. Preserve only the basic account separation required by the actual inventory workflow. Revisit broader authorization, secrets and security-advisor findings when preparing Production. This does not authorize Production deployment or changes.
