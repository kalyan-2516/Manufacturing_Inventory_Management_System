const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  quantity: { type: Number, required: true },
  threshold: { type: Number, required: true },
  supplier: String,
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Inventory", inventorySchema);