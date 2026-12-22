const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { requireAuth } = require("../middleware/auth");

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  role: user.role
});

router.post("/signup", async (req, res, next) => {
  try {
    const { name, username, email, password } = req.body || {};
    if (
      typeof name !== "string" || !name.trim() ||
      typeof username !== "string" || !/^[a-zA-Z0-9_.]{3,20}$/.test(username.trim()) ||
      typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" || password.length < 8 || password.length > 72
    ) {
      return res.status(400).json({ message: "Please provide valid name, username, email and a password of at least 8 characters." });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }]
    });
    if (existing) {
      return res.status(409).json({ message: "Username or email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword
    });

    return res.status(201).json({ message: "User created", user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Username or email is already registered." });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Username and password are required." });
    }

    const user = await User.findOne({ username: username.trim().toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid username or password." });
    }

    // Regenerate the session to reduce session-fixation risk.
    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.user = {
        _id: String(user._id),
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role
      };

      req.session.save((saveError) => {
        if (saveError) return next(saveError);
        return res.json({ message: "Login successful", user: publicUser(user) });
      });
    });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie("budgetbee.sid");
    res.json({ message: "Logged out" });
  });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
