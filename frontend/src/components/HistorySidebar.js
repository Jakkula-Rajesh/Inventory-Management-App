import React, { useEffect, useState } from 'react';
import { api } from '../api';

export default function HistorySidebar({ productId, onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!productId) {
      setLogs([]);
      setError('');
      return;
    }

    let mounted = true;
    const fetchLogs = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/products/${productId}/history`);
        if (!mounted) return;
        setLogs(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error('History fetch error', err?.response?.data || err.message);
        if (!mounted) return;
        setError(err?.response?.data?.error || 'Failed to load history');
        setLogs([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 30000);
    return () => { mounted = false; clearInterval(interval); };
  }, [productId]);

  if (!productId) return null;

  return (
    <aside className="sidebar" aria-live="polite" style={{ zIndex: 50 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h3 style={{ margin: 0 }}>Inventory History</h3>
        <div>
          <button className="btn small" onClick={onClose} aria-label="Close history">Close</button>
        </div>
      </div>

      {loading && <div style={{ padding: 8 }}>Loading history...</div>}
      {error && <div style={{ padding: 8, color: 'red' }}>{error}</div>}
      {!loading && !error && logs.length === 0 && <div style={{ padding: 8, color: '#666' }}>No history entries for this product.</div>}

      {!loading && logs.length > 0 && (
        <div style={{ overflowY: 'auto', maxHeight: '70vh' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: 6, borderBottom: '1px solid #eee' }}>Date</th>
                <th style={{ textAlign: 'right', padding: 6, borderBottom: '1px solid #eee' }}>Old</th>
                <th style={{ textAlign: 'right', padding: 6, borderBottom: '1px solid #eee' }}>New</th>
                <th style={{ textAlign: 'left', padding: 6, borderBottom: '1px solid #eee' }}>Changed By</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id || `${l.product_id}-${l.timestamp}`} style={{ borderBottom: '1px solid #fafafa' }}>
                  <td style={{ padding: 8 }}>{new Date(l.timestamp).toLocaleString()}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{l.old_stock}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{l.new_stock}</td>
                  <td style={{ padding: 8 }}>{l.changed_by || 'system'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </aside>
  );
}
