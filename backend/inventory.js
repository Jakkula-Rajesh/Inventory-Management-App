// backend/inventory.js
// abstraction for product/inventory DB ops

const db = require('./db');

exports.getAllProducts = () => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM products', [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

exports.searchProducts = (name) => {
  return new Promise((resolve, reject) => {
    const query = `%${name || ''}%`;
    db.all('SELECT * FROM products WHERE LOWER(name) LIKE LOWER(?)', [query], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

exports.addProduct = ({ name, unit = '', category = '', brand = '', stock = 0, image = '' }) => {
  return new Promise((resolve, reject) => {
    const normalized = (name || '').trim();
    if (!normalized) return reject(new Error('Name required'));

    db.get('SELECT id FROM products WHERE LOWER(name)=LOWER(?)', [normalized], (err, exists) => {
      if (err) return reject(err);
      if (exists) return reject(new Error('Product name already exists'));

      const status = Number(stock) === 0 ? 'Out of Stock' : 'In Stock';
      db.run(
        `INSERT INTO products (name, unit, category, brand, stock, status, image) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [normalized, unit, category, brand, Number(stock), status, image],
        function (insertErr) {
          if (insertErr) return reject(insertErr);
          db.get('SELECT * FROM products WHERE id=?', [this.lastID], (gErr, prod) => {
            if (gErr) reject(gErr);
            else resolve(prod);
          });
        }
      );
    });
  });
};

exports.updateProduct = (id, data) => {
  return new Promise((resolve, reject) => {
    const { name, unit = '', category = '', brand = '', stock = 0, status = '', image = '', changedBy = 'admin' } = data;

    db.get('SELECT * FROM products WHERE id=?', [id], (err, oldProd) => {
      if (err) return reject(err);
      if (!oldProd) return reject(new Error('Product not found'));

      db.get('SELECT id FROM products WHERE LOWER(name)=LOWER(?) AND id<>?', [name, id], (dupErr, dup) => {
        if (dupErr) return reject(dupErr);
        if (dup) return reject(new Error('Product name already exists'));

        if (Number(oldProd.stock) !== Number(stock)) {
          db.run(
            `INSERT INTO inventory_logs (product_id, old_stock, new_stock, changed_by, timestamp) VALUES (?, ?, ?, ?, ?)`,
            [id, oldProd.stock, Number(stock), changedBy || 'admin', new Date().toISOString()]
          );
        }

        db.run(
          `UPDATE products SET name=?, unit=?, category=?, brand=?, stock=?, status=?, image=? WHERE id=?`,
          [name, unit, category, brand, Number(stock), status || (Number(stock) === 0 ? 'Out of Stock' : 'In Stock'), image, id],
          function (uErr) {
            if (uErr) return reject(uErr);
            db.get('SELECT * FROM products WHERE id=?', [id], (gErr, updated) => {
              if (gErr) reject(gErr);
              else resolve(updated);
            });
          }
        );
      });
    });
  });
};

exports.getHistory = (productId) => {
  return new Promise((resolve, reject) => {
    db.all('SELECT * FROM inventory_logs WHERE product_id=? ORDER BY timestamp DESC', [productId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};
