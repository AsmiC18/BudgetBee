# BudgetBee

BudgetBee is a personal finance app I built to help users manage their money. It allows users to track income and expenses, create budgets, and manage savings goals.

## Features
- User signup and login
- Track income and expenses
- Add, edit, and delete transactions
- Create monthly budgets
- Manage spending categories
- Set savings goals
- View spending analytics
- Get AI-based spending insights using Gemini

## Tech Stack
- React 18, Vite, JavaScript, CSS
- Node.js and Express
- MongoDB and Mongoose
- React Router
- Express Session and bcryptjs
- Google Gemini API

## Run Locally

**Backend:**
```bash
npm install
node server/server.js
```

**Frontend:**
```bash
cd client
npm install
npm run dev
```

Create a `.env` file inside the server folder and add your MongoDB connection string and session secret.

Frontend: `http://localhost:5173`

Backend: `http://localhost:5000`

## Security
- Server-side login sessions
- Password hashing
- User-specific data access
- Protected admin routes
- Private API keys stored in environment variables
