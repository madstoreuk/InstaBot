# Continuation report — 11 December 2026
## OpenAI Vision Preview + full project audit handoff

**Repository:** `madstoreuk/InstaBot`  
**Branch:** `feature/admin-foundation`  
**HEAD:** `f4cd38688ee8b3c4425674539172ce60179ea112`  
**Vercel project:** `instabot` (`prj_CFvlTmpY3uU1B2Xgv8b87x6uF2Xg`)  
**Team:** `team_zCQ3KOCDNRpKwkPqCF4HzsXd`

## 1. Product direction
Private, mobile-first admin / Excel replacement for the Ukrainian toy shop. Products first. Instagram Direct remains the manual customer channel. No public storefront, public catalogue, checkout, Direct inbox or automated customer replies in this phase. Orders/returns later. UI role text must be «адміністратор».

Product facts:
- Sources: AliExpress, Temu, «власний товар» (the last option is a confirmed requirement but not implemented in current source validation).
- One source type per product; allow multiple source links if needed.
- Manual UAH selling price; image URL only.
- Separate physical and expected stock.
- Manual hierarchical variants: colour groups, optional colour image URL and stock; sizes nested within colour with per-size stock; standalone sizes when no colours; product-level stock without variants.
- AI extracts only common facts from screenshots; never variants, colours, sizes, combinations, variant photos or stock.
- No parser/scraper, Temu browser automation, CAPTCHA bypass, proxy or paid scraping in current scope.

## 2. OpenAI Vision implementation
- File: `app/api/products/analyse-images/route.ts`.
- Uses OpenAI Responses API, `OPENAI_API_KEY`, model env `OPENAI_VISION_MODEL` (fallback `gpt-6.1-terra`).
- Upload constraints: 1–8 JPG/PNG/WebP, up to 5 MB each and 12 MB total.
- Screenshot data is sent as base64 input images at original detail; route does not intentionally persist the uploaded files.
- Strict structured output for title, summary, facts and warnings; Ukrainian prompt; one retry for transient 408/409/429/5xx.
- Prompt explicitly rejects variant extraction.
- Vercel variables:
  - `OPENAI_VISION_MODEL=gpt-6.1-terra`, Preview, branch `feature/admin-foundation`.
  - `OPENAI_API_KEY` exists as sensitive/secret, Preview, branch `feature/admin-foundation`. Secret value intentionally omitted; do not print it.
  - Legacy `GEMINI_API_KEY` remains in Preview pending successful OpenAI runtime test and cleanup review.

## 3. Vercel deployment result
- Deployment ID: `dpl_8TfQ87gWMMycXMePADvbkJLT31W8`
- URL: https://instabot-2fqlg1wh5-mad-project.vercel.app
- Branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- Target: Preview (branch inferred from Git ref; never promoted).
- State: READY.
- Commit: `f4cd38688ee8b3c4425674539172ce60179ea112`.
- Build compiled successfully, completed lint/type validation step and generated 8/8 static pages.
- Warnings: Supabase JS/realtime imports Node.js APIs unsupported by Edge Runtime in middleware dependency trace; large webpack serialized string (~108 KiB); npm deprecation warning for ESLint 9.35.0. Build did not fail.
- Production deployment was not changed. No production promotion was performed.

## 4. Initial full code audit — confirmed issues
### Critical
1. `app/api/products/route.ts`: `requireUser()` only checks that a Supabase user is authenticated. The route then uses `supabaseAdmin` (service-role) for product reads/writes. No explicit admin allowlist/role check was observed. Add server-side authorization before every privileged operation.
2. Confirm live Supabase project linkage, applied migration history and RLS policies before any product CRUD or schema change. Repo migration files alone do not prove live state.

### High
3. `replaceVariants()` in `app/api/products/route.ts` deletes/reinserts rows sequentially without a DB transaction; partial failure can leave data inconsistent. Replace with atomic transaction/RPC and test rollback.
4. UI/API source validation currently only accepts AliExpress/Temu. Add «власний товар» only in a reviewed code change, respecting no supplier link requirement if user-owned stock.
5. Current `app/page.tsx` contains legacy user-facing «менеджер» and old bot-handoff messaging. Replace with «адміністратор» and current product-first admin copy.

### Medium
6. `package.json` contains `@sparticuz/chromium` and `playwright-core`. Trace import references and deployment bundle effects before removing; browser automation is not approved/current.
7. Align `.env.example` with current OpenAI env variable names and remove misleading stale Gemini instructions only after code/runtime cleanup.
8. Inspect mobile UI, accessibility, image URL behavior and form state; no phone/tablet acceptance test has been completed.

## 5. Not yet verified
- OpenAI live API request with authenticated Preview session.
- Product CRUD against live database.
- Variant save/reload/edit round trip, stock and expected-stock behavior.
- Actual migration application status and current RLS policies.
- Admin role/allowlist behavior.
- Screenshot non-persistence and provider error handling.
- Mobile layout on a phone viewport.
- Login/session behavior and setup-route security.
- Runtime logs and production separation beyond configuration inspection.

## 6. Exact next steps
1. Recheck deployment `dpl_8TfQ87gWMMycXMePADvbkJLT31W8` is still READY.
2. Fetch Preview page and non-destructive route behavior; do not bypass SSO or request secrets.
3. Inspect Supabase project config, migration history and RLS/policies read-only.
4. Implement explicit administrator authorization for service-role APIs and secure `/setup`.
5. Make product/variant writes atomic using a reviewed DB transaction/RPC.
6. Add «власний товар» to source selection and validation; align copy to «адміністратор».
7. Remove stale dependencies/env documentation only after import and runtime review.
8. Run build/lint/type checks.
9. Authenticated Preview test: create draft product → reload → edit → verify source, facts, image URL, product stock, expected stock, colour images, nested sizes and standalone sizes.
10. Test OpenAI Vision using one small non-sensitive screenshot; confirm output is factual Ukrainian, no variants, warnings are useful, errors are safe, and screenshot bytes are not persisted.
11. Verify mobile UX. Update this report and Project Status with evidence.

## 7. Safety boundaries
- Do not touch MadStore.
- Do not deploy to Production, promote Preview, alter production env or production database.
- Do not apply Supabase migrations or RLS changes until current live state and intended policy are confirmed.
- Do not expose API keys, tokens or sensitive env values in chat or docs.
- No supplier scraping, CAPTCHA bypass, proxies, paid scraping or TinyFish.
- Do not claim a test passed without an actual test result.
