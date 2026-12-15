# Ideas and later-phase concepts

This folder is a parking area for useful ideas that are not part of the currently approved implementation scope.

## Rules

- Ideas are not requirements and are not permission to build.
- Record the origin (user idea or assistant proposal), date, expected value, unknowns and dependencies when known.
- Move an idea into a section requirements document only when the user decides to explore or approve it.
- Do not let parked ideas expand the current phase or delay the admin foundation.

## Current parked topics

- [Historical customer-facing bot concepts](INSTAGRAM_BOT_LATER_PHASE.md) — archive only; not a planned product feature. Do not build a customer chat-bot unless the user explicitly reopens the idea.
- **Internal administrator assistant/helper** — user-confirmed product direction; intended to help administrators (especially the mother) within the private admin. Exact tasks and UI are not yet specified; not a separate chat-bot.
- [Earlier Direct product/restock flow archive](INSTAGRAM_DIRECT_PRODUCT_FLOW_ARCHIVE.md) — historical requirements, postponed.
- Telegram manager bot — legacy prototype; not the current admin or planned primary assistant interface.
- Instagram integration — planned second order-intake mode inside the admin; see the current architecture and order requirements.
- Reels/video creation helper — secondary idea, workflow not approved.
- OLX account integration — research topic; no implementation approved yet.


- [Expected stock and possible pre-orders](EXPECTED_STOCK_AND_PREORDERS.md) — user idea: record supplier-ordered units that have not arrived; pre-orders may be considered later, but are not part of the current approved scope.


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
