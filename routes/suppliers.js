
const express = require('express');
const router = express.Router();
const { getPool } = require('../config/db');

router.post('/', async (req, res) => {
  try {
    const { SupplierName, ContactNumber } = req.body;
    const [result] = await getPool().query(
      `INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)`,
      [SupplierName, ContactNumber]
    );
    res.status(201).json({ SupplierID: result.insertId, SupplierName, ContactNumber });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await getPool().query('SELECT * FROM Suppliers');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { SupplierName, ContactNumber } = req.body;
    const [result] = await getPool().query(
      `UPDATE Suppliers SET SupplierName = ?, ContactNumber = ? WHERE SupplierID = ?`,
      [SupplierName, ContactNumber, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ message: 'Supplier updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await getPool().query('DELETE FROM Suppliers WHERE SupplierID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Supplier not found' });
    res.json({ message: 'Supplier deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
