import React, { useState, useEffect } from 'react';
import ProductRow from './ProductRow';

export default function ProductTable({ products = [], setProducts, onSelect, refresh }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [uniqueCategories, setUniqueCategories] = useState([]);

  useEffect(() => {
    const onSearch = (e) => setQuery(e.detail || '');
    const onFilter = (e) => setCategory(e.detail || '');
    window.addEventListener('search', onSearch);
    window.addEventListener('filterCategory', onFilter);
    return () => {
      window.removeEventListener('search', onSearch);
      window.removeEventListener('filterCategory', onFilter);
    };
  }, []);

  useEffect(() => {
    const cats = Array.from(new Set((products || []).map((p) => p.category).filter(Boolean)));
    setUniqueCategories(cats);
  }, [products]);

  const filtered = (products || []).filter((p) => {
    const matchesQuery = !query || (p.name || '').toLowerCase().includes(query.toLowerCase());
    const matchesCategory = !category || p.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="table-wrapper" style={{ flex: 1, minWidth: 0 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div><strong>Products</strong> &nbsp;<span style={{ color: '#666' }}>({filtered.length})</span></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: 13, color: '#333' }}>
            Category:&nbsp;
            <select value={category} onChange={(e) => { const val = e.target.value; setCategory(val); window.dispatchEvent(new CustomEvent('filterCategory', { detail: val })); }}>
              <option value="">All</option>
              {uniqueCategories.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </label>
          <button className="btn" onClick={() => { if (typeof refresh === 'function') refresh(); }} title="Refresh">Refresh</button>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="product-table" style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th>Image</th><th>Name</th><th>Unit</th><th>Category</th><th>Brand</th><th>Stock</th><th>Status</th><th style={{ minWidth: 180 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ textAlign: 'center', padding: 20, color: '#666' }}>No products found.</td></tr>
            ) : (
              filtered.map(p => (
                <ProductRow key={p.id} product={p} setProducts={setProducts} onSelect={onSelect} refresh={refresh} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
