# SubTracker Backend

Flask-based REST API for the SubTracker subscription management application.

## 🛠️ Tech Stack

- **Framework:** Flask 3.0
- **Database:** PostgreSQL 15
- **ORM:** SQLAlchemy
- **Authentication:** JWT (Flask-JWT-Extended)
- **Email:** Flask-Mail
- **Background Jobs:** APScheduler
- **Containerization:** Docker

## 📁 Project Structure

```
backend/
├── app.py                 # Main Flask application
├── config.py              # Configuration settings
├── models.py              # Database models
├── requirements.txt       # Python dependencies
├── Dockerfile            # Docker configuration
├── .env.example          # Environment variables template
├── routes/
│   ├── auth.py           # Authentication endpoints
│   ├── subscriptions.py  # Subscription CRUD endpoints
│   └── analytics.py      # Analytics endpoints
└── services/
    ├── currency.py       # Currency conversion service
    ├── notifications.py  # Email notification service
    └── scheduler.py      # Background job scheduler
```

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

1. **Start the services:**
   ```bash
   docker-compose up -d
   ```

2. **The API will be available at:**
   - Backend: http://localhost:5000
   - Database: localhost:5432

### Option 2: Local Development

1. **Create a virtual environment:**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Set up PostgreSQL:**
   - Make sure PostgreSQL is installed and running
   - Create a database named `subtracker`

4. **Configure environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

5. **Run the application:**
   ```bash
   python app.py
   ```

## 🔌 API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current user |

### Subscriptions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscriptions` | Get all subscriptions |
| POST | `/api/subscriptions` | Create subscription |
| GET | `/api/subscriptions/:id` | Get single subscription |
| PUT | `/api/subscriptions/:id` | Update subscription |
| DELETE | `/api/subscriptions/:id` | Cancel subscription |
| GET | `/api/subscriptions/upcoming` | Get upcoming (30 days) |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/monthly-total` | Get monthly total spending |
| GET | `/api/analytics/by-category` | Get spending by category |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | API health check |

## 📝 API Examples

### Register User

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "securepassword123",
    "name": "John Doe",
    "home_currency": "USD"
  }'
```

### Create Subscription

```bash
curl -X POST http://localhost:5000/api/subscriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "service_name": "Netflix",
    "logo": "🎬",
    "color": "#E50914",
    "category": "Entertainment",
    "cost": 15.99,
    "currency": "USD",
    "billing_cycle": "Monthly",
    "next_billing_date": "2025-01-15",
    "is_trial": false,
    "reminder_days": 3
  }'
```

## 🗄️ Database Models

### Users
- id (UUID)
- email (unique)
- password_hash
- name
- home_currency
- created_at

### Subscriptions
- id (UUID)
- user_id (foreign key)
- service_name, logo, color, category
- cost, currency, billing_cycle
- next_billing_date, trial_end_date
- reminder_days, notification_enabled
- is_trial, is_shared
- status (active/cancelled)
- notes

### NotificationLogs
- id (UUID)
- subscription_id (foreign key)
- notification_type
- sent_at
- delivered

## ⚙️ Environment Variables

Create a `.env` file based on `.env.example`:

```env
FLASK_ENV=development
SECRET_KEY=your-secret-key
DATABASE_URL=postgresql://subtracker:securepassword@localhost:5432/subtracker
JWT_SECRET_KEY=your-jwt-secret-key
CORS_ORIGINS=http://localhost:5173

# Email Configuration (optional)
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

## 🔐 Security Features

- ✅ JWT-based authentication with 30-day token expiry
- ✅ Password hashing with bcrypt (12 salt rounds)
- ✅ CORS configuration for specific origins
- ✅ SQL injection prevention via SQLAlchemy ORM
- ✅ Input validation on all endpoints
- ✅ Soft delete for subscriptions (data retention)

## 📧 Email Notifications

The application sends email reminders for upcoming subscription renewals:

- Daily cron job checks for subscriptions due within reminder period
- Beautiful HTML email templates
- Configurable reminder days per subscription
- Notification logging to prevent duplicates

To enable email notifications:
1. Set up SMTP credentials in `.env`
2. For Gmail, use an App Password (not regular password)
3. Enable 2FA on your Google account first

## 🧪 Testing

### Test the API health:
```bash
curl http://localhost:5000/api/health
```

### Test authentication:
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123","name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# View logs
docker-compose logs db

# Restart services
docker-compose restart
```

### Email Not Sending
- For Gmail, ensure you're using an App Password
- Enable 2FA first, then create App Password in Google Account settings
- Check MAIL_USERNAME and MAIL_PASSWORD in .env

### CORS Errors
- Ensure frontend URL is in CORS_ORIGINS environment variable
- Check that requests include proper headers

## 📚 Additional Resources

- [Flask Documentation](https://flask.palletsprojects.com/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Flask-JWT-Extended Documentation](https://flask-jwt-extended.readthedocs.io/)

## 📄 License

This project is part of the SubTracker application.
