<div align="center">

# 💸 Budget-Flow

### AI-Powered Personal Finance Tracker

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Groq AI](https://img.shields.io/badge/Groq-AI%20Insights-FF6B35?style=for-the-badge&logo=lightning&logoColor=white)](https://console.groq.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

**Budget-Flow** is a full-stack expense tracking application with real-time AI-powered financial insights, interactive charts, smart budget management, and one-click PDF report generation.

[✨ Features](#-features) · [🚀 Quick Start](#-quick-start) · [🏗️ Architecture](#-architecture) · [📡 API Reference](#-api-reference) · [🤝 Contributing](#-contributing)

</div>

---

## ✨ Features

| Category | Highlights |
|---|---|
| 🤖 **AI Insights** | Groq-powered (LLaMA 3.3 70B) financial advice with rule-based fallback |
| 📊 **Interactive Charts** | Monthly bar charts & category pie charts via Recharts |
| 💼 **Budget Manager** | Set monthly budgets with live spending percentage tracker |
| 📄 **PDF Reports** | One-click monthly financial report export via jsPDF |
| 🔐 **Secure Auth** | JWT-based authentication with bcrypt password hashing |
| 📱 **Responsive UI** | Mobile-first design with Tailwind CSS |
| ⚡ **Fast Dev** | Vite (frontend) + Nodemon (backend) hot reload |

---

## 🏗️ Architecture

```
Expense Tracker/
├── 📁 backend/                  # Node.js + Express REST API
│   ├── config/
│   │   └── db.js                # MongoDB connection (Mongoose)
│   ├── controllers/
│   │   ├── authController.js    # Register / Login / Me
│   │   ├── budgetController.js  # CRUD for monthly budgets
│   │   ├── expenseController.js # Legacy expense endpoints
│   │   ├── insightController.js # Groq AI insight generation
│   │   └── transactionController.js
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT protect middleware
│   │   ├── errorHandler.js      # Global error handler
│   │   └── notFound.js          # 404 handler
│   ├── models/
│   │   ├── Budget.js
│   │   ├── Expense.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── expenseRoutes.js
│   │   ├── insightRoutes.js
│   │   └── transactionRoutes.js
│   ├── .env                     # ← not committed (see .gitignore)
│   ├── server.js                # Express app entry point
│   └── package.json
│
└── 📁 frontend/                 # React 19 + Vite + Tailwind CSS
    └── src/
        ├── components/
        │   ├── AIInsightsCard.jsx
        │   ├── BudgetCard.jsx / BudgetModal.jsx
        │   ├── CategoryPieChart.jsx
        │   ├── MonthlyBarChart.jsx
        │   ├── Navbar.jsx / Sidebar.jsx
        │   ├── PrivateRoute.jsx
        │   └── ReportModal.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── hooks/
        │   ├── useAuth.js
        │   ├── useBudget.js
        │   ├── useInsights.js
        │   └── useTransactions.js
        ├── pages/
        │   ├── DashboardPage.jsx
        │   ├── LandingPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   └── TransactionsPage.jsx
        ├── services/
        │   ├── api.js           # Axios base instance
        │   ├── authService.js
        │   ├── budgetService.js
        │   ├── insightService.js
        │   └── transactionService.js
        └── utils/
            └── generateReport.js # jsPDF report builder
```

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18.x |
| npm | ≥ 9.x |
| MongoDB | Atlas cluster (free tier works) |

### 1 · Clone & Install

```bash
# Clone the repository
git clone https://github.com/your-username/expense-tracker.git
cd expense-tracker

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2 · Configure Environment Variables

Create `backend/.env` based on the template below:

```env
# ── Server ──────────────────────────────────────────────
PORT=5000
NODE_ENV=development

# ── MongoDB Atlas ────────────────────────────────────────
MONGO_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/budgetflow

# ── JWT ──────────────────────────────────────────────────
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRE=30d

# ── Groq AI  (free key at https://console.groq.com) ─────
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> ⚠️ **Never commit `.env` to version control.** It is already listed in `.gitignore`.

### 3 · Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

The app will open at **http://localhost:5173** 🎉

---

## 📡 API Reference

### Base URL
```
http://localhost:5000/api
```

### Authentication  `POST /auth/...`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | Public | Create new account |
| `POST` | `/auth/login` | Public | Login & receive JWT |
| `GET`  | `/auth/me` | 🔒 Private | Get current user profile |

### Transactions  `/transactions`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET`    | `/transactions` | 🔒 | List all (supports `?type`, `?category`, `?startDate`, `?endDate`, `?sort`) |
| `GET`    | `/transactions/summary` | 🔒 | Income / expense totals + category breakdown |
| `GET`    | `/transactions/:id` | 🔒 | Get single transaction |
| `POST`   | `/transactions` | 🔒 | Create transaction |
| `PUT`    | `/transactions/:id` | 🔒 | Update transaction |
| `DELETE` | `/transactions/:id` | 🔒 | Delete transaction |

**Transaction body:**
```json
{
  "amount": 1500,
  "type": "expense",
  "category": "Food",
  "date": "2024-04-10",
  "note": "Groceries at BigBasket"
}
```

### Budgets  `/budgets`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET`    | `/budgets` | 🔒 | All budgets |
| `GET`    | `/budgets/current` | 🔒 | Current month budget + spend |
| `GET`    | `/budgets/:month/:year` | 🔒 | Budget for specific month |
| `POST`   | `/budgets` | 🔒 | Set / update a budget |
| `DELETE` | `/budgets/:id` | 🔒 | Delete budget |

### AI Insights  `/insights`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/insights` | 🔒 | Generate 4 AI insights from last 60 days |

**Response:**
```json
{
  "success": true,
  "data": {
    "insights": [
      { "type": "warning", "icon": "⚠️", "title": "High food spending", "message": "Food costs ₹5,200 — 62% of total expenses this month." }
    ],
    "period": { "currentMonth": "April", "previousMonth": "March" },
    "generatedAt": "2024-04-10T21:00:00.000Z",
    "source": "ai:llama-3.3-70b-versatile"
  }
}
```

> If Groq is unavailable the `source` field returns `"rule-based"` and deterministic fallback insights are served — the endpoint **never** fails.

---

## 🧠 AI Insights — How It Works

```
User Transactions (last 60 days)
        │
        ▼
  Aggregate by month
  (income, expenses, category breakdown)
        │
        ▼
  Build compact prompt
        │
   ┌────┴────────────────────────────┐
   │  Try Groq models in order:     │
   │  1. llama-3.3-70b-versatile    │
   │  2. llama3-70b-8192            │
   │  3. mixtral-8x7b-32768         │
   └────┬────────────────────────────┘
        │  All fail?
        ▼
  Rule-based fallback
  (savings rate, top category,
   MoM change, actionable tip)
        │
        ▼
  4 structured insight cards
  [{type, icon, title, message}]
```

---

## 🛠️ Tech Stack

### Backend
| Package | Purpose |
|---|---|
| `express` | REST API framework |
| `mongoose` | MongoDB ODM |
| `groq-sdk` | AI insight generation (LLaMA 3.3) |
| `jsonwebtoken` | JWT auth tokens |
| `bcryptjs` | Password hashing |
| `cors` | Cross-origin resource sharing |
| `morgan` | HTTP request logger |
| `dotenv` | Environment variables |
| `nodemon` | Dev hot-reload |

### Frontend
| Package | Purpose |
|---|---|
| `react` + `react-dom` | UI library |
| `react-router-dom` | Client-side routing |
| `tailwindcss` | Utility-first CSS framework |
| `recharts` | Interactive data charts |
| `axios` | HTTP client |
| `jspdf` + `jspdf-autotable` | PDF report generation |
| `vite` | Build tool & dev server |

---

## 🔐 Security Notes

- All transaction, budget and insight routes are protected with JWT via `authMiddleware.js`
- Passwords are hashed with **bcrypt** — never stored in plain text
- MongoDB queries are always scoped to `req.user.id` — users cannot access each other's data
- `.env` is excluded from version control via `.gitignore`
- JWT secrets should be rotated before deploying to production

---

## 📦 Scripts

### Backend
```bash
npm run dev      # Start with nodemon (hot reload)
npm start        # Start with plain node (production)
```

### Frontend
```bash
npm run dev      # Vite dev server with HMR
npm run build    # Production build → dist/
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
```

---

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feat/amazing-feature`
3. **Commit** your changes: `git commit -m 'feat: add amazing feature'`
4. **Push** to the branch: `git push origin feat/amazing-feature`
5. **Open** a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.

---

<div align="center">

Made with ❤️ by **Aryan**

⭐ Star this repo if you found it helpful!

</div>
