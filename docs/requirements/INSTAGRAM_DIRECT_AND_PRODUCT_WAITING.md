# Instagram Direct and product waiting requirements

**Status:** FUTURE — postponed until the Instagram integration stage.  
**Last clarified:** 16 December 2026  
**Scope:** Internal administrator workflow in the shared shop admin; not a customer-facing chatbot.



## Instagram Direct: conversations, active orders and product waiting — 16 December 2026

This section records the latest user-confirmed direction for the future Instagram integration. It is postponed until the Instagram integration stage; it does not authorise implementation in the current catalogue/order stage.

### Conversation and order relationship
- The Instagram conversation is the persistent communication thread with a person. The conversation itself does **not** have an order lifecycle status such as «Очікує відправлення», «Відправлено» or «Доставлено».
- Each order is a separate operational card associated with the relevant conversation. A repeat purchase by the same person creates a new order card in the same conversation; an earlier order's status must never block or overwrite the new order.
- While an order is active, the conversation should make its current order context/status visible in a compact, low-noise way, with a way to open the active order card. Do not turn the conversation into a large order-history screen.
- Do not require a permanent list of completed/related orders inside the conversation. The user does not want historical completed order cards retained merely to show them in Direct.
- Order cards are temporary operational records. After the order is fully logically resolved (successful delivery/collection, or refusal/return and the required financial/logistics close-out), remove the resolved card from the operational database according to the order-retention rules. Do not remove it before the required stock, logistics and money-register operations have succeeded. Retained accounting/register entries are separate from the temporary order card.
- Once a completed card is removed, its old «Доставлено» status must not remain as the conversation's status. The same conversation can later receive a new order with a fresh lifecycle.

### Direct inbox filters
- Keep one shared Direct/conversations area. «Ожидание товара» / «Брони» is a filter within that area, not a separate top-level module or separate booking inbox.
- Order-stage filters (for example, awaiting dispatch, sent, delivered where relevant) are views over the status of associated order cards, not statuses stored on the conversation itself.
- The inbox must not assign one permanent status to a person/chat. A conversation may have no active order, one active order, or a later new order after an earlier card has been resolved.
- Keep the filter set compact. Exact labels and visual arrangement remain a UI decision; do not add a large CRM-style status taxonomy.

### Product waiting / informal booking
- When a person asks for price/information about an unavailable product, the intended future flow is to tell them that the item is currently unavailable and offer to leave an interest/waiting request for when it returns. Exact message copy and the Meta-supported trigger/send method must be verified during Instagram integration research.
- An administrator can mark the conversation as waiting for a specific catalogue product and, where applicable, exact colour/size/variant and desired quantity. This waiting record is attached to the conversation and product/variant; it is not an order card.
- A waiting request is not a stock reservation, does not decrement stock, does not count as an order or sale, and does not guarantee that the person will buy.
- Keep the waiting state in the shared Direct inbox as a filter. Do not create a separate top-level «Брони» page.
- When the exact requested product/variant becomes physically available, notify/draw the administrator's attention to the matching waiting conversation. The waiting request itself remains in the waiting state until the administrator contacts the person and resolves it; availability is a separate signal such as «товар появился», not an automatic conversion into an order or an automatic change that closes the waiting request.
- Match arrivals against the exact requested variant where applicable. Arrival of a different colour or size must not trigger a false availability signal.
- After the administrator contacts the person, they can close the waiting request or create a normal order card linked to the same conversation. Do not automatically create an order merely because stock arrived.
- The workflow exists to prevent interested customers from being lost in long Direct histories; it must be lightweight because only a small proportion of people waiting may ultimately purchase.

### Instagram messaging constraints
- The administrator remains in control of follow-up. Do not assume the admin can freely send a new message after Meta's messaging window closes.
- Respect Meta's current messaging window, approved message types and policy. If a message can no longer be sent from the admin, surface the waiting conversation and let the administrator open the original thread/use an officially permitted method. Never bypass platform restrictions.
- Comment-triggered replies and any automatic response must be researched against the current Instagram/Meta API permissions, account eligibility and messaging rules before implementation. Preserve manual handling as a fallback.

### Scope boundary
- This is a future Instagram integration requirement, not part of the current manual catalogue/order implementation.
- Do not build a customer-facing chatbot. The admin is an internal tool for administrators; the customer conversation remains in Instagram Direct.
- Do not add completed order history to the chat, a separate booking module, stock reservations for waiting customers, or automatic order creation unless the user explicitly approves a later change.
