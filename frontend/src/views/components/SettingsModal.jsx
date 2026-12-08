import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import { GST_TYPES } from '../../config/constants';

export default function SettingsModal({ open, settings, onClose, onSave }) {
  const [rates, setRates] = useState([]);
  const [defaultGstRate, setDefaultGstRate] = useState(3);
  const [defaultGstType, setDefaultGstType] = useState('Exclusive');

  useEffect(() => {
    if (open && settings) {
      setRates((settings.metalRates || []).map((r) => ({ ...r })));
      setDefaultGstRate(settings.defaultGstRate ?? 3);
      setDefaultGstType(settings.defaultGstType || 'Exclusive');
    }
  }, [open, settings]);

  if (!open) return null;

  const updateRate = (idx, value) => {
    setRates((prev) =>
      prev.map((r, i) => (i === idx ? { ...r, ratePerUnit: value } : r))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      metalRates: rates.map((r) => ({ ...r, ratePerUnit: Number(r.ratePerUnit) || 0 })),
      defaultGstRate: Number(defaultGstRate) || 0,
      defaultGstType,
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span>System Settings — Metal Rates &amp; Default GST</span>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <p style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>
            These rates automatically compute <strong>Base Price (from Settings)</strong> in
            Metal Based pricing (Base Price = Net Weight × Rate).
          </p>

          <table className="data-table" style={{ marginBottom: 16 }}>
            <thead>
              <tr>
                <th>Metal Type</th>
                <th>Purity</th>
                <th>Rate per Unit (₹)</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((r, idx) => (
                <tr key={`${r.metalType}-${r.purity}`}>
                  <td>{r.metalType}</td>
                  <td>{r.purity}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      className="line-input"
                      value={r.ratePerUnit}
                      onChange={(e) => updateRate(idx, e.target.value)}
                    />
                  </td>
                  <td>/{r.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="grid-2" style={{ marginBottom: 18 }}>
            <div className="field-group">
              <label className="pill-label">Default GST Type</label>
              <select
                className="line-select"
                value={defaultGstType}
                onChange={(e) => setDefaultGstType(e.target.value)}
              >
                {GST_TYPES.map((gt) => (
                  <option key={gt} value={gt}>{gt}</option>
                ))}
              </select>
            </div>
            <div className="field-group">
              <label className="pill-label">Default GST Rate (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.01"
                className="line-input"
                value={defaultGstRate}
                onChange={(e) => setDefaultGstRate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions-bar">
            <button type="submit" className="btn-submit-add">
              <Check size={14} /> Save Settings
            </button>
            <button type="button" className="btn-clear" onClick={onClose}>
              <X size={14} /> Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
