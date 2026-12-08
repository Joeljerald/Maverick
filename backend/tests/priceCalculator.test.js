import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateVariantPricing } from '../utils/priceCalculator.js';
import { validateProductPayload } from '../middleware/validateProduct.js';
import { DEFAULT_METAL_RATES } from '../controllers/settingsController.js';

test('PDF Page 1 exact calculation: 45g 22K Gold + 3% Exclusive GST = 417150', () => {
  const variant = {
    skuCode: 'SKU-001',
    metalPurity: '22K',
    metalColor: 'Yellow',
    stockQty: 10,
    stockStatus: 'Available',
    priceType: 'Metal Based',
    metalDetails: {
      metalType: 'Gold',
      purity: '22K',
      grossWeight: 48,
      netWeight: 45,
    },
    charges: {
      makingCharges: { enabled: true, type: 'Percentage (%)', value: 0, applyDiscount: false },
      va: { enabled: false, type: 'Percentage (%)', value: 10 },
    },
    finalMrpDiscount: { enabled: true, type: 'Percentage (%)', value: 0 },
    gst: { enabled: true, gstType: 'Exclusive', gstRate: 3 },
  };

  const result = calculateVariantPricing(variant, DEFAULT_METAL_RATES);
  assert.equal(result.metalDetails.basePrice, 405000);
  assert.equal(result.totalCharges, 0);
  assert.equal(result.gst.gstAmount, 12150);
  assert.equal(result.finalPrice, 417150);
});

test('Disabled charges and disabled GST do not affect final price', () => {
  const variant = {
    priceType: 'Metal Based',
    metalDetails: { metalType: 'Gold', purity: '22K', grossWeight: 12, netWeight: 10 },
    charges: {
      makingCharges: { enabled: false, type: 'Percentage (%)', value: 25 },
      stoneCharges: { enabled: false, type: 'Flat Amount (₹)', value: 5000 },
    },
    finalMrpDiscount: { enabled: false, type: 'Flat Amount (₹)', value: 2000 },
    gst: { enabled: false, gstType: 'Exclusive', gstRate: 3 },
  };

  const result = calculateVariantPricing(variant, DEFAULT_METAL_RATES);
  assert.equal(result.metalDetails.basePrice, 90000);
  assert.equal(result.charges.makingCharges.amount, 0);
  assert.equal(result.charges.stoneCharges.amount, 0);
  assert.equal(result.finalMrpDiscount.discountAmount, 0);
  assert.equal(result.gst.gstAmount, 0);
  assert.equal(result.finalPrice, 90000);
});

test('Enabled charges with discounts, Final MRP Discount, and Inclusive GST calculate accurately', () => {
  const variant = {
    priceType: 'Fixed Price',
    metalDetails: { basePrice: 10000, netWeight: 10 },
    charges: {
      makingCharges: {
        enabled: true,
        type: 'Percentage (%)',
        value: 10,
        applyDiscount: true,
        discType: 'Percentage (%)',
        discValue: 20,
      },
      va: {
        enabled: true,
        type: 'Per Gram (₹/g)',
        value: 50,
        applyDiscount: true,
        discType: 'Flat Amount (₹)',
        discValue: 100,
      },
      shippingCharges: {
        enabled: true,
        type: 'Flat Amount (₹)',
        value: 300,
      },
    },
    finalMrpDiscount: {
      enabled: true,
      type: 'Flat Amount (₹)',
      value: 500,
    },
    gst: {
      enabled: true,
      gstType: 'Inclusive',
      gstRate: 3,
    },
  };

  const result = calculateVariantPricing(variant, DEFAULT_METAL_RATES);
  assert.equal(result.charges.makingCharges.amount, 1000);
  assert.equal(result.charges.makingCharges.finalAmount, 800);
  assert.equal(result.charges.va.amount, 500);
  assert.equal(result.charges.va.finalAmount, 400);
  assert.equal(result.totalCharges, 1500);
  assert.equal(result.subTotal, 11500);
  assert.equal(result.taxableAmount, 11000);
  assert.equal(result.gst.gstAmount, 320.39);
  assert.equal(result.finalPrice, 11000);
});

test('Validation catches missing required fields, gross < net weight, and over-100% percentage', () => {
  const payload = {
    productName: '',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    variants: [
      {
        skuCode: '',
        metalPurity: '22K',
        metalColor: 'Yellow',
        stockQty: -2,
        stockStatus: 'Available',
        priceType: 'Metal Based',
        metalDetails: { metalType: 'Gold', purity: '22K', grossWeight: 8, netWeight: 10 },
        charges: {
          makingCharges: { enabled: true, type: 'Percentage (%)', value: 120 },
        },
        gst: { enabled: true, gstType: 'Exclusive', gstRate: 3 },
      },
    ],
  };

  const { valid, errors } = validateProductPayload(payload, DEFAULT_METAL_RATES);
  assert.equal(valid, false);
  assert.ok(errors.basic.productName);
  assert.ok(errors.variants[0].skuCode);
  assert.ok(errors.variants[0].stockQty);
  assert.ok(errors.variants[0].grossWeight);
  assert.ok(errors.variants[0].charge_makingCharges_value);
});
