# 🥝 FruityHealth — AI-Powered Therapeutic Breakfast Bowl Platform

Hyderabad's first medically-aware, AI-personalized fruit bowl subscription service for IT professionals.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm

### Installation

```bash
# 1. Clone or unzip the project
cd fruityhealth

# 2. Install all dependencies (server + client)
npm install
cd client && npm install && cd ..

# 3. Start development (both servers)
npm run dev
```

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

---

## 🎯 Demo Accounts

| Account | Email | Password | Access |
|---------|-------|----------|--------|
| Demo User | demo@fruityhealth.in | demo123 | Full user access (onboarding complete) |
| Admin | admin@fruityhealth.in | admin123 | Admin panel + all features |

Or **register a new account** and go through the 5-step onboarding!

---

## 🏗️ Project Structure

```
fruityhealth/
├── server/
│   ├── index.js                  # Express server entry
│   ├── models/
│   │   ├── User.js               # User schema with health profile
│   │   ├── Bowl.js               # Bowl + UserBowl schemas
│   │   └── Subscription.js       # Subscription + Order schemas
│   ├── routes/
│   │   ├── auth.js               # Register, login, /me
│   │   ├── users.js              # Onboarding, profile, wellness
│   │   ├── bowls.js              # Signature bowls, AI generate
│   │   ├── subscriptions.js      # Plans, create, pause, cancel
│   │   ├── orders.js             # Order history, tracking, rating
│   │   ├── chatbot.js            # AI nutrition Q&A
│   │   ├── admin.js              # Stats, users, orders
│   │   └── allRoutes.js          # All routes + mock data
│   ├── controllers/
│   │   └── recommendationEngine.js  # Rule-based AI engine
│   ├── middleware/
│   │   └── auth.js               # JWT auth middleware
│   └── data/
│       └── masterData.js         # Ingredients DB + condition rules
│
├── client/src/
│   ├── pages/
│   │   ├── LandingPage.js        # Marketing home page
│   │   ├── AuthPage.js           # Login + Register
│   │   ├── OnboardingPage.js     # 5-step health quiz
│   │   ├── DashboardPage.js      # User dashboard + analytics
│   │   ├── BowlBuilderPage.js    # Signature + custom bowl builder
│   │   ├── SubscriptionPage.js   # Plans + mock payment
│   │   ├── OrdersPage.js         # Order history + tracking
│   │   ├── ChatbotPage.js        # AI nutrition chat
│   │   ├── AdminPage.js          # Admin panel
│   │   └── ProfilePage.js        # User profile management
│   ├── components/
│   │   └── layout/Navbar.js      # Responsive navigation
│   ├── context/
│   │   └── AuthContext.js        # Auth state + axios interceptors
│   └── styles/
│       └── global.css            # Design system + utilities
```

---

## 🥗 Key Features

### AI Bowl Recommendation Engine
- **Rule-based system** — No external AI API required
- `CONDITION_RULES`: Per-condition ingredient recommendations + forbidden lists
- `GOAL_MAPPINGS`: Priority ingredients per wellness goal
- `generateRecommendation(userProfile)` — Scores all ingredients, selects best combination
- `answerQuery(query, userProfile)` — Nutrition chatbot with condition-aware responses

### Health Conditions Supported
PCOS/PCOD · Diabetes · Thyroid (Hypo/Hyper) · Heart Disease · Hypertension · Anaemia · Gut Issues · Obesity · Fatigue · General Wellness

### Subscription Plans
| Plan | Price | Deliveries |
|------|-------|-----------|
| 7-Day Trial | ₹699 | 7 daily |
| Monthly Wellness | ₹2,499 | 26/month |
| Corporate | ₹8,000 | 10+ employees |

### Mock Payment Flow
- No Razorpay integration required
- Mock UPI + card payment modal
- Auto-generates transaction IDs
- Ready to swap with real gateway

---

## ⚙️ Environment Variables (.env)

```env
PORT=5000
MONGODB_URI=mongodb+srv://...  # Optional — falls back to mock data
JWT_SECRET=your_secret_key
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

> **MongoDB is optional** — the app runs fully in mock/in-memory mode if MongoDB is unavailable. All routes have mock fallbacks.

---

## 📦 Tech Stack

**Frontend**: React 18, React Router 6, Framer Motion, Recharts, React Hot Toast, React Circular Progressbar

**Backend**: Node.js, Express, Mongoose, JWT, bcryptjs

**Database**: MongoDB Atlas (with in-memory mock fallback)

**Design**: Playfair Display + DM Sans fonts, CSS Variables design system, CSS Modules for components

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/users/onboarding | Save onboarding step |
| GET | /api/users/dashboard | Dashboard data |
| GET | /api/users/ai-profile | AI recommendation |
| GET | /api/bowls | All signature bowls |
| POST | /api/bowls/ai-generate | Generate personalized bowl |
| GET | /api/subscriptions/plans | Available plans |
| POST | /api/subscriptions/create | Create subscription |
| GET | /api/orders/my | User's orders |
| POST | /api/chatbot/ask | AI nutrition Q&A |
| GET | /api/admin/stats | Admin KPIs |

---

## 🔄 Adding Real Razorpay

When ready, replace `MockPaymentModal` in `SubscriptionPage.js` with:

```js
const razorpay = new window.Razorpay({
  key: process.env.REACT_APP_RAZORPAY_KEY,
  amount: plan.price * 100,
  currency: 'INR',
  name: 'FruityHealth',
  handler: (response) => handlePaymentSuccess(response),
});
razorpay.open();
```

---

## 📍 Delivery Coverage — Hyderabad

HITEC City · Gachibowli · Madhapur · Financial District · Kondapur · Manikonda · Banjara Hills · Jubilee Hills · Kukatpally · Miyapur

---

Built with 🥝 for Hyderabad's health-conscious IT professionals.
