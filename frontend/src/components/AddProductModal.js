import React, { useState } from 'react';
import { api } from '../api';

export default function AddProductModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: '',
    unit: '',
    category: '',
    brand: '',
    stock: 0,
    status: 'In Stock',
    image: '',
  });
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  const onChange = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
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
      };
      const res = await api.post('/products', payload);
      alert('Product created');
      onCreated && onCreated(res.data);
      onClose && onClose();
      setForm({ name: '', unit: '', category: '', brand: '', stock: 0, status: 'In Stock', image: '' });
    } catch (err) {
      console.error(err);
      const msg = err?.response?.data?.error || (err?.response?.data ? JSON.stringify(err.response.data) : err.message);
      alert('Create failed: ' + msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', left: 0, top: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }}>
      <form onSubmit={handleSubmit} style={{ width: 520, background: '#fff', padding: 18, borderRadius: 8, boxShadow: '0 10px 40px rgba(0,0,0,0.12)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Add New Product</h3>
          <button type="button" className="btn small" onClick={onClose}>Close</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <input className="input" placeholder="Name *" value={form.name} onChange={(e) => onChange('name', e.target.value)} />
          <input className="input" placeholder="Unit" value={form.unit} onChange={(e) => onChange('unit', e.target.value)} />
          <input className="input" placeholder="Category" value={form.category} onChange={(e) => onChange('category', e.target.value)} />
          <input className="input" placeholder="Brand" value={form.brand} onChange={(e) => onChange('brand', e.target.value)} />
          <input className="input" type="number" placeholder="Stock" value={form.stock} onChange={(e) => onChange('stock', Number(e.target.value))} />
          <select className="input" value={form.status} onChange={(e) => onChange('status', e.target.value)}>
            <option>In Stock</option>
            <option>Out of Stock</option>
          </select>
          <input className="input" placeholder="Image URL (optional)" value={form.image} onChange={(e) => onChange('image', e.target.value)} style={{ gridColumn: '1 / -1' }} />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Create'}</button>
        </div>
      </form>
    </div>
  );
}
