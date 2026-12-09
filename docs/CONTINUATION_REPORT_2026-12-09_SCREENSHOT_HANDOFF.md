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

**Not yet build-verified and not yet end-to-end tested.** Do not say it works until verified.

Known project context:
- Supabase project ref: pycwcdtvuqvtgekponkq (eu-west-1).
- Vercel project ID: prj_CFvlTmpY3uU1B2Xgv8b87x6uF2Xg.
- Vercel team ID: team_zCQ3KOCDNRpKwkPqCF4HzsXd.
- Preview environment previously had a missing SUPABASE_SERVICE_ROLE_KEY blocker for the general products API. That is a separate route requirement; screenshot analysis itself uses the public Supabase URL/publishable key plus cookie auth.
- Check Preview GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Never expose secrets in chat or source.
- Configured model defaults to GEMINI_MODEL or gemini-3.8-flash. Verify that model identifier is valid for the Gemini API and supports image input before relying on it.
- Previous dependency list included playwright-core and @sparticuz/chromium. They may now be unused, but do not remove from package.json/lockfile until imports and build impact are checked.

## 4. Next actions (resume in this order)

1. Inspect latest Vercel Preview deployment for branch feature/admin-foundation; wait for READY or ERROR.
2. If build fails, inspect build events/logs and fix only this Preview branch. Do not touch Production.
3. If build is READY, check the Preview URL and authenticated admin flow.
4. Test one small non-sensitive screenshot upload; verify Gemini response, warning/error paths, and that uploaded screenshots are not persisted.
5. Check phone/tablet preview layout and accessibility of reorder/remove controls.
6. Verify Gemini model identifier and API response structure; improve error handling if needed.
7. Search the repository for Playwright/chromium references. Remove unused dependencies from package.json and lockfile only if safe.
8. Update this report and PROJECT_STATUS.md with actual build/test outcomes.
9. Continue broader product admin work only after screenshot workflow is verified.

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
