import React, { useRef, useState } from 'react';
import { api } from '../api';

export default function ImportExport({ onImportSuccess, onExport }) {
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please select a .csv file');
      e.target.value = '';
      return;
    }
    const fd = new FormData();
    fd.append('csvFile', file);
    try {
      setLoading(true);
      const res = await api.post('/products/import', fd, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000 });
      const { added, skipped, duplicates } = res.data || {};
      let msg = `Import finished. Added: ${added || 0}. Skipped: ${skipped || 0}.`;
      if (duplicates && duplicates.length) msg += ` Duplicates logged to console.`;
      alert(msg);
      if (duplicates && duplicates.length) console.warn('Import duplicates:', duplicates);
      if (typeof onImportSuccess === 'function') onImportSuccess();
    } catch (err) {
      console.error('Import error:', err?.response?.data || err.message);
      const serverMsg = err?.response?.data?.error || JSON.stringify(err?.response?.data) || err.message;
      alert('Import failed: ' + serverMsg);
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const triggerImport = () => { if (fileRef.current) fileRef.current.click(); };

  const handleExport = async () => {
    if (typeof onExport === 'function') { onExport(); return; }
    try {
      setLoading(true);
      const res = await api.get('/products/export', { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'products.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err?.response?.data || err.message);
      alert('Export failed: ' + (err?.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      <button className="btn" onClick={handleExport} disabled={loading}>{loading ? 'Working...' : 'Export'}</button>
      <button className="btn" onClick={triggerImport} disabled={loading}>{loading ? 'Working...' : 'Import'}</button>
      <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFileChange} />
    </div>
  );
}
