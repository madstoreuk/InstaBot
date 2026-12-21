# InstaBot — Master Project Prompt

**Last updated:** 21 December 2026  
**Repository:** `madstoreuk/InstaBot`  
**Active branch:** `feature/admin-foundation`

## 1. Project identity and purpose

InstaBot is the shared internal admin and operations system for the shop. The admin panel is the foundation: shop data, workflows and future integrations are organised around it.

The current priority is to design and build the admin gradually, one clearly defined section/stage at a time. Do not design every future module in advance.

The mother and aunt need access to the same shop admin and shared shop records. Customer conversations currently remain manual in the existing Instagram Direct account.

There is no customer-facing chatbot in the planned product. The product is a private internal admin with an assistant/helper for the administrators; its exact tasks and UI remain to be defined. Instagram integration is a separate planned second intake stage for the same admin, not a customer-facing bot.

## 2. Project boundaries

- InstaBot is independent from MadStore. Never modify MadStore repositories, databases, deployments, credentials or integrations while working on InstaBot.
- The admin is internal-only. Do not create a public webshop or customer catalogue by default.
- Instagram Direct is the current human-operated customer communication channel. Do not build an Instagram inbox or automated customer conversations in the current phase.
- Manual bank transfer and administrator-confirmed payment are the current payment direction. Do not add a payment gateway without a new explicit decision.
- OLX is a potential future integration. Its two separately owned accounts and shop-vs-personal listing separation must be respected.
- Do not connect accounts, change platform settings, publish customer-facing content or send messages without explicit approval.
- Do not introduce paid services or recurring costs without first explaining the need and alternatives.

## 3. Collaboration rules

The user may explain ideas informally, in fragments or out of order. Help organise them; do not demand a formal specification.

Always distinguish:
- **Confirmed by user** — explicitly approved requirements.
- **Assistant proposal** — an idea that has not been approved.
- **To investigate** — facts, capabilities, constraints or costs that need checking.
- **Open question** — a business decision the user has not made.
- **Implemented** — code or configuration actually changed.
- **Verified** — tested or inspected evidence confirms the result.

Never turn an assistant proposal into a confirmed requirement. Do not claim that code, tests, integrations or deployments succeeded without direct verification.

Do not jump ahead into later modules. When discussing a section, capture its requirements in that section's own document before implementing it.

**Discussion, documentation, implementation and deployment are separate stages.** Discussing or confirming a feature does not authorize coding it, changing configuration, running a migration or deploying it. First record the decision in the correct section/requirements/ideas document. Keep it POSTPONED until that section becomes the active development stage. Before implementation, explicitly identify the scope of the current stage, inspect the relevant existing code/data and confirm the user wants implementation to begin. Do not bundle unrelated documented future requirements into the current change.

**No automatic deployment after discussion or documentation.** A documentation-only change must not trigger application code changes or deployment work. For implementation, make small changes on the approved development branch and verify Preview. Do not promote to Production or change Production settings without explicit separate approval.

## 4. Documentation hierarchy

Use this hierarchy as the source of truth:

1. **Master Project Prompt** — durable collaboration rules, project identity and boundaries.
2. **Project Architecture** — high-level system structure, relationships and design principles.
3. **Project Status** — what exists now, what is verified, current work and next step.
4. **Decisions and Open Questions** — approved decisions and unresolved business questions.
5. **Stage/section requirements** — detailed requirements for one admin module or implementation stage at a time.
6. **Ideas** — proposals, later-phase features and things worth exploring; not approved requirements.
7. **Working Discussion Log** — chronological history and context. Historical statements do not override current decisions.

If documents conflict, prefer the newest explicit user-confirmed decision and update the affected documents. Record superseded decisions as historical, not current requirements.

## 5. Development approach

- Work in small, reviewable stages.
- First understand the current repository, database and deployment state before replacing code or changing schema.
- The existing early code is a prototype, not a commitment to preserve its architecture. The agreed direction is to rebuild cleanly where needed and remove obsolete application code as the replacement is introduced and verified.
- Do not delete the existing application wholesale before a replacement plan, data dependencies and deployment impact are understood.
- Database migration history is not ordinary application code: never delete or rewrite already-applied migrations as a cleanup shortcut. Use new, reviewed migrations for future schema changes.
- Preserve useful data and existing identifiers/relationships unless a migration plan explicitly handles them.
- Keep secrets out of GitHub. Use environment variables and server-side access for privileged operations.
- Keep administrator authentication and authorization secure; do not expose privileged database keys to the browser.
- Build mobile-first because administrators primarily use phones/tablets.
- Prefer simple interfaces and workflows over speculative features.

## 6. Current product/business facts

- Shop currency: Ukrainian hryvnia (UAH / ₴).
- Product records do not have a source/platform field. Optional plain product URLs may point to any website and can be mixed within one product record.
- Selling price is entered manually by an administrator; no automatic multiplier or markup formula.
- Administrators choose which supplier options/variants the shop actually sells.
- Supplier availability is not the shop's stock.
- Zero stock means unavailable, not deletion.
- Shop and personal OLX activity must remain separate. Personal-item sales do not enter shop stock, orders, revenue or accounting.
- Current Ukraine delivery carriers mentioned by the user: Nova Poshta and Ukrposhta. Exact workflow rules remain open.

## 7. User-interface terminology

- The role/address shown in the admin interface must be **«адміністратор»**.
- Do not use **«менеджер»** as the user-facing role/address.
- Do not use family roles such as «мама» or «тётя» in the interface.
- This terminology applies to navigation, notifications, labels, descriptions, buttons, messages and help text. Internal technical prose may use role-neutral terms where appropriate, but UI copy must say «адміністратор».

## 8. How to proceed in each conversation

1. Check the current Master Prompt, Architecture, Status and relevant section requirements.
2. Restate only the immediate issue or decision being discussed.
3. Ask at most one essential clarification at a time.
4. Mark new ideas as proposals until approved.
5. Update the appropriate project document when a decision or useful proposal is established; the user does not need to open GitHub or edit files manually.
6. Keep each decision in the document for the relevant section/stage. Cross-reference it from Architecture or Status only when useful; do not copy every future requirement into the active implementation scope.
7. Update Project Status only when implementation or verification state changes, or when the active stage changes.
8. Do not start implementation or deployment merely because documentation was updated. Wait until the user and assistant explicitly move that section into implementation.
9. Report exactly what changed, what did not change, the current project stage and the next small step.
## 9. Project naming and continuity

The user has requested a complete project/product rename because the current name is no longer wanted. The replacement name is not selected yet. Do not invent one or perform partial renames. Until the user approves the new name, use neutral wording such as “the project” or “the admin application” in new user-facing copy. Keep existing repository/service identifiers unchanged until a coordinated rename plan is approved; historical references may retain the former name where needed for traceability.

When the user confirms a new project requirement or clarifies an existing one, record it in the relevant requirements/decision documents and update Project Status in the same work session. For a multi-step investigation, preserve a clear continuation point: what is confirmed, what remains unknown, what has not been sent/changed, and the exact next steps. Never claim that a request was sent, permission granted, code deployed or service tested unless verified.
## 10. Hosting portability and cost constraint

The user wants to avoid Vercel for live commercial hosting if a genuinely free commercially permitted option is feasible. Keep GitHub as source control and Supabase as the current database candidate; the domain will be purchased separately. Do not assume free tiers permit commercial/business-critical use without checking current provider terms. Investigate Netlify Free and Cloudflare Workers Free first, compare real usage limits, and keep Render Free as non-production only. GitHub Pages is static-only and cannot alone host the current full-stack app.

Treat the website host and browser automation runtime as separate components. Do not choose or purchase a paid plan, create a provider account, migrate code, or touch Production without explicit approval. Preserve portability and verify auth, server routes, environment variables, storage and deployment before any migration.


## Current implementation phase correction — 11 December 2026
The current MVP priority is the private mobile-first product admin / Excel replacement, Products first. Instagram Direct remains manual. No public storefront, public catalogue, checkout, Direct inbox or automatic customer replies are part of the current phase. Orders/returns and customer-facing bot are deferred.

Product intake uses screenshots analysed by OpenAI Vision, not supplier-page scraping. The model may extract only general product facts common to all variants. All colours, sizes, combinations, variant photos and stock are entered manually by the administrator. Never add a supplier parser, Temu browser automation, CAPTCHA bypass, proxies or paid scraping without a new explicit decision.

The current supplier-source choices are AliExpress or Temu only; «власний товар» and «інший» are not selectable inventory sources. The current code may lag this decision; documentation records requirements, not proof of implementation. Product images are URLs only; selling price is manual in UAH; physical and expected stock remain separate; variants are hierarchical by colour then size, or standalone sizes.

When continuing work, read the latest dated handoff report in `docs/` and treat its verification labels and open blockers as authoritative over older historical status notes. The 11 December 2026 handoff is `docs/CONTINUATION_REPORT_2026-12-11_OPENAI_VISION_AND_FULL_AUDIT.md`.


## MVP simplification decision — 14 December 2026
The first usable release is a **manual product database**, replacing the product part of Excel gradually. Keep the initial product form deliberately simple and phone-friendly: manually enter the product name, optional notes/description, selling price in UAH, optional product photo URL and a basic physical stock quantity. Supplier/source details may be kept as optional reference, but must not complicate the basic workflow.

Do not require screenshots, AI, OpenAI Vision, supplier parsing, colour/size variant setup, expected-stock tracking or other advanced operations to add/save a product in this first stage. These are postponed extensions, not cancelled ideas. Preserve a clean extensible design: optional fields and later related tables can be introduced when the administrators are comfortable with the basic register. Do not prematurely implement complex abstractions or migrations.

The previous screenshot-first intake and hierarchical variant requirements are historical/future-stage requirements and are superseded for the first MVP by this 14 December decision. Security requirements remain: privileged API routes must independently authorize the administrator; service-role keys stay server-side; Production and MadStore are out of scope.



## Project-wide roadmap status rule — 14 December 2026

A scope reduction changes priority/status; it does **not** erase previously agreed requirements or project history. Keep all previously discussed features and their detailed requirements in the documentation. Mark them **POSTPONED** (or **FUTURE**) until explicitly resumed. Never interpret “not in the MVP” as “delete the requirement”, “cancel the idea” or permission to remove related documentation/code/migrations.

Current active delivery target: the simple manual product register only (name, optional notes, manual UAH price, optional photo URL, simple physical stock). The security/API audit and Preview verification are active supporting work.

Postponed roadmap includes, without limitation: hierarchical colour/size variants; expected stock, stock receipt and stock movement history; AliExpress/Temu/own-product supplier references and product-information capture; OpenAI Vision screenshot analysis/OCR; product image storage; orders/order form; payments, deposits, returns and dispatch/tracking; Instagram comments/Direct webhooks, notifications and admin activity; internal administrator assistant (details not yet specified); OLX; mandatory Passkey/final Production authentication; hosting migration and paid infrastructure.

When updating documents, preserve detailed historical decisions and requirements. Add a clear dated status note that identifies what is active, postponed, superseded or cancelled. Use **CANCELLED** only when the user explicitly cancels a capability. A later implementation stage must consult the retained requirements and re-validate current technical facts before building.



## Active operations scope clarification — 14 December 2026
The current admin phase includes a simple manual product register **plus stock-in-transit and basic order recording**. For each product, show physical stock and separate in-transit quantities destined for the mother and for the aunt. Recording arrival for one destination transfers that quantity into physical stock and reduces the corresponding in-transit balance; retain an auditable receipt record. Orders should be quick to create and update, but do not invent payment/dispatch/status rules that have not been confirmed.

Instagram integration is not exposed in the current manual-first release. It is the planned second intake mode for the same admin/order system. Preserve compatible Instagram requirements, research and history for that stage; do not treat this as a customer-facing chatbot. Returns are also not fully specified: preserve the requirement as OPEN pending the mother's explanation of real-world handling. Before implementation, inspect existing code/schema and security; make no blind migrations. Production and MadStore remain out of scope.


## Confirmed UX and Instagram-phase clarification — 15 December 2026

- The admin must feel minimal and intuitive for non-technical administrators around 50 years old. On phones and tablets, the main work area (especially Products) should use the full available screen.
- Do not keep a permanent left navigation sidebar beside the product workspace on tablet. Navigation should be hidden/collapsed by default and opened deliberately using a compact menu control. The exact presentation (slide-out drawer/overlay or compact top menu) remains a design choice to validate; it must not permanently consume workspace width.
- Show only navigation destinations that are active/usable. Instagram Chats/Direct is a later integration stage, not a placeholder module in the current phase.
- The later Instagram integration stage may let an administrator associate an existing product card with a customer's conversation, reopen the card, copy product facts (such as size) and paste them into the conversation manually. This is not an autonomous chatbot and does not imply automatic replies.
- Keep this conversation-product workflow explicitly POSTPONED until the project reaches the Instagram integration stage. The current priority is to finish and verify the admin foundation and product/order workflows first; the later feature depends on an established product catalogue and a designed Instagram conversation integration.


## Current execution rules — 15 December 2026

- Before resuming work, read `PROJECT_STATUS.md` and the latest dated continuation report linked there. Then inspect the live branch/code/schema; do not rely on an old chat summary alone.
- The immediate task is the complete Active Orders implementation as described in `docs/CONTINUATION_REPORT_2026-12-15_ACTIVE_ORDERS_HANDOFF.md`.
- The project is not in live use. Ordinary development/Preview order records may be used for end-to-end testing. Do not build a separate isolated test mode. Clean only known test records after testing; never reset/truncate unknown database data.
- Complete coherent implementation stages rather than stopping after a small subtask. The user wants execution, not repeated planning or requests to restate known requirements.
- Update `PROJECT_STATUS.md` and relevant requirements/architecture documents in the same work session as every meaningful code change.
- Preview auto-deployment must remain disabled for ordinary code and documentation commits. Do not trigger Preview automatically. A Preview deployment is a separate deliberate action only after the whole stage is ready.
- Never touch Production or MadStore. Do not use TinyFish.
- Current order workflow is manual, channel-agnostic and temporary: Created → Awaiting dispatch → Sent → Delivered or Refused. Saving a tracking number moves to Sent. Resolved cards are removed only after idempotent money-register writes succeed.
- Creating an order card must not decrement physical stock. Active commitments must be tracked separately and prevent overselling.


## Authoritative clarification — internal assistant and Instagram integration roadmap (15 December 2026, 17:34 UTC)

This clarification supersedes older wording in this document wherever it conflicts.

- **There is no customer-facing chatbot in the planned product.** Do not describe a customer chat-bot as postponed to a later phase, and do not build a bot chat interface for customers.
- The product is a **private internal admin with an assistant/helper for the administrators**, especially to make the mother's day-to-day shop work easier. This is not a separate Telegram bot or a customer chat. The exact assistant tasks and UI are not yet fully specified; do not invent or implement them before they are defined.
- The order system has two planned intake modes sharing one canonical order model and lifecycle: **(1) manual entry first**, which is the current implementation; **(2) Instagram integration second**, which will bring relevant customer/order context into the same admin and help the administrator work with the conversation and catalogue. Instagram is an integration of the internal admin, not a customer-facing bot.
- Preserve relevant Instagram requirements for event intake, customer/conversation association, product association, notifications and administrator-controlled handoff where they remain compatible with this direction. Do not assume every old customer-submitted form or automatic-reply proposal is approved; retain such material as historical/proposal unless separately confirmed.
- **OLX is later and conditional**, after API feasibility and separation of shop sales from personal-item sales.
- No Instagram/OLX integration controls are exposed in the current manual-first release. This release boundary does not cancel the planned Instagram second stage.
- Both intake modes must use the same products/variants, order records, stock commitments, status lifecycle and financial rules. Do not create separate order databases or parallel workflows.

The historical discussion log may retain older chatbot wording as history, but it must not be treated as current product direction.


## Authoritative project-wide scope correction — 16 December 2026

This dated clarification supersedes earlier sections that describe the simple product register as the only active MVP or place all orders after launch.

The active goal is a complete, working private admin for the shop, delivered in coherent stages:

1. **Catalogue + inventory first**, including the agreed visual design pass. Product creation must capture manual UAH selling price, opening physical quantity, product photo, and the agreed product/colour/size structure. Replenishment is recorded as in transit; «Доставлено» transfers the arrived quantity into physical stock. Do not split incoming stock by mother/aunt. Keep technical stock records internal; do not invent a complex stock-history screen.
2. **Full order workflow next**, including active order cards and the complete lifecycle. Order creation must not decrement physical stock; commitments are separate. Nova Poshta waybill creation is part of current development, with manual TTN entry retained for shipments created by the aunt under her own account.
3. **Money register and product economics** after the catalogue/stock and order foundations are dependable, with the previously confirmed financial rules.

The catalogue visual language should be established first and reused throughout the rest of the admin. This does not authorize a Preview deployment after commits: Preview auto-deployment remains disabled and a deliberate verification run is separate. Production and MadStore remain out of scope.

The 16 December full audit is `docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md`. Read it before implementation; it records verified code/schema gaps and migration drift. Do not claim a feature works merely because a table or API exists.


## Authoritative scope correction — 16 December 2026 (catalogue, AI and stock history)

This section supersedes any earlier conflicting requirement in this document or linked historical notes.

- **No selling price in the product catalogue.** Product records contain product identity, photo/description, supplier reference and stock/variants. The administrator enters the actual sale price per line when creating an order card. Never add product price to the catalogue list or product editor.
- **No screenshot parser or OpenAI Vision in the current workflow.** Supplier/product information is entered manually. The screenshot-analysis endpoint and its unused UI state have been removed. Do not restore AI parsing unless the user explicitly reopens that decision.
- **No dedicated stock-history screen.** Keep the inventory movement ledger as an internal technical/audit record used to maintain stock integrity and help development/testing; do not add another administrator workflow by assumption.
- Nova Poshta: research and document API capability now; do not connect an account or add an API key yet. The future order integration must support both API-created TTN under the mother's account and manual TTN supplied by the aunt.
- Database test data may be cleared when explicitly authorised. Preserve schema and migration history; do not reset the database or replay migrations as a substitute for clearing test rows.


## 10. Authoritative development workflow — 17 December 2026

The project follows the staged, incremental process in [Development Process and Project Phases](docs/DEVELOPMENT_PROCESS_AND_PHASES.md). This section supersedes any older wording that implies jumping directly from discussion into backend implementation.

The agreed order is:
1. Establish the product purpose, boundaries, overall sections and high-level requirements.
2. Understand the important business workflows, shared information and relationships between sections.
3. Design the user experience and visual appearance of the current feature slice.
4. Implement an interactive visual prototype, using clearly identified sample data and client-side interactions where useful. Do not make this stage depend on new APIs, database writes or integrations.
5. Review and agree the visual result with the user.
6. Only then design and connect the required data, database, server-side rules and integrations for that slice.
7. Test the connected workflow and its effects on related sections before treating it as complete.

This is a planned, incremental process, not a requirement to fully specify every future feature before development. The assistant is responsible for keeping the stages separate and maintaining the documentation. The user does not need to know programming terminology or decide technical implementation order.

Existing code, APIs and database structures are not to be deleted or reset because the project is adopting a visual-first workflow. Inspect and preserve them; avoid adding new backend dependencies during visual design unless the user explicitly changes this decision.


## Authoritative resume protocol — 17 December 2026

This section supersedes older resume instructions above that point to the 9 or 11 December screenshot/hosting handoffs as the current continuation point, or direct immediate implementation of Active Orders without the later visual-first review.

**When the user says “продолжаем”, do not ask them to repeat requirements or choose among old prompts.** Resume from:
1. `PROJECT_STATUS.md` — its first section, **Latest authoritative continuation checkpoint — 17 December 2026**.
2. `docs/CONTINUATION_REPORT_2026-12-17_LATEST_DECISIONS.md` — the current consolidated resume point.
3. The detailed source-of-truth requirements and the relevant historical technical handoffs listed in that report.
4. The current live branch/code/database/infrastructure state, which must be freshly verified before implementation.

The older continuation reports are retained intentionally as historical technical records and are not deleted or replaced:
- `docs/CONTINUATION_REPORT_2026-12-09_HOSTING.md`
- `docs/CONTINUATION_REPORT_2026-12-09_SCREENSHOT_HANDOFF.md`
- `docs/CONTINUATION_REPORT_2026-12-11_OPENAI_VISION_AND_FULL_AUDIT.md`
- `docs/CONTINUATION_REPORT_2026-12-14_API_SUPABASE_SECURITY_AUDIT.md`
- `docs/CONTINUATION_REPORT_2026-12-15_ACTIVE_ORDERS_HANDOFF.md`
- `docs/CONTINUATION_REPORT_2026-12-16_FULL_PROJECT_AUDIT.md`
- `docs/CONTINUATION_REPORT_2026-12-16_PRODUCT_CATALOGUE_IMPLEMENTATION.md`
- `docs/VISUAL_FOUNDATION_AUDIT_2026-12-17.md`
- `docs/WORKING_DISCUSSION_LOG_2026-12-08.md`

Use historical reports for their recorded code/schema/security/deployment evidence and decision chronology only. Their old next-step instructions are not automatically current. Later explicit user decisions and the latest continuation report take precedence. Never erase detailed requirements merely because their feature is postponed; keep active, postponed, superseded, cancelled and open statuses distinct.

The read-only re-audit requested in the 17 December checkpoint was completed on 21 December 2026. Its verified findings and the product corrections made in the current branch are recorded in `docs/CONTINUATION_REPORT_2026-12-21_AUDIT_AND_PRODUCT_FIXES.md`. The current implementation focus remains the Products area under the 18 December continuation report; order-card work is deferred until product cards are complete.


## Authoritative product-form and per-administrator inventory correction — 18 December 2026

This section is the latest user-confirmed direction and supersedes conflicting older wording about one shared stock balance, two physical locations, or not separating administrators' quantities.

### Photos
- Rename the awkward «Фото — посилання» field/label. The product-form section should be titled «Фото».
- A product can have multiple photo URL rows. Start with no visible empty URL input; add a row only after pressing «＋ Додати фото», matching the existing repeatable characteristics/links interaction.
- Photos may also be associated with a specific colour. Each colour block has its own initially empty repeatable photo-URL list and its own «＋ Додати фото» button.
- These are colour-level photos, not size-level photos. Do not add photo fields to sizes.
- A product with one colour can have multiple photos for that colour. When multiple colours are used, each colour's photo list belongs only to that selected colour.
- For now this means URL references, not binary uploads or a Storage integration. Do not create a Storage bucket.
- Keep the first product photo as the representative catalogue image unless the user later specifies a different selection rule.

### Form simplicity
- Remove placeholder/example text from inputs and textareas throughout the product form. Labels provide the field meaning; do not rely on truncated placeholders.
- The product-name field remains labelled «Назва товару» and does not need an example placeholder.
- Keep the existing clean add-row interaction: no empty rows before a button is pressed.
- Do not add tooltip bubbles, microphone controls or onboarding hints.

### Per-administrator inventory — authoritative correction
- Product stock is not one shared total and is not divided into two fixed physical locations. Each administrator account has its own independent stock balance for the same shared product/colour/size.
- For each administrator and each applicable inventory target (product without variants, colour without size children, or an individual size), track two separate quantities: physical stock and incoming/in-transit stock. Thus, with two current administrators, the UI has four values: Admin 1 physical + Admin 1 in transit; Admin 2 physical + Admin 2 in transit.
- The two administrators' figures must not be merged or overwritten by one another. The product itself remains one shared catalogue record.
- The model must be account-driven and dynamic: when another administrator account is added, that account receives its own stock/in-transit balances automatically. Do not hard-code two administrators or create fixed columns named Admin 1/Admin 2 in the database.
- UI labels may temporarily use neutral placeholders such as «Адміністратор 1» and «Адміністратор 2» until account names are available. Do not label the stock by family relationship or physical location.
- Preserve partial receipt semantics: «Доставлено» reduces that administrator's incoming quantity and increases that same administrator's physical quantity. It must not alter another administrator's balance.
- Existing aggregate products/product_colors/product_sizes stock_quantity and expected_quantity fields do not satisfy this requirement. The live schema inspection on 18 December 2026 confirmed there is no administrator dimension in inventory. This is a schema/API/RPC gap, not just a missing UI control.
- Before declaring this complete, implement and test an account-keyed inventory model, including account creation/default balance initialization and authenticated ownership/authorization. Preserve product, colour, size, order and inventory history references. Do not silently reinterpret the old aggregate fields as administrator-specific balances.


## Current work checkpoint — 22 December 2026

- Continue the manual Products/product-card stage; order-card work follows only after Products is complete.
- Current source of truth: `PROJECT_STATUS.md` and `docs/CONTINUATION_REPORT_2026-12-21_AUDIT_AND_PRODUCT_FIXES.md` (updated 22 December).
- Photo rule: one optional photo for a product with no colours, or one optional photo per colour when colours exist. No additional product gallery. Do not show photos on catalogue tiles; show the relevant photo inside the expanded product card only. Photo uploads are a possible later enhancement.
- Account stock is visible across administrator accounts; each administrator edits only their own balance. Keep this basic workflow rule, but defer Production-grade account-creation authorization and broader security hardening until Production preparation.
- Build and verify Preview after a coherent implementation batch. Never deploy to Production or modify MadStore.
- Do not apply Supabase schema changes unless actually required; reconcile the 18 December migration-version mismatch before any future schema migration.
