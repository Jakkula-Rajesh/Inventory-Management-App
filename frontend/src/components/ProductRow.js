import React, { useState } from 'react';
import { api } from '../api';

export default function ProductRow({ product, setProducts, onSelect, refresh }) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: product.name || '',
    unit: product.unit || '',
    category: product.category || '',
    brand: product.brand || '',
    stock: Number(product.stock || 0),
    status: product.status || (product.stock === 0 ? 'Out of Stock' : 'In Stock'),
    image: product.image || '',
    changedBy: 'admin',
  });
  const [saving, setSaving] = useState(false);

  const onChange = (key, value) => {
    setForm((s) => {
      const next = { ...s, [key]: value };
      if (key === 'stock' && (s.status === 'Out of Stock' || s.status === 'In Stock')) {
        next.status = Number(value) === 0 ? 'Out of Stock' : 'In Stock';
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (!form.name.trim()) return alert('Name is required');
    if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) return alert('Stock must be integer >= 0');

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        unit: form.unit,
        category: form.category,
        brand: form.brand,
        stock: Number(form.stock),
        status: form.status,
        image: form.image,
        changedBy: form.changedBy,
      };

      const res = await api.put(`/products/${product.id}`, payload);
      if (typeof setProducts === 'function') setProducts((prev) => prev.map((p) => (p.id === product.id ? res.data : p)));
      setIsEditing(false);
      if (typeof refresh === 'function') refresh();
    } catch (err) {
      console.error('Save error', err?.response?.data || err);
      const msg = err?.response?.data?.error || (err?.response?.data ? JSON.stringify(err.response.data) : err.message);
      alert('Save failed: ' + msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete not implemented in backend sample.')) return;
    if (typeof setProducts === 'function') setProducts((prev) => prev.filter((p) => p.id !== product.id));
  };

  return (
    <tr>
      <td style={{ width: 60 }}>
        <img src={product.image || 'https://via.placeholder.com/48'} alt={product.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 4 }} />
      </td>
      <td>{isEditing ? <input className="input" value={form.name} onChange={(e) => onChange('name', e.target.value)} /> : product.name}</td>
      <td>{isEditing ? <input className="input" value={form.unit} onChange={(e) => onChange('unit', e.target.value)} /> : product.unit}</td>
      <td>{isEditing ? <input className="input" value={form.category} onChange={(e) => onChange('category', e.target.value)} /> : product.category}</td>
      <td>{isEditing ? <input className="input" value={form.brand} onChange={(e) => onChange('brand', e.target.value)} /> : product.brand}</td>
      <td style={{ width: 110 }}>{isEditing ? <input className="input" type="number" value={form.stock} onChange={(e) => { const v = e.target.value === '' ? '' : parseInt(e.target.value, 10); onChange('stock', Number.isNaN(v) ? 0 : v); }} /> : product.stock}</td>
      <td>{isEditing ? <select value={form.status} onChange={(e) => onChange('status', e.target.value)}><option>In Stock</option><option>Out of Stock</option></select> : <span className={product.stock === 0 ? 'status out' : 'status in'}>{product.stock === 0 ? 'Out of Stock' : 'In Stock'}</span>}</td>
      <td style={{ whiteSpace: 'nowrap' }}>
        {isEditing ? (
          <>
            <button className="btn small" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            <button className="btn small" onClick={() => { setIsEditing(false); setForm({ name: product.name || '', unit: product.unit || '', category: product.category || '', brand: product.brand || '', stock: Number(product.stock || 0), status: product.status || (product.stock === 0 ? 'Out of Stock' : 'In Stock'), image: product.image || '', changedBy: 'admin' }); }}>Cancel</button>
          </>
        ) : (
          <>
            <button className="btn small" onClick={() => setIsEditing(true)}>Edit</button>
            <button className="btn small" onClick={() => { if (typeof onSelect === 'function') onSelect(product.id); }}>History</button>
            <button className="btn small" onClick={handleDelete}>Delete</button>
          </>
        )}
      </td>
    </tr>
  );
}
