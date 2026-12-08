import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  ALL_PURITIES,
  METAL_COLORS,
  STOCK_STATUSES,
  PRICE_TYPES,
} from '../../config/constants';
import MetalDetailsSection from './MetalDetailsSection';
import ChargesSection from './ChargesSection';
import GstSection from './GstSection';
import AddImagesAccordion from './AddImagesAccordion';

export default function VariantCard({
  index,
  canDelete = false,
  variant,
  errors = {},
  onChangeVariantField,
  onChangeMetalField,
  onChangeCharge,
  onChangeFinalMrp,
  onChangeGst,
  onUploadImage,
  onRemoveImage,
  onDeleteVariant,
}) {
  return (
    <div className="variant-row-wrapper">
      <div className="variant-box">
        {/* Top 2x3 Grid */}
        <div className="grid-3">
          <div className="field-group">
            <label className="pill-label">SKU Code *</label>
            <input
              type="text"
              className={`line-input ${errors.skuCode ? 'input-invalid' : ''}`}
              placeholder="e.g. GLD-BNG-001"
              value={variant.skuCode}
              onChange={(e) => onChangeVariantField(index, 'skuCode', e.target.value)}
            />
            {errors.skuCode && <span className="field-error">{errors.skuCode}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Metal Purity *</label>
            <select
              className={`line-select ${errors.metalPurity ? 'input-invalid' : ''}`}
              value={variant.metalPurity}
              onChange={(e) => onChangeVariantField(index, 'metalPurity', e.target.value)}
            >
              <option value="">Select</option>
              {ALL_PURITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {errors.metalPurity && <span className="field-error">{errors.metalPurity}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Metal Color *</label>
            <select
              className={`line-select ${errors.metalColor ? 'input-invalid' : ''}`}
              value={variant.metalColor}
              onChange={(e) => onChangeVariantField(index, 'metalColor', e.target.value)}
            >
              <option value="">Select</option>
              {METAL_COLORS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.metalColor && <span className="field-error">{errors.metalColor}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Stock Qty *</label>
            <input
              type="number"
              min="0"
              step="1"
              className={`line-input ${errors.stockQty ? 'input-invalid' : ''}`}
              value={variant.stockQty}
              onChange={(e) => onChangeVariantField(index, 'stockQty', e.target.value)}
            />
            {errors.stockQty && <span className="field-error">{errors.stockQty}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Stock Status *</label>
            <select
              className={`line-select ${errors.stockStatus ? 'input-invalid' : ''}`}
              value={variant.stockStatus}
              onChange={(e) => onChangeVariantField(index, 'stockStatus', e.target.value)}
            >
              {STOCK_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {errors.stockStatus && <span className="field-error">{errors.stockStatus}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Price Type *</label>
            <select
              className={`line-select ${errors.priceType ? 'input-invalid' : ''}`}
              value={variant.priceType}
              onChange={(e) => onChangeVariantField(index, 'priceType', e.target.value)}
            >
              {PRICE_TYPES.map((pt) => (
                <option key={pt} value={pt}>{pt}</option>
              ))}
            </select>
            {errors.priceType && <span className="field-error">{errors.priceType}</span>}
          </div>
        </div>

        {/* Metal Details */}
        <MetalDetailsSection
          variant={variant}
          errors={errors}
          onChangeMetalField={(field, val) => onChangeMetalField(index, field, val)}
        />

        {/* Charges */}
        <ChargesSection
          variant={variant}
          errors={errors}
          onChangeCharge={(key, field, val) => onChangeCharge(index, key, field, val)}
          onChangeFinalMrp={(field, val) => onChangeFinalMrp(index, field, val)}
        />

        {/* GST */}
        <GstSection
          gst={variant.gst}
          errors={errors}
          onChangeGst={(field, val) => onChangeGst(index, field, val)}
        />

        {/* Final Price Banner */}
        <div className="final-price-banner">
          <span className="final-price-label">FINAL PRICE</span>
          <span className="final-price-value">
            <span>₹</span>
            <span>
              {variant.finalPrice > 0 ? Number(variant.finalPrice).toFixed(2) : '0.00'}
            </span>
          </span>
        </div>

        {/* Add Images Accordion */}
        <AddImagesAccordion
          images={variant.images}
          onUploadSlot={(slotIdx, file) => onUploadImage(index, slotIdx, file)}
          onRemoveSlot={(slotIdx) => onRemoveImage(index, slotIdx)}
        />
      </div>

      {/* Delete Variant Icon on right (only shown when multiple variants exist) */}
      {canDelete && (
        <button
          type="button"
          className="btn-delete-variant"
          onClick={() => onDeleteVariant(index)}
          title="Delete variant"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
