const express = require("express");
const fs = require("fs-extra");
const router = express.Router();

const DB_PATH = "./db.json";

/* 1️⃣ ALL ORDERS COUNT */
router.get("/allorders", async (req, res) => {
  const data = await fs.readJson(DB_PATH);
  res.json({
    count: data.orders.length,
    orders: data.orders
  });
});

/* 2️⃣ CANCELLED ORDERS */
router.get("/cancelled-orders", async (req, res) => {
  const data = await fs.readJson(DB_PATH);
  const cancelled = data.orders.filter(o => o.status === "cancelled");
  res.json({ count: cancelled.length, cancelled });
});

/* 3️⃣ SHIPPED ORDERS */
router.get("/shipped", async (req, res) => {
  const data = await fs.readJson(DB_PATH);
  const shipped = data.orders.filter(o => o.status === "shipped");
  res.json({ count: shipped.length, shipped });
});

/* 4️⃣ TOTAL REVENUE BY PRODUCT */
router.get("/total-revenue/:productId", async (req, res) => {
  const productId = Number(req.params.productId);
  const data = await fs.readJson(DB_PATH);

  const product = data.products.find(p => p.id === productId);

  const revenue = data.orders
    .filter(o => o.productId === productId && o.status !== "cancelled")
    .reduce((sum, o) => sum + o.quantity * product.price, 0);

  res.json({ productId, totalRevenue: revenue });
});

/* 5️⃣ OVERALL REVENUE */
router.get("/alltotalrevenue", async (req, res) => {
  const data = await fs.readJson(DB_PATH);

  const totalRevenue = data.orders
    .filter(o => o.status !== "cancelled")
    .reduce((sum, o) => {
      const product = data.products.find(p => p.id === o.productId);
      return sum + o.quantity * product.price;
    }, 0);

  res.json({ totalRevenue });
});

module.exports = router;
