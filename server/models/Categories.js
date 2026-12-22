const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 50 },
  type: { type: String, enum: ["income", "expense", "both"], default: "expense" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Category", categorySchema);
