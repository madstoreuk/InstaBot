# API + Supabase security audit — 14 December 2026

## Scope and safety
- Repository: `madstoreuk/InstaBot`
- Branch: `feature/admin-foundation`
- Supabase project: `FayniLedi` / `pycwcdtvuqvtgekponkq` (eu-west-1, ACTIVE_HEALTHY)
- Vercel project: `instabot` / Preview only
- Production, production environment variables, production database and MadStore were not changed.
- Supabase inspection was read-only. No SQL DDL, data writes, migration application or auth-user changes were performed.

## 1. Confirmed database state
- The Vercel Preview values `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_URL` both resolve to the FayniLedi project URL.
- Supabase project status: ACTIVE_HEALTHY; PostgreSQL 17.
- 13 tables exist in `public`; all 13 have RLS enabled.
- All 13 currently have zero rows, including products and product variant tables.
- Applied migration history contains four migrations:
  - `20261203151630` — `add_instagram_restock_notifications`
  - `20261203151837` — `deduplicate_instagram_conversations_and_optins`
  - `20261209103237` — `add_hierarchical_product_variants_and_stock`
  - `20261209105249` — `add_supplier_product_facts`
- **Migration filename drift:** the repository currently names the supplier-facts migration `20261209110000_add_supplier_product_facts.sql`, while the live migration history records version `20261209105249`. The resulting columns are present in the live schema. Do not rename/reapply or mutate migration history blindly; reconcile this discrepancy before the next migration.
- `product_colors` and `product_sizes` exist with the expected hierarchical foreign keys, image URL, physical stock and expected stock columns.
- No RLS policies exist on any of the 13 public tables. The security advisor reports this as INFO. A separate privilege check confirmed that `anon` and `authenticated` have no SELECT/INSERT grants on these public tables, while `service_role` does. This currently behaves as a backend-only data model; do not add broad `authenticated` policies just to silence the linter.
- There are no public-schema functions or SECURITY DEFINER functions.
- Auth currently contains one user; a read-only comparison confirmed it matches the single owner account configured by the setup flow.

## 2. Critical API authorization issue found and patched in code
### Before patch
- `middleware.ts` checked only whether a Supabase user was signed in.
- `app/api/products/route.ts` checked only `getUser()`, then used `supabaseAdmin` backed by the service-role key for all product reads and writes.
- `app/api/products/analyse-images/route.ts` also checked only for any authenticated user. Any authenticated account could use the OpenAI Vision endpoint and consume the configured API quota.
- Because the service-role client bypasses RLS, RLS being enabled did not protect these API operations from another authenticated account.

### Patch committed to `feature/admin-foundation`
- Added `lib/admin-identity.ts`: a single-owner email allowlist shared by server routes and middleware.
- Added `lib/admin-auth.ts`: server-side Supabase `auth.getUser()` plus explicit owner-email authorization.
- Product GET/PATCH/POST now require the authorized administrator, not merely any authenticated user.
- OpenAI screenshot analysis POST now independently requires the authorized administrator.
- Middleware now blocks authenticated non-owner users from protected app routes and sends them to the login page with an access-denied marker.
- The setup page imports the same owner identity constant so the displayed/setup identity cannot silently diverge from the server allowlist.
- The existing single Auth user was checked against the allowlist before deployment, to avoid locking out the owner.
- This is an interim Preview authorization boundary only. It does **not** implement the deferred Passkey requirement. Passkey remains postponed until Production readiness, per `docs/requirements/ADMIN_AUTHENTICATION.md`.

Relevant commits (sequential commits on the same branch):
- `e365e40` add shared admin identity
- `38e71e5` add server-side admin auth helper
- `358f50c` protect product API
- `fbf193d` protect Vision API
- `548dc9e` protect middleware routes
- `cab96d7` use shared owner identity in setup

## 3. Vercel Preview secret metadata hardening
- `SUPABASE_SERVICE_ROLE_KEY` was stored as type `encrypted` and Vercel flagged it with `readable-secret`.
- `GEMINI_API_KEY` had the same metadata warning.
- Both variables were changed to Vercel type `sensitive`, preserving their Preview-only / `feature/admin-foundation` scope and existing values. No secret value was printed or copied into Git.
- `OPENAI_API_KEY` is already type `sensitive`; `OPENAI_VISION_MODEL=gpt-6.1-terra` remains Preview / `feature/admin-foundation`.
- A new deployment is required to verify that the code changes build and that the application runs with the same Preview variables.

## 4. Supabase security advisor results
- Warning: leaked-password protection is disabled. Remediation: enable Supabase Auth leaked-password protection in the Auth security settings when account configuration changes are approved.
  - https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection
- Info: 13 tables have RLS enabled but no policies. This is consistent with the current service-role-only backend access and no direct anon/authenticated table grants; retain this model unless a reviewed authenticated-client use case requires narrowly scoped policies.
  - https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy
- Performance-only observations: three foreign keys lack covering indexes; one duplicate index exists on `customer_conversations`; 13 indexes are currently unused. Since all app tables have zero rows, do not drop indexes based on current usage alone. Review the three FK indexes and duplicate index later as a separate performance task.

## 5. Remaining security and integrity work
1. **Build/runtime verification pending:** current Vercel Preview deployment was queued after the authorization patch. Verify READY and inspect build logs before calling this patch complete.
2. **Open signup/setup:** `/setup` is public and its email restriction is client-side. The server-side API allowlist now prevents a non-owner from using the admin API, but public Supabase signup settings were not readable through the available connector. Verify whether public signups are enabled and disable unrestricted signups or add a server-controlled one-time setup gate before Production.
3. **Passkey:** still deferred; do not implement in this phase.
4. **Variant persistence is not atomic:** `replaceVariants()` in `app/api/products/route.ts` deletes/reinserts rows sequentially. A failed insert can leave a product with missing/partial variants. Design a transaction/RPC after reviewing the migration naming drift.
5. **API error leakage:** product API currently returns raw database error messages; Vision endpoint can return truncated provider error details. Replace with safe client messages and server-side structured logging.
6. **Product source mismatch:** API currently accepts AliExpress and Temu only; confirmed requirement also includes `власний товар`.
7. **Legacy UI copy:** login/product UI still contains old “manager” / bot-related language; align to «адміністратор» and the product-first admin scope.
8. **RLS policy decision:** no policies is currently paired with no anon/authenticated table grants. Preserve this intentionally while all DB access stays server-side; if direct client access is introduced, design owner-scoped policies first.
9. **Auth hardening:** leaked-password protection remains disabled. Verify signup policy, email confirmation, rate limits and session settings before Production.

## 6. Next continuation sequence
1. Confirm the new Preview deployment from commit `cab96d7` (or later docs-only commit) is READY.
2. Smoke-test unauthenticated access, owner access, and a non-owner authenticated account if one can be safely created in an isolated test context. Do not create test users in the live FayniLedi Auth project without an explicit test plan.
3. Re-fetch the changed auth files and inspect build/runtime output.
4. Complete the setup/signup settings review without changing account configuration until the current setting is known.
5. Reconcile the supplier-facts migration filename/version discrepancy.
6. Implement atomic product + variant persistence, then sanitize API errors.
7. Continue the broader audit: image URL handling, validation, mobile UX, product CRUD, hierarchical variant round-trip, OpenAI Vision runtime test, webhook and token handling.
8. Update this report with test evidence and current deployment ID.

## 7. Explicit non-actions
- No Production deployment or promotion.
- No Production Vercel env changes.
- No Supabase schema, policy, Auth setting, user or data changes.
- No MadStore changes.
- No API keys or tokens included in this document.
