

## 11. Product-card overlay and unified purchase/sales ledger — 15 December 2026

### Latest UX clarification: one overlay only
- The selected product opens above the catalogue as a near-full-screen overlay/window.
- Other catalogue cards may remain below it in their normal compact size/layout.
- Only one product card can be open at a time; opening another on top of it is not allowed.
- Closing the overlay restores the selected product to its compact catalogue tile.
- The overlay may scroll internally. Read-only product detail is the default; editing is a separate deliberate action.
- This is a confirmed requirement, not an implementation claim.

### Economics: one unified operations table
The user's correction supersedes the previous proposal for two separate purchase/sales tables.

- Record purchase and sale events in **one durable operations table**, distinguished by an explicit operation type.
- Each operation stores its date, product, quantity and per-unit price; total amount is quantity × unit price (or stored consistently with that relationship).
- Every incoming purchase/receipt is a separate purchase event with its actual per-unit purchase cost. Later costs do not overwrite earlier purchases.
- Each completed sale is a sale event using the actual per-unit sale price from the order line. There is no fixed catalogue price.
- Show the all-time average sale price per unit and update it whenever a new sale is recorded.
- Show the all-time average purchase cost per unit and update it whenever a new purchase is recorded.
- Averages are quantity-weighted (sum of event amounts / sum of event quantities), not a simple average of event prices. Example: 10 units at 100 UAH and 2 units at 150 UAH gives 108.33 UAH average unit cost.
- Show purchased/sold quantities and the corresponding all-time average unit prices. Indicative unit margin may be shown when both averages exist. This is an approximate gross product margin, not net profit, tax reporting or formal accounting.

### Product-level economics only — latest correction
- All purchase, sales, cost, average-price and margin calculations are for the whole product.
- Do not split economic records or statistics by colour, size or any other variant.
- Variants remain relevant to physical stock and fulfilment only.
- Do not add variant-level price flags, thresholds or settings.
- Keep the economics view simple and practical: total purchase spend, total sales revenue, purchased/sold quantities, average unit purchase cost, average unit sale price and indicative gross margin/profit.

### Data integrity
- Inspect `inventory_movements`, orders/order lines, `create_catalog_order` and stock RPCs before implementing.
- Ensure each purchase/sale is recorded once. An order line and the stock movement caused by that order must not double-count the sale; a receipt and its stock movement must not double-count a purchase.
- Preserve atomic order creation and oversell protection.
- Cancellations, returns and corrections must be explicit and linked to the original operation where possible.
- Do not invent historical costs/prices when backfilling.
- The inventory movement ledger tracks stock quantity changes; the unified economic operations table tracks purchase/sale quantity and value.

### Implementation status
These are requirements only. No schema/API/UI implementation for the unified economics ledger or the one-open-overlay behaviour is claimed by this checkpoint.


## 12. Future conversation workflow: attach product context — 15 December 2026

A later idea for the admin (not the current MVP and not an autonomous chatbot):

- While replying to a customer, the administrator can attach/link an existing product card to that conversation because the customer is asking about that product.
- The product remains available in the conversation context. The administrator can open it, find the requested fact (such as a size), copy the information and paste it into the customer chat manually.
- No automatic replies or automatic message sending are implied.
- UX priority: extremely simple, minimal and intuitive for non-technical administrators around 50 years old. Avoid clutter, complex controls and unnecessary steps.
- Conversation integration and exact interaction remain future design work. Do not implement this now.


## 13. Confirmed full-screen navigation and future Instagram conversation workflow — 15 December 2026

### Current admin UX
- Products must use the full available workspace on phone/tablet.
- No permanent left sidebar beside the product area. It makes the tablet workspace too narrow.
- Navigation is collapsed/hidden by default and opened through a compact menu control.
- A drawer/overlay or compact top menu may be chosen during UI design/testing; the fixed sidebar is ruled out.
- Keep the admin extremely simple and intuitive for non-technical administrators around 50 years old. Show only working/current sections; do not expose future Instagram Chats as a fake active module.
- These are confirmed requirements only. Existing UI has not yet been changed or accepted against them.

### Future phase: Instagram integration in the admin
- The user's product-to-conversation idea belongs specifically to the later **Instagram integration stage of this same admin project**.
- While handling a customer conversation in the integrated admin, the administrator can associate the existing product card being discussed with that conversation.
- The administrator can reopen the associated product, find information (for example, size), copy it and paste it into the conversation manually.
- This is not a standalone chatbot and does not imply automatic replies or sending.
- It is POSTPONED because the current phase is to establish and verify the admin foundation and core product/order workflows first. The feature depends on the product catalogue and the later Instagram conversation integration being ready and designed.
- When Instagram integration work begins, re-read this requirement and design the smallest intuitive interaction; do not build it in the current phase.

### Economics display clarification
- Keep all economics product-wide, never per colour/size.
- Show total historical purchase spend, total sales revenue, purchased/sold quantities, weighted average purchase cost and weighted average sale price.
- Show an indicative gross result for sold units: sales revenue minus sold quantity multiplied by the product-wide weighted average purchase cost. Clearly distinguish this estimate from total purchase spend; it is not net profit or formal accounting.


## 14. Fayniy Admin brand header, add-on-demand variants, and two-account ownership — 17 December 2026

### Brand header direction
- Keep the current page colours.
- Give **Fayniy Admin** its own full-width header band at the top of the workspace, across phone/tablet/desktop.
- Use a harmonising soft pastel pink, rounded corners and a gentle shadow; keep the text simply “Fayniy Admin”.
- No subtitle and no “Панель адміністрування”.
- This is a shared app-shell requirement for Products, Orders and the other existing sections, not an isolated page style.

### Product variant creation interaction
- Start with add actions only: **“Додати колір”** and **“Додати розмір”**. Do not render blank selectors/rows before the user chooses to add them.
- “Додати колір” creates a colour group and then reveals its compact square-tile palette. Each colour group contains its own sizes.
- “Додати розмір” with no colour groups creates a size-only structure; it must not force a colour selection.
- Multiple colour groups and multiple sizes must be supported. No fake “без кольору” palette choice.
- The selected colour must be visually clear and its name understandable. Reconcile this UX with existing variant records/IDs; no destructive recreation.

### Two separate administrator accounts and permissions
- The system has one shared shop catalogue, but two distinct administrator accounts.
- Some actions/data are shared; some actions are restricted to the account that owns/manages the relevant stock location/resource.
- Initial product setup may let the creating administrator enter both locations' known opening balances. This does not grant unrestricted rights to perform later location-owned operations.
- Confirming goods received and moving quantity from in-transit to physical stock is restricted to the account associated with that destination location. Backend enforcement is required, not just hiding UI controls.
- Keep both location balances visible in the shared product card; keep physical and in-transit amounts separate and calculate combined totals.
- Record the acting account, timestamp, location, product/variant and quantity for stock receipt/movement audit.
- Do not guess the full permission matrix. Design and document shared versus account-restricted actions before implementation. Receipt ownership is confirmed.
- Order fulfilment must eventually identify the responsible stock location/account. Do not silently allocate deductions to either account or invent FIFO; define the assignment rule before implementing stock deductions.

### Implementation gate
These requirements must be reconciled with authentication, database schema, APIs/RPCs, inventory movements and order workflow as one coherent design. No cosmetic four-field stock form or frontend-only permission checks. Preserve existing IDs/history. No implementation or Preview deployment is implied by this documentation update alone.


## Latest correction — colour variants require at least two colours (17 December 2026)

This is the current authoritative rule and supersedes earlier text in this report that allowed a single colour group.

- Ordinary product: no colour group. If the item has one actual colour, do not model it as a colour variant and do not show a colour selector/swatches. Add product-level sizes only if needed.
- Size-only product: no colours; sizes are attached directly to the product.
- Multi-colour product: selecting “Додати колір” means there are at least two colour options. Colour-variant mode requires at least two assigned palette colours before saving.
- A one-colour colour-group structure is invalid. If deleting a colour leaves one group, require adding another or exit colour-variant mode and safely return to an ordinary product structure.
- In multi-colour mode, sizes belong inside each colour group. In ordinary/size-only mode, sizes belong at product level. Never mix the two.
- Keep this variant logic separate from the pastel full-width Fayniy Admin header and separate from the two-location stock/permission model.

The detailed source of truth is docs/requirements/CATALOGUE_UX_AND_STOCK_CLARIFICATIONS_2026-12-17.md.


## Preview regression investigation — 17 December 2026

### Deployment and Preview access

- The branch Preview alias `instabot-git-feature-admin-foundation-mad-project.vercel.app` currently resolves to deployment `dpl_3H3qQ8zc2MrKR8p2yLyfy5PDNcS1`, commit `61f0eb80a18fc7f382fae828fc482dcb40502eeb`, state **READY**.
- That commit is documentation-only; it does not contain the requested product editor or visual-shell implementation.
- Vercel retains previous deployment records and their unique deployment URLs. Routine releases do not require deleting older deployments. The branch Preview alias is the moving reference and must be checked after each release; older deployments are useful for comparison and rollback.
- The Vercel project has SSO protection enabled for all non-custom domains. A live request to the Preview `/login` route is redirected to Vercel's own login page (`vercel.com/login?next=/sso-api...`) before the Next.js application can render. This is why the app's email/password screen is not visible at the Preview alias.
- The application login route still exists and uses Supabase `signInWithPassword`. Middleware explicitly allows `/login` and `/setup`. The app login has not been deleted. Do not confuse Vercel SSO with the app's own administrator authentication.
- Do not disable Preview SSO protection without a deliberate access/security decision. Any change must remain Preview-only and preserve the application's own email/password authentication.

### Confirmed source of the green visual regression

- The cream/beige theme exists in `app/products-workspace.tsx`, including a block labelled “Final user-approved visual overrides”.
- Commit `90319f0552ace88428844569e49e90c06e5a3865` added a dark-green visual foundation to the product workspace.
- Commit `63acbae6e4aec061cab164822d0ea02bd63d2442` added dark-green styling to Orders.
- Later shared-header CSS in the product and order components sets `.app-header` to `#263b30!important`, so it overrides the intended cream/pink direction. The old and new style blocks coexist.
- This is a source-code cascade/regression, not a reason to delete old deployments or ask the user to clear browser cache.
- Required correction: consolidate the shared header and page styling, remove obsolete/conflicting declarations, preserve beige workspace surfaces, and style only the separate full-width Fayniy Admin header in soft pastel pink with rounded corners and subtle shadow. Header text only; no subtitle.

### Product editor implementation gap

- Current Preview source still contains the older editor interaction: the colour palette is shown before the administrator chooses “Додати колір”; the first colour group is created only after a palette colour is picked; size-only controls are separate; and the save path does not enforce the latest minimum-two-colours rule.
- The latest authoritative requirement is in `docs/requirements/CATALOGUE_UX_AND_STOCK_CLARIFICATIONS_2026-12-17.md`: exactly two initial actions (“Додати колір” and “Додати розмір”); no blank selectors/rows; colour mode requires at least two assigned colours; size-only mode has product-level sizes; the two structures cannot be mixed.
- The existing database supports nullable `product_sizes.color_id`, and the transactional product-save function has a product-level size path. Existing colour/size IDs must be preserved.
- The API and database save function still require `supplier_source` to be either AliExpress or Temu. This must be reconciled with the latest no-source-selector / multi-link product editor requirement before changing the form or payload.

### Two-location stock and account model — implementation blocker

- Preview currently has aggregate `stock_quantity` and `expected_quantity` fields on products/colours/sizes.
- `inventory_movements` currently records product/colour/size, movement type, quantity delta, note and timestamp; it has no destination location or acting administrator identity.
- The current admin identity helper contains one fixed allowlisted email, not a two-account-to-location mapping.
- Therefore two-location physical/in-transit balances, receipt ownership and audit cannot be implemented as four cosmetic form fields. They require a coordinated backward-compatible database/API/authentication design, with existing product/variant IDs and movement history preserved.
- Preview's current public product, colour, size, order and movement tables report zero rows at the time of this inspection. No destructive reset or delete/recreate operation is authorised.

### Next implementation sequence

1. Keep Production and all MadStore resources untouched.
2. Resolve Preview access deliberately: Vercel SSO is a separate outer gate; preserve the app's email/password login.
3. Consolidate the shared app header and visual styles; remove duplicate/conflicting CSS rather than append overrides.
4. Rebuild the product variant editor to the latest two-action / minimum-two-colour specification and align the API/database payload with the no-source-selector, multiple-link requirement.
5. Design and implement the two-location inventory model, account-to-location mapping, backend receipt ownership and audit before exposing the four quantities in the UI.
6. Run build and focused checks, inspect the resulting Preview deployment and verify the branch alias target. Deploy one coherent Preview batch only after it is ready. Do not delete older deployments as routine cleanup.

**Status:** Investigation findings recorded. No application code, database schema, Vercel protection setting or deployment was changed during this investigation pass.


## New requirements — shared visual language, login screen and account settings (17 December 2026)

### Shared visual language across the entire application
- The agreed Fayniy Admin colour direction is global, not limited to the catalogue or the main admin workspace.
- The login screen (email/password), account-related screens, navigation and every admin tab must use the same shared palette and visual language as the rest of Fayniy Admin.
- The current blue/navy login form is inconsistent with the agreed direction and must be redesigned as part of the shared theme work. Do not leave authentication screens using an unrelated default blue palette.
- Define and reuse central theme tokens/shared styles for page backgrounds, surfaces, text, borders, controls, focus states, buttons and status colours. Do not independently invent a palette per page.
- Preserve the already agreed page hierarchy: calm beige/cream working surfaces and the separate full-width soft pastel-pink Fayniy Admin header with rounded corners and subtle shadow. Do not turn every surface pink or introduce a new unrelated accent colour.
- Consolidate existing conflicting styles rather than adding another layer of CSS overrides.
- This is a requirement, not a claim that the shared theme or login redesign has already been implemented.

### Account settings — future design task
- Add a planned work item to design and simplify the account/settings area for the two administrators who will use the system.
- The experience must be understandable and low-effort for non-technical administrators. Avoid technical terminology, unnecessary options, complex role editors and multi-step setup.
- The two administrators need distinct accounts while working with one shared shop catalogue. Account identity and the location-specific permissions/stock responsibilities must be considered together; do not treat account settings as a cosmetic profile page only.
- The exact contents, labels, actions and permission matrix are not decided. Do not assume or implement specific account-management controls until the flow has been discussed.
- Keep this work separate from the current login/session bug investigation. Do not reset credentials, create accounts or change authentication settings as part of documenting this requirement.

**Implementation status:** Requirements recorded only. No application code, authentication configuration, database schema or deployment was changed by this documentation update.


## 15. Multi-user model: shared workspace and N independent user accounts — 17 December 2026

This section supersedes the earlier two-administrator framing and the earlier wording that treated a third user's separate OLX connection as a concrete scenario.

### Confirmed direction
- The system supports an arbitrary number of independent user accounts (N), not exactly two and not a hard-coded list.
- One shared shop/workspace contains shared business data and shared functions, such as the common product catalogue and the authorised Fayniy Svit Instagram connection.
- Every person has their own independent account/identity and account-scoped records.
- The application functionality is generally the same for all users; access is determined by the relevant ownership and permission rules.

### Inventory visibility and editing
- The product catalogue is shared.
- Users can see the relevant stock balances belonging to all users/accounts in the shared catalogue.
- Each user can edit/change only their own assigned stock balance; they cannot change another user's stock.
- Adding a new user must automatically provision a separate stock scope/balance for that account and make it visible in product cards/views. No manually created “third admin” field or fixed two-column design.
- Existing users' balances remain separate and unchanged. A new user's stock is not copied from or merged with anyone else's.
- Clearly distinguish balance owner and current user's edit permission.
- Initial balance provisioning (zero, opening balance or another approved flow) remains to be designed; do not guess.
- The future data model must support N owners. Do not use fixed user columns, hard-coded email branches or assume exactly two physical locations.
- Backend/database authorization must enforce read-versus-write access, not merely disable frontend controls.
- Preserve an audit trail with acting user, balance owner/scope, timestamp, product/variant, quantity and operation.

### Shared and account-scoped resources
- Shared examples: shop catalogue and one shared Instagram connection.
- Account-scoped examples: user identity, credentials, personal settings and own stock ownership/edit rights.
- Some records may be visible to other users but editable only by their owner; define these rules per data type.
- OLX was only an illustration of a personal-integration ownership model. It is NOT a confirmed plan to add a third OLX connection, and the user did not claim that a third admin/OLX exists. Do not convert that example into a product requirement.
- Distinguish user identity, workspace, account-scoped records, stock owner and physical location. Whether stock owner and physical location are the same concept remains unresolved.

### Still undecided
Roles/invitations, workspace membership, per-data-type read visibility, shared-integration management, new-user opening-balance workflow, and account/settings UX. Do not invent these decisions.

Source of truth: `docs/requirements/SHARED_THEME_AND_ACCOUNT_SETTINGS_2026-12-17.md`.


## 16. First next phase: complete project audit and consolidation — 17 December 2026

The next work session must begin with a full factual audit before adding more features or changing architecture.

### Audit scope
1. **Documentation:** all project docs, requirements, continuation reports, architecture/status notes, duplicate instructions and stale decisions.
2. **Repository/code:** routes, screens, components, CSS/theme, API handlers, server actions, middleware, auth and authorization.
3. **Database:** actual Preview schema, migrations, RLS policies, RPC/functions, constraints, indexes, triggers and existing data.
4. **Workflows:** product create/edit/list/detail, variants, stock, receipts/transfers, orders, order lines, shipping/waybills and economic records.
5. **Integrations:** Instagram/shared resources, personal OLX connections, AliExpress screenshot/AI handoff, provider credentials and future connectors.
6. **Infrastructure:** Git branch, latest commits, Vercel Preview deployment/build/runtime, environment-variable scope and Supabase Preview linkage. Production and MadStore are explicitly out of scope.
7. **Visual/functional verification:** compare actual Preview behaviour with the agreed requirements, including login theme, shared shell, Products and Orders.

### Required audit output
- A clear inventory of what is actually implemented and working.
- What is partially implemented, broken, duplicated, conflicting, obsolete or absent.
- Documentation contradictions and the authoritative requirement for each subject.
- Code/database/API mismatches and security/data-integrity risks.
- A prioritised correction plan with dependencies and a sensible implementation order.
- A list of files/tables/functions that can be removed or consolidated, with dependency checks.
- A checkpoint/continuation report so work can resume without asking the user to repeat decisions.

### Cleanup principle — one authoritative implementation
- Do not keep obsolete CSS, duplicate components, parallel business logic or old flows layered under new overrides.
- Once the audit confirms a replacement is complete and dependencies are migrated, remove the superseded implementation.
- Do not delete working functionality, migration history, IDs, audit records or user data merely because it looks old.
- Database cleanup must be migration-based, reviewed and data-preserving. No destructive reset/recreate.
- Keep one clear source of truth for each visual token, workflow and business rule.
- Verify after each coherent cleanup batch; do not combine unrelated risky changes.

### Execution boundary
- Start with read-only inspection and documentation reconciliation.
- Do not modify Production, MadStore, production data, Vercel protection or authentication settings during the audit.
- Preview code/schema changes come after the audit findings and dependency-aware plan.
- This is the next planned phase; no claim is made that the full audit or cleanup has already been performed.
