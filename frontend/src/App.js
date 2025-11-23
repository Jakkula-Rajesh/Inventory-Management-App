import React, { useEffect, useState } from 'react';
import Header from './components/Header';
import ImportExport from './components/ImportExport';
import ProductTable from './components/ProductTable';
import HistorySidebar from './components/HistorySidebar';
import AddProductModal from './components/AddProductModal';
import { api } from './api';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000';

export default function App() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products');
      setProducts(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to fetch products', err?.response?.data || err.message);
      alert('Failed to fetch products. See console.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleExport = () => {
    const url = `${API_BASE}/api/products/export`;
    window.open(url, '_blank');
  };

  const handleImportClick = () => {
    const fileInput = document.querySelector('input[type="file"][accept=".csv"]');
    if (fileInput) fileInput.click();
    else alert('Import input not found.');
  };

  const onImportSuccess = () => fetchAll();

  const onAddNew = () => setModalOpen(true);
  const onCreated = (createdProduct) => {
    setProducts((prev) => [createdProduct, ...prev]);
    fetchAll();
  };

  return (
    <div className="app" style={{ minHeight: '100vh' }}>
      <Header onExport={handleExport} onImportClick={handleImportClick} onAddNew={onAddNew} />

      <main>
        <ProductTable products={products} setProducts={setProducts} onSelect={setSelectedProductId} refresh={fetchAll} />
        <HistorySidebar productId={selectedProductId} onClose={() => setSelectedProductId(null)} />
      </main>

      <div style={{ position: 'fixed', right: 12, bottom: 12, zIndex: 60 }}>
        <ImportExport onImportSuccess={onImportSuccess} onExport={handleExport} />
      </div>

      <AddProductModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={onCreated} />

      {loading && (
        <div style={{
          position: 'fixed', left: 12, bottom: 12, padding: 8, background: '#fff', border: '1px solid #eee', borderRadius: 8,
        }}>
          Loading...
        </div>
      )}
    </div>
  );
}
