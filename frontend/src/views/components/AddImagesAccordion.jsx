import React, { useState, useRef } from 'react';
import { Paperclip, Plus, Minus, X } from 'lucide-react';
import { resolveAssetUrl } from '../../services/api';

export default function AddImagesAccordion({
  images = [],
  onUploadSlot,
  onRemoveSlot,
}) {
  const [open, setOpen] = useState(false);
  const fileInputs = useRef([]);

  const slots = Array.from({ length: 6 }, (_, i) => images[i] || null);

  return (
    <div className="images-accordion">
      <div className="images-accordion-header" onClick={() => setOpen((o) => !o)}>
        <span style={{ width: 16 }} />
        <span className="images-accordion-title">Add Images</span>
        {open ? <Minus size={16} /> : <Plus size={16} />}
      </div>

      {open && (
        <div className="images-grid">
          {slots.map((imgUrl, slotIdx) => (
            <div
              key={slotIdx}
              className="image-slot"
              onClick={() => !imgUrl && fileInputs.current[slotIdx]?.click()}
              title={imgUrl ? 'Uploaded Image' : 'Click to upload image'}
            >
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                style={{ display: 'none' }}
                ref={(el) => {
                  fileInputs.current[slotIdx] = el;
                }}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onUploadSlot(slotIdx, file);
                  e.target.value = '';
                }}
              />

              {imgUrl ? (
                <>
                  <img src={resolveAssetUrl(imgUrl)} alt={`Variant slot ${slotIdx + 1}`} />
                  <button
                    type="button"
                    className="image-remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveSlot(slotIdx);
                    }}
                    title="Remove image"
                  >
                    <X size={12} />
                  </button>
                </>
              ) : (
                <div className="image-slot-icon">
                  <Paperclip size={15} />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
