import React from 'react';
import {
  MAIN_CATEGORIES,
  CATEGORIES_BY_MAIN,
  SUB_CATEGORIES_BY_CAT,
} from '../../config/constants';

export default function BasicDetailsTab({ form, errors, onChangeField, onNextTab }) {
  const categoryOptions = CATEGORIES_BY_MAIN[form.mainCategory] || ['Bangles', 'Ring', 'Stud', 'Chain'];
  const subCategoryOptions = SUB_CATEGORIES_BY_CAT[form.category] || ['Bridal Bangles', 'Gold Studs', 'Designer Rings', 'Gold Chain'];

  return (
    <div className="form-body-pad">
      <div className="variant-box">
        <div className="grid-3">
          <div className="field-group">
            <label className="pill-label">Product Name *</label>
            <input
              type="text"
              className={`line-input ${errors.productName ? 'input-invalid' : ''}`}
              placeholder="e.g. Bridal Bangles"
              value={form.productName}
              onChange={(e) => onChangeField('productName', e.target.value)}
            />
            {errors.productName && <span className="field-error">{errors.productName}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Main Category *</label>
            <select
              className={`line-select ${errors.mainCategory ? 'input-invalid' : ''}`}
              value={form.mainCategory}
              onChange={(e) => {
                const nextMain = e.target.value;
                onChangeField('mainCategory', nextMain);
                const nextCats = CATEGORIES_BY_MAIN[nextMain] || [];
                if (nextCats.length && !nextCats.includes(form.category)) {
                  onChangeField('category', nextCats[0]);
                  const nextSubs = SUB_CATEGORIES_BY_CAT[nextCats[0]] || [];
                  if (nextSubs.length) onChangeField('subCategory', nextSubs[0]);
                }
              }}
            >
              <option value="">Select Main Category</option>
              {MAIN_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.mainCategory && <span className="field-error">{errors.mainCategory}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Category *</label>
            <select
              className={`line-select ${errors.category ? 'input-invalid' : ''}`}
              value={form.category}
              onChange={(e) => {
                const nextCat = e.target.value;
                onChangeField('category', nextCat);
                const nextSubs = SUB_CATEGORIES_BY_CAT[nextCat] || [];
                if (nextSubs.length && !nextSubs.includes(form.subCategory)) {
                  onChangeField('subCategory', nextSubs[0]);
                }
              }}
            >
              <option value="">Select Category</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Sub Category *</label>
            <select
              className={`line-select ${errors.subCategory ? 'input-invalid' : ''}`}
              value={form.subCategory}
              onChange={(e) => onChangeField('subCategory', e.target.value)}
            >
              <option value="">Select Sub Category</option>
              {subCategoryOptions.map((sc) => (
                <option key={sc} value={sc}>{sc}</option>
              ))}
            </select>
            {errors.subCategory && <span className="field-error">{errors.subCategory}</span>}
          </div>

          <div className="field-group">
            <label className="pill-label">Status *</label>
            <select
              className="line-select"
              value={form.status}
              onChange={(e) => onChangeField('status', e.target.value)}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="field-group" style={{ marginTop: 8 }}>
          <label className="pill-label">Description</label>
          <textarea
            rows={3}
            className="line-textarea"
            placeholder="Enter product description..."
            value={form.description}
            onChange={(e) => onChangeField('description', e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14 }}>
          <button type="button" className="btn-add-product-toggle" onClick={onNextTab}>
            Next: Product Details →
          </button>
        </div>
      </div>
    </div>
  );
}
