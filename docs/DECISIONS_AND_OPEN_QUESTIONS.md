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
- Saving/editing a product must never publish the public Instagram Shop.

## Change log

### 2026-12-03
- Initial architecture and research records created.
- Instagram-native Shopping identified as a feature to investigate, not a guaranteed capability.
- OLX Ukraine Partner API identified as a potential integration, pending account-type and app-approval checks.
- User explicitly requested that Instagram Shop remain completely invisible to customers at first; added an unpublished-by-default rollout rule.
