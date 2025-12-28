# SubTracker Frontend

Modern React frontend for the SubTracker subscription management application.

## 🛠️ Tech Stack

- **Framework:** React 18 + TypeScript
- **Build Tool:** Vite
- **Styling:** TailwindCSS
- **Icons:** Lucide React
- **State Management:** React Context API
- **HTTP Client:** Axios
- **Routing:** React Router v6

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── Header.tsx
│   │   ├── StatsCards.tsx
│   │   ├── UpcomingPayments.tsx
│   │   ├── SubscriptionGrid.tsx
│   │   ├── AddSubscriptionModal.tsx
│   │   └── ProtectedRoute.tsx
│   ├── context/           # React Context providers
│   │   └── AuthContext.tsx
│   ├── pages/             # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   └── Dashboard.tsx
│   ├── services/          # API services
│   │   └── api.ts
│   ├── types/             # TypeScript type definitions
│   │   └── index.ts
│   ├── App.tsx            # Main app component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

```bash
# From the root directory
docker-compose up frontend
```

Frontend will be available at: http://localhost:5173

### Option 2: Local Development

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   # Edit .env if needed
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

The app will open at http://localhost:5173

## 🎨 Features

### Authentication
- ✅ User registration with validation
- ✅ Email/password login
- ✅ JWT token management
- ✅ Protected routes
- ✅ Persistent sessions (localStorage)

### Dashboard
- ✅ Stats cards (monthly total, active subscriptions, upcoming payments)
- ✅ Upcoming payments timeline with urgency color coding
- ✅ Subscription grid with card-based layout
- ✅ Responsive design (mobile, tablet, desktop)

### Subscription Management
- ✅ Add subscription modal with comprehensive form
- ✅ Edit subscription (inline or modal)
- ✅ Delete/cancel subscription with confirmation
- ✅ Trial badge indicators
- ✅ Custom logos (emojis) and colors

### UI/UX
- ✅ Modern gradient background
- ✅ Card-based layouts with hover effects
- ✅ Loading states with spinners
- ✅ Error handling with toast messages
- ✅ Empty states with friendly messages
- ✅ Fully responsive design

## 📝 Available Scripts

```bash
# Development
npm run dev          # Start dev server

# Build
npm run build        # Build for production
npm run preview      # Preview production build

# Linting
npm run lint         # Run ESLint
```

## 🎨 UI Components

### Header
- Logo and branding
- Add subscription button
- User info display
- Logout functionality

### StatsCards
- Monthly total spending
- Active subscription count
- Upcoming payments count
- Growth indicators

### UpcomingPayments
- Timeline view of next 30 days
- Color-coded urgency (red/orange/yellow/green)
- Trial badges
- Days until payment

### SubscriptionGrid
- 3-column responsive grid
- Service logo with brand colors
- Category tags
- Quick actions (edit, delete)

### AddSubscriptionModal
- Full-screen modal form
- All subscription fields
- Category selection
- Custom emoji/color picker
- Form validation

## 🔒 Authentication Flow

1. User registers or logs in
2. JWT token stored in localStorage
3. Token included in all API requests
4. Protected routes check authentication
5. Auto-redirect to login if token expires

## 🌐 API Integration

All API calls handled through `services/api.ts`:

- **Base URL:** Configurable via `VITE_API_URL`
- **Auto Token Injection:** Axios interceptor adds JWT to requests
- **Error Handling:** Auto-redirect to login on 401
- **Type Safety:** Full TypeScript support

## 🎨 Design System

### Colors
- **Primary:** Indigo (#6366f1)
- **Success:** Green (#10b981)
- **Warning:** Orange (#f59e0b)
- **Danger:** Red (#ef4444)
- **Background:** Blue-to-indigo gradient

### Typography
- Using system fonts for best performance
- Bold headings, regular body text
- Responsive sizing

### Components
- Reusable button classes (`btn-primary`, `btn-secondary`)
- Input field styles (`input-field`)
- Card styles with hover effects

## 📱 Responsive Breakpoints

- **Mobile:** < 768px (1 column)
- **Tablet:** 768px - 1023px (2 columns)
- **Desktop:** 1024px+ (3-4 columns)

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.ts
server: {
  port: 3000  // or any other port
}
```

### API Connection Fails
- Check `VITE_API_URL` in `.env`
- Ensure backend is running on port 5000
- Check browser console for CORS errors

### Build Errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

Output will be in `dist/` folder.

### Environment Variables
Set `VITE_API_URL` to your production backend URL:
```env
VITE_API_URL=https://api.subtracker.app/api
```

## 📚 Next Steps

- [ ] Add edit subscription functionality
- [ ] Implement category filtering
- [ ] Add sorting options
- [ ] Create analytics charts
- [ ] Add preset services catalogue
- [ ] Implement dark mode
- [ ] Add export functionality

## 📄 License

Part of the SubTracker application.
