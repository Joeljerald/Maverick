import React from 'react';
import { Plus, Check, X } from 'lucide-react';
import VariantCard from './VariantCard';

export default function ProductDetailsTab({
  variants,
  variantErrors,
  editingId,
  submitting,
  onChangeVariantField,
  onChangeMetalField,
  onChangeCharge,
  onChangeFinalMrp,
  onChangeGst,
  onUploadImage,
  onRemoveImage,
  onAddVariant,
  onDeleteVariant,
  onSubmit,
  onClear,
}) {
  return (
    <div className="form-body-pad">
      {variants.map((variant, idx) => (
        <VariantCard
          key={idx}
          index={idx}
          canDelete={variants.length > 1}
          variant={variant}
          errors={variantErrors[idx] || {}}
          onChangeVariantField={onChangeVariantField}
          onChangeMetalField={onChangeMetalField}
          onChangeCharge={onChangeCharge}
          onChangeFinalMrp={onChangeFinalMrp}
          onChangeGst={onChangeGst}
          onUploadImage={onUploadImage}
          onRemoveImage={onRemoveImage}
          onDeleteVariant={onDeleteVariant}
        />
      ))}

      {/* Add Variant Strip (matching PDF page 3) */}
      <div className="add-variant-strip">
        <span className="add-variant-hint">
          Add another SKU variant ({variants.length} active)
        </span>
        <button
          type="button"
          className="btn-plus-variant"
          onClick={onAddVariant}
          title="Add another variant"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Add / Clear Buttons */}
      <div className="form-actions-bar">
        <button
          type="button"
          className="btn-submit-add"
          onClick={onSubmit}
          disabled={submitting}
        >
          <Check size={14} />
          {submitting ? 'Saving...' : editingId ? 'Update' : 'Add'}
        </button>
        <button type="button" className="btn-clear" onClick={onClear}>
          <X size={14} />
          Clear
        </button>
      </div>
    </div>
  );
}
