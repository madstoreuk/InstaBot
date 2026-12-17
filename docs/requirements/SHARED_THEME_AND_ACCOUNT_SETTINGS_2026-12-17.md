# Shared visual theme and account settings — 17 December 2026

**Status:** Requirements and future design work only. This document does not authorise code, authentication, database or deployment changes.

## 1. One shared colour language

The Fayniy Admin palette must be consistent throughout the whole application, including screens that appear before entering the admin workspace.

Scope includes:
- email/password login screen;
- account-related screens and settings;
- all existing admin tabs;
- shared navigation, menus, dialogs, forms and controls;
- empty, loading, error, success and focus states.

The login page currently uses blue/navy styling that does not match the agreed application direction. It must be brought into the same shared visual system rather than treated as a separate design.

### Agreed direction to preserve
- Main working surfaces: calm beige/cream.
- Shared top brand header: a separate full-width soft pastel-pink band, rounded corners and subtle shadow.
- Header text: exactly “Fayniy Admin”, without a subtitle.
- Pink is for the distinct header band; do not make every page/card pink.
- Do not introduce unrelated blue/navy accents on login or account pages.

### Design/implementation rules
- Define central reusable theme tokens for backgrounds, surfaces, typography, borders, buttons, inputs, focus/active states and status colours.
- Reuse the same tokens and shared components across every screen.
- Ensure readable contrast and clear separation between controls and their backgrounds; consistency must not mean making everything one flat colour.
- Consolidate/remove obsolete conflicting styles. Do not keep appending CSS override blocks.
- Review the complete application, not only Products and Orders, before considering the theme complete.

## 2. Account settings — future design and simplification

The account/settings area needs a dedicated design pass for the two administrators using the shared shop system.

### Confirmed context
- There are two distinct administrator accounts.
- Both work with one shared product catalogue.
- Some information/actions are shared; some stock and receipt actions are tied to a particular administrator/location.
- The system should be straightforward for non-technical users. Avoid exposing technical infrastructure concepts or a complicated permissions dashboard.

### What needs to be designed
- A simple, understandable account/settings entry point.
- Which basic account details each administrator needs to see or change.
- How the two administrator accounts are represented and distinguished without confusing labels.
- How account identity relates to the administrator's stock location and restricted actions.
- What happens when an administrator needs help accessing the account or changing credentials.
- Which settings are shared for the shop and which are personal to one account.

### Not decided — do not assume
- Exact settings menu structure and wording.
- Whether administrators can edit each other's details or manage accounts.
- Whether password changes, recovery, sessions, passkeys or other security controls belong in this screen and how they should work.
- The complete shared-versus-restricted permission matrix.
- Whether any account-management actions require confirmation.

Do not build a generic enterprise role-management interface. First propose the smallest practical flow, in plain language, and review it with the user.

## 3. Relationship to authentication

- Keep the application's existing email/password authentication unless a separately discussed decision changes it.
- Do not confuse Vercel deployment protection with the application's own administrator login.
- This design requirement does not authorise resetting passwords, creating/removing accounts, changing Supabase Auth settings or changing Vercel protection.
- Any later authentication/security changes must preserve the two distinct administrator identities and be designed alongside backend-enforced location permissions.

## 4. Work sequence

1. Consolidate the global palette and shared theme tokens.
2. Apply the same theme to the login screen and account/settings screens as well as all admin tabs.
3. Separately propose a very simple account/settings structure and permission explanation for review.
4. Only after review, implement the approved design in one coherent Preview batch.

No Production changes. No implementation or deployment is implied by this document.
