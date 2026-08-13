

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/db');

router.post('/', async (req, res) => {
  try {
    const { ProductID, QuantitySold, SaleDate } = req.body;
    const [result] = await getPool().query(
      `INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)`,
      [ProductID, QuantitySold, SaleDate]
    );
    res.status(201).json({ SaleID: result.insertId, ProductID, QuantitySold, SaleDate });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await getPool().query('SELECT * FROM Sales');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/product/:productId', async (req, res) => {
  try {
    const [rows] = await getPool().query('SELECT * FROM Sales WHERE ProductID = ?', [req.params.productId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
