import React from 'react';
import { DISCOUNT_TYPES } from '../../config/constants';

export default function ChargeRow({
  definition,
  charge,
  errors,
  onChangeField,
}) {
  const valueErr = errors[`charge_${definition.key}_value`];
  const discErr = errors[`charge_${definition.key}_discValue`];

  return (
    <div className="charge-block">
      <div className="charge-header-row">
        <div className="charge-toggle-col">
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={Boolean(charge.enabled)}
              onChange={(e) => onChangeField(definition.key, 'enabled', e.target.checked)}
            />
            <span className="toggle-slider" />
          </label>
          <span className="charge-label">{definition.label}</span>
        </div>

        {/* When disabled, fields are hidden cleanly */}
        {charge.enabled && (
          <div className="charge-fields-area">
            <div className="charge-grid-3">
              <div className="field-group">
                <label className="pill-label wide">Type</label>
                <select
                  className="line-select"
                  value={charge.type}
                  onChange={(e) => onChangeField(definition.key, 'type', e.target.value)}
                >
                  {definition.types.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="pill-label wide">Value</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={`line-input ${valueErr ? 'input-invalid' : ''}`}
                  placeholder="Value"
                  value={charge.value}
                  onChange={(e) => onChangeField(definition.key, 'value', e.target.value)}
                />
                {valueErr && <span className="field-error">{valueErr}</span>}
              </div>

              <div className="field-group">
                <label className="pill-label wide">Amount</label>
                <input
                  type="text"
                  readOnly
                  className="line-input readonly-box"
                  value={Number(charge.amount || 0).toFixed(2)}
                />
              </div>
            </div>

            {definition.supportsDiscount && (
              <div className="charge-discount-row">
                <label className="discount-checkbox-wrap">
                  <input
                    type="checkbox"
                    checked={Boolean(charge.applyDiscount)}
                    onChange={(e) =>
                      onChangeField(definition.key, 'applyDiscount', e.target.checked)
                    }
                  />
                  <span>Apply Discount</span>
                </label>

                {charge.applyDiscount && (
                  <div className="charge-grid-3" style={{ flex: 1 }}>
                    <div className="field-group">
                      <label className="pill-label wide">Disc. Type</label>
                      <select
                        className="line-select"
                        value={charge.discType}
                        onChange={(e) =>
                          onChangeField(definition.key, 'discType', e.target.value)
                        }
                      >
                        {DISCOUNT_TYPES.map((dt) => (
                          <option key={dt} value={dt}>{dt}</option>
                        ))}
                      </select>
                    </div>

                    <div className="field-group">
                      <label className="pill-label wide">Disc. Value</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className={`line-input ${discErr ? 'input-invalid' : ''}`}
                        placeholder="Value"
                        value={charge.discValue}
                        onChange={(e) =>
                          onChangeField(definition.key, 'discValue', e.target.value)
                        }
                      />
                      {discErr && <span className="field-error">{discErr}</span>}
                    </div>

                    <div className="field-group">
                      <label className="pill-label wide">Final Amount</label>
                      <input
                        type="text"
                        readOnly
                        className="line-input readonly-box red-amount"
                        value={Number(charge.finalAmount || 0).toFixed(2)}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
