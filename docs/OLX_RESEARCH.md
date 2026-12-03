# OLX Ukraine — research and integration assessment

Status: research required; no OLX integration approved or implemented.  
Date: 3 December 2026.  
This is a separate future workstream from the initial Instagram bot. Do not let it delay the first Instagram release.

## 1. Why investigate

A family member (the user's aunt) already sells through OLX Ukraine. The current seller workflow is reportedly inconvenient. We want to find out whether a simple management interface could make listing and buyer-message handling easier, while retaining her existing OLX account and audience.

Do not assume that buyers should be moved off OLX. OLX can remain its own sales channel.

## 2. What official documentation confirms

OLX Ukraine has an official **OLX Partner API**:
- Official docs: https://developer.olx.ua/docs
- API reference: https://developer.olx.ua/api-reference
- Developer Portal: https://developer.olx.ua/

The official documentation describes API support for publishing/managing adverts and communicating with OLX users through OLX's internal messaging system.

Access requirements described by OLX:
1. A partner registers in the Developer Portal and provides partner/company and contact details.
2. An application is registered with its purpose, website and HTTPS redirect URI.
3. OLX reviews the application; it can become active or be declined.
4. Once approved, the app receives a client ID and client secret.
5. The seller/user connects their own OLX account through OAuth authorization. The app then acts on behalf of that user, within granted scopes.

Important distinction from OLX terminology:
- **Partner** = the organisation/person responsible for the integration and its terms.
- **Application / Client** = our software registered in the Developer Portal.
- **User / seller / lister** = the aunt's OLX account that authorizes our application.
- In the API docs, “Client” does not mean the end customer or necessarily a business seller account.

The docs describe user-context OAuth for account actions such as managing adverts and messages. Client-credentials access is for reference/configuration data and cannot itself publish adverts.

## 3. Critical unanswered question: aunt's account type

We must establish whether the aunt uses:
- a private/personal OLX account; or
- a business/company account or OLX business profile/package.

**Do not assume a business account is required.** The public Partner API documentation describes authorization of an OLX seller/user account and does not clearly state that only business seller accounts can connect. However, API approval, account status, category restrictions, commercial terms or OLX-specific eligibility may affect the actual use case.

Before implementation, verify directly with OLX:
- Can a private/personal Ukrainian seller account authorize an approved Partner API app?
- Are there differences in available API operations between private and business accounts?
- Does the account need a paid OLX business package or other seller status?
- Can the aunt's existing adverts be read/managed after OAuth consent?
- Are the relevant toy/product categories open to API posting?
- Are there posting limits, paid listing rules or other fees unaffected by API access?

Do not ask the aunt to change account type or buy a package until these points are confirmed.

## 4. Proposed small first use case

If OLX approves access and the account is eligible, investigate a minimal panel for the aunt:
- Connect her existing OLX account via OAuth.
- View her own adverts and their statuses.
- Create/edit an advert using required OLX category attributes.
- Upload/select advert photos if supported by the API flow.
- View and reply to buyer messages.
- Keep OLX price and text independent from Instagram product content.
- Avoid accidental duplicate adverts and clearly show API errors.

No automatic cross-posting from Instagram in the first version. First prove that managing the aunt's existing OLX account through the API is permitted and useful.

## 5. Suggested validation sequence

1. Ask the aunt which account type/package she currently has and whether she has active adverts.
2. Record the account type and the categories in which she sells.
3. Read the current OLX Partner API access, OAuth, adverts, images and messaging documentation.
4. Contact OLX Developer Portal/support with the account-type questions above.
5. Register an application only after the partner requirements and approval path are understood.
6. Connect the aunt's account only with her explicit consent.
7. Test with one low-risk listing/account workflow before considering broader integration.

## 6. Risks and boundaries

- API access is not guaranteed; app approval is required.
- API credentials and OAuth tokens are secrets and must remain server-side.
- Each OLX country/site uses its own credentials; this workstream is specifically for olx.ua.
- The API cannot manage arbitrary sellers' adverts; the seller must authorize the app.
- API availability does not mean listing fees, category rules or commercial restrictions disappear.
- Do not scrape OLX pages or automate the consumer website as a substitute for an official API without a separate compliance review.
- Do not connect the aunt's account, create listings, change adverts or send messages without her informed approval.

## 7. Sources

- OLX API introduction: https://developer.olx.ua/docs
- Getting API access and app approval: https://developer.olx.ua/docs/getting-access-to-api
- Partner, Application and User definitions: https://developer.olx.ua/docs/partner-application-user
- API reference and OAuth details: https://developer.olx.ua/api-reference
- OLX FAQ (countries, account authorization, categories and limits): https://developer.olx.ua/docs/faq

Re-check official documentation before implementation because API terms, endpoints and approval requirements can change.
