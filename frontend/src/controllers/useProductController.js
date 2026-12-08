import { useState, useEffect, useCallback } from 'react';
import {
  createDefaultProductForm,
  createDefaultVariant,
  recalculateVariant,
  validateProductForm,
} from '../models/productModel';
import { productService } from '../services/productService';
import { settingsService } from '../services/settingsService';
import { PURITIES_BY_METAL } from '../config/constants';

export function useProductController() {
  const [settings, setSettings] = useState({
    metalRates: [],
    defaultGstRate: 3,
    defaultGstType: 'Exclusive',
  });

  const [formOpen, setFormOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('product'); // 'basic' | 'product'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => createDefaultProductForm(3, 'Exclusive'));
  const [errors, setErrors] = useState({ basic: {}, variants: [{}] });
  const [submitting, setSubmitting] = useState(false);

  // Table state
  const [products, setProducts] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('displayOrder');
  const [sortOrder, setSortOrder] = useState('asc');

  // Modals / Toast
  const [toast, setToast] = useState(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [descriptionModal, setDescriptionModal] = useState(null);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const res = await settingsService.get();
      if (res.success && res.data) {
        setSettings(res.data);
        setForm((prev) => ({
          ...prev,
          variants: prev.variants.map((v) => recalculateVariant(v, res.data.metalRates)),
        }));
      }
    } catch (err) {
      showToast('error', 'Failed to load metal rate settings.');
    }
  }, [showToast]);

  const loadProducts = useCallback(async () => {
    setTableLoading(true);
    try {
      const res = await productService.list({
        search,
        page: pagination.page,
        limit: pagination.limit,
        sortBy,
        sortOrder,
      });
      if (res.success) {
        setProducts(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      showToast('error', 'Failed to fetch products.');
    } finally {
      setTableLoading(false);
    }
  }, [search, pagination.page, pagination.limit, sortBy, sortOrder, showToast]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Basic Details updates
  const updateBasicField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({
      ...prev,
      basic: { ...prev.basic, [field]: undefined },
    }));
  };

  // Variant helpers
  const updateVariantAt = (idx, updater) => {
    setForm((prev) => {
      const nextVariants = prev.variants.map((v, i) => {
        if (i !== idx) return v;
        const updated = typeof updater === 'function' ? updater(v) : { ...v, ...updater };
        return recalculateVariant(updated, settings.metalRates);
      });
      return { ...prev, variants: nextVariants };
    });
    setErrors((prev) => {
      const nextVarErrs = [...(prev.variants || [])];
      nextVarErrs[idx] = {};
      return { ...prev, variants: nextVarErrs };
    });
  };

  const updateVariantField = (idx, field, value) => {
    updateVariantAt(idx, (v) => {
      const next = { ...v, [field]: value };
      // Sync Metal Purity -> Metal Details Purity when changed
      if (field === 'metalPurity') {
        next.metalDetails = { ...v.metalDetails, purity: value };
      }
      return next;
    });
  };

  const updateMetalDetailsField = (idx, field, value) => {
    updateVariantAt(idx, (v) => {
      const nextMd = { ...v.metalDetails, [field]: value };
      let nextPurity = v.metalPurity;

      if (field === 'metalType') {
        const validPurities = PURITIES_BY_METAL[value] || [];
        if (!validPurities.includes(nextMd.purity)) {
          nextMd.purity = validPurities[0] || '';
        }
        nextPurity = nextMd.purity;
      } else if (field === 'purity') {
        nextPurity = value;
      }

      return {
        ...v,
        metalPurity: nextPurity,
        metalDetails: nextMd,
      };
    });
  };

  const updateChargeField = (idx, chargeKey, field, value) => {
    updateVariantAt(idx, (v) => {
      const prevCharge = v.charges[chargeKey];
      const updatedCharge = { ...prevCharge, [field]: value };

      // Reset values when charge or discount is disabled so disabled fields never carry stale amounts
      if (field === 'enabled' && !value) {
        updatedCharge.value = '';
        updatedCharge.applyDiscount = false;
        updatedCharge.discValue = '';
      }
      if (field === 'applyDiscount' && !value) {
        updatedCharge.discValue = '';
      }

      return {
        ...v,
        charges: {
          ...v.charges,
          [chargeKey]: updatedCharge,
        },
      };
    });
  };

  const updateFinalMrpDiscount = (idx, field, value) => {
    updateVariantAt(idx, (v) => {
      const nextMrp = { ...v.finalMrpDiscount, [field]: value };
      if (field === 'enabled' && !value) {
        nextMrp.value = '';
      }
      return { ...v, finalMrpDiscount: nextMrp };
    });
  };

  const updateGstField = (idx, field, value) => {
    updateVariantAt(idx, (v) => ({
      ...v,
      gst: { ...v.gst, [field]: value },
    }));
  };

  const addVariant = () => {
    setForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        recalculateVariant(
          createDefaultVariant(settings.defaultGstRate, settings.defaultGstType),
          settings.metalRates
        ),
      ],
    }));
    setErrors((prev) => ({
      ...prev,
      variants: [...(prev.variants || []), {}],
    }));
  };

  const removeVariant = (idx) => {
    if (form.variants.length <= 1) {
      showToast('error', 'At least one variant is required.');
      return;
    }
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== idx),
    }));
    setErrors((prev) => ({
      ...prev,
      variants: (prev.variants || []).filter((_, i) => i !== idx),
    }));
  };

  const uploadVariantImages = async (idx, slotIdx, file) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif|svg\+xml)$/i.test(file.type)) {
      showToast('error', 'Only PNG, JPG, WEBP, GIF, or SVG images are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('error', 'Image size must be under 5MB.');
      return;
    }

    try {
      const res = await productService.uploadImages([file]);
      if (res.success && res.data?.[0]) {
        const imageUrl = res.data[0];
        updateVariantAt(idx, (v) => {
          const nextImages = [...(v.images || [])];
          nextImages[slotIdx] = imageUrl;
          return { ...v, images: nextImages.filter(Boolean).slice(0, 6) };
        });
      }
    } catch {
      // Fallback to base64 preview if upload endpoint fails
      const reader = new FileReader();
      reader.onload = () => {
        updateVariantAt(idx, (v) => {
          const nextImages = [...(v.images || [])];
          nextImages[slotIdx] = reader.result;
          return { ...v, images: nextImages.filter(Boolean).slice(0, 6) };
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const removeVariantImage = (idx, slotIdx) => {
    updateVariantAt(idx, (v) => {
      const nextImages = (v.images || []).filter((_, i) => i !== slotIdx);
      return { ...v, images: nextImages };
    });
  };

  const clearForm = () => {
    setEditingId(null);
    setForm(createDefaultProductForm(settings.defaultGstRate, settings.defaultGstType));
    setErrors({ basic: {}, variants: [{}] });
  };

  const handleSubmit = async () => {
    const recalculatedForm = {
      ...form,
      variants: form.variants.map((v) => recalculateVariant(v, settings.metalRates)),
    };

    const validation = validateProductForm(recalculatedForm, settings.metalRates);
    if (!validation.valid) {
      setErrors(validation.errors);
      if (Object.keys(validation.errors.basic).length > 0) {
        setActiveTab('basic');
      } else {
        setActiveTab('product');
      }
      showToast('error', 'Please fix the highlighted validation errors before saving.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...recalculatedForm,
        variants: recalculatedForm.variants.map((v) => ({
          ...v,
          stockQty: Number(v.stockQty),
          metalDetails: {
            ...v.metalDetails,
            grossWeight: Number(v.metalDetails.grossWeight) || 0,
            netWeight: Number(v.metalDetails.netWeight) || 0,
            basePrice: Number(v.metalDetails.basePrice) || 0,
          },
          gst: {
            ...v.gst,
            gstRate: Number(v.gst.gstRate) || 0,
          },
        })),
      };

      if (editingId) {
        await productService.update(editingId, payload);
        showToast('success', 'Product updated successfully!');
      } else {
        await productService.create(payload);
        showToast('success', 'Product added successfully!');
      }
      clearForm();
      await loadProducts();
    } catch (err) {
      const serverErrors = err.response?.data?.errors;
      if (serverErrors) {
        setErrors(serverErrors);
      }
      showToast('error', err.response?.data?.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingId(product._id);
    setFormOpen(true);
    setActiveTab('product');
    setForm({
      productName: product.productName,
      mainCategory: product.mainCategory,
      category: product.category,
      subCategory: product.subCategory,
      description: product.description || '',
      status: product.status || 'Active',
      variants: (product.variants || []).map((v) =>
        recalculateVariant(
          {
            ...createDefaultVariant(settings.defaultGstRate, settings.defaultGstType),
            ...v,
            metalDetails: {
              ...createDefaultVariant().metalDetails,
              ...v.metalDetails,
            },
            charges: {
              ...createDefaultVariant().charges,
              ...v.charges,
            },
            finalMrpDiscount: {
              ...createDefaultVariant().finalMrpDiscount,
              ...v.finalMrpDiscount,
            },
            gst: {
              ...createDefaultVariant().gst,
              ...v.gst,
            },
          },
          settings.metalRates
        )
      ),
    });
    setErrors({ basic: {}, variants: (product.variants || []).map(() => ({})) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    try {
      await productService.remove(id);
      if (editingId === id) clearForm();
      showToast('success', 'Product deleted successfully.');
      await loadProducts();
    } catch {
      showToast('error', 'Failed to delete product.');
    }
  };

  const moveRow = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= products.length) return;
    setProducts((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleSaveOrder = async () => {
    try {
      const startOrder = (pagination.page - 1) * pagination.limit;
      const orders = products.map((p, idx) => ({
        id: p._id,
        displayOrder: startOrder + idx + 1,
      }));
      await productService.reorder(orders);
      showToast('success', 'Display order saved to MongoDB!');
      await loadProducts();
    } catch {
      showToast('error', 'Failed to save product order.');
    }
  };

  const handleSaveSettings = async (updatedSettings) => {
    try {
      const res = await settingsService.update(updatedSettings);
      if (res.success && res.data) {
        setSettings(res.data);
        setForm((prev) => ({
          ...prev,
          variants: prev.variants.map((v) => recalculateVariant(v, res.data.metalRates)),
        }));
        setSettingsModalOpen(false);
        showToast('success', 'Metal rates & GST settings updated!');
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to update settings.');
    }
  };

  return {
    settings,
    formOpen,
    setFormOpen,
    activeTab,
    setActiveTab,
    editingId,
    form,
    errors,
    submitting,
    products,
    tableLoading,
    pagination,
    setPagination,
    search,
    setSearch,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    toast,
    settingsModalOpen,
    setSettingsModalOpen,
    descriptionModal,
    setDescriptionModal,
    updateBasicField,
    updateVariantField,
    updateMetalDetailsField,
    updateChargeField,
    updateFinalMrpDiscount,
    updateGstField,
    addVariant,
    removeVariant,
    uploadVariantImages,
    removeVariantImage,
    clearForm,
    handleSubmit,
    handleEditProduct,
    handleDeleteProduct,
    moveRow,
    handleSaveOrder,
    handleSaveSettings,
  };
}
