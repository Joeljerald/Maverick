import React from 'react';
import { CHARGE_DEFINITIONS, DISCOUNT_TYPES } from '../../config/constants';
import ChargeRow from './ChargeRow';

export default function ChargesSection({
  variant,
  errors,
  onChangeCharge,
  onChangeFinalMrp,
}) {
  const mrp = variant.finalMrpDiscount || {};
  const mrpErr = errors.finalMrpDiscount_value;

  return (
    <div className="inner-section-card">
      <div className="section-title-blue">CHARGES</div>

      {CHARGE_DEFINITIONS.map((def) => (
        <ChargeRow
          key={def.key}
          definition={def}
          charge={variant.charges[def.key]}
          errors={errors}
          onChangeField={onChangeCharge}
        />
      ))}

      {/* Final MRP Discount */}
      <div className="charge-block" style={{ marginTop: 4 }}>
        <div className="charge-header-row">
          <div className="charge-toggle-col">
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={Boolean(mrp.enabled)}
                onChange={(e) => onChangeFinalMrp('enabled', e.target.checked)}
              />
              <span className="toggle-slider" />
            </label>
            <span className="charge-label">Final MRP Discount</span>
          </div>

          {mrp.enabled && (
            <div className="charge-fields-area">
              <div className="charge-grid-3">
                <div className="field-group">
                  <label className="pill-label wide">Type</label>
                  <select
                    className="line-select"
                    value={mrp.type}
                    onChange={(e) => onChangeFinalMrp('type', e.target.value)}
                  >
                    {DISCOUNT_TYPES.map((dt) => (
                      <option key={dt} value={dt}>{dt}</option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label className="pill-label wide">Value</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={`line-input ${mrpErr ? 'input-invalid' : ''}`}
                    placeholder="Value"
                    value={mrp.value}
                    onChange={(e) => onChangeFinalMrp('value', e.target.value)}
                  />
                  {mrpErr && <span className="field-error">{mrpErr}</span>}
                </div>

                <div className="field-group">
                  <label className="pill-label wide">Discount Amount</label>
                  <input
                    type="text"
                    readOnly
                    className="line-input readonly-box red-amount"
                    value={Number(mrp.discountAmount || 0).toFixed(2)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
