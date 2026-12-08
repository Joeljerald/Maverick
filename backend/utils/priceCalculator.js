export const CHARGE_KEYS = [
  'makingCharges',
  'va',
  'stoneCharges',
  'diamondCharges',
  'extraCharges',
  'otherCharges',
  'shippingCharges',
];

export function round2(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

/**
 * Looks up metal rate per unit (g/ct) from settings.
 */
export function findMetalRate(metalRates = [], metalType, purity) {
  if (!metalType || !purity) return 0;
  const match = metalRates.find(
    (r) =>
      String(r.metalType).toLowerCase() === String(metalType).toLowerCase() &&
      String(r.purity).toLowerCase() === String(purity).toLowerCase()
  );
  return match ? Number(match.ratePerUnit) || 0 : 0;
}

/**
 * Calculates a single charge row with optional discount.
 */
export function calculateChargeItem(charge = {}, basePrice = 0, netWeight = 0) {
  const enabled = Boolean(charge.enabled);
  const type = charge.type || 'Percentage (%)';
  const value = enabled ? Math.max(0, Number(charge.value) || 0) : 0;
  const applyDiscount = enabled && Boolean(charge.applyDiscount);
  const discType = charge.discType || 'Percentage (%)';
  const discValue = applyDiscount ? Math.max(0, Number(charge.discValue) || 0) : 0;

  if (!enabled) {
    return {
      enabled: false,
      type,
      value: 0,
      amount: 0,
      applyDiscount: false,
      discType,
      discValue: 0,
      discountAmount: 0,
      finalAmount: 0,
    };
  }

  let amount = 0;
  if (type === 'Percentage (%)') {
    amount = (basePrice * value) / 100;
  } else if (type === 'Per Gram (₹/g)' || type === 'Per Carat (₹/ct)') {
    amount = netWeight * value;
  } else {
    amount = value;
  }
  amount = round2(amount);

  let discountAmount = 0;
  if (applyDiscount) {
    if (discType === 'Percentage (%)') {
      discountAmount = (amount * discValue) / 100;
    } else {
      discountAmount = discValue;
    }
    discountAmount = round2(Math.min(amount, Math.max(0, discountAmount)));
  }

  const finalAmount = round2(Math.max(0, amount - discountAmount));

  return {
    enabled: true,
    type,
    value,
    amount,
    applyDiscount,
    discType,
    discValue,
    discountAmount,
    finalAmount,
  };
}

/**
 * Calculates full variant pricing breakdown from MetalSettings.
 */
export function calculateVariantPricing(variant = {}, metalRates = []) {
  const priceType = variant.priceType || 'Metal Based';
  const metalDetails = variant.metalDetails || {};
  const netWeight = Math.max(0, Number(metalDetails.netWeight) || 0);
  const grossWeight = Math.max(0, Number(metalDetails.grossWeight) || 0);

  let ratePerUnit = 0;
  let basePrice = 0;

  if (priceType === 'Metal Based') {
    const purity = metalDetails.purity || variant.metalPurity || '';
    ratePerUnit = findMetalRate(metalRates, metalDetails.metalType, purity);
    basePrice = round2(netWeight * ratePerUnit);
  } else {
    basePrice = round2(Math.max(0, Number(metalDetails.basePrice) || 0));
  }

  const rawCharges = variant.charges || {};
  const computedCharges = {};
  let totalCharges = 0;

  for (const key of CHARGE_KEYS) {
    const calc = calculateChargeItem(rawCharges[key], basePrice, netWeight);
    computedCharges[key] = calc;
    totalCharges = round2(totalCharges + calc.finalAmount);
  }

  const subTotal = round2(basePrice + totalCharges);

  const rawMrp = variant.finalMrpDiscount || {};
  const mrpEnabled = Boolean(rawMrp.enabled);
  const mrpType = rawMrp.type || 'Percentage (%)';
  const mrpValue = mrpEnabled ? Math.max(0, Number(rawMrp.value) || 0) : 0;

  let mrpDiscountAmount = 0;
  if (mrpEnabled) {
    if (mrpType === 'Percentage (%)') {
      mrpDiscountAmount = (subTotal * mrpValue) / 100;
    } else {
      mrpDiscountAmount = mrpValue;
    }
    mrpDiscountAmount = round2(Math.min(subTotal, Math.max(0, mrpDiscountAmount)));
  }

  const taxableAmount = round2(Math.max(0, subTotal - mrpDiscountAmount));

  const rawGst = variant.gst || {};
  const gstEnabled = rawGst.enabled !== undefined ? Boolean(rawGst.enabled) : true;
  const gstType = rawGst.gstType || 'Exclusive';
  const gstRate = gstEnabled ? Math.max(0, Number(rawGst.gstRate) || 0) : 0;

  let gstAmount = 0;
  let finalPrice = taxableAmount;

  if (gstEnabled) {
    if (gstType === 'Exclusive') {
      gstAmount = round2((taxableAmount * gstRate) / 100);
      finalPrice = round2(taxableAmount + gstAmount);
    } else {
      gstAmount = round2((taxableAmount * gstRate) / (100 + gstRate));
      finalPrice = round2(taxableAmount);
    }
  }

  return {
    ...variant,
    priceType,
    metalDetails: {
      metalType: metalDetails.metalType || '',
      purity: metalDetails.purity || variant.metalPurity || '',
      grossWeight,
      netWeight,
      ratePerUnit,
      basePrice,
    },
    charges: computedCharges,
    finalMrpDiscount: {
      enabled: mrpEnabled,
      type: mrpType,
      value: mrpValue,
      discountAmount: mrpDiscountAmount,
    },
    gst: {
      enabled: gstEnabled,
      gstType,
      gstRate,
      gstAmount,
    },
    totalCharges,
    subTotal,
    taxableAmount,
    finalPrice,
  };
}
