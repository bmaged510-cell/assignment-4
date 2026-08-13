
require('dotenv').config();
const express = require('express');
const { initDatabase } = require('./config/db');

const productsRouter = require('./routes/products');
const suppliersRouter = require('./routes/suppliers');
const salesRouter = require('./routes/sales');
const adminRouter = require('./routes/admin');
const reportsRouter = require('./routes/reports');

const app = express();
app.use(express.json());

app.use('/api/products', productsRouter);
app.use('/api/suppliers', suppliersRouter);
app.use('/api/sales', salesRouter);
app.use('/api/admin', adminRouter);
app.use('/api/reports', reportsRouter);

app.get('/', (req, res) => {
  res.json({ message: 'Assignment4 Retail Store API is running' });
});

const PORT = process.env.PORT || 3000;

initDatabase()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ Failed to initialize database:', err.message);
    process.exit(1);
  });
