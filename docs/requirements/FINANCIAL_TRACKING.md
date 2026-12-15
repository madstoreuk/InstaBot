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
