const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const MongoStore = require("connect-mongo");

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

if (!process.env.MONGO_URI) throw new Error("MONGO_URI is required.");
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error("SESSION_SECRET must be set to a random value of at least 32 characters.");
}

if (isProduction) app.set("trust proxy", 1);

app.use(cors({ origin: frontendOrigin, credentials: true }));
app.use(express.json({ limit: "100kb" }));

// Browsers attach an Origin header to cross-origin state-changing requests.
// Reject unexpected origins so a third-party site cannot use the session cookie.
app.use((req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];
  const requestOrigin = req.get("Origin");
  if (!safeMethods.includes(req.method) && requestOrigin && requestOrigin !== frontendOrigin) {
    return res.status(403).json({ message: "Request origin is not allowed." });
  }
  next();
});

app.use(session({
  name: "budgetbee.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    maxAge: 1000 * 60 * 60 * 24
  }
}));

app.get("/", (req, res) => res.send("BudgetBee API running"));

const authRoutes = require("./routes/auth");
const transactionRoutes = require("./routes/transactions");
const categoryRoutes = require("./routes/categories");
const goalRoutes = require("./routes/goals");
const budgetRoutes = require("./routes/budget");
const adminRoutes = require("./routes/admin");
const insightRoutes = require("./routes/insights");

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/goals", goalRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/admin", adminRoutes);

// Central error handler: do not leak database/internal error details to clients.
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ message: "An unexpected server error occurred." });
});

const PORT = Number(process.env.PORT) || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
