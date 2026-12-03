# InstaBot — decisions and open questions

Status: living project record.  
Last updated: 3 December 2026.

## Confirmed direction

- The project is **InstaBot**, separate from MadStore.
- The existing Instagram business account and its existing content remain in use.
- Customer-facing communication is Ukrainian, friendly and concise.
- The first product goal is Instagram comment-to-Direct automation plus a simple mobile manager panel.
- The manager manually controls availability: В наявності, Уточнити наявність, Немає в наявності.
- No automatic stock decrement, discounts or promotions.
- Unusual questions and requests for extra photos/video/measurements go to a human manager.
- The manager can pause automation during a human takeover and resume it afterwards.
- Instagram-native Shopping/catalogue is the preferred option to investigate, subject to Meta country/account eligibility.
- **Initial public visibility is explicitly disabled:** do not publish an Instagram Shop, expose a Shop tab/button or enable product tags during initial development. Keep all Shop-facing features hidden until the owner explicitly approves launch.
- Product catalogue preparation and comment-to-Direct automation can be developed independently of public Shop publication.
- **Payments are manual at first; provider and method are undecided.** The manager is expected to send payment details to the customer. Provide a convenient admin setting to maintain/edit those details and a simple way to copy/send them in Direct. No payment gateway/card checkout in the first version. The manager confirms payment manually; the bot must not infer that sending details means the order is paid.
- A separate public webshop is not a default requirement.
- Telegram admin is not required for the first version.
- OLX Ukraine is a separate research track, not a dependency for the Instagram release.
- Keep the architecture simple; avoid speculative features and unnecessary services.

## To investigate — Instagram / Meta

- Which country is set for the actual Commerce account? Do not infer it from the user's physical location.
- Which Instagram account and Facebook Page are connected to the business portfolio?
- What does Commerce Manager show for this exact account's eligibility and available features?
- Is Instagram Shopping available for this commerce account, and are product tagging, Shop surfaces and checkout available?
- If eligible, can the catalogue and Shop be prepared/reviewed while the Shop remains unpublished and invisible?
- Confirm whether any review/submission step itself creates public visibility. Do not submit or publish without explicit approval.
- What purchase destination is offered: website, Direct or another supported checkout path?
- Which official permissions and Meta app review steps are required for comment webhooks, private replies and messaging?
- What happens for users whose message-request settings prevent delivery? Confirm actual API error/delivery behavior and design a compliant public fallback.
- Which account permissions and Meta app review steps are needed before production?

## To investigate — payments

- Which payment methods and currencies will the shop actually use?
- What exact payment details and customer-facing instructions should be stored in admin settings?
- Should the manager send instructions manually, or use a one-tap prepared message from the conversation screen?
- What manual order statuses are needed to distinguish awaiting payment, payment confirmed and fulfilment? Do not implement additional states until the order workflow is specified.

## To investigate — OLX Ukraine

See OLX_RESEARCH.md. In particular:
- Is the aunt's account personal/private or business?
- Can that exact account authorize an approved Partner API application?
- Does account type affect API permissions, categories, fees or listing operations?
- What approval and partner details does OLX require from the integration owner?

## Architecture guardrails

- One application and one database for the first Instagram use case.
- Use official APIs; no privacy bypasses, scraping or fake delivery claims.
- No public storefront unless later approved as a response to a proven limitation.
- No Telegram admin unless a real workflow need appears.
- Keep OLX credentials and data separate from Instagram credentials and permissions.
- Never put API secrets or tokens in GitHub.
- Suggestions are not approved requirements until explicitly accepted.
- Payment provider integration is not approved for the first version; payment instructions are manager-maintained and payment confirmation is manual.
- Saving/editing a product must never publish the public Instagram Shop.

## Change log

### 2026-12-03
- Initial architecture and research records created.
- Instagram-native Shopping identified as a feature to investigate, not a guaranteed capability.
- OLX Ukraine Partner API identified as a potential integration, pending account-type and app-approval checks.
- User explicitly requested that Instagram Shop remain completely invisible to customers at first; added an unpublished-by-default rollout rule.
- User clarified that payment method is undecided and likely handled by the manager sending payment details; documented manual payment instructions managed through admin, with manual payment confirmation and no initial payment gateway.
