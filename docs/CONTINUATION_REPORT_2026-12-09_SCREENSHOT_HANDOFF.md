# Continuation report — screenshot handoff / Gemini Vision

**Checkpoint:** 9 December 2026, 18:53 UTC  
**Repository:** madstoreuk/InstaBot  
**Branch:** feature/admin-foundation  
**Project:** private, mobile-first internal admin for @fayniy_svit  
**Purpose of this file:** resume work later without re-deriving decisions or asking the user to repeat them.

## 1. Confirmed product workflow

- Administrator sends the developer/user **only the AliExpress product URL**.
- Developer/user opens it using UK-side AliExpress access and personally takes screenshots of AI Review, specifications, description and infographics where available.
- Developer/user uploads the screenshots through the screenshot-analysis controls in the admin product editor.
- Administrator does not take, select, or upload screenshots. Do not assign screenshot work to the administrator.
- AI Review is not guaranteed to appear for every product/account.
- The product URL remains saved as the supplier reference.
- Gemini Vision extracts Ukrainian factual product information and OCR text/numbers from infographics. Output is reviewed/edited before the product is saved.
- Screenshots are transient analysis inputs, not product photos and not persisted in Supabase Storage.
- No scraping, browser bookmarklet, supplier API, CAPTCHA bypass, location spoofing or automatic page fetching.

## 2. Implemented code changes

All changes below are committed to feature/admin-foundation:

- 70811bc — app/page.tsx: removed old supplier parser/bookmarklet/Temu parser UI and replaced it with screenshot upload, preview, reorder/remove, and analysis action. The UI explicitly says the developer uploads the screenshots.
- b9da3c1 — app/api/products/analyse-images/route.ts: authenticated endpoint using the current Supabase cookie session and Gemini Vision.
- 55ac5b7 — removed app/api/products/parse/route.ts.
- b7400e0 — removed app/api/products/parse-capture/route.ts.
- 2663886 — removed app/api/products/parse-temu/route.ts.
- 7576d68 — removed lib/supplier-parser.ts.

Endpoint behavior:
- Requires authenticated Supabase user.
- Requires supplier source AliExpress or Temu and validates the HTTPS supplier URL hostname.
- Accepts 1–8 JPG/PNG/WebP images; maximum 5 MB each and 12 MB total.
- Sends image bytes directly to Gemini; no file-storage write.
- Requests Ukrainian JSON with title, summary, factual facts and warnings.
- Prompt excludes supplier prices, discounts, coupons, sales, ratings, stock, SKU, variant combinations and marketing claims.
- Facts are returned as editable UI output; existing non-empty title/description are not overwritten automatically.

## 3. Verification status — important

**Preview build verified on 11 December 2026; authenticated end-to-end Gemini upload is still untested.** The build and route inclusion are verified, but this does not prove a real Gemini request succeeds.

Known project context:
- Supabase project ref: pycwcdtvuqvtgekponkq (eu-west-1).
- Vercel project ID: prj_CFvlTmpY3uU1B2Xgv8b87x6uF2Xg.
- Vercel team ID: team_zCQ3KOCDNRpKwkPqCF4HzsXd.
- Preview environment previously had a missing SUPABASE_SERVICE_ROLE_KEY blocker for the general products API. That is a separate route requirement; screenshot analysis itself uses the public Supabase URL/publishable key plus cookie auth.
- Branch-scoped Preview environment contains GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Variable names/targets were checked without decrypting or exposing values.
- GEMINI_MODEL is not configured; the code default is gemini-3.8-flash. Google documentation confirms this model and the generateContent image-input path. Runtime/API response still needs a real authenticated test.
- Previous dependency list included playwright-core and @sparticuz/chromium. They may now be unused, but do not remove from package.json/lockfile until imports and build impact are checked.

## 4. Next actions (resume in this order)

1. **Done:** inspected the latest Vercel Preview state for feature/admin-foundation and confirmed the old automatic Git deployment was stuck on an earlier commit.
2. **Done:** created a Preview-only deployment from branch HEAD f270a1a8df9c0587d0fcb1bc042189810e9c9c58. Deployment dpl_BH6dGNZ5Q11FEXQBT1U1dF6YWKgp reached READY.
3. **Done:** verified the build compiled, passed lint/type validation and generated static pages. The build route table includes /api/products/analyse-images.
4. **Done:** checked branch-scoped Preview environment variable names without revealing values; Gemini and Supabase public keys are configured.
5. **Done:** verified gemini-3.8-flash and image-capable generateContent against current Google documentation.
6. **Pending:** authenticate to the protected Preview with an existing authorized Supabase account and test one small non-sensitive screenshot upload; verify Gemini response, warnings/errors and transient-only image handling. Do not create manager accounts or ask for credentials as part of this check.
7. **Pending:** review phone/tablet layout and accessibility of screenshot reorder/remove controls in the authenticated Preview.
8. **Pending:** search the repository for Playwright/chromium references. Remove unused dependencies only after checking all imports and lockfile/build impact.
9. Continue broader Products work only after the screenshot workflow is runtime-verified.

## 5. Project decisions to preserve

- Internal private admin / Excel replacement, not a public storefront or checkout.
- Products first; orders/returns later.
- Supplier source is AliExpress or Temu only.
- Product price entered manually in UAH; no pricing formula.
- Product photos are referenced by URL; supplier screenshots are analysis-only.
- Variants are hierarchical: colour blocks first, sizes nested inside each colour; stock tracked at the lowest applicable level.
- No invented facts; no AI marketing copy; manual variant entry.
- Instagram customer chat direction is a future private admin inbox using official Meta capabilities, not an auto-answer bot in the current product task.
- Passkey/auth hardening is deferred until production account setup.
- Hosting choice remains open; investigate Netlify Free first, Cloudflare Workers Free second. No paid plan or migration approved.
- Do not touch Production, MadStore resources, or use TinyFish.
- Project replacement name is undecided; do not rename repo/project/identifiers without approval.

## 6. Documentation updated at this checkpoint

- docs/requirements/PRODUCTS_AND_VARIANTS.md
- docs/DECISIONS_AND_OPEN_QUESTIONS.md
- PROJECT_STATUS.md
- This continuation report: docs/CONTINUATION_REPORT_2026-12-09_SCREENSHOT_HANDOFF.md

Latest documentation commits:
- PRODUCTS_AND_VARIANTS.md: 3dc4acf97387736525462d0405589ce8a9dc254d
- DECISIONS_AND_OPEN_QUESTIONS.md: 5a95093f707fcb45b506b6a11333365cda9660c7
- PROJECT_STATUS.md: d6a7518f964fca48735813f82d5696eac540adbd

**Safety boundary:** all current work is on feature/admin-foundation. Production and MadStore are untouched.

### Preview deployment check — 9 December 2026, 18:54 UTC

Checked Vercel for the new screenshot-analysis endpoint commit b9da3c1fee0933c0262a6d4e99561eda879f6868 on feature/admin-foundation. Vercel returned no deployment record yet for that commit. The most recent deployments returned by the branch history query were older documentation commits and had ERROR state; they do not verify this new implementation. Therefore the current screenshot workflow remains unverified and no Preview URL should be given to the user for testing yet. Recheck Vercel after the Git integration has had time to create the Preview deployment.


## 7. Preview deployment and build verification — 11 December 2026

- Branch HEAD at check time: `f270a1a8df9c0587d0fcb1bc042189810e9c9c58`.
- Vercel project: `instabot`; branch: `feature/admin-foundation`; environment: Preview.
- The automatic branch history was still showing the old `60ec2b8` deployment as ERROR. Its build log identified a JSX parse error in the old `app/page.tsx` at line 168; this deployment did not contain the current screenshot handoff implementation.
- Created a new Preview deployment from the exact current branch HEAD: `dpl_BH6dGNZ5Q11FEXQBT1U1dF6YWKgp`.
- Preview URL: https://instabot-3pllvbwoc-mad-project.vercel.app
- Branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- Final deployment state: **READY**.
- Next.js 15.5.9 build completed. Compilation succeeded in 15.8 seconds; lint/type validation passed; all 8 static pages generated; build traces and serverless functions were collected; deployment completed.
- Build route table explicitly includes `ƒ /api/products/analyse-images` (134 B route entry, 102 kB first-load shared JS).
- Non-fatal warnings: Supabase JS/realtime dependencies reference Node process version APIs while included in the Edge middleware bundle; webpack reports a 108 KiB serialized cache string; npm warns that eslint 9.35.0 is deprecated/unsupported. None failed this build.
- Preview branch environment variable names present (values not decrypted): `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, plus the existing server-side Supabase variables. No `GEMINI_MODEL` variable is set, so the code uses its default `gemini-3.8-flash`.
- Google AI documentation checked on 11 December 2026 confirms `gemini-3.8-flash` is a valid model and documents both image input and the `generateContent` endpoint. The configured model identifier does not need changing based on naming concerns.
- The Vercel project has SSO protection enabled for previews. A real authenticated product-upload test was not performed: no authorized Supabase session was available in this work session. The route is present in the deployed build, but Gemini runtime success, response parsing, warnings, and non-persistence remain unverified.
- No Production deployment, Production environment change, Supabase schema/RLS change, manager account creation, MadStore change, paid service, or TinyFish use occurred.

**Current handoff:** Preview is READY and the Gemini Vision route is compiled/deployed. The next meaningful verification is one authenticated screenshot upload through the Preview UI, followed by a check that no screenshot file was persisted.


## 8. Product intake UX decision — 11 December 2026

The user clarified the desired add-product experience:

- Before analysis, do not show blank fields for title, description, materials, dimensions, weight or other product facts.
- Keep the pre-analysis screen minimal: supplier source (AliExpress/Temu), supplier URL and one large multi-image upload area.
- After Gemini analysis, show the generated product information as populated editable fields for review/correction.
- Leave unavailable/uncertain facts blank or flag them; never fabricate details.
- Colours, selectable sizes and all shop variants are always added manually after analysis. Gemini does not create variant groups, values, combinations or stock.
- Colour/variant photos are associated manually, preferably through image URLs.

### Image storage boundary

Prefer external image URLs when accessible, stable enough and permitted. If a photo must be downloaded/uploaded, it needs durable object storage. Supabase Storage is the first candidate to inspect because the project already uses Supabase, but bucket configuration, policies, quotas and Free-plan limits must be checked before implementation. No bucket, policy, paid storage or provider migration is approved by this requirement alone.

Do not use PostgreSQL rows, GitHub, Vercel deployment files or browser memory as permanent binary image storage. Gemini analysis screenshots remain transient inputs and are not persisted by default.

This is a requirements decision only. It does not mean the new intake UI has been implemented. The current Preview Gemini endpoint still needs a real authenticated runtime test.


## 9. Database-backed catalogue and order test — 15 December 2026

The previous in-memory-only order preview has been connected to the Preview Supabase project `pycwcdtvuqvtgekponkq`. Production and MadStore were not changed.

### Test catalogue seeded in Supabase

Four private, unpublished records marked `[ТЕСТ]` were inserted:
- `[ТЕСТ] Плюшевий зайчик`: no variants, physical stock 5 (now 4 after the test order).
- `[ТЕСТ] Ведмедик з бантиком`: colour-only variants — Бежевий 3, Молочний 2, Рожевий 1.
- `[ТЕСТ] Дитяча піжама`: colours with different size sets and independent stock; includes Жовтий / 98 with zero stock.
- `[ТЕСТ] Дитячі капці`: standalone sizes 25/26/27.

The existing `products.price` column is NOT NULL, so the test rows currently carry a database placeholder price of 0. The order UI does not use catalogue price; each order line requires its own manually entered price.

### Database changes

Applied Supabase migrations:
- `20261215120331_add_inventory_movements_and_atomic_stock_updates`
- `20261215120417_add_catalog_order_records_and_atomic_checkout`
- `20261215120540_allow_color_and_size_inventory_movement_targets`

Added `inventory_movements` and an atomic stock-movement function. Added order number, total, prepayment, remaining amount and tracking/status timestamp fields to `orders`; customer fields are nullable so a catalogue-created order does not require customer details. Added an atomic catalogue-order function which inserts the order and lines and decrements the exact product/colour/size stock in the same transaction. Over-selling or any invalid line rolls back the whole order.

### Preview code

Added protected API routes:
- `POST/GET /api/inventory/movements`
- `POST /api/orders/catalog`

Updated `/order-preview` to load products from Supabase, persist receipts and positive/negative manual stock adjustments, and create real catalogue orders with manually entered line prices and prepayment.

Relevant commits on `feature/admin-foundation`:
- `ab18de8` — inventory movement API
- `ec83630` — atomic catalogue order API
- `5c0ef2d` — first page integration attempt (build failed due missing UI error state; superseded)
- `6a31ab8` — build fix
- `ec50c58` — positive/negative stock adjustments

### Verification performed directly against Supabase

- Verified all four test product structures and their colour/size rows.
- Tested reversible +1/-1 manual stock movements for a plain product and a colour+size variant; stock returned to its original value and two movement-log rows were created in each test.
- Created a persisted catalogue order №1048: one bunny at 750 UAH, prepayment 200, remainder 550; stock decreased from 5 to 4.
- Tried an order quantity of 999 against the remaining bunny stock; it was rejected and no order row was created.
- Created persisted multi-line order №1050 with four lines spanning a colour-only product, two different colours/sizes of the same pyjama product, and a size-only product. Total 2570, prepayment 500, remainder 2070. The corresponding four variant stocks decreased independently.
- Zero-stock variant remains at 0 and is unavailable to select in the preview.

### Deployment and remaining limitation

Preview deployment for commit `ec50c583f50a5b476c99ad8626f8eaacf3d20b6e` reached Vercel state `READY`:
`https://instabot-qlt3itilk-mad-project.vercel.app/order-preview`

The Next.js build completed, including the new API routes and order-preview page. The page and API still require the app's existing admin authentication; no auth bypass was introduced. A real browser/UI session has not been exercised because no authenticated browser session is available in this work session. Next step is to open the Preview page in an already authenticated admin session and test the UI against the seeded database. Do not ask the user to register for any third-party browser tool.


## 10. Continuation handoff — 15 December 2026, 12:24 UTC

### Current verified state
- Latest Preview deployment for the visual catalogue implementation: `dpl_8fhtM7qLYP1fWmPVMtrHJDqNVv3u`.
- Commit: `9fbea7af1e577020fec9c1d508062d3aebca1fbf` on `feature/admin-foundation`.
- Deployment URL: https://instabot-2lj58kmlr-mad-project.vercel.app
- Branch alias: https://instabot-git-feature-admin-foundation-mad-project.vercel.app
- State: **READY**. Build log confirms compilation, lint/type validation and static page generation succeeded. There is a non-blocking warning about missing SWC dependencies in the lockfile.
- This is build verification, not authenticated runtime or visual acceptance.

### User's latest feedback — do not overlook
The user said the assistant still does not fully understand the desired visual design and that they want an **extremely simple application**. The current visual grid/detail-sheet implementation is not accepted as the final design. Do not assume that making the current interface more complete or adding more controls will solve the mismatch.

The user is leaving and asked to continue later. The immediate task is to preserve the project state and resume from this handoff when they return. Do not prompt the user now for design details and do not begin another speculative redesign.

When resuming:
1. Read this section and `docs/requirements/MOBILE_CATALOG_AND_ORDER_CARDS.md`.
2. Confirm latest branch/deployment status.
3. First resolve the visual direction through a very lightweight, concrete conversation. Do not require the user to describe UI in technical terms; avoid a large questionnaire. A simple screen-at-a-time comparison may help if the user is willing.
4. Only after the user confirms the direction, redesign the UI. Keep it minimal and mobile-first.
5. Separately audit the existing implementation/API against requirements before extending it.

### Known mismatch/technical debt to retain
- The catalogue API and add/edit form still require a product-level `price`, while the confirmed business rule says no fixed catalogue price; sale price is manually entered per order line. Existing DB column is NOT NULL and test records use 0 as placeholder. Plan a safe compatibility change; do not silently treat 0 as a real price or alter production data.
- Incoming stock is still aggregated rather than tracked separately per recipient.
- Active-order quantities are not displayed separately from physical stock.
- Saved order-card list/detail/lifecycle is incomplete in the current workspace.
- Receipt action does not yet transfer a quantity from a selected recipient's incoming balance because recipient-specific incoming stock is not implemented.
- Order atomicity/oversell protection has been verified at database/API level for the earlier order workflow. Preserve this guarantee during all UI/API changes.

### Documentation
The requirements file `docs/requirements/MOBILE_CATALOG_AND_ORDER_CARDS.md` was updated in commit `ec176376928eb6bf7ee77737e4532b7b951140d8` with this feedback, verified deployment status, gaps and safe continuation rules.
