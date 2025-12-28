# SubTracker Backend - Quick Start Guide

## 🚀 Getting Started in 3 Steps

### Step 1: Start the Backend with Docker

```bash
# From the SubTracker root directory
docker-compose up -d

# Check if services are running
docker-compose ps

# View backend logs
docker-compose logs -f backend
```

The backend will be available at: **http://localhost:5000**

### Step 2: Test the API

#### Health Check
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "message": "SubTracker API is running"
}
```

#### Register a Test User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\",\"name\":\"Test User\",\"home_currency\":\"USD\"}"
```

Save the `access_token` from the response!

#### Create a Test Subscription
```bash
# Replace YOUR_TOKEN with the token from registration
curl -X POST http://localhost:5000/api/subscriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "{\"service_name\":\"Netflix\",\"logo\":\"🎬\",\"color\":\"#E50914\",\"category\":\"Entertainment\",\"cost\":15.99,\"currency\":\"USD\",\"billing_cycle\":\"Monthly\",\"next_billing_date\":\"2025-02-15\"}"
```

#### Get Your Subscriptions
```bash
curl -X GET http://localhost:5000/api/subscriptions \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Step 3: Optional - Configure Email Notifications

To enable email reminders:

1. **For Gmail:**
   - Enable 2FA on your Google account
   - Generate an App Password: https://myaccount.google.com/apppasswords
   
2. **Update docker-compose.yml:**
   ```yaml
   environment:
     MAIL_SERVER: smtp.gmail.com
     MAIL_PORT: 587
     MAIL_USE_TLS: True
     MAIL_USERNAME: your-email@gmail.com
     MAIL_PASSWORD: your-app-password-here
   ```

3. **Restart the backend:**
   ```bash
   docker-compose restart backend
   ```

---

## 📖 Available API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user (requires JWT)

### Subscriptions
- `GET /api/subscriptions` - List all subscriptions (requires JWT)
- `POST /api/subscriptions` - Create subscription (requires JWT)
- `GET /api/subscriptions/:id` - Get single subscription (requires JWT)
- `PUT /api/subscriptions/:id` - Update subscription (requires JWT)
- `DELETE /api/subscriptions/:id` - Cancel subscription (requires JWT)
- `GET /api/subscriptions/upcoming` - Get upcoming renewals (requires JWT)

### Analytics
- `GET /api/analytics/monthly-total` - Monthly spending (requires JWT)
- `GET /api/analytics/by-category` - Spending by category (requires JWT)

---

## 🐛 Troubleshooting

### Database Connection Failed
```bash
# Check if PostgreSQL is running
docker-compose ps

# Restart database
docker-compose restart db

# View database logs
docker-compose logs db
```

### Backend Not Starting
```bash
# View backend logs
docker-compose logs backend

# Check for port conflicts
netstat -ano | findstr :5000
```

### Reset Everything
```bash
# Stop and remove all containers and volumes
docker-compose down -v

# Start fresh
docker-compose up -d
```

---

## 📚 Next Steps

1. ✅ Backend is complete and tested
2. 🔜 Build the React frontend (see PROJECT_BRIEF.md)
3. 🔜 Deploy to Railway or Coolify
4. 🔜 Add preset services catalogue
5. 🔜 Implement Phase 2 features

---

## 💡 Tips

- **Use Postman or Insomnia** for easier API testing
- **Check backend/README.md** for detailed documentation
- **View docker-compose logs** if something doesn't work
- **JWT tokens expire after 30 days** - you'll need to login again

---

**The backend is ready! Time to build the frontend! 🎉**
