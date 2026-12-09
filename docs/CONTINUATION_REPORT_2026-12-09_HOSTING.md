# Continuation report — 9 December 2026

## Purpose
This is the hand-off point for the next conversation. Resume from this document and the current branch state; do not ask the user to repeat the decisions below.

## Repository and safety boundaries
- Repository: `madstoreuk/InstaBot`
- Working branch: `feature/admin-foundation`
- GitHub remains source control.
- Supabase remains the current database candidate.
- Current Vercel use is development/Preview; the live hosting choice is still open.
- Do not touch Production, migrate the app, create provider accounts, purchase a domain, enable paid plans or incur charges without explicit user approval.
- No TinyFish.
- Do not rename technical resources until the user chooses the replacement project name.
- The shop is a Ukrainian commercial business operated by a Ukrainian sole proprietor (ФОП); sourcing, supply, resale, business operations and taxes are in Ukraine. The developer lives in the UK and helps the family for free. Do not describe the shop as a UK business.

## Hosting discussion — clarified user requirement
The user wants the live application hosted for free if possible. If a paid plan becomes necessary, the relevant fallback comparison is:
- Netlify Personal: approximately $9/month.
- Cloudflare Workers Paid: from $5/month.
These are fallback prices, not a decision to pay now. The user did **not** say to choose a paid plan immediately.

### Two free candidates
1. **Netlify Free — recommended first test.**
   - $0/month, 300 credits/month, hard limit (no automatic overage); supports Next.js SSR/functions and custom domains/SSL.
   - Netlify has confirmed commercial use is allowed on Free provided the hosting service itself is not resold.
   - For this small internal admin, the usage pattern sounds relatively light after initial catalogue entry: an initial bulk entry of the products already on hand, then usually only occasional additions (potentially one or two products at a time). The actual number of initial products is not yet known.
   - 300 credits are not 300 products or 300 requests. Credits are consumed by a combination of deployments/builds, bandwidth, requests and server compute. The initial catalogue entry must be measured because parser/API activity may consume server resources.
   - The fact that products are added infrequently suggests Netlify Free may be enough, but do not promise this before measurement. The user should not have to pay just because of hypothetical high usage.

2. **Cloudflare Workers Free — second candidate / technical alternative.**
   - Free Workers include generous request allowance but strict CPU/memory/runtime constraints.
   - Next.js can run through Cloudflare's adapter path (OpenNext; Cloudflare also recommends vinext, which needs compatibility validation).
   - This app is Next.js 15.5.9. Cloudflare may require more adaptation/testing than Netlify, especially for auth, server routes and the browser/parser dependencies.
   - Do not describe Cloudflare as a worse or inferior product simply because it is cheaper. The decision is based on compatibility and operational complexity, not price.
   - Confirm current commercial/business-critical terms before selecting it for the live Ukrainian shop.

### Current recommendation
**Try Netlify Free first, and keep Cloudflare Workers Free as the alternative.** This is a practical risk-based recommendation, not a claim that Cloudflare is technically incapable. Netlify's Next.js deployment path appears more straightforward for the current application; the light ongoing usage pattern makes 300 credits plausibly sufficient. Measure rather than guess.

If Netlify Free proves insufficient:
- Compare Netlify Personal (~$9/month) with Cloudflare Workers Paid (from $5/month).
- Do not compare the headline prices as if they were identical products: Cloudflare may require Next.js compatibility work and a separate browser runtime; verify the total architecture and terms before deciding.
- The user's willingness to consider $5/month is a ceiling/possible fallback, not authorisation to subscribe.

## What 300 Netlify credits mean for this shop
- Credits are a shared monthly usage budget, not a product allowance.
- The first import/population of the existing catalogue may create a temporary usage spike.
- After that, adding one or two products occasionally is expected to be low volume.
- Supplier parsing, AI calls and browser execution may have separate costs/limits depending on where each component runs; do not assume they are all included in Netlify credits.
- Need measure at least: baseline admin use, initial catalogue entry (actual product count and parser calls), subsequent occasional product additions, deployment frequency, server function compute, bandwidth and image/storage traffic.
- Netlify Free has a hard monthly cap; exhaustion can suspend service until reset/upgrade. This is the main operational risk for a live shop.
- A safe test must be done on a separate branch/test deployment, not Production.

## Application compatibility facts
- Current package stack verified earlier: Next.js 15.5.9, React 19.1.2, Supabase JS 2.57.4, Supabase SSR 0.6.1, `playwright-core` and `@sparticuz/chromium`.
- Declared browser dependencies do not prove Chromium successfully launches in any hosting runtime.
- Browser automation should be treated as separable from the main Next.js admin host.
- Temu access is not authorised. No scraping until written permission; no CAPTCHA/anti-bot bypass. Cloudflare Browser Run traffic is identified as bot traffic and must not be treated as a disguise/bypass.
- Existing Temu plan: use manager-provided/seller-provided materials and Gemini analysis unless/until written permission for automated page access is obtained.

## Next work — exact continuation point
1. Inspect current branch/repository tree and map Next.js routes, API routes, auth/session refresh, Supabase access, uploads/images, env variables and Vercel-specific APIs.
2. Review current Netlify Next.js adapter/runtime requirements and function bundle/runtime constraints. Pay particular attention to `@sparticuz/chromium` and `playwright-core`; consider moving browser execution to a separate service.
3. Produce a compatibility checklist; no deployment yet.
4. If compatibility looks sound, ask for approval before creating/connecting a separate Netlify test project. Do not use Production.
5. Run the real usage test using the initial catalogue population and ordinary later admin usage. Record credit consumption and whether the 300-credit allowance is enough.
6. Compare Cloudflare Workers Free on the same application scope. If needed, compare paid fallback total costs only after compatibility testing.
7. Update this report and `PROJECT_STATUS.md` with verified test results and exact commits.

## No actions falsely implied
As of this report: no Netlify/Cloudflare account or app was created; no migration/deployment to either provider was performed; no paid subscription was started; no domain was bought; no Production resource was touched. Hosting remains an investigation.
