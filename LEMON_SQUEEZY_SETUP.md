# Lemon Squeezy Integration Guide for SubTracker

## ✅ What's Been Implemented

### 1. **Database Migration**
- ✓ Removed old Stripe columns (`stripe_customer_id`, `stripe_subscription_id`)
- ✓ Added Lemon Squeezy columns:
  - `lemon_customer_id` - Customer ID from Lemon Squeezy
  - `lemon_subscription_id` - Active subscription ID
  - `lemon_variant_id` - Product variant (751629 for PRO, 751625 for FAMILY)
  - `lemon_update_url` - URL for users to update payment method

### 2. **Backend Webhook Handler** (`backend/routes/lemonsqueezy.py`)
- ✓ Endpoint: `POST /api/webhooks/lemon`
- ✓ HMAC signature verification for security
- ✓ Event handlers:
  - `subscription_created` → Activates user's plan
  - `subscription_updated` → Handles plan upgrades/downgrades
  - `subscription_cancelled/expired` → Downgrades to BASIC
  - `subscription_resumed` → Reactivates subscription
- ✓ Extracts `user_id` from `meta.custom_data` webhook payload

### 3. **Frontend Checkout Integration**
- ✓ `Pricing.tsx` - Full pricing page component
- ✓ `UpgradeModal.tsx` - Updated with Lemon Squeezy checkout
- ✓ Checkout URL format: `https://sub-tracker.lemonsqueezy.com/checkout/buy/{VARIANT_ID}?checkout[custom][user_id]={USER_ID}`
- ✓ Opens in new tab for seamless user experience

## 🔧 Configuration Required

### Step 1: Update Your `.env` File

Add these variables to `backend/.env`:

```env
# Lemon Squeezy Configuration
LEMONSQUEEZY_WEBHOOK_SECRET=your_webhook_secret_here
```

**Where to find these:**
1. Go to https://app.lemonsqueezy.com/settings/webhooks
2. Create a new webhook
3. Copy your signing secret

### Step 2: Configure Lemon Squeezy Webhook

1. **Login to Lemon Squeezy Dashboard**: https://app.lemonsqueezy.com
2. **Go to Settings → Webhooks**: https://app.lemonsqueezy.com/settings/webhooks
3. **Click "+" to create a new webhook**
4. **Set the callback URL** to: `https://your-domain.com/api/webhooks/lemon`
5. **Select these events:**
   - ✅ `subscription_created`
   - ✅ `subscription_updated`
   - ✅ `subscription_cancelled`
   - ✅ `subscription_expired`
   - ✅ `subscription_resumed`
6. **Copy the Signing Secret** and add it to your `.env` as `LEMONSQUEEZY_WEBHOOK_SECRET`

### Step 3: Update Frontend Store Name

In both files, replace `'sub-tracker'` with your actual Lemon Squeezy store subdomain:

**Files to update:**
- `frontend/src/components/UpgradeModal.tsx` (line 12)
- `frontend/src/pages/Pricing.tsx` (line 5)

```tsx
const LEMON_STORE = 'your-store-name'; // e.g., 'subtracker' or 'mystore'
```

### Step 4: Verify Variant IDs

Make sure these match your Lemon Squeezy products:
- PRO Plan: `751629`
- FAMILY Plan: `751625`

## 🧪 Testing the Integration

### Test Mode (Sandbox)
1. Use Lemon Squeezy test mode products
2. Use test card: `4242 4242 4242 4242`
3. Any future expiry date
4. Any 3-digit CVC

### Production Testing Checklist
- [ ] Webhook endpoint is publicly accessible
- [ ] Webhook secret is correctly set in `.env`
- [ ] User can click "Upgrade" and reach Lemon Squeezy checkout
- [ ] After payment, webhook is received
- [ ] User's tier is updated in database
- [ ] User can see their plan change in the app

## 📊 Webhook Event Flow

```
User clicks "Upgrade to PRO"
    ↓
Opens Lemon Squeezy checkout with user_id in URL
    ↓
User completes payment
    ↓
Lemon Squeezy sends webhook to /api/webhooks/lemon
    ↓
Backend verifies signature
    ↓
Extracts user_id from meta.custom_data
    ↓
Updates user.tier to 'PRO' in database
    ↓
Stores lemon_customer_id, lemon_subscription_id, etc.
    ↓
User sees PRO features unlocked!
```

## 🎯 Variant to Tier Mapping

| Variant ID | Plan Name | Tier in DB | Price |
|-----------|-----------|------------|-------|
| 751629 | Pro | `PRO` | $2.99/month |
| 751625 | Premium/Family | `FAMILY` | $9.99/month |

## 🛠️ Troubleshooting

### Webhook Not Receiving Events
1. Check webhook URL is correct and publicly accessible
2. Verify `LEMONSQUEEZY_WEBHOOK_SECRET` matches Dashboard
3. Check Lemon Squeezy Dashboard → Webhooks → Recent Deliveries for errors

### User Not Upgrading After Payment
1. Check webhook logs in your backend console
2. Verify `user_id` is being passed in checkout URL
3. Check database to see if `lemon_subscription_id` is being set

### Signature Verification Failing
1. Ensure `LEMONSQUEEZY_WEBHOOK_SECRET` is exact match
2. No extra spaces or quotes in `.env` file
3. Secret should be just the hash, not including any prefix

## 🚀 Next Steps (Optional Enhancements)

1. **Add subscription management page** - Let users update payment methods via `lemon_update_url`
2. **Email notifications** - Send confirmation emails when tier changes
3. **Usage tracking** - Log when webhooks are received for analytics
4. **Cancellation flow** - Add self-service cancellation
5. **Annual billing** - Create separate variants for yearly plans

## 📝 Important Notes

- Users must be **logged in** to upgrade (we need their `user_id`)
- The 14-day trial remains automatic for new users
- Manual tier changes via Admin Dashboard still work
- BASIC tier users are still locked to USD currency
- Free tier users can always downgrade themselves

## ✅ Files Modified/Created

**Backend:**
- ✓ `backend/models.py` - Updated User model
- ✓ `backend/app.py` - Registered Lemon Squeezy blueprint
- ✓ `backend/routes/lemonsqueezy.py` - **NEW** Webhook handler
- ✓ `backend/migrate_lemonsqueezy.py` - **NEW** Migration script

**Frontend:**
- ✓ `frontend/src/components/UpgradeModal.tsx` - Updated with checkout
- ✓ `frontend/src/pages/Pricing.tsx` - **NEW** Pricing page

---

**Need Help?** Check the Lemon Squeezy documentation: https://docs.lemonsqueezy.com/guides/developer-guide/webhooks
