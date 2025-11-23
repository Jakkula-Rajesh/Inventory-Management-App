require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const productsRouter = require('./routes/products');
const db = require('./db'); // ensure DB init

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

app.use('/api/products', productsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Inventory backend running on port ${PORT}`);
});
