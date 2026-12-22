# BudgetBee

BudgetBee is a personal finance manager built with React, Node.js, Express and MongoDB.

## Features

- Signup and login with server-side sessions
- Dashboard for income, expenses and balance
- Add, edit and delete transactions
- Monthly budgets
- Custom and default categories
- Savings goals and progress tracking
- Spending analytics and optional Gemini-powered insights
- Role-protected admin API

## Tech stack

- Frontend: React 18, Vite, React Router, JavaScript, CSS
- Backend: Node.js, Express 5, MongoDB, Mongoose
- Authentication: express-session, connect-mongo, bcryptjs
- AI insights: Google Gemini API (optional)

## Project structure

```text
BudgetBee/
├── client/
│   └── src/
│       ├── components/
│       ├── context/
│       └── pages/
└── server/
    ├── middleware/
    ├── models/
    ├── routes/
    └── server.js
```

## Run locally

### 1. Backend

```bash
npm install
cp server/.env.example server/.env
```

Set `MONGO_URI` and a long random `SESSION_SECRET` in `server/.env`.
For AI insights, optionally set `GEMINI_API_KEY`.

Start the backend from the project root:

```bash
node server/server.js
```

The API runs at `http://localhost:5000` by default.

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

## Security notes

- Authentication is stored in an HttpOnly server-side session cookie.
- The backend derives the current user from the session; it does not trust user IDs from request bodies or query strings.
- User-owned transactions, budgets, goals and custom categories are scoped to the authenticated user.
- Admin endpoints require an authenticated admin session.
- Password hashes are not returned by authentication endpoints.
- Keep `.env` files out of Git. Use `.env.example` only for placeholder variable names.
