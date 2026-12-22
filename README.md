# BudgetBee

BudgetBee is a personal finance app I built to help users manage their money in one place. It helps track income and expenses, create budgets, and manage savings goals.

**Live Demo:** https://budget-bee-eight.vercel.app

## Features
- User signup and login
- Track income and expenses
- Add, edit, and delete transactions
- Create monthly budgets
- Manage spending categories
- Set and track savings goals
- View spending analytics
- Get AI-based spending insights using Google Gemini

## Tech Stack
- React 18, Vite, JavaScript, CSS
- Node.js and Express
- MongoDB and Mongoose
- React Router
- Express Session and bcryptjs
- Google Gemini API

## Run Locally

**1. Backend**

```bash
npm install
```

Create `server/.env` and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
SESSION_SECRET=your_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
node server/server.js
```

**2. Frontend**

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

Backend runs at `http://localhost:5000`.

## Deployment
- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

## Security
- Server-side session-based authentication
- Password hashing
- User-specific access to financial data
- Protected admin routes
- API keys and database credentials stored in environment variables
## Security
- Server-side login sessions
- Password hashing
- User-specific data access
- Protected admin routes
- Private API keys stored in environment variables
