import React from 'react';
import { GST_TYPES } from '../../config/constants';

export default function GstSection({ gst, errors, onChangeGst }) {
  return (
    <div className="inner-section-card">
      <div className="section-title-green">GST</div>

      <div className="charge-header-row">
        <div className="charge-toggle-col">
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={Boolean(gst.enabled)}
              onChange={(e) => onChangeGst('enabled', e.target.checked)}
            />
            <span className="toggle-slider" />
          </label>
          <span className="charge-label">Apply GST</span>
        </div>

        {gst.enabled && (
          <div className="charge-fields-area">
            <div className="charge-grid-3">
              <div className="field-group">
                <label className="pill-label wide">GST Type</label>
                <select
                  className={`line-select ${errors.gstType ? 'input-invalid' : ''}`}
                  value={gst.gstType}
                  onChange={(e) => onChangeGst('gstType', e.target.value)}
                >
                  {GST_TYPES.map((gt) => (
                    <option key={gt} value={gt}>{gt}</option>
                  ))}
                </select>
                {errors.gstType && <span className="field-error">{errors.gstType}</span>}
              </div>

              <div className="field-group">
                <label className="pill-label wide">GST Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className={`line-input ${errors.gstRate ? 'input-invalid' : ''}`}
                  value={gst.gstRate}
                  onChange={(e) => onChangeGst('gstRate', e.target.value)}
                />
                {errors.gstRate && <span className="field-error">{errors.gstRate}</span>}
              </div>

              <div className="field-group">
                <label className="pill-label wide">GST Amount</label>
                <input
                  type="text"
                  readOnly
                  className="line-input readonly-box"
                  value={Number(gst.gstAmount || 0).toFixed(2)}
                />
                {gst.gstType === 'Inclusive' && (
                  <span style={{ fontSize: 10.5, color: '#6b7280' }}>
                    Included in Taxable Price
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
