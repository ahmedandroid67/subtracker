# SubTracker

A full-stack subscription tracking and management application.

## Architecture

- **Frontend**: React + TypeScript + Vite (port 5000)
- **Backend**: Flask/Python REST API (port 8000)
- **Database**: PostgreSQL (Replit managed, via DATABASE_URL env var)

## Project Structure

```
/
├── frontend/          # React + Vite + TypeScript
│   ├── src/
│   │   ├── pages/     # Page components
│   │   ├── components/ # Reusable components
│   │   ├── services/  # API service calls
│   │   ├── context/   # React context providers
│   │   └── types/     # TypeScript type definitions
│   └── vite.config.ts # Vite config (port 5000, proxies /api to port 8000)
└── backend/           # Flask Python API
    ├── app.py         # App factory + DB migrations
    ├── models.py      # SQLAlchemy models
    ├── config.py      # Configuration
    ├── routes/        # API route blueprints
    └── services/      # Business logic services
```

## Workflows

- **Start application**: `cd frontend && npm run dev` (port 5000, webview)
- **Backend API**: `cd backend && python app.py` (port 8000, console)

## Key Features

- User authentication (JWT) with rate limiting on login/register
- **Password strength validation** — min 8 chars, uppercase + digit required on register
- Subscription tracking with billing cycles
- **Mark as Paid** — advances next billing date by one cycle via real API call
- **Snooze** — postpones next billing date by 7/14/30 days via real API call
- **Subscription History** — collapsible history of cancelled subs with one-click restore
- **"Is it worth it?" star ratings** — 1–5 stars per subscription, auto-saved to DB
- **Yearly savings indicator** — annual equivalent shown on monthly subscription cards
- **Price change history** — cost changes recorded in `subscription_price_history` table
- Analytics and spending insights (shared billing cycle helper `services/billing.py`)
- **Spending Trends chart** — with dashed forecast line for next month + average reference
- **Monthly Budget Cap** — progress bar on dashboard, turns orange at 80%, red when over
- **Free Trial Countdown** — dedicated dashboard widget showing active trials sorted by expiry
- **Theme persistence** — dark/light toggle saved to user profile via PUT /auth/profile
- Email notification preferences (renewal + trial alerts) — saved to DB
- Push notifications and SMS reminders
- Family plan support
- CSV/PDF export (PRO + FAMILY tiers) — includes worth_it_rating column
- Multi-currency support (30 currencies with comprehensive fallback rates)
- Payment method tracking
- Custom categories
- **Admin panel** with search + pagination (10 per page)
- React Error Boundary for crash recovery

## Database Schema (key tables)

- `users` — includes `theme`, `monthly_budget` columns
- `subscriptions` — includes `worth_it_rating` column
- `subscription_price_history` — tracks cost changes over time

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit)
- `JWT_SECRET_KEY` — JWT signing key
- `SENDGRID_API_KEY` — Email notifications
- `SENDGRID_FROM_EMAIL` — Sender email
- `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — Push notifications
- `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` — SMS

## API Routes

All API routes are prefixed with `/api`:
- `/api/auth` — Authentication (register, login, verify email, reset password, profile)
- `/api/subscriptions` — CRUD for subscriptions (price history recorded on cost change)
- `/api/analytics` — Spending analytics + trends
- `/api/payment-methods` — Payment method management
- `/api/notifications` — Push notifications
- `/api/categories` — Custom categories
- `/api/sms` — SMS notification settings
- `/api/admin` — Admin panel endpoints
- `/api/export` — CSV/PDF export (PRO + FAMILY only)
- `/api/family` — Family plan management
- `/api/health` — Health check

## Deployment

Configured as autoscale deployment:
- Build: installs frontend deps, builds React app, copies to backend/static_dist
- Run: gunicorn serving Flask app on port 5000
