const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Category = require("../models/Categories");
const { requireAuth } = require("../middleware/auth");

router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const data = await Category.find({
      $or: [{ userId: String(req.user._id) }, { userId: "default" }]
    });
    const defaults = data.filter((category) => category.userId === "default");
    const custom = data.filter((category) =>
      category.userId === String(req.user._id) &&
      !defaults.some((item) =>
        item.name.toLowerCase() === category.name.toLowerCase() &&
        item.type === category.type
      )
    );
    res.json([...defaults, ...custom]);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { name, type } = req.body || {};
    if (typeof name !== "string" || !name.trim() || name.trim().length > 50 ||
        !["income", "expense", "both"].includes(type)) {
      return res.status(400).json({ message: "A valid category name and type are required." });
    }
    const escapedName = name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const existingDefault = await Category.findOne({
      userId: "default",
      name: { $regex: new RegExp(`^${escapedName}$`, "i") },
      type
    });
    if (existingDefault) return res.status(409).json({ message: "A default category with this name already exists." });

    const saved = await Category.create({
      userId: String(req.user._id),
      name: name.trim(),
      type
    });
    res.status(201).json(saved);
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid category ID." });
    const { name, type } = req.body || {};
    if (typeof name !== "string" || !name.trim() || name.trim().length > 50 ||
        !["income", "expense", "both"].includes(type)) {
      return res.status(400).json({ message: "A valid category name and type are required." });
    }

    const updated = await Category.findOneAndUpdate(
      { _id: req.params.id, userId: String(req.user._id) },
      { $set: { name: name.trim(), type } },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "Custom category not found." });
    res.json(updated);
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid category ID." });
    const deleted = await Category.findOneAndDelete({
      _id: req.params.id,
      userId: String(req.user._id)
    });
    if (!deleted) return res.status(404).json({ message: "Custom category not found." });
    res.json({ message: "Category deleted" });
  } catch (error) { next(error); }
});

module.exports = router;
