

const express = require('express');
const router = express.Router();
const { getPool } = require('../config/db');


router.post('/schema/add-category', async (req, res) => {
  try {
    await getPool().query(`ALTER TABLE Products ADD COLUMN Category VARCHAR(100)`);
    res.json({ message: 'Category column added to Products' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/schema/remove-category', async (req, res) => {
  try {
    await getPool().query(`ALTER TABLE Products DROP COLUMN Category`);
    res.json({ message: 'Category column removed from Products' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/schema/alter-contact-number', async (req, res) => {
  try {
    await getPool().query(`ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15)`);
    res.json({ message: 'ContactNumber changed to VARCHAR(15)' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/schema/productname-not-null', async (req, res) => {
  try {
    // ProductName is TEXT; MySQL allows NOT NULL on TEXT columns (no default value though)
    await getPool().query(`ALTER TABLE Products MODIFY COLUMN ProductName TEXT NOT NULL`);
    res.json({ message: 'NOT NULL constraint added to ProductName' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/seed', async (req, res) => {
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [supplierResult] = await conn.query(
      `INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)`,
      ['FreshFoods', '01001234567']
    );
    const supplierId = supplierResult.insertId;

    const products = [
      ['Milk', 15.0, 50],
      ['Bread', 10.0, 30],
      ['Eggs', 20.0, 40],
    ];
    const productIds = {};
    for (const [name, price, stock] of products) {
      const [r] = await conn.query(
        `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)`,
        [name, price, stock, supplierId]
      );
      productIds[name] = r.insertId;
    }

    await conn.query(
      `INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)`,
      [productIds['Milk'], 2, '2025-05-20']
    );

    await conn.commit();
    res.status(201).json({ message: 'Seed data inserted successfully', supplierId, productIds });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

router.put('/products/bread-price', async (req, res) => {
  try {
    const [result] = await getPool().query(
      `UPDATE Products SET Price = 25.00 WHERE ProductName = 'Bread'`
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: "'Bread' not found" });
    res.json({ message: "Price of 'Bread' updated to 25.00" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/products/eggs', async (req, res) => {
  try {
    const [result] = await getPool().query(`DELETE FROM Products WHERE ProductName = 'Eggs'`);
    if (result.affectedRows === 0) return res.status(404).json({ error: "'Eggs' not found" });
    res.json({ message: "'Eggs' deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



function requireAdminKey(req, res, next) {
  if (req.headers['x-admin-key'] !== process.env.ADMIN_SETUP_KEY) {
    return res.status(403).json({ error: 'Forbidden: invalid admin key' });
  }
  next();
}

router.post('/users/store-manager/create', requireAdminKey, async (req, res) => {
  try {
    const pool = getPool();
    await pool.query(
      `CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'StrongPassword123!'`
    );
    await pool.query(`GRANT SELECT, INSERT, UPDATE ON \`${process.env.DB_NAME}\`.* TO 'store_manager'@'localhost'`);
    await pool.query('FLUSH PRIVILEGES');
    res.json({ message: 'store_manager created with SELECT, INSERT, UPDATE on all tables' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/users/store-manager/revoke-update', requireAdminKey, async (req, res) => {
  try {
    const pool = getPool();
    await pool.query(`REVOKE UPDATE ON \`${process.env.DB_NAME}\`.* FROM 'store_manager'@'localhost'`);
    await pool.query('FLUSH PRIVILEGES');
    res.json({ message: 'UPDATE permission revoked from store_manager' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/users/store-manager/grant-delete-sales', requireAdminKey, async (req, res) => {
  try {
    const pool = getPool();
    await pool.query(`GRANT DELETE ON \`${process.env.DB_NAME}\`.Sales TO 'store_manager'@'localhost'`);
    await pool.query('FLUSH PRIVILEGES');
    res.json({ message: 'DELETE permission granted to store_manager on Sales table only' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
