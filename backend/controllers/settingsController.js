import MetalSettings from '../models/MetalSettings.js';

export const DEFAULT_METAL_RATES = [
  { metalType: 'Gold', purity: '24K', ratePerUnit: 9800, unit: 'g' },
  { metalType: 'Gold', purity: '22K', ratePerUnit: 9000, unit: 'g' },
  { metalType: 'Gold', purity: '18K', ratePerUnit: 7350, unit: 'g' },
  { metalType: 'Gold', purity: '14K', ratePerUnit: 5720, unit: 'g' },
  { metalType: 'Silver', purity: '999', ratePerUnit: 105, unit: 'g' },
  { metalType: 'Silver', purity: '925', ratePerUnit: 95, unit: 'g' },
  { metalType: 'Platinum', purity: '950', ratePerUnit: 3200, unit: 'g' },
  { metalType: 'Diamond', purity: 'VVS1', ratePerUnit: 65000, unit: 'ct' },
  { metalType: 'Diamond', purity: 'VS1', ratePerUnit: 52000, unit: 'ct' },
];

export async function ensureDefaultSettings() {
  let settings = await MetalSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await MetalSettings.create({
      key: 'default',
      metalRates: DEFAULT_METAL_RATES,
      defaultGstRate: 3,
      defaultGstType: 'Exclusive',
    });
  }
  return settings;
}

/**
 * GET /api/settings
 */
export async function getSettings(_req, res, next) {
  try {
    const settings = await ensureDefaultSettings();
    res.json({ success: true, data: settings });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/settings
 */
export async function updateSettings(req, res, next) {
  try {
    const { metalRates, defaultGstRate, defaultGstType } = req.body;
    const settings = await ensureDefaultSettings();

    if (Array.isArray(metalRates)) {
      for (const r of metalRates) {
        if (!r.metalType || !r.purity || Number(r.ratePerUnit) < 0 || !Number.isFinite(Number(r.ratePerUnit))) {
          return res.status(400).json({
            success: false,
            message: 'All metal rates require valid metalType, purity, and non-negative ratePerUnit.',
          });
        }
      }
      settings.metalRates = metalRates.map((r) => ({
        metalType: r.metalType,
        purity: String(r.purity).trim(),
        ratePerUnit: Number(r.ratePerUnit),
        unit: r.unit || (r.metalType === 'Diamond' ? 'ct' : 'g'),
      }));
    }

    if (defaultGstRate !== undefined) {
      const rate = Number(defaultGstRate);
      if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
        return res.status(400).json({
          success: false,
          message: 'Default GST rate must be between 0 and 100.',
        });
      }
      settings.defaultGstRate = rate;
    }

    if (defaultGstType && ['Exclusive', 'Inclusive'].includes(defaultGstType)) {
      settings.defaultGstType = defaultGstType;
    }

    await settings.save();
    res.json({ success: true, data: settings, message: 'Settings updated successfully' });
  } catch (err) {
    next(err);
  }
}
