# Maison — thoughtful finds for everyday living

A responsive React storefront inspired by the supplied Shopora reference: a compact navigation bar, soft blue editorial hero, curated category tiles, and clean product cards. Maison is an original implementation, not a copy of the reference source.

## Run locally

```bash
npm install
npm run dev
```

The storefront works without credentials using local demo data. For an optimized production bundle, run `npm run build`; `npm run lint` checks the source.

## What's included

- 24 PKR-priced sample products across six categories, promotional tiles, and customer reviews.
- Responsive home and shop pages, live search, category/price/rating filters, sorting, quick view, product galleries, and related products.
- Light/dark MUI themes, persisted in local storage; Tailwind CSS v4 is integrated through its Vite plugin and MUI's CSS layer.
- Persistent cart and wishlist, quantity controls, discounts, delivery threshold, and order totals.
- Validated sign-in/registration, protected profile, order history/tracking, demo admin catalog/order/customer screens.
- Demo checkout accepts no card details and does not process payments. Orders and catalog edits are stored on this browser only.
- Optional Firebase Authentication, Firestore, and Storage adapters in `src/services/`; a backend payment-session adapter in `src/services/paymentService.js`.

## Demo account

Without Firebase settings, register in the app to create a device-local demo account. Demo passwords are salted and hashed with the browser Web Crypto API. Demo sessions, cart, wishlist, product edits, and orders are stored in browser storage and are not real authentication or server-backed records.

The Admin route is available at `/admin` for local demonstration only. It is not a security boundary. Production admin permissions and every data operation must be enforced by trusted server code and Firebase Security Rules.

## Optional Firebase setup

1. Copy `.env.example` to `.env.local`.
2. Fill in the Firebase Web App configuration values from your Firebase project.
3. Enable Email/Password and (if desired) Google in Firebase Authentication.
4. Configure Firestore and Storage Security Rules before using user data or uploads. The Firestore helper scopes customer order reads by user ID; validate ownership and admin roles in Security Rules.

Never put service-account credentials or private keys in Vite environment variables; browser variables are public. Firebase features remain disabled unless all required web configuration fields are set.

## Payments and production

Checkout is deliberately simulated. Cash on delivery, bank transfer, and online demo selections only create a local order record; no payment is attempted and no card details are requested. For a real provider, configure `VITE_PAYMENT_SESSION_ENDPOINT` to a trusted backend endpoint. That backend must validate the order and amount, create the provider session using server-side secrets, and verify provider webhooks. Never trust a client-provided price or grant admin access from frontend state.

All demo content is client-side. Before production, add server-side inventory/pricing/order validation, authorization and rate limits, privacy/retention policies, real delivery/tax rules, and appropriate Firebase rules.
