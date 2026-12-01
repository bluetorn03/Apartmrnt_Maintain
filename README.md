# SocietySaathi — Society & Building Rent and Maintenance Management (Android)

Play Store-ready Expo (React Native + TypeScript) app for Society Admins, Flat Owners, and Tenants.
Local-first: every screen works instantly on an Android emulator/device using built-in demo data —
no backend setup needed to try it.

## Run

```bash
npm install
npm run android        # Expo dev server on Android emulator/device
npm run typecheck      # strict TypeScript check
```

## What's inside

- **Login** — Mobile OTP (demo code `123456`, try `9876500001` for Admin, `9876500004` for Tenant) or email login with role picker.
- **Home dashboard** — Role-aware: monthly collection summary with progress bar (admin), pending dues card with quick-pay CTA (residents), recent transactions.
- **Invoices** — Filterable list; detailed rent + maintenance + late-fee breakdown.
- **UPI payment** — Live dynamic `upi://pay` QR (exact amount + note), Copy UPI ID, deep-link into GPay/PhonePe/Paytm, and payment-proof submission with UTR + camera/gallery receipt photo.
- **Admin** — One-tap approve/reject of payment proofs, flat-wise paid/unpaid ledger, society expense logging, net position summary.
- **Smart reminders** — AI-drafted WhatsApp payment reminders with a direct "Share on WhatsApp" button (`wa.me` deep link).
- **Helpdesk** — Raise repair tickets with photo attachment, priority and category; tap-to-track status timeline; admins advance status inline.
- **Profile** — Instant role switcher (Admin/Owner/Tenant), sign out.

## Backend-ready API layer

`src/services/api.ts` is a typed REST client for a Hostinger MySQL + Node.js/Express backend.
It auto-falls back to demo data when `API_BASE_URL` is unset (see `.env.example`):

```bash
EXPO_PUBLIC_API_BASE_URL=https://api.your-society.in/v1
EXPO_PUBLIC_API_KEY=your-secret
EXPO_PUBLIC_SOCIETY_UPI_ID=your-society@upi
```

All endpoints (`/auth/*`, `/invoices`, `/payment-proofs`, `/ledger`, `/expenses`, `/reminders/overdue`, `/tickets`)
return the typed shapes in `src/types.ts`.

## Structure

```
src/
├── App.tsx               # Providers + root
├── AppRoot.tsx           # Navigation shell (bottom tabs + stack)
├── navigation-types.ts
├── theme.ts              # Material-style tokens, light/dark
├── types.ts              # Domain types
├── config.ts             # Backend env + society UPI config
├── store/store.tsx       # Auth + data context, persisted session
├── services/
│   ├── api.ts            # Typed REST layer with mock fallback
│   └── mockData.ts       # Demo dataset
├── components/           # ui.tsx, fields.tsx (cards, chips, buttons, inputs)
├── screens/              # One file per screen
└── utils/                # format (INR), upi (URI builder), reminder (drafter)
```
