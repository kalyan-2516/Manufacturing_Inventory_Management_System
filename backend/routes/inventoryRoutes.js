const express = require("express");
const router = express.Router();
const Inventory = require("../models/inventory");

// CREATE
router.post("/", async (req, res) => {
  try {
    console.log("Received body:", req.body); // 👈 Add this

    const item = new Inventory(req.body);
    await item.save();

    res.status(201).json(item);
  } catch (err) {
    console.log("Error:", err.message); // 👈 Add this
    res.status(400).json({ error: err.message });
  }
});

// READ ALL
router.get("/", async (req, res) => {
  const items = await Inventory.find();
  res.json(items);
});

// READ ONE
router.get("/:id", async (req, res) => {
  const item = await Inventory.findById(req.params.id);
  res.json(item);
});

// UPDATE
router.put("/:id", async (req, res) => {
  const updated = await Inventory.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(updated);
});

// DELETE
router.delete("/:id", async (req, res) => {
  await Inventory.findByIdAndDelete(req.params.id);
  res.json({ message: "Item deleted" });
});

// LOW STOCK ALERT API
router.get("/alerts/low-stock", async (req, res) => {
  try {
    const lowStockItems = await Inventory.find({
      $expr: { $lt: ["$quantity", "$threshold"] }
    });

    res.json(lowStockItems);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
module.exports = router;