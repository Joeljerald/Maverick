import React from 'react';
import { METAL_TYPES, PURITIES_BY_METAL } from '../../config/constants';

export default function MetalDetailsSection({ variant, errors, onChangeMetalField }) {
  const md = variant.metalDetails || {};
  const isMetalBased = variant.priceType === 'Metal Based';
  const purityOptions = md.metalType ? PURITIES_BY_METAL[md.metalType] || [] : [];

  return (
    <div className="inner-section-card">
      <div className="section-title-gold">METAL DETAILS</div>

      <div className="grid-4" style={{ marginBottom: 14 }}>
        <div className="field-group">
          <label className="pill-label">Metal Type</label>
          <select
            className={`line-select ${errors.metalType ? 'input-invalid' : ''}`}
            value={md.metalType}
            disabled={!isMetalBased}
            onChange={(e) => onChangeMetalField('metalType', e.target.value)}
          >
            <option value="">Select Metal</option>
            {METAL_TYPES.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          {errors.metalType && <span className="field-error">{errors.metalType}</span>}
        </div>

        <div className="field-group">
          <label className="pill-label">Purity</label>
          <select
            className={`line-select ${errors.purity ? 'input-invalid' : ''}`}
            value={md.purity}
            disabled={!isMetalBased}
            onChange={(e) => onChangeMetalField('purity', e.target.value)}
          >
            <option value="">Select Purity</option>
            {purityOptions.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          {errors.purity && <span className="field-error">{errors.purity}</span>}
        </div>

        <div className="field-group">
          <label className="pill-label">Gross Weight (g/ct)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className={`line-input ${errors.grossWeight ? 'input-invalid' : ''}`}
            placeholder="e.g. 10.5"
            value={md.grossWeight}
            onChange={(e) => onChangeMetalField('grossWeight', e.target.value)}
          />
          {errors.grossWeight && <span className="field-error">{errors.grossWeight}</span>}
        </div>

        <div className="field-group">
          <label className="pill-label">Net Weight (g/ct) *</label>
          <input
            type="number"
            min="0"
            step="0.01"
            className={`line-input ${errors.netWeight ? 'input-invalid' : ''}`}
            placeholder="e.g. 10.0"
            value={md.netWeight}
            onChange={(e) => onChangeMetalField('netWeight', e.target.value)}
          />
          {errors.netWeight && <span className="field-error">{errors.netWeight}</span>}
        </div>
      </div>

      <div className="grid-4">
        <div className="field-group">
          <label className="pill-label">
            {isMetalBased ? 'Base Price (from Settings)' : 'Fixed Base Price (₹) *'}
          </label>
          {isMetalBased ? (
            <input
              type="text"
              readOnly
              className="line-input readonly-box"
              value={md.basePrice > 0 ? Number(md.basePrice).toFixed(2) : ''}
              placeholder="Auto-calculated"
            />
          ) : (
            <input
              type="number"
              min="0"
              step="0.01"
              className={`line-input ${errors.basePrice ? 'input-invalid' : ''}`}
              placeholder="Enter fixed price"
              value={md.basePrice || ''}
              onChange={(e) => onChangeMetalField('basePrice', e.target.value)}
            />
          )}
          {isMetalBased && md.ratePerUnit > 0 && (
            <span style={{ fontSize: 11, color: '#6b7280' }}>
              Rate: ₹{Number(md.ratePerUnit).toFixed(2)}/{md.metalType === 'Diamond' ? 'ct' : 'g'}
            </span>
          )}
          {errors.basePrice && <span className="field-error">{errors.basePrice}</span>}
        </div>
      </div>
    </div>
  );
}
