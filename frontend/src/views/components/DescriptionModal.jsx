import React from 'react';
import { X } from 'lucide-react';

export default function DescriptionModal({ product, onClose }) {
  if (!product) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <span>{product.productName}</span>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ marginBottom: 10, color: '#374151', lineHeight: 1.6 }}>
            {product.description || 'No description provided.'}
          </p>
          <div style={{ fontSize: 12, color: '#6b7280' }}>
            Category: <strong>{product.mainCategory}</strong> &gt; {product.category} &gt;{' '}
            {product.subCategory}
          </div>
        </div>
      </div>
    </div>
  );
}
