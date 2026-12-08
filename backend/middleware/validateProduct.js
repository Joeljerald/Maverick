import {
  CHARGE_KEYS,
  calculateChargeItem,
  findMetalRate,
  round2,
} from '../utils/priceCalculator.js';

const CHARGE_LABELS = {
  makingCharges: 'Making Charges',
  va: 'VA',
  stoneCharges: 'Stone Charges',
  diamondCharges: 'Diamond Charges',
  extraCharges: 'Extra Charges',
  otherCharges: 'Other Charges',
  shippingCharges: 'Shipping Charges',
};

function isFiniteNonNegative(val) {
  return val !== '' && val !== null && val !== undefined && Number.isFinite(Number(val)) && Number(val) >= 0;
}

/**
 * Validates full product payload (Basic Details + Variants + Enabled Charges/Discounts/GST).
 */
export function validateProductPayload(payload = {}, metalRates = []) {
  const basicErrors = {};

  if (!payload.productName || String(payload.productName).trim().length < 2) {
    basicErrors.productName = 'Product Name is required (min 2 characters).';
  }
  if (!payload.mainCategory || !String(payload.mainCategory).trim()) {
    basicErrors.mainCategory = 'Main Category is required.';
  }
  if (!payload.category || !String(payload.category).trim()) {
    basicErrors.category = 'Category is required.';
  }
  if (!payload.subCategory || !String(payload.subCategory).trim()) {
    basicErrors.subCategory = 'Sub Category is required.';
  }
  if (payload.status && !['Active', 'Inactive'].includes(payload.status)) {
    basicErrors.status = 'Status must be Active or Inactive.';
  }

  const variants = Array.isArray(payload.variants) ? payload.variants : [];
  const variantErrors = [];
  const seenSkus = new Set();

  if (variants.length === 0) {
    basicErrors.variants = 'At least one product variant is required.';
  }

  variants.forEach((variant, idx) => {
    const vErr = {};
    const sku = String(variant.skuCode || '').trim();

    if (!sku) {
      vErr.skuCode = 'SKU Code is required.';
    } else if (!/^[A-Za-z0-9_-]{2,40}$/.test(sku)) {
      vErr.skuCode = 'SKU Code must be 2-40 characters (letters, numbers, - or _).';
    } else if (seenSkus.has(sku.toUpperCase())) {
      vErr.skuCode = 'Duplicate SKU Code in variants.';
    } else {
      seenSkus.add(sku.toUpperCase());
    }

    if (!variant.metalPurity || !String(variant.metalPurity).trim()) {
      vErr.metalPurity = 'Metal Purity is required.';
    }
    if (!variant.metalColor || !String(variant.metalColor).trim()) {
      vErr.metalColor = 'Metal Color is required.';
    }
    if (!isFiniteNonNegative(variant.stockQty) || !Number.isInteger(Number(variant.stockQty))) {
      vErr.stockQty = 'Stock Qty must be a whole number >= 0.';
    }
    if (!['Available', 'Out of Stock', 'Low Stock', 'Pre-Order'].includes(variant.stockStatus)) {
      vErr.stockStatus = 'Invalid Stock Status.';
    }
    if (!['Metal Based', 'Fixed Price'].includes(variant.priceType)) {
      vErr.priceType = 'Invalid Price Type.';
    }

    const md = variant.metalDetails || {};
    const netWeight = Number(md.netWeight);
    const grossWeight = Number(md.grossWeight);
    let basePrice = 0;

    if (variant.priceType === 'Metal Based') {
      if (!md.metalType) {
        vErr.metalType = 'Metal Type is required for Metal Based pricing.';
      }
      if (!md.purity) {
        vErr.purity = 'Purity is required for Metal Based pricing.';
      }
      if (!isFiniteNonNegative(md.netWeight) || netWeight <= 0) {
        vErr.netWeight = 'Net Weight must be greater than 0.';
      }
      if (md.grossWeight !== '' && md.grossWeight !== null && md.grossWeight !== undefined) {
        if (!isFiniteNonNegative(md.grossWeight)) {
          vErr.grossWeight = 'Gross Weight cannot be negative.';
        } else if (Number.isFinite(netWeight) && grossWeight > 0 && grossWeight < netWeight) {
          vErr.grossWeight = 'Gross Weight cannot be less than Net Weight.';
        }
      }
      const rate = findMetalRate(metalRates, md.metalType, md.purity || variant.metalPurity);
      if (md.metalType && (md.purity || variant.metalPurity) && rate <= 0) {
        vErr.basePrice = 'Metal rate not configured in Settings for this Metal & Purity.';
      }
      basePrice = round2((Number.isFinite(netWeight) ? netWeight : 0) * rate);
    } else {
      if (!isFiniteNonNegative(md.basePrice) || Number(md.basePrice) <= 0) {
        vErr.basePrice = 'Fixed Base Price must be greater than 0.';
      }
      basePrice = round2(Number(md.basePrice) || 0);
    }

    const charges = variant.charges || {};
    let totalCharges = 0;

    for (const key of CHARGE_KEYS) {
      const ch = charges[key];
      if (!ch || !ch.enabled) continue;

      const label = CHARGE_LABELS[key] || key;
      if (!isFiniteNonNegative(ch.value)) {
        vErr[`charge_${key}_value`] = `${label}: Value must be a number >= 0.`;
        continue;
      }
      const val = Number(ch.value);
      if (ch.type === 'Percentage (%)' && val > 100) {
        vErr[`charge_${key}_value`] = `${label}: Percentage cannot exceed 100%.`;
      }

      const calc = calculateChargeItem(ch, basePrice, Number.isFinite(netWeight) ? netWeight : 0);

      if (ch.applyDiscount) {
        if (!isFiniteNonNegative(ch.discValue)) {
          vErr[`charge_${key}_discValue`] = `${label}: Discount value must be >= 0.`;
        } else {
          const dVal = Number(ch.discValue);
          if (ch.discType === 'Percentage (%)' && dVal > 100) {
            vErr[`charge_${key}_discValue`] = `${label}: Discount percentage cannot exceed 100%.`;
          } else if (ch.discType === 'Flat Amount (₹)' && dVal > calc.amount) {
            vErr[`charge_${key}_discValue`] = `${label}: Flat discount cannot exceed charge amount (₹${calc.amount.toFixed(2)}).`;
          }
        }
      }
      totalCharges = round2(totalCharges + calc.finalAmount);
    }

    const subTotal = round2(basePrice + totalCharges);
    const mrp = variant.finalMrpDiscount || {};
    if (mrp.enabled) {
      if (!isFiniteNonNegative(mrp.value)) {
        vErr.finalMrpDiscount_value = 'Final MRP Discount value must be >= 0.';
      } else {
        const mrpVal = Number(mrp.value);
        if (mrp.type === 'Percentage (%)' && mrpVal > 100) {
          vErr.finalMrpDiscount_value = 'Final MRP Discount percentage cannot exceed 100%.';
        } else if (mrp.type === 'Flat Amount (₹)' && mrpVal > subTotal) {
          vErr.finalMrpDiscount_value = `Final MRP Discount cannot exceed subtotal (₹${subTotal.toFixed(2)}).`;
        }
      }
    }

    const gst = variant.gst || {};
    if (gst.enabled) {
      if (!['Exclusive', 'Inclusive'].includes(gst.gstType)) {
        vErr.gstType = 'GST Type must be Exclusive or Inclusive.';
      }
      if (!isFiniteNonNegative(gst.gstRate) || Number(gst.gstRate) > 100) {
        vErr.gstRate = 'GST Rate must be between 0 and 100%.';
      }
    }

    if (Array.isArray(variant.images) && variant.images.length > 6) {
      vErr.images = 'Maximum 6 images allowed per variant.';
    }

    variantErrors[idx] = vErr;
  });

  const hasBasicErrors = Object.keys(basicErrors).length > 0;
  const hasVariantErrors = variantErrors.some((err) => err && Object.keys(err).length > 0);

  return {
    valid: !hasBasicErrors && !hasVariantErrors,
    errors: {
      basic: basicErrors,
      variants: variantErrors,
    },
  };
}
