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
- The manager can pause automation while handling a conversation and resume it afterwards.
- Instagram-native Shopping/catalogue is a preferred option to investigate, subject to Meta country/account eligibility.
- A separate public webshop is not a default requirement.
- Telegram admin is not required for the first version.
- OLX Ukraine is a separate research track, not a dependency for the Instagram release.
- Keep the architecture simple; avoid speculative features and unnecessary services.

## To investigate — Instagram / Meta

- Which Instagram account and Facebook Page are connected to the business?
- Is the Instagram account eligible for Commerce Manager / Instagram Shopping in its actual country and business setup?
- Which Shopping surfaces are available: shop/catalogue, product tagging, product detail pages, checkout destination?
- Is in-app checkout available, or does the purchase flow send the customer elsewhere / to Direct?
- Which official permissions and Meta app review steps are required for comment webhooks, private replies and messaging?
- What happens for users whose message-request settings prevent delivery? Confirm actual API error/delivery behavior and design a compliant public fallback.
- Which account permissions and Meta app review steps are needed before production?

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

## Change log

### 2026-12-03
- Initial architecture and research records created.
- Instagram-native Shopping identified as a feature to investigate, not a guaranteed capability.
- OLX Ukraine Partner API identified as a potential integration, pending account-type and app-approval checks.
