const express = require("express");
const fs = require("fs-extra");
const router = express.Router();

const DB_PATH = "./db.json";

router.get("/", async (req, res) => {
  const data = await fs.readJson(DB_PATH);
  res.json(data.products);
});

module.exports = router;
