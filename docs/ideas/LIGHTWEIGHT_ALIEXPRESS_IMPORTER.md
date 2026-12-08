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

## New user clarification: UK English AI-generated overview

The user has found that the **UK English version of AliExpress** can display a separate on-page section described as an AI-generated overview/summary. This section may already summarize useful product information, such as features, specifications and measurements. The user specifically reports that this section appears on the UK English site and was not visible in the same way on the UK site viewed in Russian.

This is a key refinement of the importer idea. The preferred lightweight experiment should first try to extract/read this existing AliExpress-generated overview rather than independently reconstructing every detail from the entire product page.

Possible approach:
1. Open the supplied product URL in the UK English locale (not the Russian-language version).
2. Inspect the rendered page and locate the AliExpress AI-generated overview section, if present.
3. Try to obtain its text from the page's rendered/accessible content. If ordinary page text is unavailable or incomplete, consider a screenshot of the relevant rendered page area and visual reading/OCR.
4. Pass the overview text (and optionally other clearly labelled page content) to AI only to classify and distribute the facts into the agreed product-card fields, such as description, characteristics and size/measurement details.
5. Show the extracted draft for administrator review; never publish or save silently.

The page overview may not appear for every product, account, locale or session. This must be tested against real product links before relying on it. Do not assume that a screenshot is always necessary: use accessible page text when available and visual reading as a fallback/alternative.

## Possible lightweight extraction approach — proposal to investigate

1. Accept a full AliExpress product URL or numeric product ID.
2. Request the canonical product page using the UK English locale where possible.
3. First inspect ordinary page metadata, structured data (for example JSON-LD), embedded product state and rendered page text.
4. Specifically look for the UK English AliExpress AI-generated overview described above.
5. If the overview is not accessible as text, investigate a lightweight rendered-page/screenshot reading approach.
6. Normalize only facts actually found into a draft form.
7. Show which fields were found and which were not. Never silently fill missing facts with guesses.
8. Let the administrator review/edit the draft and save it manually.

This is a best-effort approach, not a promise that every AliExpress page can be parsed. Product pages are dynamic and AliExpress can change its HTML, embedded state, locale behaviour, endpoints, AI overview availability or anti-automation controls. A simple server-side fetch may retrieve only part of the page or be blocked. Full browser automation/proxies would add complexity and may introduce costs, so they are not the default plan.

## Measurements and unit conversion

AliExpress product information may show measurements in inches on the UK English page. When a measurement is clearly identified as a length, convert it to centimetres for the admin product information (1 inch = 2.54 cm). Keep the original value/unit available for checking where practical. Do not convert numbers whose meaning or unit is unclear, and do not change size labels (for example S/M/L) into measurements.

## Candidate fields to collect

- Product title.
- Main product images and, where accessible, other product images.
- Product description and description images, where accessible.
- AliExpress AI-generated overview text, if present on the UK English page.
- General specifications / characteristics.
- Measurements and size details, with safe inch-to-centimetre conversion.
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
- AI may classify, summarize or reformat extracted facts, but must not invent missing product claims, materials, measurements or specifications.

## Known test case

The user supplied an AliExpress product link whose product ID is 1005012340340572:

https://www.aliexpress.com/item/1005012340340572.html

The AliExpress page could not be opened by the available web reader during the 8 December 2026 discussion. Therefore the product title, images, specifications, variants and prices have **not** been verified. This URL can be used as a future test case if the user still has access to the product page.

## Open questions for a later design session

1. Which fields are genuinely useful on the first import attempt?
2. Can the UK English AI-generated overview be extracted as page text, or will rendered-page visual reading be needed?
3. Does the overview appear consistently across products and sessions?
4. Should the importer retrieve all product images or only a small initial selection?
5. How should option combinations and per-variant supplier prices be displayed for review?
6. Can the first-party page data be read reliably without a headless browser, paid proxy or paid API?
7. What fallback is clearest when AliExpress blocks the request or does not expose SKU details?

## Separation from MadStore

MadStore 2.0 has a separate product-import implementation that can be inspected as a technical reference if needed. Do not change MadStore's repository, Supabase, Vercel, Make scenario, credentials or production resources. Do not assume MadStore's UK/GBP rules or product model apply to InstaBot. Any future code must be independently implemented and configured in the InstaBot project.
