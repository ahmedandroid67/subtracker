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
    ├── app.py         # App factory
    ├── models.py      # SQLAlchemy models
    ├── config.py      # Configuration
    ├── routes/        # API route blueprints
    └── services/      # Business logic services
```

## Workflows

- **Start application**: `cd frontend && npm run dev` (port 5000, webview)
- **Backend API**: `cd backend && python app.py` (port 8000, console)

## Key Features

- User authentication (JWT)
- Subscription tracking with billing cycles
- Analytics and spending insights
- Push notifications and SMS reminders
- Family plan support
- CSV/PDF export
- Multi-currency support
- Payment method tracking
- Custom categories
- Admin panel

## Environment Variables

- `DATABASE_URL` — PostgreSQL connection string (auto-set by Replit)
- `JWT_SECRET_KEY` — JWT signing key
- `SENDGRID_API_KEY` — Email notifications
- `SENDGRID_FROM_EMAIL` — Sender email
- `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` — Push notifications
- `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` — SMS

## API Routes

All API routes are prefixed with `/api`:
- `/api/auth` — Authentication (register, login, verify email, reset password)
- `/api/subscriptions` — CRUD for subscriptions
- `/api/analytics` — Spending analytics
- `/api/payment-methods` — Payment method management
- `/api/notifications` — Push notifications
- `/api/categories` — Custom categories
- `/api/sms` — SMS notification settings
- `/api/admin` — Admin panel endpoints
- `/api/export` — CSV/PDF export
- `/api/family` — Family plan management
- `/api/health` — Health check

## Deployment

Configured as autoscale deployment:
- Build: installs frontend deps, builds React app, copies to backend/static_dist
- Run: gunicorn serving Flask app on port 5000
