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


## Receiving account / FOP marker on order and money records — 15 December 2026

**Status: requested business capability; exact field rules remain OPEN.**

The user relayed a request from the shop administrator to make it clear where a customer's money is expected to arrive / has actually arrived, including whether the receiving destination is an FOP (ФОП) account.

Capture this as a future requirement for the order/payment and money-tracking design:
- An order/payment record should be able to identify the intended receiving destination (for example, a bank card/account) so the administrator can recognise where the customer should transfer money. A compact visual marker/icon in the order card may help distinguish destinations; visual treatment is not yet designed.
- The workflow should distinguish **FOP account** from **non-FOP account** when that distinction is relevant.
- If FOP is selected, the design may need a selector for the specific FOP. Whether there is more than one FOP to choose from, and whether selection is mandatory, are not confirmed.
- Actual incoming amounts credited to an FOP should be recordable as actual receipts in the money register; do not infer receipt merely from an order's selected destination or an expected payment.
- Keep intended destination, customer-reported transfer, and verified actual receipt as separate states/facts.

**Open questions — do not decide by assumption:**
- Is the field about the destination the customer should pay to, the account where money actually arrived, or both?
- What exact receiving destinations/cards/accounts exist, and what short labels/icons should identify them?
- Is there one FOP or more than one? If multiple, what names/identifiers should the selector show (avoid exposing full account numbers unnecessarily)?
- Should FOP/non-FOP be mandatory for every order, or optional until the payment destination is known?
- Does the mother need a report of total actual receipts credited specifically to FOP accounts, separate from other incoming money?
- Does the order card show the planned destination, the actual receipt account, or both?

This is an internal operational money-tracking requirement, not tax filing, tax classification or a claim about legal/tax treatment. Discuss with the administrators before implementation.
