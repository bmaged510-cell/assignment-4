// config/db.js
// 1) Configure a MySQL connection pool using mysql2/promise,
//    create the database if it does not exist,
//    and create Products, Suppliers, Sales tables with PK/FK relationships.

require('dotenv').config();
const mysql = require('mysql2/promise');

const {
  DB_HOST = 'localhost',
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'retail_store',
  DB_PORT = 3306,
} = process.env;

let pool;

async function initDatabase() {
  // Step 1: connect WITHOUT selecting a database, so we can create it if missing
  const rootConnection = await mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    port: DB_PORT,
  });

  await rootConnection.query(
    `CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await rootConnection.end();

  // Step 2: create the pool now that the database exists
  pool = mysql.createPool({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    port: DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });

  // Step 3: create tables (parent tables first, then child tables with FKs)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS Suppliers (
      SupplierID     INT AUTO_INCREMENT PRIMARY KEY,
      SupplierName   TEXT NOT NULL,
      ContactNumber  TEXT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Products (
      ProductID      INT AUTO_INCREMENT PRIMARY KEY,
      ProductName    TEXT,
      Price          DECIMAL(10,2) NOT NULL,
      StockQuantity  INT NOT NULL DEFAULT 0,
      SupplierID     INT,
      FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
        ON UPDATE CASCADE ON DELETE SET NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Sales (
      SaleID         INT AUTO_INCREMENT PRIMARY KEY,
      ProductID      INT NOT NULL,
      QuantitySold   INT NOT NULL,
      SaleDate       DATE NOT NULL,
      FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
        ON UPDATE CASCADE ON DELETE CASCADE
    )
  `);

  console.log(`✅ Database "${DB_NAME}" and tables are ready.`);
}

function getPool() {
  if (!pool) {
    throw new Error('Pool not initialized yet — call initDatabase() first.');
  }
  return pool;
}

module.exports = { initDatabase, getPool };
