import mongoose from 'mongoose';

const metalRateSchema = new mongoose.Schema(
  {
    metalType: {
      type: String,
      required: true,
      enum: ['Gold', 'Silver', 'Platinum', 'Diamond'],
    },
    purity: {
      type: String,
      required: true,
      trim: true,
    },
    ratePerUnit: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      default: 'g',
      enum: ['g', 'ct'],
    },
  },
  { _id: false }
);

const metalSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    metalRates: {
      type: [metalRateSchema],
      default: [],
    },
    defaultGstRate: {
      type: Number,
      default: 3.0,
      min: 0,
      max: 100,
    },
    defaultGstType: {
      type: String,
      default: 'Exclusive',
      enum: ['Exclusive', 'Inclusive'],
    },
  },
  { timestamps: true }
);

export default mongoose.model('MetalSettings', metalSettingsSchema);
