# BudgetBee — Interview Screen-Share Guide

This guide describes the project as it is implemented. Use it to prepare a short, clear walkthrough.

## 1. 60-second introduction

"BudgetBee is a personal finance manager. Users can create an account, log in, add income and expense transactions, set monthly budgets, create savings goals, manage categories and view analytics. I built the frontend using React 18 and Vite, with React Router for navigation and Context API for shared authentication state. The backend uses Node.js, Express and MongoDB with Mongoose. I also integrated Gemini on the backend to generate short spending insights."

Do not describe this as a Next.js or TypeScript project. It currently uses React 18, JavaScript and CSS.

## 2. Recommended screen-share order

1. Open the running application and show the main dashboard.
2. Explain the main user journey: sign up -> log in -> add transaction -> dashboard -> analytics.
3. Show the frontend folder structure.
4. Open `client/src/main.jsx` and explain how React is mounted with `BrowserRouter`, `AuthProvider` and `App`.
5. Open `client/src/App.jsx` and explain route definitions and protected pages.
6. Open `client/src/context/AuthContext.jsx` and explain shared login state and the server session check.
7. Open `client/src/api.js` and explain the common Fetch wrapper.
8. Open `client/src/pages/AddTransaction.jsx` and explain controlled inputs, state, validation and POST request.
9. Open `client/src/pages/Dashboard.jsx` and explain `useEffect`, fetching, list rendering, filtering and local state updates.
10. Open `client/src/pages/Analytics.jsx` and explain calculations using `filter`, `reduce` and category/month grouping.
11. Briefly show the backend routes and models.
12. Finish with the security improvements and what you would improve next.

Avoid opening every file. Pick the files that tell one connected story.

## 3. Important files and what to say

### `client/src/main.jsx`
- This is the React entry point.
- `ReactDOM.createRoot` mounts the app.
- `BrowserRouter` enables client-side routing.
- `AuthProvider` makes authentication state available to components.
- `React.StrictMode` helps detect problems during development.

### `client/src/App.jsx`
- Defines the application routes using React Router.
- Login and signup are public.
- Dashboard, transactions, budget, categories, goals and analytics are protected by `ProtectedRoute`.
- Unknown routes redirect to the dashboard.

### `client/src/components/ProtectedRoute.jsx`
- Waits while the app checks the server session.
- Redirects to login if there is no authenticated user.
- This is a user-interface guard; the backend also checks the session on protected API routes.

### `client/src/context/AuthContext.jsx`
- Context shares the current user across the app without prop drilling.
- On page load, it calls `/auth/me` to check the server session.
- Login updates the React user state.
- Logout calls the backend and clears the user state.
- The session cookie is HttpOnly; authentication is not trusted from localStorage.

### `client/src/api.js`
- Centralises API calls.
- Uses Fetch and sends `credentials: "include"` so the browser sends the session cookie.
- Converts JSON responses and throws an error for unsuccessful HTTP responses.
- The API base URL can be configured using `VITE_API_BASE_URL`.

### `client/src/pages/AddTransaction.jsx`
- Inputs are controlled components because their values are stored in React state.
- `useState` manages type, amount, category, note, date, errors and submission state.
- `useEffect` reloads the category choices when transaction type changes.
- The form validates required values before making a POST request.
- The server derives the owner from the authenticated session; the browser no longer decides the transaction's user ID.

### `client/src/pages/Dashboard.jsx`
- `useEffect` loads transactions from the backend.
- State stores transactions, active filter, loading status and errors.
- `filter` selects all, income or expense records.
- `map` renders transaction rows.
- `reduce` calculates total income and expenses.
- After delete/update, local state is updated so the UI reflects the change without a full refetch.

### `client/src/pages/Analytics.jsx`
- Fetches the user's transactions.
- Uses JavaScript array methods to calculate income, expenses and category totals.
- Groups data by month for the monthly trend.
- Calls the backend `/api/insights` endpoint for Gemini-generated text insights.
- The backend performs the actual calculations; Gemini only interprets the aggregated values.

### Backend files
- `server/server.js`: configures Express, CORS, JSON parsing, session storage and routes.
- `server/middleware/auth.js`: checks the session and loads the authenticated user; `requireAdmin` checks admin role.
- `server/routes/auth.js`: signup, login, logout and current-session endpoint.
- `server/routes/transactions.js`: create, list, update and delete transactions with ownership checks.
- `server/routes/budget.js`, `goals.js`, `categories.js`: user-owned resource operations.
- `server/routes/insights.js`: computes spending totals and calls the Gemini API.
- `server/models/`: Mongoose schemas defining stored data.

## 4. Explain the authentication flow

1. The user submits the login form.
2. The frontend sends username and password to `/api/auth/login`.
3. The backend finds the user and compares the password with the stored bcrypt hash.
4. The backend regenerates the session and stores the user's ID and safe profile fields in the server-side session.
5. The browser receives an HttpOnly session cookie.
6. On refresh, the frontend calls `/api/auth/me`; the backend checks the cookie/session and returns the current user.
7. Protected API routes use the session to identify the user.

Important: the browser does not send a trusted `userId` for ownership decisions. The backend gets the user ID from the authenticated session.

## 5. Explain the security improvements

- Transactions, budgets, goals and custom categories now require authentication.
- Database queries are scoped to the authenticated user's ID.
- Update and delete queries check both the record ID and owner ID.
- Admin routes require an authenticated user with the admin role.
- Login returns only safe user fields, not the full database document.
- Password hashes are excluded by default from normal user queries.
- Passwords are hashed with bcrypt before storage.
- Login regenerates the session to reduce session-fixation risk.
- The session secret comes from an environment variable.
- Session cookies use `HttpOnly`; production uses `Secure` and `SameSite=None` for a separately hosted frontend/backend.
- State-changing requests with an unexpected browser Origin are rejected.
- JSON request size is limited.
- The server validates important input fields.

Do not claim the app has undergone a formal penetration test. These are code-level hardening steps, not a security certification.

## 6. Questions you should be ready to answer

**Why Context API?**
"Authentication information is needed in multiple components. Context lets me share the current user and login/logout functions without passing props through every component."

**Why use a common API helper?**
"Several pages make API requests with the same base URL, session credentials and error handling. A shared helper avoids repeating that logic."

**Why use `useEffect`?**
"I use it when a component needs to synchronise with an external system, such as loading transaction data from the backend."

**Why use `reduce` in Analytics?**
"`reduce` lets me accumulate transaction amounts into totals, for example total income, expenses or spending per category."

**Why React Router?**
"It maps URLs to page components and allows navigation without a full page reload."

**What is one security issue you found and fixed?**
"Earlier, the client supplied a user ID and the backend used it directly in database queries. That could allow one user to request another user's records. I changed the backend to identify the user from the authenticated session and scope database queries to that user."

**Why is frontend route protection not enough?**
"Frontend checks only control what the interface displays. Someone can call the API directly, so the backend must independently verify authentication, role and record ownership."

**What would you improve next?**
"I would add automated tests for authentication and ownership checks, add rate limiting to login and signup, introduce stronger request schemas, and add error/loading states consistently across all pages. I would also consider migrating the app to TypeScript and Next.js as a separate planned improvement."

## 7. Before the interview

- Run the backend and frontend once before the call.
- Create a demo account and add a few sample transactions.
- Have one income and at least two expense categories so Analytics looks populated.
- Test login, logout, add, edit and delete.
- Test the budget and goals pages.
- Keep the editor open with the key files listed above.
- Close unrelated tabs and terminal output.
- Do not show `.env` files, database credentials, API keys or personal data while screen sharing.
- Use demo data, not real financial information.
- Be ready to explain one component from top to bottom.

## 8. Current project limits to be honest about

- The project uses React 18 + Vite, not Next.js.
- It is JavaScript, not TypeScript.
- It uses Context API, not Zustand or Redux.
- It uses regular CSS, not Tailwind.
- The forms use custom validation, not React Hook Form + Zod.
- It uses React Router, not Next.js App Router.
- Gemini is the AI provider for the insights route.
- Build verification should be run locally after installing dependencies; this review could run Node syntax checks, but dependency installation was interrupted and the Vite production build was not verified.

These are sensible next technologies to learn for the Vyntage role. Do not claim they are already implemented in BudgetBee.
