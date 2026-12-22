const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Budget = require("../models/Budget");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const { month } = req.query;
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({ message: "Month must be in YYYY-MM format." });
    }
    const data = await Budget.findOne({ userId: String(req.user._id), month });
    res.json(data);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { month, amount } = req.body || {};
    const numericAmount = Number(amount);
    if (typeof month !== "string" || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
        !Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ message: "A valid month and positive budget amount are required." });
    }
    const budget = await Budget.findOneAndUpdate(
      { userId: String(req.user._id), month },
      { $set: { amount: numericAmount }, $setOnInsert: { userId: String(req.user._id), month } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json(budget);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid budget ID." });
    const deleted = await Budget.findOneAndDelete({ _id: req.params.id, userId: String(req.user._id) });
    if (!deleted) return res.status(404).json({ message: "Budget not found." });
    res.json({ message: "Deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
