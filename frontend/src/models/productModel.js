import { CHARGE_DEFINITIONS } from '../config/constants';

export function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function createDefaultChargeItem(defaultEnabled = false) {
  return {
    enabled: defaultEnabled,
    type: 'Percentage (%)',
    value: '',
    amount: 0,
    applyDiscount: false,
    discType: 'Percentage (%)',
    discValue: '',
    discountAmount: 0,
    finalAmount: 0,
  };
}

export function createDefaultVariant(defaultGstRate = 3, defaultGstType = 'Exclusive') {
  return {
    skuCode: '',
    metalPurity: '',
    metalColor: '',
    stockQty: 10,
    stockStatus: 'Available',
    priceType: 'Metal Based',
    metalDetails: {
      metalType: '',
      purity: '',
      grossWeight: '',
      netWeight: '',
      ratePerUnit: 0,
      basePrice: 0,
    },
    charges: {
      makingCharges: createDefaultChargeItem(false),
      va: createDefaultChargeItem(false),
      stoneCharges: createDefaultChargeItem(false),
      diamondCharges: createDefaultChargeItem(false),
      extraCharges: createDefaultChargeItem(false),
      otherCharges: createDefaultChargeItem(false),
      shippingCharges: createDefaultChargeItem(false),
    },
    finalMrpDiscount: {
      enabled: false,
      type: 'Percentage (%)',
      value: '',
      discountAmount: 0,
    },
    gst: {
      enabled: true,
      gstType: defaultGstType,
      gstRate: Number(defaultGstRate).toFixed(2),
      gstAmount: 0,
    },
    totalCharges: 0,
    subTotal: 0,
    taxableAmount: 0,
    finalPrice: 0,
    images: [],
  };
}

export function createDefaultProductForm(defaultGstRate = 3, defaultGstType = 'Exclusive') {
  return {
    productName: '',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    description: '',
    status: 'Active',
    variants: [createDefaultVariant(defaultGstRate, defaultGstType)],
  };
}

export function findMetalRate(metalRates = [], metalType, purity) {
  if (!metalType || !purity) return 0;
  const match = metalRates.find(
    (r) =>
      String(r.metalType).toLowerCase() === String(metalType).toLowerCase() &&
      String(r.purity).toLowerCase() === String(purity).toLowerCase()
  );
  return match ? Number(match.ratePerUnit) || 0 : 0;
}

export function calculateChargeRow(charge = {}, basePrice = 0, netWeight = 0) {
  if (!charge.enabled) {
    return {
      ...charge,
      enabled: false,
      amount: 0,
      discountAmount: 0,
      finalAmount: 0,
    };
  }

  const value = Math.max(0, Number(charge.value) || 0);
  let amount = 0;

  if (charge.type === 'Percentage (%)') {
    amount = (basePrice * value) / 100;
  } else if (charge.type === 'Per Gram (₹/g)' || charge.type === 'Per Carat (₹/ct)') {
    amount = netWeight * value;
  } else {
    amount = value;
  }
  amount = round2(amount);

  let discountAmount = 0;
  if (charge.applyDiscount) {
    const discValue = Math.max(0, Number(charge.discValue) || 0);
    if (charge.discType === 'Percentage (%)') {
      discountAmount = (amount * discValue) / 100;
    } else {
      discountAmount = discValue;
    }
    discountAmount = round2(Math.min(amount, Math.max(0, discountAmount)));
  }

  const finalAmount = round2(Math.max(0, amount - discountAmount));

  return {
    ...charge,
    enabled: true,
    amount,
    discountAmount,
    finalAmount,
  };
}

/**
 * Pure client-side pricing engine (exact mirror of backend utils/priceCalculator.js).
 */
export function recalculateVariant(variant, metalRates = []) {
  const md = variant.metalDetails || {};
  const netWeight = Math.max(0, Number(md.netWeight) || 0);
  let ratePerUnit = 0;
  let basePrice = 0;

  if (variant.priceType === 'Metal Based') {
    const purity = md.purity || variant.metalPurity || '';
    ratePerUnit = findMetalRate(metalRates, md.metalType, purity);
    basePrice = round2(netWeight * ratePerUnit);
  } else {
    basePrice = round2(Math.max(0, Number(md.basePrice) || 0));
  }

  const nextCharges = {};
  let totalCharges = 0;

  for (const def of CHARGE_DEFINITIONS) {
    const calculated = calculateChargeRow(variant.charges?.[def.key], basePrice, netWeight);
    nextCharges[def.key] = calculated;
    totalCharges = round2(totalCharges + calculated.finalAmount);
  }

  const subTotal = round2(basePrice + totalCharges);

  const mrp = variant.finalMrpDiscount || {};
  let mrpDiscountAmount = 0;
  if (mrp.enabled) {
    const mrpVal = Math.max(0, Number(mrp.value) || 0);
    if (mrp.type === 'Percentage (%)') {
      mrpDiscountAmount = (subTotal * mrpVal) / 100;
    } else {
      mrpDiscountAmount = mrpVal;
    }
    mrpDiscountAmount = round2(Math.min(subTotal, Math.max(0, mrpDiscountAmount)));
  }

  const taxableAmount = round2(Math.max(0, subTotal - mrpDiscountAmount));

  const gst = variant.gst || {};
  let gstAmount = 0;
  let finalPrice = taxableAmount;

  if (gst.enabled) {
    const gstRate = Math.max(0, Number(gst.gstRate) || 0);
    if (gst.gstType === 'Exclusive') {
      gstAmount = round2((taxableAmount * gstRate) / 100);
      finalPrice = round2(taxableAmount + gstAmount);
    } else {
      gstAmount = round2((taxableAmount * gstRate) / (100 + gstRate));
      finalPrice = round2(taxableAmount);
    }
  }

  return {
    ...variant,
    metalDetails: {
      ...md,
      ratePerUnit,
      basePrice: variant.priceType === 'Metal Based' ? basePrice : md.basePrice,
    },
    charges: nextCharges,
    finalMrpDiscount: {
      ...mrp,
      discountAmount: mrpDiscountAmount,
    },
    gst: {
      ...gst,
      gstAmount,
    },
    totalCharges,
    subTotal,
    taxableAmount,
    finalPrice,
  };
}

function isValidNonNegative(val) {
  return val !== '' && val !== null && val !== undefined && Number.isFinite(Number(val)) && Number(val) >= 0;
}

/**
 * Client-side input validation matching backend validateProductPayload.
 */
export function validateProductForm(form, metalRates = []) {
  const basicErrors = {};

  if (!form.productName || String(form.productName).trim().length < 2) {
    basicErrors.productName = 'Product Name is required (min 2 characters).';
  }
  if (!form.mainCategory) {
    basicErrors.mainCategory = 'Main Category is required.';
  }
  if (!form.category) {
    basicErrors.category = 'Category is required.';
  }
  if (!form.subCategory) {
    basicErrors.subCategory = 'Sub Category is required.';
  }

  const variantErrors = [];
  const seenSkus = new Set();

  (form.variants || []).forEach((v, idx) => {
    const err = {};
    const sku = String(v.skuCode || '').trim();

    if (!sku) {
      err.skuCode = 'SKU Code is required.';
    } else if (!/^[A-Za-z0-9_-]{2,40}$/.test(sku)) {
      err.skuCode = 'SKU Code must be 2-40 chars (letters, digits, -, _).';
    } else if (seenSkus.has(sku.toUpperCase())) {
      err.skuCode = 'Duplicate SKU Code across variants.';
    } else {
      seenSkus.add(sku.toUpperCase());
    }

    if (!v.metalPurity) err.metalPurity = 'Metal Purity is required.';
    if (!v.metalColor) err.metalColor = 'Metal Color is required.';

    if (!isValidNonNegative(v.stockQty) || !Number.isInteger(Number(v.stockQty))) {
      err.stockQty = 'Stock Qty must be a whole number >= 0.';
    }
    if (!v.stockStatus) err.stockStatus = 'Stock Status is required.';
    if (!v.priceType) err.priceType = 'Price Type is required.';

    const md = v.metalDetails || {};
    const netWeight = Number(md.netWeight);
    const grossWeight = Number(md.grossWeight);

    if (v.priceType === 'Metal Based') {
      if (!md.metalType) err.metalType = 'Metal Type is required.';
      if (!md.purity) err.purity = 'Purity is required.';
      if (!isValidNonNegative(md.netWeight) || netWeight <= 0) {
        err.netWeight = 'Net Weight must be greater than 0.';
      }
      if (md.grossWeight !== '' && md.grossWeight !== null && md.grossWeight !== undefined) {
        if (!isValidNonNegative(md.grossWeight)) {
          err.grossWeight = 'Gross Weight cannot be negative.';
        } else if (Number.isFinite(netWeight) && grossWeight > 0 && grossWeight < netWeight) {
          err.grossWeight = 'Gross Weight cannot be less than Net Weight.';
        }
      }
      if (md.metalType && (md.purity || v.metalPurity)) {
        const rate = findMetalRate(metalRates, md.metalType, md.purity || v.metalPurity);
        if (rate <= 0) {
          err.basePrice = 'Metal rate missing in Settings for this Metal & Purity.';
        }
      }
    } else {
      if (!isValidNonNegative(md.basePrice) || Number(md.basePrice) <= 0) {
        err.basePrice = 'Fixed Base Price must be greater than 0.';
      }
    }

    for (const def of CHARGE_DEFINITIONS) {
      const ch = v.charges?.[def.key];
      if (!ch || !ch.enabled) continue;

      if (!isValidNonNegative(ch.value)) {
        err[`charge_${def.key}_value`] = `Enter a valid ${def.label} value (>= 0) or disable toggle.`;
        continue;
      }
      if (ch.type === 'Percentage (%)' && Number(ch.value) > 100) {
        err[`charge_${def.key}_value`] = `${def.label} percentage cannot exceed 100%.`;
      }
      if (ch.applyDiscount) {
        if (!isValidNonNegative(ch.discValue)) {
          err[`charge_${def.key}_discValue`] = `Enter valid discount (>= 0) or uncheck Apply Discount.`;
        } else if (ch.discType === 'Percentage (%)' && Number(ch.discValue) > 100) {
          err[`charge_${def.key}_discValue`] = 'Discount percentage cannot exceed 100%.';
        } else if (ch.discType === 'Flat Amount (₹)' && Number(ch.discValue) > ch.amount) {
          err[`charge_${def.key}_discValue`] = `Discount cannot exceed ₹${Number(ch.amount).toFixed(2)}.`;
        }
      }
    }

    const mrp = v.finalMrpDiscount || {};
    if (mrp.enabled) {
      if (!isValidNonNegative(mrp.value)) {
        err.finalMrpDiscount_value = 'Enter MRP Discount value (>= 0) or disable toggle.';
      } else if (mrp.type === 'Percentage (%)' && Number(mrp.value) > 100) {
        err.finalMrpDiscount_value = 'MRP Discount percentage cannot exceed 100%.';
      } else if (mrp.type === 'Flat Amount (₹)' && Number(mrp.value) > v.subTotal) {
        err.finalMrpDiscount_value = `Discount cannot exceed subtotal (₹${Number(v.subTotal).toFixed(2)}).`;
      }
    }

    const gst = v.gst || {};
    if (gst.enabled) {
      if (!gst.gstType) err.gstType = 'GST Type is required.';
      if (!isValidNonNegative(gst.gstRate) || Number(gst.gstRate) > 100) {
        err.gstRate = 'GST Rate must be between 0 and 100%.';
      }
    }

    variantErrors[idx] = err;
  });

  const hasBasic = Object.keys(basicErrors).length > 0;
  const hasVariants = variantErrors.some((e) => Object.keys(e).length > 0);

  return {
    valid: !hasBasic && !hasVariants,
    errors: { basic: basicErrors, variants: variantErrors },
  };
}
