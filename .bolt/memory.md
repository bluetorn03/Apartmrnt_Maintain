# Project memory

## Product intent & audience

- SocietySaathi: native Android app for housing society/rental management (built with Expo).
- Primary users: society admins and tenants/residents.
- Three core experiences: payments & invoicing, admin management tools, and resident helpdesk.
- Backend plan: Hostinger MySQL + Node.js; app ships with built-in demo data and a typed API layer that auto-switches to live server when backend address is configured via `.env` (see `.env.example`).

## Brand personality & voice

- Practical, utility-focused app for Indian housing societies.
- Feature descriptions emphasize one-tap actions and immediacy ("Pay now", "Approve/reject", "Share on WhatsApp").
- Tone is straightforward and task-oriented.

## Visual design & UX direction

- Role-based UI: admins see collection dashboards and management tools; residents see dues and personal tickets.
- Key UI patterns: progress bars for collection stats, cards for summaries, chips/tokens for status, status timelines for tickets.
- UPI payment flow: dynamic QR codes generated per invoice (amount + note embedded), Copy UPI ID, deep-link buttons to GPay/PhonePe/Paytm, payment-proof submission with UTR + photo (camera/gallery).
- WhatsApp integration: reminder drafter generates payment messages with direct share button.
- Login: mobile OTP (demo code `123456`), email option with role picker, instant role switcher on Profile tab.
- Demo phone numbers: `9876500001` → Admin, `9876500004` → Tenant.

## Decisions, constraints & rationale

- Framework: Expo SDK 54 (pins exact compatible library versions; several libraries need slightly older versions than latest).
- TypeScript throughout; typecheck must pass with zero errors.
- Android target; bundle verified via Metro production export (Hermes bytecode ~3.64 MB).
- Expo Clipboard is not a config plugin — must not be listed in plugin config.
- Backend is deferred; demo data layer is default so app runs immediately on emulator/Expo Go.
- UPI deep-link and WhatsApp share depend on those apps being installed on the device.

## Open questions & assumptions

- Backend API contract is not yet defined; typed API layer assumes a compatible REST shape.
- Actual device testing not performed; UPI/WhatsApp deep-links need on-device verification.
- iOS support status unknown (current focus is Android only).
- Authentication beyond demo OTP not implemented; real backend auth flow TBD.