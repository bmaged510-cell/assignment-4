

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/db');

router.get('/total-quantity-sold', async (req, res) => {
  try {
    const [rows] = await getPool().query(`
      SELECT p.ProductID, p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold
      FROM Products p
      LEFT JOIN Sales s ON p.ProductID = s.ProductID
      GROUP BY p.ProductID, p.ProductName
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/highest-stock', async (req, res) => {
  try {
    const [rows] = await getPool().query(
      `SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1`
    );
    res.json(rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/suppliers-start-with-f', async (req, res) => {
  try {
    const [rows] = await getPool().query(`SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/never-sold', async (req, res) => {
  try {
    const [rows] = await getPool().query(`
      SELECT p.*
      FROM Products p
      LEFT JOIN Sales s ON p.ProductID = s.ProductID
      WHERE s.SaleID IS NULL
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/sales-details', async (req, res) => {
  try {
    const [rows] = await getPool().query(`
      SELECT p.ProductName, s.QuantitySold, s.SaleDate
      FROM Sales s
      JOIN Products p ON s.ProductID = p.ProductID
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
