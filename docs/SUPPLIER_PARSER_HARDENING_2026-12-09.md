# Supplier parser hardening — 9 December 2026

## Changes committed to `feature/admin-foundation`

The latest implementation review found that the first browser-parser draft needed tighter outbound-network restrictions and a more predictable execution budget.

### Browser/network safeguards
- Accept only HTTPS AliExpress URLs on the explicit AliExpress host allowlist.
- Reject URL credentials and non-standard ports.
- Intercept browser requests and allow only HTTPS requests to AliExpress hosts and the AliExpress image CDN domain `alicdn.com`.
- This blocks browser redirects and embedded requests to arbitrary external/private hosts; if the page requires a blocked host, parsing may return incomplete content rather than weakening the allowlist.
- No CAPTCHA, login, bot-protection or other access-control bypass is attempted.

### Runtime budget
- Reduced navigation timeout to 15 seconds.
- Reduced scroll sampling to at most 12 steps, with shorter waits and a smaller screenshot set.
- Reduced captured text to 36,000 characters.
- Reduced Gemini request timeout to 22 seconds.
- Close Chromium before waiting for Gemini, releasing browser memory/resources earlier.
- The API route remains Node.js with a 60-second maximum duration.

These limits reduce the risk of exhausting the function budget but do not prove every page will finish within 60 seconds. Runtime behaviour still needs a real authenticated Preview request.

### API request handling
- Malformed JSON and invalid/missing URL payloads now return HTTP 400.
- Gemini upstream failures return HTTP 502.
- Timeout/abort errors return HTTP 504.
- Existing Supabase user authentication remains required; it was not loosened.

## Commits
- `d8667930b4c65dca7ae70fd2ba5e730f82da20b2` — browser network allowlist and runtime-budget hardening.
- `745db070f5253bb5ed7c5d92ef1dc659032f18e4` — parser API validation and upstream error statuses.
- This documentation is a separate follow-up commit.

## Verification boundary
- The latest hardening commit `dbf9badbe4f83c1ecaff71a6fd468c543791ad87` was verified in Vercel Preview and reached **READY**.
- Preview URL: https://instabot-jcsv6ekr9-mad-project.vercel.app
- Build completed in 32 seconds; Next.js compilation, lint/type validation and static page generation succeeded, and `/api/products/parse` was included.
- A non-fatal warning about missing SWC dependencies in the lockfile remains.
- A successful build does not prove that Playwright launches, AliExpress is readable, Gemini credentials are configured, or AI Review/Overview content is captured.
- A real product URL and authenticated admin session are still needed for the end-to-end runtime test.
- No Supabase changes, Production deployment, Production environment changes or MadStore changes were made.
