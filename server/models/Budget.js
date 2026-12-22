const mongoose = require("mongoose");

const budgetSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  amount: { type: Number, required: true, min: 0.01 },
  month: { type: String, required: true, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
  createdAt: { type: Date, default: Date.now }
});

budgetSchema.index({ userId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);
