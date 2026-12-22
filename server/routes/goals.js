const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Goal = require("../models/Goals");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const data = await Goal.find({ userId: String(req.user._id) }).sort({ createdAt: -1 });
    res.json(data);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, targetAmount } = req.body || {};
    const target = Number(targetAmount);
    if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
        !Number.isFinite(target) || target <= 0) {
      return res.status(400).json({ message: "A goal name and positive target amount are required." });
    }
    const saved = await Goal.create({
      userId: String(req.user._id),
      name: name.trim(),
      targetAmount: target,
      savedAmount: 0
    });
    res.status(201).json(saved);
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid goal ID." });
    const { savedAmount, name, targetAmount } = req.body || {};
    const updates = {};

    if (savedAmount !== undefined) {
      const amount = Number(savedAmount);
      if (!Number.isFinite(amount) || amount < 0) return res.status(400).json({ message: "Saved amount cannot be negative." });
      updates.savedAmount = amount;
    }
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim() || name.trim().length > 100) return res.status(400).json({ message: "Invalid goal name." });
      updates.name = name.trim();
    }
    if (targetAmount !== undefined) {
      const target = Number(targetAmount);
      if (!Number.isFinite(target) || target <= 0) return res.status(400).json({ message: "Target amount must be positive." });
      updates.targetAmount = target;
    }

    const updated = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: String(req.user._id) },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Goal not found." });
    res.json(updated);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid goal ID." });
    const deleted = await Goal.findOneAndDelete({ _id: req.params.id, userId: String(req.user._id) });
    if (!deleted) return res.status(404).json({ message: "Goal not found." });
    res.json({ message: "Deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
