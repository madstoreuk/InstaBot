

## 9. Website for the Ukrainian Instagram shop — new proposal, not approved

The user asked whether it makes sense to build a website and whether MadStore 2.0 could be used as a template. This is an open strategic question; it does **not** reverse the existing decision that a separate public webshop is not a default requirement.

### What the current research changes

- Meta's general Commerce eligibility guidance says product listings must be available for direct purchase from the seller's website, and that Meta may require a single non-shortened domain and domain verification: https://www.facebook.com/business/help/2347002662267537
- Meta's current shopping setup guide includes business eligibility, Commerce Manager/catalogue setup, Shop creation, checkout setup and domain verification: https://www.facebook.com/business/goals/enable-shopping-on-meta-technologies
- Meta's developer onboarding documentation distinguishes offsite Shops, where checkout redirects to the seller's website, from onsite Shops: https://developers.facebook.com/docs/facebook-business-extension/fbe/get-started/commerce-onboarding
- These are general requirements and flows. They do **not** establish that creating a website will make a Ukrainian commerce account eligible for every Shop feature. Ukraine's account/country limitations and the exact available purchase destination still need to be confirmed in the actual Commerce account.
- A small website may therefore be useful as an independent product catalogue/order destination and may be needed for Meta commerce eligibility, but building it is not a guarantee of native Instagram Shop cards or approval.

### MadStore reuse assessment — based on repository inspection

The MadStore 2.0 repository currently contains a Next.js/React + TypeScript application, Supabase integration, a customer-facing product listing, admin sections, product editing/import flow, reusable UI components and checkout-related code.

Potentially reusable as **technical reference or selected neutral components**:
- Next.js/React/TypeScript project structure and responsive layout patterns.
- Generic UI components and form patterns.
- Product-card and product-detail presentation patterns, after redesigning for the Ukrainian shop.
- General Supabase query/server-client patterns, only after security and schema review.
- Lessons from product import/editor UX.

Not suitable for blind copying:
- MadStore's UK-specific GBP pricing, multiplier and sale logic.
- Its product, customer, order, address, delivery and checkout assumptions.
- UK-specific copy, legal/compliance assumptions, currencies and fulfilment.
- Its existing Supabase database, credentials, production project, Vercel project or deployment.
- Any code that assumes MadStore's business workflow is the same as InstaBot's.

MadStore must remain untouched. Any reuse would happen only by independently selecting or adapting generic patterns into the separate InstaBot repository, after an explicit scope decision. Do not connect the two projects to the same database or production resources.

### Possible website scope — proposal only

If the user decides to have a website, start with the smallest useful Ukrainian-language, mobile-first site:
1. Public product catalogue and individual product pages with stable URLs.
2. Accurate price, variants, availability, delivery, payment, returns and contact information.
3. A clear order/contact action matching the shop's actual manual-payment workflow at first.
4. A basic way for the manager to keep product information and availability current, preferably reusing the same product data as the Instagram/Direct automation rather than entering it twice.
5. Domain ownership and verification capability if required by Meta.

Do not add online card payments, shipping integrations, customer accounts, complex promotions, SEO tooling or a large e-commerce feature set unless the user approves them and the real workflow needs them.

### Architecture question to resolve before building

If a website is approved, decide whether it is:
- **A minimal public catalogue** that supports product information and Meta domain requirements while orders remain in Instagram Direct/manual workflow; or
- **A full independent webshop** with cart, checkout and order management.

The first option is the smaller proposal and is more consistent with the currently approved manual-payment/Instagram-first direction. The second is a larger business decision and should not be assumed.

### Current status

- Website: **Open question / assistant proposal**, not approved.
- Using MadStore as a template: **To investigate / selective technical reference only**, not approved as a code copy or shared project.
- No MadStore files, settings, databases or deployments were changed as part of this discussion.
