# BStack Bank — Web

The web version of the BStack Bank mobile app. It offers the same features as the app and talks to the **same centralized Postgres (Neon) database**, so an account created in the app works on the website and vice versa.

---

## Tech Stack

- Frontend: React, Vite, react-router, react-hot-toast, lucide-react
- Backend: the mobile app's own Express server (`/server` at the repo root) — the website has no server of its own
- Database: Neon Postgres (shared with the mobile app)
- Payments: Stripe (Payment Element)
- Files: Cloudinary (avatars), PDFKit (order receipts)
- Auth: JWT (same secret and payload as the app)

---

## Features (app → web)

| App screen                                                                | Web page                                                     |
| ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Login / Signup                                                            | `/login`, `/register`                                        |
| Home                                                                      | `/dashboard`                                                 |
| Transfer                                                                  | `/dashboard/transfer`                                        |
| Card payment                                                              | `/dashboard/payment`                                         |
| Cards                                                                     | `/dashboard/cards`                                           |
| Transactions                                                              | `/dashboard/transactions`                                    |
| Shop / Cart / Orders / Receipt                                            | `/dashboard/shop`, `/cart`, `/orders`, `/orders/:id/receipt` |
| Chat                                                                      | `/dashboard/chat`                                            |
| Region                                                                    | `/dashboard/currency`                                        |
| Network                                                                   | `/dashboard/network`                                         |
| Web features (file & media, alerts, drag & drop, rich text, multi-window) | `/dashboard/web/*`                                           |
| Profile                                                                   | `/dashboard/profile`                                         |

Web replacements for native-only features:

- Biometric / passcode confirmation → password re-entry modal
- Stripe PaymentSheet → Stripe Payment Element
- Camera / gallery → file picker
- Shake gesture → device motion where available, plus a "Flag now" button
- Push notifications → unread-count polling badge

There is no admin area on the website.

---

## Getting Started

### Prerequisites

- Node.js 18 or higher
- Access to the app's server (deployed at https://bs-banking-app.onrender.com by default)

### Backend

The website uses the **same server and database as the mobile app**, so there is nothing separate to run. To use a local copy, start the app server from the repo root (`cd server && npm install && npm run dev`, port 3000) and set `VITE_API_URL=http://localhost:3000` in `frontend/.env.local`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Runs on http://localhost:3000 (change the port in `vite.config.js` if the local app server also uses 3000).

---

## Environment Variables

- Frontend: see `frontend/.env.example` (`VITE_API_URL` defaults to the app's deployed server; `VITE_STRIPE_PK` is the Stripe publishable key)
- Backend: the app server's own `.env` (see the root README)

---

## Deployment

- Backend: the app's server (already deployed).
- Frontend: Vercel (root directory `frontend`; `vercel.json` handles SPA routing).

---

## License

MIT
