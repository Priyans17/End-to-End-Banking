# BStack Bank — Web

The web version of the BStack Bank mobile app. It offers the same features as the app and talks to the **same centralized Postgres (Neon) database**, so an account created in the app works on the website and vice versa.

---

---

## Demo account (shared regular user)

| Email | Password |
| --- | --- |
| `bstack@gmail.com` | `Abcd@1234` |

The login page has **Sign in as Demo User** (one click), **Fill Regular User** and **Fill Wrong Login** (negative test).
If the demo account doesn't exist yet on the backend, the first demo sign-in creates it, and everyone shares it after that.

## What's built for demo & testing

- **Light / dark theme**: a real dark palette via CSS variables (`index.css`), not a colour-invert filter.
- **Home**: balance, quick actions, 30-day KPIs, balance trend, spending by category, 6-month cash flow, latest 3 transactions + "View all".
- **Transactions**: tap any row for details, a PDF receipt, copy, share and print. **Get Statement** produces a PDF or CSV for a chosen period.
- **Shop**: no remote photos (product art is drawn in code), short one-line names, sorting, and a product detail page (`/dashboard/shop/:id`).
- **Device Features**: Device & Sensors (GPS, camera, mic, notifications, clipboard, motion, vibration, share, fullscreen), Region & Locale (location, time zone, currency & formats), Network (latency, download speed, event log).
- **Web Features**: Forms & Inputs, Files & Media (upload + sample downloads), Alerts & Dialogs, Drag & Drop (mouse, touch, keyboard), Rich Text, Tabs & Windows (popup, cross-tab messages, iframe).
- Every interactive element has a `data-testid` for automation. Layouts are checked at 390px, 820px and 1440px widths.

## Tech Stack

- Frontend: React, Vite, react-router, react-hot-toast, lucide-react
- Backend: the BStack Bank app's server (see `backend/`)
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

- Biometric / passcode confirmation → biometric prompt with Pass / Fail / Cancel buttons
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

The website uses the **same server and database as the mobile app**, so there is nothing separate to run. By default it talks to the deployed server. To use a local copy of the app server, see `backend/README.md` and set `VITE_API_URL` in `frontend/.env.local`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

Runs on http://localhost:5173.

---

## Environment Variables

- Frontend: see `frontend/.env.example` (`VITE_API_URL` defaults to the app's deployed server; `VITE_STRIPE_PK` is the Stripe publishable key)
- Backend: see `backend/.env.example`

---

## Deployment

- Backend: the app's server (already deployed on Render).
- Frontend: Vercel (root directory `frontend`; `vercel.json` handles SPA routing).

---

## Repo layout

```
frontend/   React + Vite web app
backend/    Notes + env template for the app server the web app talks to
```

---

## License

MIT
