# Future idea: lightweight AliExpress product importer

**Date:** 8 December 2026  
**Status:** User idea / future option. Not approved for implementation yet.  
**Priority:** Later, after the basic manual product-card workflow is usable.

## User's goal

Make adding products to the InstaBot admin more convenient without paying for a commercial scraper or spending excessive time maintaining a complicated scraping service.

The administrator would paste one AliExpress product URL. The system would try to collect the useful product information and prefill an internal product form. The administrator reviews and corrects the result before saving.

## Current decision

- For the first usable Products workflow, allow products to be entered manually.
- Do not block product management on an AliExpress parser.
- Do not subscribe to or depend on paid Scrape.ly or another paid scraping service for this first stage.
- Revisit a small self-written importer later, once the manual product form and actual fields are settled.
- No parser code, external scraping service, Make scenario, database change or deployment is authorised by this idea note.

## Possible lightweight extraction approach — proposal to investigate

1. Accept a full AliExpress product URL or numeric product ID.
2. Fetch the canonical product page from the server, removing tracking parameters where safe.
3. First inspect ordinary page metadata and structured data (for example JSON-LD).
4. If the page contains embedded product state in its HTML, attempt to read the relevant fields from that state.
5. Normalize any fields found into a draft form.
6. Show which fields were found and which were not. Never silently fill missing facts with guesses.
7. Let the administrator review/edit the draft and save it manually.

This is a best-effort approach, not a promise that every AliExpress page can be parsed. Product pages are dynamic and AliExpress can change its HTML, embedded state, endpoints, locale behaviour or anti-automation controls. A simple server-side fetch may retrieve only part of the page or be blocked. Full browser automation/proxies would add complexity and may introduce costs, so they are not the default plan.

## Candidate fields to collect

- Product title.
- Main product images and, where accessible, other product images.
- Product description and description images, where accessible.
- General specifications / characteristics.
- Option groups actually present on the page (do not hard-code only Color and Size).
- Actual supplier SKU combinations, if the page exposes them.
- Supplier price for each actual combination, if reliably available.
- Supplier availability/stock as source information only, never as the shop's physical stock.
- Product URL and source product ID.

## Data integrity rules

- Do not invent option values or combinations by taking a cross-product of independent option lists.
- Do not treat a teaser/minimum price as the price of every variant.
- If variant-specific prices are missing or ambiguous, leave them for manual review.
- Imported supplier availability must never overwrite the administrator's physical or expected shop stock.
- Supplier/source information remains separate from the administrator's manually entered UAH selling price.
- Preserve the original supplier link.
- If extraction fails, the manual form must still work normally.

## Known test case

The user supplied an AliExpress product link whose product ID is 1005012340340572:

https://www.aliexpress.com/item/1005012340340572.html

The AliExpress page could not be opened by the available web reader during the 8 December 2026 discussion. Therefore the product title, images, specifications, variants and prices have **not** been verified. This URL can be used as a future test case if the user still has access to the product page.

## Open questions for a later design session

1. Which fields are genuinely useful on the first import attempt?
2. Should the importer retrieve all product images or only a small initial selection?
3. How should option combinations and per-variant supplier prices be displayed for review?
4. Which country/locale should be requested when reading supplier prices and delivery information?
5. Can the first-party page data be read reliably without a headless browser, paid proxy or paid API?
6. What fallback is clearest when AliExpress blocks the request or does not expose SKU details?

## Separation from MadStore

MadStore 2.0 has a separate product-import implementation that can be inspected as a technical reference if needed. Do not change MadStore's repository, Supabase, Vercel, Make scenario, credentials or production resources. Do not assume MadStore's UK/GBP rules or product model apply to InstaBot. Any future code must be independently implemented and configured in the InstaBot project.
