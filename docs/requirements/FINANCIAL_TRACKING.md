# Internal Money Tracking — requirements draft

**Last updated:** 14 December 2026  
**Status:** confirmed need; workflow details remain open.  
**Scope:** private internal business overview, not tax reporting, statutory accounting or bookkeeping advice.

## 1. Purpose

Provide a simple month-by-month view of actual money coming in and going out, based on the structure of the user's existing spreadsheet. This is an internal operating overview so the administrators can understand daily and monthly cash movement.

## 2. Daily entries and categories

The monthly view should group actual entries by date and show:
- **Income / приход** — money actually received.
- **Returns / возврат** — money actually paid back to a customer.
- **Product purchases / товар** — money actually spent purchasing stock.
- **Advertising / реклама** — advertising spend.
- **Tax / налог** — an internal expense category retained because it exists in the current spreadsheet; this does not make the module a tax-reporting system.
- **Other expenses / другие расходы** — other actual business expenses.
- **Total expenses** — sum of expense categories for the date.

The view should provide daily rows and a monthly total/summary. The categories should be simple to enter and understandable on a phone.

## 3. Actual cash movement versus order value

An order's agreed total is not itself a cash receipt. Record money only when it is actually received or paid:
- A received prepayment is an income entry on the date it arrives.
- The remaining amount is an income entry only when it is actually received.
- A refund is recorded as an actual outgoing return on the date it is paid.
- Product, advertising, tax and other costs are recorded when paid.

An order may be linked to relevant income/return entries for context, but the cash register must remain a record of actual movements, not automatically mark an entire order as paid.

## 4. Prepayment / delivery guarantee

The order should separately store:
- agreed total order amount;
- prepayment amount actually received;
- remaining amount due, calculated as total minus prepayment.

The prepayment is commonly collected as protection against delivery costs if a parcel is not collected and has to return. It must be clearly distinguishable from full payment.

The following rules are **OPEN — NEEDS DISCUSSION WITH THE MOTHER** and must not be automated until confirmed:
- whether prepayment is always deducted from the buyer's amount due when the parcel is collected;
- whether it is retained when a parcel is not collected;
- how it is allocated against outbound and return delivery costs;
- how shortfalls, excess prepayment, refunds and replacement orders are handled.

## 5. Boundaries

- This is not a tax return, formal accounting ledger, profit calculation or integration with a tax authority.
- Do not infer tax obligations or calculate tax due.
- Do not treat order value as money received.
- Do not automatically create financial entries from order status changes until the real workflow is agreed.
- Preserve an audit trail for edits/deletions of money entries; exact correction permissions and audit UI remain to be designed.
- No Production or MadStore changes.


## FOP / non-FOP classification — corrected requirement, 15 December 2026

**Status: confirmed simple distinction; detailed split-payment handling remains open.**

The earlier proposal to record an intended receiving account, show bank-card/account destinations, or select a specific FOP is withdrawn. That is not what the administrators need.

- The order card needs a simple selector/marker: **ФОП** or **Не ФОП**.
- This is only an internal classification of the route through which the money passes. It does not identify a card/account, tell the customer where to transfer, or select a particular FOP.
- No specific FOP selector, receiving-destination selector, bank-card details or account identifiers are required.
- The daily/monthly register must show how much money/orders were classified as ФОП and how much as Не ФОП, in addition to the existing daily order and financial summaries.
- The relevant classification must be carried into the daily-register records so it can be grouped and totalled.
- This remains an internal operating overview, not tax reporting, a tax calculation or advice about tax treatment.

**Open detail:** one order may have a prepayment and a remaining payment. If those two amounts can pass through different routes, decide later whether the classification belongs to each actual receipt rather than only to the order. Do not add a specific account selector or a complex split-payment interface without a confirmed need.

## Spreadsheet / Google Sheets evaluation — 15 December 2026

**Status: confirmed architectural preference to investigate; no storage migration approved.**

The user wants Google Sheets considered wherever it is a suitable, simpler way to store, enter, calculate or review business information. In particular, investigate whether Sheets can hold or calculate:
- daily and monthly order/money summaries, including ФОП vs Не ФОП totals;
- purchase-operation history and average purchase unit cost;
- delivery-cost records and average delivery cost;
- other simple operational summaries that administrators currently maintain in spreadsheets.

Do not assume that every record must live in Supabase. Equally, do not assume Google Sheets can safely replace the operational database wholesale. Before choosing a source of truth, compare the needs of each data group: concurrent edits by two administrators, atomic stock changes, relationships between orders/products/variants, access control, audit history, API quotas/limits, reliability and recovery from sync failures.

A hybrid arrangement may be appropriate (for example, operational records in the application database with selected reporting/ledger data in Sheets), but this is an option to evaluate, not an approved architecture. Avoid maintaining two independently editable copies of the same facts without a clear source of truth and reconciliation rules.

No Google account connection, spreadsheet creation, API setup, data copy, database migration or code change is authorised by this documentation update.

## Confirmed daily money table — mother's existing spreadsheet structure (15 December 2026)

**Status: confirmed structure and order-event rules. This section supersedes conflicting earlier draft wording above.**

The daily/monthly money view follows the mother's actual spreadsheet. It is a money-only register. Do not put product names, SKU/variant details, units purchased/sold, or stock quantities into this table.

The table's structure is:
- Day/date.
- **Приход**.
- **Возврат**.
- **Расход** categories: **товар**, **реклама**, **другие расходы**.
- A daily total for expenses.
- Monthly view/period totals derived from the same daily money entries.

Do not include a **налог** column/category in the required version of this table. The fact that a tax column appears in the photographed/current spreadsheet does not make it a requirement for this admin register. This is not tax accounting.

### Order-to-money-register behavior

- When an order card is created, the full agreed order amount is entered in **Приход** against the order-card creation date, even when only a partial prepayment has been received. The order card separately stores the full amount, prepayment and remaining amount.
- If the order is delivered/collected, do not add another income entry on the delivery date. The existing income entry remains.
- If the order is refused/cancelled, enter the unpaid remainder (full order amount minus prepayment) in **Возврат** on the refusal/cancellation date. The prepayment remains retained in the described workflow and is not included in that return amount.
- The actual return-delivery amount paid is entered under **другие расходы** on the refusal/cancellation date, according to the agreed workflow.
- These entries concern money amounts only. Do not add product names or sold quantities to the daily money table.
- Register changes triggered by order creation/resolution must be safely committed and protected against duplicate entries on retries.

### ФОП / Не ФОП display alongside the common register

- Keep one common money table. Do not split its income, returns or expenses into separate ФОП and Не ФОП tables or replace the common totals with two category totals.
- Preserve the ФОП / Не ФОП classification on the relevant order/money records.
- Show the amounts passing through ФОП and Не ФОП as additional figures beside the common money table. These are supplementary indicators; the main daily/monthly money table remains combined.
- No specific FOP, card, bank account or receiving destination selector is required.

### Separate product-economics records — not the daily money table

A different set of records is required for product-level economics. Keep it separate from the mother's daily money register:
- Record each purchase operation, retaining its quantity and unit purchase price.
- Record each sale operation, retaining its quantity and unit sale price/revenue.
- Calculate per product across its full history: total purchase spend, total purchased quantity, total sold quantity, weighted-average purchase unit price, weighted-average sale unit price, sales revenue and the agreed indicative margin/gross result.
- These product-level calculations are by product as a whole, not separately by colour or size.
- Do not create a separate visual “sold products” table merely to repeat stock quantities already visible in the catalogue/product UI.
- The user is considering whether product-economics information should be presented in a separate Google Sheet or exposed through product-card details. The final presentation and authoritative storage location remain open; do not connect Google Sheets or migrate data without a separate decision.

The meaning and display of a percentage profitability/return metric (for example, margin percentage versus markup) remains open for clarification with the mother. Do not invent or label a percentage formula as confirmed.

## Confirmed refinement — daily money view and product-economics presentation (15 December 2026)

### Daily money table categories

The required on-site daily/monthly money view follows the mother's actual spreadsheet layout, with these clarified categories:
- Date/day.
- **Приход**.
- **Возврат**.
- **Расходы:** **товар**, **реклама**, **доставка возврата**, **другие расходы**.
- Daily total expenses and monthly totals.

The **доставка возврата** column replaces the former **налог** column in the required admin view. Do not include a tax column. **Другие расходы** means small operating/consumable purchases such as tape, screws and similar miscellaneous items; it is not the return-delivery category.

The money table is displayed directly inside the admin website, in a clear at-a-glance view. Administrators should not need to open Google Sheets to visually inspect the register. ФОП / Не ФОП amounts remain supplementary indicators beside the one combined money table, not separate ledgers.

### Product-economics comparison and presentation

The product-economics records remain separate from the daily money register and from live stock balances. Retain each purchase operation's quantity and unit price, and each sale operation's quantity and unit sale price/revenue, so product-level totals and averages can be calculated over time.

The user wants to compare products against one another; opening each product individually or requiring a separate Google Sheet per product would make comparison inconvenient. A central, on-site **product economics comparison view** is therefore the preferred presentation to prototype. It may show one row per product and comparable metrics such as total purchased quantity/spend, weighted-average purchase cost, sold quantity/revenue, weighted-average sale price, and gross result. The exact columns, date range behavior, and formulas still require confirmation. Do not add a standalone stock/sold-quantity table that duplicates the catalogue's live stock UI.

A compact subset may later be shown in an individual product card, but the comparative view should remain available across products. Whether the underlying economics records are stored in Google Sheets or Supabase is not yet finally decided; Google Sheets is being considered as a storage/calculation source while the website remains the administrator-facing interface.

### Margin terminology — not yet confirmed

Distinguish these measures before implementing a percentage:
- **Gross profit / валовая прибыль**: sales revenue minus the cost assigned to the sold units.
- **Gross margin / валовая маржа (%)**: gross profit divided by sales revenue, multiplied by 100.
- **Markup / наценка (%)**: gross profit divided by purchase cost, multiplied by 100.

These percentages answer different questions. Do not label one simply as "доходность" or select a formula as the mother's intended metric until confirmed. The first prototype can show monetary revenue, cost and gross result, with percentage metrics left out or clearly marked as provisional.

The product-level result is an indicative gross result based on recorded product costs. It is not net profit: delivery, packaging, advertising, payment fees and other overhead are not automatically allocated to each product unless separately agreed.

### Website presentation versus storage

The daily money register and product-economics comparison must be visible in the admin website. Google Sheets, if selected, is a possible underlying storage/calculation source only; it is not the required visual interface. No Google Sheet has been connected or created by this requirement.

## Confirmed presentation refinements — 15 December 2026

- The daily money register must look like a designed part of the admin website, not a raw Excel/Google Sheets embed. Preserve the familiar row-and-column structure and the mother's category layout, but use a readable, calm visual design.
- Expense columns are **Товар**, **Реклама**, **Доставка возврата**, and **Другие расходы**. The return-delivery column replaces the old tax column. **Другие расходы** means small operating supplies such as tape, screws and similar items.
- The full money register remains one combined table. ФОП / Не ФОП amounts are shown as supplementary figures alongside it.
- Product economics should be available as a central cross-product comparison, with product image and product name visible so administrators can identify each row. This is a separate view from the daily money register and from live inventory.
- Product economics are cumulative/all-time by default: total purchased quantity and total purchase spend grow with each recorded purchase; total sold quantity and total sales revenue grow with each recorded sale. Weighted-average purchase cost and weighted-average sale price are shown explicitly; they are not substitutes for cumulative totals.
- Candidate columns for the comparison view: product image/name, total purchased quantity, total purchase spend, weighted-average purchase price, total sold quantity, total sales revenue, weighted-average sale price, and indicative gross result. Exact final visual arrangement remains for the UI design iteration.
- An individual product card may provide an optional action to open/view that product's own economics details, but the comparative view across all products is the primary way to compare products. Do not force administrators to open cards one by one.
- The user wants the information visually available in the admin website. Google Sheets may be evaluated as an underlying store/calculation option, but it is not the visual interface and no Google Sheets integration/storage decision is yet approved.
- Gross profit, gross margin percentage and markup percentage remain separate candidate measures to explain/show in a separate, understandable analytics area. Do not choose one percentage formula as final until the mother confirms which concept she means. It is acceptable to prototype the alternatives clearly labelled for review.


## Cross-section reconciliation note — 17 December 2026

The confirmed 15 December order-to-money-register behaviour remains recorded and must not be silently rewritten. However, the requirements also distinguish the full agreed order amount from the prepayment actually received and describe the money register as tracking financial entries. This creates a terminology/data-semantics question that must be made explicit before financial automation:

- Does the **Приход** entry on order creation represent the agreed order amount as an operational register entry, rather than cash actually received on that date?
- How should the later actual prepayment and remaining collection be represented without double-counting?
- How should ФОП / Не ФОП supplementary amounts be derived when the order's full amount and actual received money occur at different times?

The currently recorded order-to-register rule remains a confirmed user requirement until clarified; this note does not change it. Do not implement financial automation or label the entry as actual cash received until this semantic distinction is resolved. The website visual prototype may explore clear labels and layouts, but must not invent or silently alter accounting behaviour.


## User-provided spreadsheet photo — structure reconfirmed (18 December 2026)

The user has now supplied a photograph of the mother's November spreadsheet. Treat this actual spreadsheet layout as the visual/source reference for the future admin money table. This reconfirms the previously documented structure; it does not authorise implementation of calculations or automation.

### Main daily table

Keep the familiar structure and existing categories, with the one requested category replacement:

- **Число** — day of the month.
- **Приход**.
- **Возврат**.
- **Расход**:
  - **Товар**.
  - **Реклама**.
  - **Доставка возврата** — this takes the place of the old **Налог** column.
  - **Другие расходы**.

Keep the daily expense total column at the right of the expense categories, as in the supplied spreadsheet. The rest of the table remains substantially as shown; do not redesign its accounting structure based on assumptions.

The exact concise Ukrainian heading for the return-delivery expense can be refined during UI implementation, but its meaning is the cost of return delivery in a returned/refused-parcel situation. It is distinct from ordinary **Другие расходы**.

### FOP / non-FOP income summary

Show the overall income split into:
- income routed through **ФОП**;
- income routed **Не ФОП**.

These are supplementary totals shown near the main table or in its summary area below it. Keep the main daily table combined; do not split it into two separate tables. The user has not yet specified the precise placement, calculation rules, or whether the split should be shown daily, monthly, or both. Confirm those details during the later table-logic discussion rather than guessing.

### Deliberately not specified yet

The user will explain the detailed table logic when implementation begins. Until then, do not invent formulas, order-triggered entries, refund allocation rules, or accounting interpretations. This record captures the visible structure and requested category/summary changes only.


## Order payment routing and FOP classification — user clarification (18 December 2026)

The order card must capture how incoming money is classified for the combined financial register. This is a recording/classification choice, not a bank connection: the administrator/mother chooses the receiving card/account herself (including through NovaPay/private card arrangements). Do not integrate NovaPay or attempt to detect the destination automatically at this stage.

### Payment scenarios described by the user

1. **Full amount sent in advance.** The customer may transfer the entire order amount. The receiving route/classification must be recorded as **ФОП** or **Не ФОП**.
2. **A small amount / delivery-sized amount is sent in advance.** The user mentioned around **100 ₴**, often comparable to the delivery cost. Its route is not invariably ФОП; it must be possible to record whether this amount went through **ФОП** or **Не ФОП**.
3. **A fixed prepayment is collected.** The user described a usual prepayment of around **150 ₴**. This prepayment is always classified as **ФОП**, regardless of where the remaining amount will later be received.
4. **No prepayment; payment on delivery (наложенный платёж).** This is handled through NovaPay and, according to the user's current description, is routed through **ФОП**.

### Required order-card information

- Preserve the actual amount received as prepayment separately from the remaining amount due.
- Always classify the fixed prepayment (the user's usual ~150 ₴ example) as **ФОП**.
- For the remaining amount, provide a simple **ФОП / Не ФОП** selector so the administrator can record the intended receiving route. This is a small, clear control; a compact two-position toggle/segmented selector is acceptable.
- Keep the full-amount and ~100 ₴ advance-payment scenarios capable of recording the route actually chosen by the administrator.
- For cash-on-delivery with no prepayment, record the current stated NovaPay / ФОП route. Do not add a payment-provider integration.

### Clarifications deliberately left open

- The user mentioned both a ~100 ₴ delivery-sized advance and a usual ~150 ₴ prepayment; do not merge these into one fixed business rule. The exact amount is not hard-coded by this note.
- The user also mentioned a ФОП / Не ФОП selector in connection with cash-on-delivery, then stated that NovaPay COD is always routed through ФОП. Preserve the stated current rule (COD via NovaPay / ФОП) and flag the selector behaviour for this case for confirmation during order-card implementation; do not silently create a non-ФОП COD option.
- Whether the selector records the intended destination at order creation or the actual route after money is received should be decided during implementation discussion. Do not claim the app verifies transfers.
- These classifications must feed the later combined financial register and its ФОП / Не ФОП totals. Exact timing, row creation, formulas and refund handling remain unimplemented and must be explained by the user before automation.

This is a future order-card and finance-register requirement only. Do not build it during the current product-card stage.


## Superseding correction — delivery prepayment and payment-route selector (18 December 2026)

This section supersedes the preceding payment-scenario wording wherever it conflicts.

- There is **one delivery prepayment**, not separate "100 ₴ advance" and "150 ₴ prepayment" product rules. The administrator enters its amount manually; it is not hard-coded. It is collected to cover delivery if the customer refuses the parcel, so the mother does not have to pay that delivery cost herself.
- This delivery prepayment is **always classified as ФОП** in the financial register. No ФОП / Не ФОП selector is needed for the prepayment field itself.
- The order card still needs a compact **ФОП / Не ФОП** selector for the **remaining amount**: the family chooses where that balance will be received.
- If the customer pays the **full order amount in advance**, classify that incoming amount using a **ФОП / Не ФОП** selector.
- If there is **no prepayment** (prepayment stays zero) and the order is paid by **наложенный платёж**, classify that incoming amount using the same **ФОП / Не ФОП** selector. Do not hard-code this scenario as ФОП; the user explicitly says it can be either.
- The delivery prepayment amount and the actual delivery charge are different values and both matter. The actual carrier delivery cost may be lower or higher than the amount collected (for example, collect 100 ₴ while delivery costs 80 ₴, leaving +20 ₴; or delivery costs 130 ₴, requiring the mother to cover 30 ₴). The future finance logic must account for this difference. Do not assume a fixed delivery price or invent the exact ledger formula; the user will explain the detailed calculation when implementation begins.

The previous wording about a separate usual ~150 ₴ prepayment, a separate ~100 ₴ delivery advance, and NovaPay COD being always ФОП is incorrect and must not be used as requirements.


## Simplified order-card payment calculation — latest user confirmation (18 December 2026)

The user confirmed that the **ФОП / Не ФОП selector belongs in the order card**, never in the product card.

Keep the order-card payment UI to these inputs:
1. **Повна сума** — the full order amount entered by the administrator.
2. **Передоплата** — the amount actually received in advance, entered by the administrator.
3. **ФОП / Не ФОП selector** — applies to the calculated remaining amount, not to the prepayment.

Calculation:
- **Залишок = Повна сума − Передоплата**.
- The entire amount entered in **Передоплата** is always classified as **ФОП** in the finance register.
- The calculated **Залишок** is classified according to the order-card **ФОП / Не ФОП** selector.
- If prepayment is zero, the remaining amount equals the full amount and its classification follows the selector (including the no-prepayment / COD case).

Example: full amount 750 ₴, prepayment 100 ₴ → 100 ₴ counted as ФОП; remaining 650 ₴ counted according to the selector.

This replaces the need for separate UI flows for full advance / delivery-sized advance / COD. Do not add a payment-route selector to the product card. No bank/NovaPay integration or automatic payment verification is requested. Actual delivery-cost difference handling (collected delivery prepayment versus carrier charge) remains a later finance-table logic detail to be explained by the user.
