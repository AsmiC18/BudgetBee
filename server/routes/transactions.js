const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Transaction = require("../models/Transaction");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

router.post("/", async (req, res, next) => {
  try {
    const { title, amount, type, category, note, createdAt } = req.body || {};
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !["income", "expense"].includes(type) ||
        typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ message: "Valid amount, type and category are required." });
    }

    const saved = await Transaction.create({
      userId: String(req.user._id),
      title: typeof title === "string" ? title.trim() : category.trim(),
      amount: numericAmount,
      type,
      category: category.trim(),
      note: typeof note === "string" ? note.trim().slice(0, 500) : "",
      createdAt: createdAt ? new Date(createdAt) : new Date()
    });
    res.status(201).json(saved);
  } catch (error) {
    next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const data = await Transaction.find({ userId: String(req.user._id) }).sort({ createdAt: -1 });
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction ID." });
    const deleted = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: String(req.user._id)
    });
    if (!deleted) return res.status(404).json({ message: "Transaction not found." });
    res.json({ message: "Deleted" });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid transaction ID." });
    const allowed = {};
    const { amount, type, category, note, title, createdAt } = req.body || {};

    if (amount !== undefined) {
      if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) return res.status(400).json({ message: "Amount must be greater than zero." });
      allowed.amount = Number(amount);
    }
    if (type !== undefined) {
      if (!["income", "expense"].includes(type)) return res.status(400).json({ message: "Invalid transaction type." });
      allowed.type = type;
    }
    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) return res.status(400).json({ message: "Category is required." });
      allowed.category = category.trim();
    }
    if (note !== undefined) allowed.note = String(note).trim().slice(0, 500);
    if (title !== undefined) allowed.title = String(title).trim().slice(0, 120);
    if (createdAt !== undefined) {
      const parsedDate = new Date(createdAt);
      if (Number.isNaN(parsedDate.getTime())) return res.status(400).json({ message: "Invalid date." });
      allowed.createdAt = parsedDate;
    }

    const updated = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: String(req.user._id) },
      { $set: allowed },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Transaction not found." });
    res.json(updated);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
