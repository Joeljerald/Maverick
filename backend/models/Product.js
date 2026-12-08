import mongoose from 'mongoose';

const chargeItemSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ['Percentage (%)', 'Flat Amount (₹)', 'Per Gram (₹/g)', 'Per Carat (₹/ct)'],
      default: 'Percentage (%)',
    },
    value: { type: Number, default: 0, min: 0 },
    amount: { type: Number, default: 0, min: 0 },
    applyDiscount: { type: Boolean, default: false },
    discType: {
      type: String,
      enum: ['Percentage (%)', 'Flat Amount (₹)'],
      default: 'Percentage (%)',
    },
    discValue: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    finalAmount: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const finalMrpDiscountSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: false },
    type: {
      type: String,
      enum: ['Percentage (%)', 'Flat Amount (₹)'],
      default: 'Percentage (%)',
    },
    value: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const gstSchema = new mongoose.Schema(
  {
    enabled: { type: Boolean, default: true },
    gstType: {
      type: String,
      enum: ['Exclusive', 'Inclusive'],
      default: 'Exclusive',
    },
    gstRate: { type: Number, default: 3, min: 0, max: 100 },
    gstAmount: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const variantSchema = new mongoose.Schema(
  {
    skuCode: { type: String, required: true, trim: true },
    metalPurity: { type: String, required: true, trim: true },
    metalColor: { type: String, required: true, trim: true },
    stockQty: { type: Number, required: true, min: 0, default: 10 },
    stockStatus: {
      type: String,
      required: true,
      enum: ['Available', 'Out of Stock', 'Low Stock', 'Pre-Order'],
      default: 'Available',
    },
    priceType: {
      type: String,
      required: true,
      enum: ['Metal Based', 'Fixed Price'],
      default: 'Metal Based',
    },
    metalDetails: {
      metalType: { type: String, default: '' },
      purity: { type: String, default: '' },
      grossWeight: { type: Number, default: 0, min: 0 },
      netWeight: { type: Number, default: 0, min: 0 },
      ratePerUnit: { type: Number, default: 0, min: 0 },
      basePrice: { type: Number, default: 0, min: 0 },
    },
    charges: {
      makingCharges: { type: chargeItemSchema, default: () => ({}) },
      va: { type: chargeItemSchema, default: () => ({}) },
      stoneCharges: { type: chargeItemSchema, default: () => ({}) },
      diamondCharges: { type: chargeItemSchema, default: () => ({}) },
      extraCharges: { type: chargeItemSchema, default: () => ({}) },
      otherCharges: { type: chargeItemSchema, default: () => ({}) },
      shippingCharges: { type: chargeItemSchema, default: () => ({}) },
    },
    finalMrpDiscount: { type: finalMrpDiscountSchema, default: () => ({}) },
    gst: { type: gstSchema, default: () => ({}) },
    totalCharges: { type: Number, default: 0, min: 0 },
    subTotal: { type: Number, default: 0, min: 0 },
    taxableAmount: { type: Number, default: 0, min: 0 },
    finalPrice: { type: Number, default: 0, min: 0 },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 6,
        message: 'A variant can have at most 6 images',
      },
    },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    productName: { type: String, required: true, trim: true },
    mainCategory: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    subCategory: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    displayOrder: { type: Number, default: 0 },
    variants: {
      type: [variantSchema],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one product variant is required',
      },
    },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
