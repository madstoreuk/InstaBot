# InstaBot — administrator authentication and Passkey protection

**Status:** Confirmed requirements — deferred until the final Production/account-creation stage; do not implement now  
**Last updated:** 8 December 2026  
**Scope:** Internal administrator access only. This document does not authorize changes to Supabase, application code, or Production.

## Confirmed by the user

### Intended sign-in experience
- An administrator initially signs in with their email and password.
- The browser may keep the authenticated session so the administrator does not need to enter email and password every time they return.
- **Passkey confirmation is mandatory whenever the administrator opens/enters the admin panel.** A still-valid email/password session alone must not unlock the admin panel.
- Passkey is the additional proof required to enter the protected admin area. The user expects the device/browser to request the platform's normal Passkey confirmation (for example, fingerprint, face recognition or device PIN).
- Once inside the admin panel, navigating between its sections should not require a new email/password entry or a Passkey prompt on every internal navigation. The exact re-lock conditions (for example, closing the tab, leaving the admin, or an inactivity period) must be designed and tested.
- The user/owner can restore an administrator's access if their phone or Passkey device is lost. Recovery must include revoking the lost credential/session and registering a replacement Passkey; it must not silently bypass protection.
- Where supported, allow more than one Passkey to be registered as a practical backup.

### Explicit exclusions
- No Google OAuth / Google Login.
- No Telegram-based approval or second factor.
- No KeePass requirement.
- Google Password Manager may store/sync the user's Passkey, but it is only a credential manager; it is not a Google sign-in dependency.
- No invitation/secret registration code as a substitute for authentication.

## Security acceptance criteria
- A valid email/password session without a successful Passkey assertion cannot access protected admin pages or protected admin APIs.
- The Passkey check must be enforced server-side; a frontend-only prompt or hidden UI is insufficient.
- A direct URL request, API request, refresh, or reused session must not bypass the required Passkey gate.
- The session may persist to avoid repeated password entry, but persistence must not itself count as Passkey verification for a new admin entry.
- Lost Passkeys can be revoked by the owner, and replacement credentials can be enrolled through a controlled recovery process.
- No administrator is left permanently locked out if a device is lost; the recovery process must be tested before Production rollout.

## Technical investigation — Supabase (8 December 2026)

Official Supabase documentation currently distinguishes two capabilities:

1. **Passkey sign-in:** Supabase Auth documents WebAuthn Passkey registration and passwordless sign-in. The current guide labels this API experimental. This is a first-factor sign-in flow; it does not by itself implement the user's requested email/password session followed by a mandatory Passkey gate on every admin entry.
2. **MFA second factors in the JavaScript Auth guide:** the current general MFA guide documents TOTP authenticator apps and phone verification as the supported second factors. Passkey is not listed there as a stable JavaScript MFA factor.

Therefore, do not claim that the current stable Supabase JavaScript MFA flow natively provides the exact requested Passkey-as-second-factor experience. Investigate whether the experimental WebAuthn/MFA support is available and suitable in the project's installed Supabase JS version. If not, evaluate a dedicated WebAuthn verification layer integrated with the existing Supabase session, with server-side enforcement and secure credential storage. Do not switch to TOTP, phone, Google Login, or passwordless Passkey sign-in without the user's approval.

Official references checked:
- https://supabase.com/docs/guides/auth/passkeys
- https://supabase.com/docs/guides/auth/auth-mfa
- https://supabase.com/docs/reference/javascript/auth-passkey

## Scheduling decision — 8 December 2026
- The user explicitly postponed all Passkey implementation and further technical investigation until the final stage, when Production and administrator accounts are being prepared.
- Do not spend current development time on authentication/Passkey. Revisit this document at the Production-readiness stage and re-check current Supabase/WebAuthn support then, because the technical situation may change.

## Implementation boundary
- Current Preview email/password authentication remains a testing foundation; do not break or replace it as part of this requirements note.
- Do not change Supabase project settings, database schema, auth users, credentials, application code, or Production while recording this requirement.
- At the final Production-readiness stage, first produce a technical implementation plan and verify the WebAuthn approach in Preview. Production rollout requires separate verification and approval.
