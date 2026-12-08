import Product from '../models/Product.js';
import { ensureDefaultSettings } from './settingsController.js';
import { calculateVariantPricing } from '../utils/priceCalculator.js';
import { validateProductPayload } from '../middleware/validateProduct.js';

/**
 * GET /api/products
 * Supports search, pagination, and sorting.
 */
export async function getProducts(req, res, next) {
  try {
    const {
      search = '',
      page = 1,
      limit = 10,
      sortBy = 'displayOrder',
      sortOrder = 'asc',
    } = req.query;

    const query = {};
    if (String(search).trim()) {
      const regex = new RegExp(String(search).trim(), 'i');
      query.$or = [
        { productName: regex },
        { mainCategory: regex },
        { category: regex },
        { subCategory: regex },
        { description: regex },
        { 'variants.skuCode': regex },
      ];
    }

    const allowedSortFields = [
      'displayOrder',
      'productName',
      'mainCategory',
      'category',
      'subCategory',
      'status',
      'createdAt',
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'displayOrder';
    const order = sortOrder === 'desc' ? -1 : 1;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Product.find(query)
        .sort({ [sortField]: order, createdAt: 1 })
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/products/:id
 */
export async function getProductById(req, res, next) {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/products
 */
export async function createProduct(req, res, next) {
  try {
    const settings = await ensureDefaultSettings();
    const { valid, errors } = validateProductPayload(req.body, settings.metalRates);

    if (!valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please fix the highlighted fields.',
        errors,
      });
    }

    const calculatedVariants = req.body.variants.map((v) =>
      calculateVariantPricing(v, settings.metalRates)
    );

    const lastProduct = await Product.findOne().sort({ displayOrder: -1 }).select('displayOrder').lean();
    const nextOrder = lastProduct ? (lastProduct.displayOrder || 0) + 1 : 1;

    const product = await Product.create({
      productName: String(req.body.productName).trim(),
      mainCategory: String(req.body.mainCategory).trim(),
      category: String(req.body.category).trim(),
      subCategory: String(req.body.subCategory).trim(),
      description: String(req.body.description || '').trim(),
      status: req.body.status || 'Active',
      displayOrder: req.body.displayOrder ?? nextOrder,
      variants: calculatedVariants,
    });

    res.status(201).json({
      success: true,
      data: product,
      message: 'Product created successfully',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/products/:id
 */
export async function updateProduct(req, res, next) {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const settings = await ensureDefaultSettings();
    const { valid, errors } = validateProductPayload(req.body, settings.metalRates);

    if (!valid) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed. Please fix the highlighted fields.',
        errors,
      });
    }

    const calculatedVariants = req.body.variants.map((v) =>
      calculateVariantPricing(v, settings.metalRates)
    );

    existing.productName = String(req.body.productName).trim();
    existing.mainCategory = String(req.body.mainCategory).trim();
    existing.category = String(req.body.category).trim();
    existing.subCategory = String(req.body.subCategory).trim();
    existing.description = String(req.body.description || '').trim();
    existing.status = req.body.status || 'Active';
    existing.variants = calculatedVariants;

    await existing.save();

    res.json({
      success: true,
      data: existing,
      message: 'Product updated successfully',
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/products/:id
 */
export async function deleteProduct(req, res, next) {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/products/reorder
 * Persists Save Order from the table.
 */
export async function reorderProducts(req, res, next) {
  try {
    const { orders } = req.body;
    if (!Array.isArray(orders) || orders.length === 0) {
      return res.status(400).json({ success: false, message: 'orders array is required' });
    }

    const bulkOps = orders.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { displayOrder: Number(item.displayOrder) } },
      },
    }));

    await Product.bulkWrite(bulkOps);
    res.json({ success: true, message: 'Product order saved successfully' });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/products/upload-images
 * Handles multipart image uploads and returns public URLs.
 */
export function uploadImages(req, res) {
  const files = req.files || [];
  const urls = files.map((file) => `/uploads/${file.filename}`);
  res.json({ success: true, data: urls });
}
