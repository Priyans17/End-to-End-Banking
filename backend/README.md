# Backend

The website uses the **BStack Bank mobile app's server** — there is no separate server code in this repo.

- Deployed at: https://bs-banking-app.onrender.com (default `VITE_API_URL` in `frontend/`)
- Database: the app's shared Neon Postgres
- Auth: JWT, same secret and payload as the app
- Payments: Stripe (`POST /payment-sheet` returns the PaymentIntent client secret + publishable key)

`.env.example` lists the variables that server needs. If you run a local copy of the app server, copy it to `.env`, fill in the values, and set `VITE_API_URL=http://localhost:<PORT>` in `frontend/.env.local`.
