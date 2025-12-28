# SubTracker - Subscription Management Application
## Complete Project Brief for AI Development

---

## 🎯 PROJECT OVERVIEW

**App Name:** SubTracker  
**Purpose:** Help users track and manage all their subscriptions (Netflix, hosting, domains, SaaS tools, etc.) in one place  
**Target Users:** Individuals and businesses managing multiple recurring subscriptions  
**Problem Solved:** Subscription fatigue - people lose track of what they're paying for and miss renewal dates

---

## 🛠️ TECH STACK (NON-NEGOTIABLE)

### Frontend
- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Icons:** Lucide React
- **State Management:** React Context API (MVP), React Query (Phase 2)

### Backend
- **Framework:** Flask 3.0
- **Language:** Python 3.11+
- **ORM:** SQLAlchemy
- **Authentication:** Flask-JWT-Extended
- **Background Jobs:** APScheduler
- **Email:** Flask-Mail

### Database
- **Database:** PostgreSQL 15
- **Connection:** psycopg2-binary

### Infrastructure
- **Containerization:** Docker + Docker Compose
- **Deployment Target:** Railway or Coolify
- **Version Control:** Git

---

## 📋 CORE FEATURES (MVP - Phase 1)

### 1. User Authentication
- **Registration:** Email, password, name, home currency selection
- **Login:** JWT-based authentication with 30-day token expiry
- **Password Security:** bcrypt hashing
- **Protected Routes:** All main features require authentication

### 2. Subscription Management (CRUD)

#### Add Subscription Wizard
**Two Modes:**
1. **Pre-set Catalogue:** 
   - Database of 50+ popular services (Netflix, Spotify, AWS, Railway, GitHub, Adobe, etc.)
   - Pre-loaded icons (emoji-based), brand colors, typical pricing
   - One-click selection
   
2. **Custom Entry:**
   - Manual entry for niche services
   - Custom emoji/icon selection
   - Custom color picker

**Required Fields:**
- Service name
- Cost (decimal, 2 places)
- Currency (USD, EUR, GBP, MAD, CAD, AUD)
- Billing cycle (Daily, Weekly, Monthly, Quarterly, Yearly, One-time)
- Next billing date
- Category (Entertainment, Development, Design, Business, etc.)

**Optional Fields:**
- Is this a free trial? (checkbox)
- Reminder days before renewal (default: 3)
- Is shared? (for future split-cost feature)
- Notes (text area)

#### View Subscriptions
- **Card-based grid layout** (3 columns on desktop, 1 on mobile)
- Each card shows:
  - Service logo/emoji with brand color background
  - Service name
  - Category
  - Cost + currency
  - Billing cycle
  - Next billing date
  - Quick actions: Edit, Delete

#### Edit Subscription
- Inline editing or modal form
- All fields editable
- Calculate next billing date automatically

#### Delete/Cancel Subscription
- Confirmation dialog
- Soft delete (status = 'cancelled') not hard delete
- Keep history for analytics

### 3. Dashboard Views

#### Stats Cards (Top Section)
1. **Monthly Total Card**
   - Calculate total due this month in home currency
   - Show percentage change vs last month
   - Progress bar if budget feature added

2. **Active Subscriptions Card**
   - Count of all active subscriptions
   - Growth indicator

3. **Upcoming Payments Card**
   - Count of payments due in next 30 days
   - Urgency indicator

4. **Home Currency Selector**
   - Dropdown to switch viewing currency
   - All amounts auto-convert

#### Upcoming Payments Section
- **Timeline view** of next 30 days
- Sorted chronologically
- **Urgency color coding:**
  - Red background: Today or tomorrow
  - Orange background: 2-3 days
  - Yellow background: 4-7 days
  - Green background: 8+ days

- Each item shows:
  - Service logo with color
  - Service name
  - "TRIAL" badge if applicable
  - Cost in original currency + converted to home currency
  - Days until: "Today", "Tomorrow", "In X days"
  - Exact date
  - Quick actions: Mark as paid, Edit

#### All Subscriptions Section
- Grid view of all active subscriptions
- Filterable by category (Phase 2)
- Sortable by cost, date, name (Phase 2)

### 4. Multi-Currency Support

**Key Feature:** Users pay for services in different currencies
- **Implementation:** 
  - Each subscription has its own currency
  - Use exchange rate API: https://api.exchangerate-api.com/v4/latest/
  - Cache rates daily to minimize API calls
  - Display both original currency and converted to home currency
  
**Supported Currencies (MVP):**
- USD, EUR, GBP, MAD, CAD, AUD

**User Experience:**
- Set home currency during registration
- Change home currency anytime in settings
- All dashboard totals show in home currency
- Individual subscriptions show: "15 USD (≈ 150 MAD)"

### 5. Notification System

**Email Notifications:**
- Daily cron job checks for upcoming renewals
- Send email X days before renewal (user-configurable per subscription)
- Email template includes:
  - Service name
  - Amount and currency
  - Days remaining
  - Direct link to manage subscription

**Notification Logic:**
- Default: 3 days before renewal
- User can set custom reminder days per subscription
- Don't send duplicate notifications (check log)
- Mark as sent in notification_logs table

**Email Setup:**
- Flask-Mail with SMTP
- Gmail recommended for development (with App Password)
- SendGrid for production

### 6. Analytics (Basic)

**Monthly Total Calculation:**
- Sum all subscriptions due in selected month
- Convert all to home currency
- Show comparison to previous month

**Category Breakdown:**
- Pie chart or bar chart (Phase 2)
- Show spending by category
- All in home currency

---

## 🎨 UI/UX REQUIREMENTS

### Design Philosophy
- **Modern & Clean:** Inspired by modern SaaS apps (Linear, Notion)
- **Color Palette:**
  - Primary: Indigo/Blue (#6366f1)
  - Success: Green (#10b981)
  - Warning: Orange (#f59e0b)
  - Danger: Red (#ef4444)
  - Background: Gradient from blue-50 to indigo-100

### Layout Structure
```
┌─────────────────────────────────────────┐
│  Header (Logo, User Name, Add Button)  │
├─────────────────────────────────────────┤
│  Stats Cards (4 cards in row)          │
├─────────────────────────────────────────┤
│  Upcoming Payments (Timeline)           │
├─────────────────────────────────────────┤
│  All Subscriptions (Grid)               │
└─────────────────────────────────────────┘
```

### Responsive Behavior
- **Desktop (1024px+):** 4 stat cards, 3-column subscription grid
- **Tablet (768px-1023px):** 2 stat cards per row, 2-column grid
- **Mobile (<768px):** Stacked layout, 1 column everything

### Interactions
- **Hover Effects:** Cards lift with shadow
- **Loading States:** Skeleton screens or spinners
- **Empty States:** Friendly messages with call-to-action
- **Error Handling:** Toast notifications or inline messages

---

## 📊 DATABASE SCHEMA

### Users Table
```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    home_currency VARCHAR(3) DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Subscriptions Table
```sql
CREATE TABLE subscriptions (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(36) REFERENCES users(id) ON DELETE CASCADE,
    
    -- Basic Info
    service_name VARCHAR(255) NOT NULL,
    logo VARCHAR(10) DEFAULT '📦',
    color VARCHAR(7) DEFAULT '#6366f1',
    category VARCHAR(100),
    
    -- Pricing
    cost DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    
    -- Billing
    billing_cycle VARCHAR(20) DEFAULT 'Monthly',
    billing_cycle_value INTEGER DEFAULT 1,
    
    -- Dates
    start_date DATE DEFAULT CURRENT_DATE,
    next_billing_date DATE NOT NULL,
    trial_end_date DATE,
    last_payment_date DATE,
    
    -- Settings
    reminder_days INTEGER DEFAULT 3,
    notification_enabled BOOLEAN DEFAULT TRUE,
    is_trial BOOLEAN DEFAULT FALSE,
    is_shared BOOLEAN DEFAULT FALSE,
    shared_with_count INTEGER,
    my_share_percentage DECIMAL(5,2) DEFAULT 100.00,
    
    -- Status
    status VARCHAR(20) DEFAULT 'active',
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_subscriptions ON subscriptions(user_id, status);
CREATE INDEX idx_next_billing ON subscriptions(next_billing_date);
```

### Notification Logs Table
```sql
CREATE TABLE notification_logs (
    id VARCHAR(36) PRIMARY KEY DEFAULT gen_random_uuid(),
    subscription_id VARCHAR(36) REFERENCES subscriptions(id) ON DELETE CASCADE,
    notification_type VARCHAR(50),
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivered BOOLEAN DEFAULT FALSE
);
```

---

## 🔌 API ENDPOINTS

### Authentication
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
```

### Subscriptions
```
GET    /api/subscriptions          # Get all user subscriptions
POST   /api/subscriptions          # Create new subscription
GET    /api/subscriptions/:id      # Get single subscription
PUT    /api/subscriptions/:id      # Update subscription
DELETE /api/subscriptions/:id      # Cancel subscription
GET    /api/subscriptions/upcoming # Get upcoming (30 days)
```

### Analytics
```
GET    /api/analytics/monthly-total?month=12&year=2024
GET    /api/analytics/by-category
```

### Request/Response Examples

**Register User:**
```json
POST /api/auth/register
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe",
  "home_currency": "USD"
}

Response:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": "uuid-here",
    "email": "user@example.com",
    "name": "John Doe",
    "home_currency": "USD"
  }
}
```

**Create Subscription:**
```json
POST /api/subscriptions
Headers: Authorization: Bearer <token>
{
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
}

Response:
{
  "id": "uuid-here",
  "service_name": "Netflix",
  "logo": "🎬",
  "color": "#E50914",
  "cost": 15.99,
  "currency": "USD",
  "billing_cycle": "Monthly",
  "next_billing_date": "2025-01-15",
  "status": "active"
}
```

---

## 🎯 PRESET SERVICES CATALOGUE

**Pre-populate these popular services for quick selection:**

### Entertainment (10)
- Netflix (🎬, #E50914)
- Spotify (🎵, #1DB954)
- Disney+ (🏰, #113CCF)
- Apple TV+ (📺, #000000)
- HBO Max (🎭, #B6007E)
- YouTube Premium (▶️, #FF0000)
- Amazon Prime (📦, #FF9900)
- Hulu (🟢, #1CE783)
- Crunchyroll (🍥, #F47521)
- Audible (🎧, #FF9900)

### Development/Hosting (15)
- AWS (☁️, #FF9900)
- Railway (🚂, #0B0D0E)
- Vercel (▲, #000000)
- DigitalOcean (🌊, #0080FF)
- Heroku (💜, #430098)
- GitHub Pro (⚙️, #181717)
- GitLab (🦊, #FC6D26)
- GoDaddy (🌐, #1BDBDB)
- Namecheap (📛, #FF6C2C)
- Cloudflare (☁️, #F38020)
- Render (🎨, #46E3B7)
- Supabase (⚡, #3ECF8E)
- PlanetScale (🪐, #000000)
- MongoDB Atlas (🍃, #00ED64)
- Fly.io (🪰, #7B3FF2)

### Design/Creative (8)
- Adobe CC (🎨, #FF0000)
- Figma (🎨, #F24E1E)
- Canva Pro (✨, #00C4CC)
- Sketch (💎, #FDB300)
- InVision (💭, #FF3366)
- Framer (🎬, #0055FF)
- Adobe Stock (📷, #FF0000)
- Dribbble Pro (🏀, #EA4C89)

### Business/Productivity (12)
- Slack (💬, #4A154B)
- Notion (📝, #000000)
- Monday.com (📊, #FF3D57)
- Asana (✓, #F06A6A)
- Trello (📋, #0079BF)
- ClickUp (⚡, #7B68EE)
- Zoom (🎥, #2D8CFF)
- Microsoft 365 (🖥️, #0078D4)
- Google Workspace (📧, #4285F4)
- Dropbox (📦, #0061FF)
- LastPass (🔐, #D32D27)
- 1Password (🔑, #0094F5)

### Tools/Other (5)
- OpenAI API (🤖, #10A37F)
- Stripe (💳, #635BFF)
- Twilio (📱, #F22F46)
- SendGrid (✉️, #1A82E2)
- Mailchimp (📬, #FFE01B)

---

## 🚀 SMART FEATURES (Phase 2 Priority)

### 1. Free Trial Killer 🎯
**Problem:** People forget to cancel free trials and get charged

**Solution:**
- Toggle "Is this a free trial?" when adding subscription
- Set trial end date
- **Smart Alert Timing:** Send notification 24-48 hours BEFORE trial ends (not on the day)
- Escalating reminders: 48h, 24h, 12h before conversion
- "TRIAL" badge on cards with countdown
- Suggest using virtual card (Privacy.com, Revolut)
- Direct link to cancellation page

### 2. Usage Sentiment Tracker 📊
**Problem:** People pay for subscriptions they don't use

**Solution:**
- Monthly check-in: "Did you use these services this month?"
- Tinder-style swipe interface: Left = Didn't Use, Right = Used
- Track usage pattern over time (3-month rolling)
- **Smart Suggestions:** "You haven't used Disney+ in 90 days. Save $131.88/year by canceling"
- Visual indicators: "Used 2/6 months"
- Gentle nudges, not pushy

### 3. Split-Cost Calculator 👥
**Problem:** Sharing family/team plans but splitting costs manually

**Solution:**
- Mark subscription as "Shared"
- Add number of people splitting
- Assign names or just count
- Set split ratios (equal or custom percentages)
- Display: "Netflix Family: $19.99 total, Your Share: $5.00"
- Track who paid last
- Settlement calculator: "You're owed $15 this month"

### 4. Price Change Detector 📈
**Problem:** Services increase prices without notice

**Solution:**
- Track price history in JSONB column
- Compare current charge against last charge
- Alert user: "Netflix increased from $12.99 to $15.99 (+23%)"
- Show price trend over time
- Industry benchmarking: "15% above competitors"

### 5. Duplicate Detection 🔍
**Problem:** Paying for overlapping services

**Solution:**
- AI identifies duplicates: "You have both Spotify and Apple Music"
- Overlap detection: "YouTube Premium includes Music"
- Consolidation suggestions with savings estimate
- "Save $120/year by canceling Apple Music"

---

## 🔐 SECURITY REQUIREMENTS

### Must Have (MVP)
- ✅ JWT secret: 32+ random characters, stored in env variable
- ✅ Password hashing with bcrypt (salt rounds: 12)
- ✅ HTTPS in production (enforced)
- ✅ All secrets in environment variables (.env)
- ✅ Input validation and sanitization
- ✅ SQL injection prevention (SQLAlchemy ORM handles this)
- ✅ CORS properly configured (specific origins, not *)
- ✅ Rate limiting on auth endpoints

### Recommended (Phase 2)
- Refresh tokens (separate from access tokens)
- 2FA support (TOTP)
- Session timeout handling
- Account lockout after failed login attempts
- Audit logging for sensitive operations
- CSRF protection
- Content Security Policy headers

---

## 🐳 DOCKER SETUP

### docker-compose.yml Structure
```yaml
version: '3.8'

services:
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: subtracker
      POSTGRES_PASSWORD: securepassword
      POSTGRES_DB: subtracker
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      DATABASE_URL: postgresql://subtracker:securepassword@db:5432/subtracker
      JWT_SECRET_KEY: change-this-in-production
      FLASK_ENV: development
    depends_on:
      - db
    volumes:
      - ./backend:/app

  frontend:
    build: ./frontend
    ports:
      - "5173:5173"
    environment:
      VITE_API_URL: http://localhost:5000/api
    volumes:
      - ./frontend:/app
      - /app/node_modules

volumes:
  postgres_data:
```

---

## 📝 DEVELOPMENT WORKFLOW

### Initial Setup
1. **Create project structure:**
```
subscription-tracker/
├── backend/
│   ├── app.py
│   ├── config.py
│   ├── models.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── auth.py
│   │   ├── subscriptions.py
│   │   └── analytics.py
│   └── services/
│       ├── currency.py
│       ├── notifications.py
│       └── scheduler.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── docker-compose.yml
```

2. **Backend first approach:**
   - Set up Flask app structure
   - Create database models
   - Implement auth endpoints
   - Test with curl/Postman
   - Implement subscription CRUD
   - Add background job scheduler
   - Test email notifications

3. **Frontend development:**
   - Set up Vite + React + TypeScript
   - Configure TailwindCSS
   - Create auth context
   - Build login/register forms
   - Create dashboard layout
   - Implement API integration
   - Add subscription forms

### Git Workflow
```bash
# Feature branches
git checkout -b feature/auth-system
git checkout -b feature/subscription-crud
git checkout -b feature/notifications

# Commit messages
feat: add user authentication
fix: resolve currency conversion bug
docs: update API documentation
```

---

## 🧪 TESTING STRATEGY

### Backend Tests
- Unit tests for models
- Integration tests for API endpoints
- Test authentication flow
- Test currency conversion
- Test notification scheduling

### Frontend Tests
- Component testing with React Testing Library
- E2E tests with Playwright (Phase 2)
- API mock testing

---

## 📦 DEPLOYMENT CHECKLIST

### Pre-Deployment
- [ ] Change all default passwords
- [ ] Generate strong JWT secret
- [ ] Configure email SMTP (SendGrid recommended)
- [ ] Test database migrations
- [ ] Set up environment variables
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Test notification system
- [ ] Verify exchange rate API limits

### Railway Deployment
1. Create PostgreSQL database
2. Deploy backend with env variables
3. Deploy frontend with VITE_API_URL
4. Configure custom domain (optional)
5. Test production build

### Coolify Deployment
1. Push docker-compose.yml
2. Configure environment variables
3. Deploy with one click
4. Access via generated URL

---

## 🎯 SUCCESS METRICS (MVP)

### User Metrics
- User registration rate
- Active subscriptions per user (target: 5-10)
- Retention rate (30-day)
- Notification open rate

### Technical Metrics
- API response time (<200ms)
- Database query performance
- Uptime (target: 99.5%)
- Background job success rate

---

## 💰 MONETIZATION STRATEGY (Future)

### Freemium Model
- **Free:** 5 subscriptions, basic notifications
- **Personal ($5/month):** Unlimited subscriptions, advanced features
- **Family ($10/month):** Multi-user, sharing features
- **Business ($20/month):** Team features, API access

---

## 📋 TODO LIST (Prioritized)

### Immediate (Week 1)
- [ ] Set up project structure
- [ ] Initialize Git repository
- [ ] Create database schema
- [ ] Implement user authentication
- [ ] Build subscription CRUD endpoints
- [ ] Create basic frontend layout

### Week 2
- [ ] Implement currency conversion
- [ ] Build dashboard with stats
- [ ] Add upcoming payments view
- [ ] Implement email notifications
- [ ] Test end-to-end flow

### Week 3
- [ ] Polish UI/UX
- [ ] Add error handling
- [ ] Implement loading states
- [ ] Write documentation
- [ ] Deploy to staging

### Week 4
- [ ] User testing
- [ ] Bug fixes
- [ ] Performance optimization
- [ ] Deploy to production
- [ ] Launch! 🚀

---

## 🆘 COMMON ISSUES & SOLUTIONS

### Database Connection Fails
```bash
# Check PostgreSQL is running
sudo systemctl status postgresql

# Verify connection string
echo $DATABASE_URL
```

### CORS Errors
```python
# Ensure in app.py:
CORS(app, origins=['http://localhost:5173'])
```

### Email Not Sending
```python
# For Gmail, use App Password not regular password
# Enable 2FA, then create App Password in Google Account
```

---

## 📚 RESOURCES

### Documentation
- Flask: https://flask.palletsprojects.com/
- React: https://react.dev/
- PostgreSQL: https://www.postgresql.org/docs/
- TailwindCSS: https://tailwindcss.com/docs

### Tools
- API Testing: Postman or Insomnia
- Database Client: TablePlus or DBeaver
- Email Testing: Mailtrap.io

---

## ✅ DEFINITION OF DONE

A feature is complete when:
- [ ] Code is written and tested
- [ ] API endpoint documented
- [ ] Frontend integrated
- [ ] Error handling implemented
- [ ] Loading states added
- [ ] Mobile responsive
- [ ] Git committed with clear message
- [ ] Deployed to staging

---

**END OF PROJECT BRIEF**

This document contains everything needed to build SubTracker MVP.
Refer to this document throughout development to stay aligned with project goals.