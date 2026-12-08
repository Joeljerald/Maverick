export const METAL_TYPES = ['Gold', 'Silver', 'Platinum', 'Diamond'];

export const PURITIES_BY_METAL = {
  Gold: ['24K', '22K', '18K', '14K'],
  Silver: ['999', '925'],
  Platinum: ['950'],
  Diamond: ['VVS1', 'VS1'],
};

export const ALL_PURITIES = ['24K', '22K', '18K', '14K', '999', '925', '950', 'VVS1', 'VS1'];

export const METAL_COLORS = ['Yellow', 'White', 'Rose', 'Two-Tone'];

export const STOCK_STATUSES = ['Available', 'Out of Stock', 'Low Stock', 'Pre-Order'];

export const PRICE_TYPES = ['Metal Based', 'Fixed Price'];

export const GST_TYPES = ['Exclusive', 'Inclusive'];

export const DISCOUNT_TYPES = ['Percentage (%)', 'Flat Amount (₹)'];

export const MAIN_CATEGORIES = ['Gold', 'Silver', 'Platinum', 'Diamond'];

export const CATEGORIES_BY_MAIN = {
  Gold: ['Bangles', 'Stud', 'Ring', 'Chain', 'Necklace', 'Bracelet'],
  Silver: ['Bangles', 'Ring', 'Chain', 'Anklet', 'Stud'],
  Platinum: ['Ring', 'Chain', 'Bracelet', 'Stud'],
  Diamond: ['Ring', 'Necklace', 'Stud', 'Bangles', 'Pendant'],
};

export const SUB_CATEGORIES_BY_CAT = {
  Bangles: ['Bridal Bangles', 'Daily Wear Bangles', 'Antique Kada'],
  Stud: ['Gold Studs', 'Diamond Studs', 'Jhumkas'],
  Ring: ['Designer Rings', 'Solitaire Rings', 'Engagement Bands'],
  Chain: ['Gold Chain', 'Box Chain', 'Rope Chain'],
  Necklace: ['Bridal Necklace', 'Choker', 'Layered Haar'],
  Bracelet: ['Tennis Bracelet', 'Charm Bracelet'],
  Anklet: ['Silver Payal', 'Bridal Anklet'],
  Pendant: ['Solitaire Pendant', 'Religious Pendant'],
};

export const CHARGE_DEFINITIONS = [
  {
    key: 'makingCharges',
    label: 'Making Charges',
    types: ['Percentage (%)', 'Flat Amount (₹)', 'Per Gram (₹/g)'],
    supportsDiscount: true,
  },
  {
    key: 'va',
    label: 'VA',
    types: ['Percentage (%)', 'Flat Amount (₹)', 'Per Gram (₹/g)'],
    supportsDiscount: true,
  },
  {
    key: 'stoneCharges',
    label: 'Stone Charges',
    types: ['Percentage (%)', 'Flat Amount (₹)'],
    supportsDiscount: true,
  },
  {
    key: 'diamondCharges',
    label: 'Diamond Charges',
    types: ['Percentage (%)', 'Flat Amount (₹)', 'Per Carat (₹/ct)'],
    supportsDiscount: true,
  },
  {
    key: 'extraCharges',
    label: 'Extra Charges',
    types: ['Percentage (%)', 'Flat Amount (₹)'],
    supportsDiscount: true,
  },
  {
    key: 'otherCharges',
    label: 'Other Charges',
    types: ['Percentage (%)', 'Flat Amount (₹)'],
    supportsDiscount: true,
  },
  {
    key: 'shippingCharges',
    label: 'Shipping Charges',
    types: ['Flat Amount (₹)', 'Percentage (%)'],
    supportsDiscount: false,
  },
];

export const SIDEBAR_MENU = [
  { id: 'dashboard', label: 'Dashboard', expandable: false },
  { id: 'orders', label: 'Orders', expandable: false },
  { id: 'customer', label: 'Customer', expandable: false },
  { id: 'category', label: 'Category', expandable: true },
  { id: 'attributes', label: 'Product Attribute(s)', expandable: true },
  { id: 'products', label: 'Products Management', expandable: false },
  { id: 'promo', label: 'Promo Code', expandable: false },
  { id: 'cms', label: 'Content/Design Management', expandable: true },
  { id: 'reports', label: 'Reports', expandable: false },
  { id: 'settings', label: 'System-settings', expandable: true },
];
