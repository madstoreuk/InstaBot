# Current audit and product corrections — 21 December 2026

## Scope and authority

This is the current technical checkpoint for `madstoreuk/InstaBot`, branch `feature/admin-foundation`. It rechecks the repository, current product/order code, live Supabase schema and migration history, Supabase advisors, and the Vercel Preview project.

The latest user-directed continuation point remains [Manual Admin Focus — 18 December 2026](CONTINUATION_REPORT_2026-12-18_MANUAL_ADMIN_FOCUS.md): continue the existing manual Products area and product cards. Order-card work is deferred until the product work is complete. Nova Poshta API and Instagram integration are separate future capabilities and are not part of this stage.

No Production deployment, MadStore resource, external integration, destructive database operation, or database migration was performed during this audit.

## Verified repository and Preview state before this pass

- Repository: `madstoreuk/InstaBot`.
- Work branch: `feature/admin-foundation`.
- Branch HEAD at the start of the audit: `f3c5d0ed8bad4031af5d22a28369eda3a043ba9d` (`chore: remove unused aggregate inventory helper`).
- Vercel project: `instabot`.
- Latest existing Preview at the start of the audit: `https://instabot-ghop2c65u-mad-project.vercel.app`, deployment `dpl_3oLZAGGvEQo9AVTZqgQXkZDwg6mm`, state `READY`, source commit `f3c5d0e`.
- Vercel SSO protection is enabled. Production was not modified.

## Current application implementation

### Products

The root route renders `ProductsWorkspace`. The current screen already contains:
- shared product cards and a responsive catalogue grid;
- manual product creation and editing;
- product description and repeatable product facts;
- repeatable supplier URLs stored as newline-separated values in the existing `products.supplier_url` text field;
- product-level and colour-level photo URL galleries;
- hierarchical colour → size variants, plus size-only and no-variant products;
- per-account physical and in-transit inventory display;
- inventory receipt and adjustment actions attributed to the signed-in administrator;
- a temporary product-to-order composer.

The product API uses `requireAdminUser()` and a server-side Supabase service-role client. Browser code does not receive the service-role key.

### Account-scoped inventory correction made in this pass

The 18 December requirement is shared visibility but individual ownership: every administrator may see relevant balances, but may change only their own account's balance.

The previous implementation displayed all account rows as editable and passed all submitted account IDs to a service-role RPC. That was a real server-side authorization gap, not just a visual issue.

This pass:
- disables inventory inputs for every account other than the signed-in administrator in the product editor;
- filters product-level, colour-level and size-level inventory payloads on the server so the product-save RPC receives only rows belonging to the authenticated administrator;
- leaves all administrators' balances visible in the catalogue and expanded product card.

This protection is applied at the API boundary as well as in the UI. The database RPC remains service-role-only; do not expose it directly to browser clients.

### Product photo preservation correction made in this pass

The previous edit flow moved product-level photos into the first colour when that colour had no photos, then sent an empty product gallery when colours existed. Because the database save function replaces the product gallery when an array is supplied, editing a coloured product could erase its product-level gallery or mix product photos into a colour gallery.

This pass:
- keeps product-level photos independent from colour-level photos during edit;
- always shows the product-level photo rows in the product form, whether or not colours exist;
- keeps colour photos attached only to their colour;
- shows product photos as the main gallery and the selected colour's photos separately when both galleries exist;
- keeps the first product-level photo as the catalogue representative image, with a colour photo as fallback when there is no product photo.

### Shared visual theme correction made in this pass

The confirmed visual requirement is cream/beige work surfaces with a separate rounded pastel-pink Fayniy Admin header and no blue/navy login identity.

This pass:
- added shared Fayniy theme tokens to `app/globals.css`;
- aligned login and first-account setup screens with the same cream/pink/brown palette and removed the old navy brand treatment/subtitle;
- changed the Products and Orders shared header styling to the pastel-pink brand band;
- changed the product detail/editor sheet from a narrow desktop side panel to a near-full-screen overlay.

The Products component still contains accumulated historical CSS override layers. A full CSS consolidation is not yet complete; it should be done as a separate controlled refactor after the current visual behaviour is reviewed.

## Live Supabase state

- Project ref: `pycwcdtvuqvtgekponkq`.
- Project name: `FayniLedi`.
- Region: `eu-west-1`.
- Database: PostgreSQL 17.12.
- Project status: `ACTIVE_HEALTHY`.
- Current row counts: 1 `auth.users` account, 1 `admin_profiles` row, 0 products, 0 admin inventory balances, and 0 orders. Do not create dummy administrators or assume that catalogue/order test data already exists.
- The live schema contains `admin_inventory_balances` with account, product, optional colour/size, physical quantity and in-transit quantity. The inventory target is account-scoped and dynamic.
- `admin_profiles` has a self-select RLS policy. The other application tables have RLS enabled and no direct authenticated policies; current application access is through authenticated server routes using the service-role client. Do not add broad browser policies as a shortcut.
- The auth-user trigger `on_auth_user_admin_inventory_created` is attached to INSERT and UPDATE on `auth.users`.

### Migration-history drift — do not replay

The live database currently reports 22 applied migrations. The seven 18 December migrations in the live history have these version prefixes:

- `20261218160435_remove_product_source`
- `20261218171706_add_multiple_product_and_color_photos`
- `20261218172103_admin_scoped_inventory`
- `20261218172211_save_admin_inventory_balances`
- `20261218172222_admin_profile_self_access`
- `20261218172608_admin_scoped_orders`
- `20261218172638_grant_admin_profile_self_select`

The corresponding checked-in SQL files use different prefixes (`20261218170000`, `20261218190000`, `20261218193000`, `20261218194500`, `20261218200000`, `20261218201000`, `20261218201500`). Their names/purposes correspond, but the versions do not match the applied history. The older 16 December reconciliation note is therefore stale.

Do not apply or replay these files. Before the next schema change, reconcile the exact live SQL and checked-in SQL, record the mapping, and establish a safe forward-migration process. No schema change is needed for the product UI/API corrections made in this pass.

## Security and quality findings

### Must address before real multi-user/Production use

- Supabase's security advisor flags `public.handle_admin_auth_user_inventory()` as a SECURITY DEFINER function executable by PUBLIC/anon/authenticated. It is used by the auth-user trigger and its current ACL includes those roles. Revoke unnecessary direct EXECUTE grants in a forward migration after migration-history reconciliation; preserve the trigger.
- The auth-user trigger automatically creates an `admin_profiles` row for every auth user. The current `/setup` page checks a hard-coded initial email in client-side code, which is not a sufficient account-creation authorization boundary. Before enabling account creation for additional administrators, implement a server-controlled invitation/approval or equivalent owner-authorized process and verify Supabase sign-up settings.
- Verify that every server route that uses service-role access applies the correct authenticated-user and ownership checks. The product-save route now filters inventory by the signed-in account; order ownership/handoff is not yet implemented.

### Lower-priority advisor findings

Supabase also reports 11 unindexed foreign keys, one duplicate index, an auth RLS init-plan warning, and several unused indexes. Review them after functional workflows are stable; do not perform speculative index cleanup on an empty database.

The 16 RLS-enabled tables without policies are not by themselves proof of a public data leak: the current design intentionally uses server-side service-role routes. Keep that boundary and verify route authorization.

## Deferred/incomplete areas — do not mistake existing code for completed workflows

- `app/orders-workspace.tsx` and `/api/orders/catalog` are partial. The current API treats entering a tracking number as `shipped`; the database function then deducts physical stock. This conflicts with the 18 December decision that entering a manual waybill does not prove physical handover. Order cards, handoff, status progression and stock resolution must be redesigned together when the Products stage is accepted.
- Order responsibility transfer between administrators is not implemented.
- There is no completed daily money register or idempotent financial close-out for delivered/refused orders.
- Nova Poshta API creation is postponed; manual waybill entry is the future required path.
- Instagram integration is postponed and must feed the same eventual order model.
- Passkey enforcement and final account-management/security setup remain deferred to the Production-readiness stage.
- The Preview build for the current application code completed successfully and is READY. Runtime browser acceptance on phone/tablet is still pending.

## Next development sequence

1. Build and verify a new Preview from the current branch HEAD; do not deploy to Production.
2. Review the existing product create/edit flow on phone/tablet and test:
   - product without variants;
   - colour-only product;
   - colour with nested sizes;
   - size-only product;
   - product photos and colour photos together;
   - multiple supplier links and optional facts;
   - current-account stock editing versus other-account read-only balances;
   - partial receipt and stock adjustment for the signed-in account.
3. Correct any issues found in that product-card review and finish the product section.
4. Only after Products is accepted, resume the order-card visual/data-flow stage from the 18 December requirements. Do not implement Nova Poshta API or Instagram integration in the current stage.

## Current Preview after this pass

- URL: `https://instabot-iwzcmnjja-mad-project.vercel.app`.
- Branch alias: `https://instabot-git-feature-admin-foundation-mad-project.vercel.app`.
- Deployment: `dpl_DNhSV2c4TZaZZRTbbaisuRDc4yit`.
- Status: `READY`.
- Source commit: `72286971d756afdf422b023f3910546393df9b31` (`feature/admin-foundation`).
- Build completed successfully: Next.js compilation, lint/type validation, static page generation and serverless output collection all completed. A non-blocking warning remains that the lockfile is missing SWC dependencies.
- This is a Preview deployment only. Production was not changed.

## Code commits from this pass

- `38993bda1f54182e0ae8aeebfc2f11f92e348c68` — preserve product photos and restrict inventory editing in the UI.
- `f3cd9809908267cb7a5f79f995f9cd6b119b6fdb` — enforce signed-in administrator inventory scope in the product API.
- `6169f8f1b2090e127bc2030a264a492184d64c08` — add shared Fayniy theme tokens.
- `e58dc3870fbe29bd72d9edbbac9bc8630b6191f8` — align login screen with Fayniy theme.
- `a0cf53bd66516bb9f89dff43c4839941abf71936` — align account setup screen with Fayniy theme.
- `938aafb5038765dcd9cacd650982bcf158509d8b` — align Orders header with Fayniy theme.
- `3fd4605b80723312c47b4f9ce339e6b90504d4ba` — preserve account filtering for nested colour/size inventory payloads.
- `665abdb0aa0648d51e85bd26584f48af2717532c` — keep colour-only photos out of the product-level gallery.
- `55d036f9a0125fc0d06ae62adc7c4038b87e658f` — require a complete product/variant snapshot before save, preventing partial payloads from deactivating omitted variants.
- `b8d469ed4ac18377ed7a419fe23a9fca7c85fa6d` — simplify product photos to one optional photo per product or colour and remove catalogue tile photos.
- `bcb3816c3b2b0b49dc46c8228284ebe1954c5493` — retain a legacy single colour image when reading existing colour records.
- `5184f64d892579413f6d022e0d56bffc06bb7c34` — enforce one optional photo per product or colour in the save API.
- `12906ab2e3b5b77479f2d4ca4550053bb0785338` — remove obsolete multi-photo gallery and catalogue-image CSS; correct the expanded-photo selector.
- `72286971d756afdf422b023f3910546393df9b31` — remove unused supplier-parser styling from the current manual-only UI.

All fourteen application-code commits are on `feature/admin-foundation`. Vercel Preview build is verified READY; runtime browser acceptance tests remain pending.


## User correction and implementation update — 22 December 2026

The previous photo-gallery correction in this report was based on an incorrect interpretation and is superseded. The user clarified the actual requirement:

- Product with no colours: zero or one optional product photo.
- Product with colours: zero or one optional photo for each colour; no separate product-level photo gallery.
- One-colour product: one optional photo for that colour.
- Do not show photos on catalogue tiles. Show the relevant single photo only inside the expanded product card.
- Photo upload can be considered later. It is not mandatory and no Storage bucket is required now.

### Code changes on 22 December

- Removed repeatable photo rows from the product and colour editor. Replaced them with one optional URL field per applicable product/colour.
- If the first colour is added to a product that already has a product photo, that photo is carried into the first colour. If the last colour is removed, its photo is returned to the product-level field.
- Product and colour photos are capped at one item in the API payload; legacy extra rows are not displayed and will be reduced to the first image on the next save.
- Removed the photo from catalogue tiles. The expanded card shows the single photo for the selected colour, or the product photo when the product has no colours.
- Existing product/colour image tables are reused. No schema migration, destructive data operation, or Storage setup was performed.

The user also clarified that this is still Preview. Keep the basic per-account inventory ownership rule because it is part of the business workflow, but defer Production-grade account-creation authorization and broad security hardening until Production preparation. Do not block product development on security-advisor cleanup or speculative hardening. Keep the Preview setup simple.

### Current next work

Build and verify Preview from the latest branch HEAD. Test product with no colours/photo, one colour/photo, multiple colours/photo per colour, no photos, and edit/save cycles. Confirm photos are absent from catalogue tiles and visible only inside the expanded card. Then finish the remaining product/inventory scenarios before starting order cards.

No Production deployment or Supabase schema change was made for this correction.


## 22 December follow-up — required primary photos and account-level owner access

- User clarified that the main product photo is mandatory: one for a product without colours, one for each colour when colours exist. Additional photos remain a separate optional URL list/slider in the expanded card.
- UI and API now validate the primary-photo requirement for both no-colour products and each colour. Additional photo links remain optional.
- Account inventory ownership remains tied to the Supabase auth account UUID in `admin_user_id`, not a person's identity or fixed family role. Normal admins can change only their own balance rows; all balances remain visible.
- Added owner-level access using `SUPER_ADMIN_USER_IDS` (comma-separated auth UUIDs). An allowlisted account can edit all admin balance rows and target stock movements for another admin. The allowlist is not configured until the future owner account is created. No database schema change was made.
- Current database snapshot has one auth user and one admin profile, so multi-account behaviour is not yet testable with two live sessions. A second account can be created later; the existing auth trigger will create its admin profile and zero-balance rows automatically.
- No deployment was run during this change batch; Preview deployment and real UI testing remain the next requested steps.


## Preview deployment verification — 22 December 2026

- First build attempt exposed an incorrectly escaped client-side URL regex; corrected to a `URL`-based validator and rebuilt.
- Final application code commit: `21422661874c5181bd05a12ec388a1e81bbdb9d6`.
- Preview deployment: `dpl_6WWL4geFrxqZgRGfXuEmMHUG9Shs`, state **READY**. Branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app ; direct deployment: https://instabot-1x0i9n1wl-mad-project.vercel.app.
- Build log confirms compile success, lint/type checking, static page generation and build trace completion. This does not prove authenticated UI behaviour; product and multi-account workflows still need hands-on testing.
- Production remains untouched.
