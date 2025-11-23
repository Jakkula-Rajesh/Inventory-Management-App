const express = require('express');
const router = express.Router();
const multer = require('multer');
const csv = require('csv-parser');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const inventory = require('../inventory');

const upload = multer({ dest: 'uploads/' });

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const products = await inventory.getAllProducts();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/search?name=
router.get('/search', async (req, res) => {
  try {
    const q = req.query.name || '';
    const rows = await inventory.searchProducts(q);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id/history
router.get('/:id/history', async (req, res) => {
  try {
    const history = await inventory.getHistory(req.params.id);
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('name required'),
    body('stock').optional().isInt({ min: 0 }).withMessage('stock must be integer >= 0')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const created = await inventory.addProduct(req.body);
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// PUT /api/products/:id
router.put(
  '/:id',
  [
    body('name').notEmpty().withMessage('name required'),
    body('stock').isInt({ min: 0 }).withMessage('stock must be integer >= 0')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const updated = await inventory.updateProduct(req.params.id, req.body);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  }
);

// POST /api/products/import (CSV)
router.post('/import', upload.single('csvFile'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File required' });
  const filePath = req.file.path;
  const added = [];
  const skipped = [];
  const duplicates = [];

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => {
      const name = (row.name || '').trim();
      if (!name) {
        skipped.push({ row, reason: 'no name' });
        return;
      }
      const unit = row.unit || '';
      const category = row.category || '';
      const brand = row.brand || '';
      const stock = parseInt(row.stock) || 0;
      const status = row.status || (stock === 0 ? 'Out of Stock' : 'In Stock');
      const image = row.image || '';

      // check duplicate then insert
      // using db directly for speed to avoid making inventory.addProduct guarantee callbacks non-blocking
      const db = require('../db');
      db.get('SELECT id FROM products WHERE LOWER(name)=LOWER(?)', [name], (err, existing) => {
        if (existing) {
          skipped.push({ name, existingId: existing.id });
          duplicates.push({ name, existingId: existing.id });
        } else {
          db.run(
            'INSERT INTO products (name, unit, category, brand, stock, status, image) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, unit, category, brand, stock, status, image],
            function (iErr) {
              if (!iErr) added.push({ id: this.lastID, name });
            }
          );
        }
      });
    })
    .on('end', () => {
      fs.unlink(filePath, () => {
        res.json({ added: added.length, skipped: skipped.length, duplicates: duplicates.slice(0, 50) });
      });
    })
    .on('error', (err) => {
      res.status(500).json({ error: err.message });
    });
});

// GET /api/products/export
router.get('/export', async (req, res) => {
  try {
    const rows = await inventory.getAllProducts();
    const headers = ['id', 'name', 'unit', 'category', 'brand', 'stock', 'status', 'image'];
    const csvRows = [headers.join(',')];
    rows.forEach((r) => {
      const vals = headers.map((h) => `"${(r[h] || '').toString().replace(/"/g, '""')}"`);
      csvRows.push(vals.join(','));
    });
    const csvData = csvRows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="products.csv"');
    res.status(200).send(csvData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
