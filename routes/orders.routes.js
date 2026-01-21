const express = require("express");
const fs = require("fs-extra");
const router = express.Router();

const DB_PATH = "./db.json";

/* 1️⃣ CREATE ORDER */
router.post("/", async (req, res) => {
  const { productId, quantity } = req.body;
  const data = await fs.readJson(DB_PATH);

  const product = data.products.find(p => p.id === productId);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  if (product.stock === 0 || quantity > product.stock) {
    return res.status(400).json({ message: "Insufficient stock" });
  }

  const totalAmount = product.price * quantity;

  const newOrder = {
    id: data.orders.length + 1,
    productId,
    quantity,
    totalAmount,
    status: "placed",
    createdAt: new Date().toISOString().split("T")[0]
  };

  product.stock -= quantity;
  data.orders.push(newOrder);

  await fs.writeJson(DB_PATH, data, { spaces: 2 });

  res.status(201).json(newOrder);
});

/* 2️⃣ GET ALL ORDERS */
router.get("/", async (req, res) => {
  const data = await fs.readJson(DB_PATH);
  res.json(data.orders);
});

/* 3️⃣ CANCEL ORDER */
router.delete("/:orderId", async (req, res) => {
  const orderId = Number(req.params.orderId);
  const today = new Date().toISOString().split("T")[0];

  const data = await fs.readJson(DB_PATH);
  const order = data.orders.find(o => o.id === orderId);

  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status === "cancelled") {
    return res.status(400).json({ message: "Order already cancelled" });
  }

  if (order.createdAt !== today) {
    return res.status(400).json({ message: "Cancellation not allowed" });
  }

  order.status = "cancelled";

  const product = data.products.find(p => p.id === order.productId);
  product.stock += order.quantity;

  await fs.writeJson(DB_PATH, data, { spaces: 2 });

  res.json({ message: "Order cancelled successfully" });
});

/* 4️⃣ CHANGE ORDER STATUS */
router.patch("/change-status/:orderId", async (req, res) => {
  const orderId = Number(req.params.orderId);
  const data = await fs.readJson(DB_PATH);

  const order = data.orders.find(o => o.id === orderId);
  if (!order) return res.status(404).json({ message: "Order not found" });

  if (order.status === "cancelled" || order.status === "delivered") {
    return res.status(400).json({ message: "Status change not allowed" });
  }

  if (order.status === "placed") order.status = "shipped";
  else if (order.status === "shipped") order.status = "delivered";

  await fs.writeJson(DB_PATH, data, { spaces: 2 });

  res.json(order);
});

module.exports = router;
