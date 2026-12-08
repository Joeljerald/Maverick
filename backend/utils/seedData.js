import Product from '../models/Product.js';
import { ensureDefaultSettings } from '../controllers/settingsController.js';
import { calculateVariantPricing } from './priceCalculator.js';

function makeSvgIcon(shape) {
  const svgs = {
    bangle: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f7d060"/><stop offset="50%" stop-color="#d4a017"/><stop offset="100%" stop-color="#9e7410"/></linearGradient></defs><ellipse cx="40" cy="42" rx="28" ry="18" fill="none" stroke="url(#g)" stroke-width="9"/><ellipse cx="40" cy="40" rx="28" ry="18" fill="none" stroke="#fff3b0" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="22" cy="42" r="2.2" fill="#e91e63"/><circle cx="40" cy="58" r="2.5" fill="#e91e63"/><circle cx="58" cy="42" r="2.2" fill="#e91e63"/></svg>`,
    stud: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde08d"/><stop offset="100%" stop-color="#c68b12"/></linearGradient></defs><path d="M40 16 L48 28 L40 34 L32 28 Z" fill="url(#g2)"/><path d="M24 34 Q40 28 56 34 L62 54 Q40 62 18 54 Z" fill="url(#g2)" stroke="#9e6d0b" stroke-width="1.5"/><circle cx="30" cy="56" r="2.5" fill="#d4a017"/><circle cx="40" cy="59" r="2.5" fill="#d4a017"/><circle cx="50" cy="56" r="2.5" fill="#d4a017"/></svg>`,
    ring: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe082"/><stop offset="100%" stop-color="#b8860b"/></linearGradient></defs><circle cx="40" cy="45" r="20" fill="none" stroke="url(#g3)" stroke-width="6"/><polygon points="40,14 48,24 40,32 32,24" fill="#e3f2fd" stroke="#90caf9" stroke-width="1.5"/></svg>`,
    chain: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M18 14 Q40 52 62 14" fill="none" stroke="#d4a017" stroke-width="3.5"/><polygon points="40,36 47,48 40,62 33,48" fill="#f5d061" stroke="#b8860b" stroke-width="1.5"/><circle cx="40" cy="48" r="3" fill="#fff"/></svg>`,
  };
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgs[shape] || svgs.bangle)}`;
}

const SAMPLE_PRODUCTS = [
  {
    productName: 'Bridal Bangles',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    description: 'Product : Gold Bridal Bangles crafted in 22K pure hallmark gold with intricate traditional filigree and ruby accents.',
    status: 'Active',
    shape: 'bangle',
    skuCode: 'GLD-BNG-001',
    purity: '22K',
    grossWeight: 48,
    netWeight: 45,
    makingValue: 0,
  },
  {
    productName: 'Peacock Ghumka',
    mainCategory: 'Gold',
    category: 'Stud',
    subCategory: 'Gold Studs',
    description: 'Product : Gold Earrings in classic temple peacock jhumka style with fine gold bead drops.',
    status: 'Active',
    shape: 'stud',
    skuCode: 'GLD-EAR-002',
    purity: '22K',
    grossWeight: 18.5,
    netWeight: 16.0,
    makingValue: 12,
  },
  {
    productName: 'Luxe Wave',
    mainCategory: 'Gold',
    category: 'Ring',
    subCategory: 'Designer Rings',
    description: 'Product : Gold Designer Wave Ring in 18K yellow gold with precision-cut solitaire accent.',
    status: 'Active',
    shape: 'ring',
    skuCode: 'GLD-RNG-003',
    purity: '18K',
    grossWeight: 6.2,
    netWeight: 5.8,
    makingValue: 10,
  },
  {
    productName: 'Pendant Choker',
    mainCategory: 'Gold',
    category: 'Chain',
    subCategory: 'Gold Chain',
    description: 'Product : Gold Pendant Choker Chain designed for festive and bridal wear with delicate drop motif.',
    status: 'Active',
    shape: 'chain',
    skuCode: 'GLD-CHN-004',
    purity: '22K',
    grossWeight: 26.0,
    netWeight: 24.5,
    makingValue: 9,
  },
  {
    productName: 'Plain Bangles',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    description: 'Product : Gold Classic Plain Everyday Bangles with mirror-polish finish.',
    status: 'Active',
    shape: 'bangle',
    skuCode: 'GLD-BNG-005',
    purity: '22K',
    grossWeight: 22.0,
    netWeight: 22.0,
    makingValue: 8,
  },
  {
    productName: 'Trendline Slim Bangles',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    description: 'Product : Gold Slim Textured Bangles with contemporary floral engraving.',
    status: 'Active',
    shape: 'bangle',
    skuCode: 'GLD-BNG-006',
    purity: '22K',
    grossWeight: 19.5,
    netWeight: 18.8,
    makingValue: 11,
  },
  {
    productName: 'Thick Bangle',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    description: 'Product : Gold Heavy Kada Bangle with antique matte carving.',
    status: 'Active',
    shape: 'bangle',
    skuCode: 'GLD-BNG-007',
    purity: '22K',
    grossWeight: 35.0,
    netWeight: 34.0,
    makingValue: 10,
  },
  {
    productName: 'Modern Bangles',
    mainCategory: 'Gold',
    category: 'Bangles',
    subCategory: 'Bridal Bangles',
    description: 'Product : Gold Modern Geometric Bangles in dual-finish craft.',
    status: 'Active',
    shape: 'bangle',
    skuCode: 'GLD-BNG-008',
    purity: '22K',
    grossWeight: 24.0,
    netWeight: 23.2,
    makingValue: 10,
  },
  {
    productName: 'Earrings 10 Grams',
    mainCategory: 'Gold',
    category: 'Stud',
    subCategory: 'Gold Studs',
    description: 'Product : Gold Earrings 10 Grams classic floral studs.',
    status: 'Active',
    shape: 'stud',
    skuCode: 'GLD-EAR-009',
    purity: '22K',
    grossWeight: 10.5,
    netWeight: 10.0,
    makingValue: 12,
  },
  {
    productName: 'Drop Earrings',
    mainCategory: 'Gold',
    category: 'Stud',
    subCategory: 'Gold Studs',
    description: 'Product : Gold Drop Earrings with lightweight hollow filigree.',
    status: 'Active',
    shape: 'stud',
    skuCode: 'GLD-EAR-010',
    purity: '22K',
    grossWeight: 9.2,
    netWeight: 8.8,
    makingValue: 11,
  },
  {
    productName: 'Royal Kundan Necklace',
    mainCategory: 'Gold',
    category: 'Necklace',
    subCategory: 'Bridal Necklace',
    description: 'Product : Gold Kundan Bridal Necklace set with uncut polki stones.',
    status: 'Active',
    shape: 'chain',
    skuCode: 'GLD-NCK-011',
    purity: '22K',
    grossWeight: 68.0,
    netWeight: 54.0,
    makingValue: 14,
  },
  {
    productName: 'Solitaire Platinum Band',
    mainCategory: 'Platinum',
    category: 'Ring',
    subCategory: 'Designer Rings',
    description: 'Product : Platinum 950 comfort-fit solitaire band.',
    status: 'Active',
    shape: 'ring',
    skuCode: 'PLT-RNG-012',
    purity: '950',
    metalType: 'Platinum',
    metalColor: 'White',
    grossWeight: 7.5,
    netWeight: 7.2,
    makingValue: 15,
  },
];

export async function seedInitialData() {
  const settings = await ensureDefaultSettings();
  const count = await Product.countDocuments();
  if (count > 0) return;

  const docs = SAMPLE_PRODUCTS.map((item, idx) => {
    const metalType = item.metalType || item.mainCategory || 'Gold';
    const rawVariant = {
      skuCode: item.skuCode,
      metalPurity: item.purity,
      metalColor: item.metalColor || 'Yellow',
      stockQty: 10,
      stockStatus: 'Available',
      priceType: 'Metal Based',
      metalDetails: {
        metalType,
        purity: item.purity,
        grossWeight: item.grossWeight,
        netWeight: item.netWeight,
      },
      charges: {
        makingCharges: {
          enabled: item.makingValue > 0,
          type: 'Percentage (%)',
          value: item.makingValue,
          applyDiscount: false,
          discType: 'Percentage (%)',
          discValue: 0,
        },
      },
      finalMrpDiscount: {
        enabled: false,
        type: 'Percentage (%)',
        value: 0,
      },
      gst: {
        enabled: true,
        gstType: 'Exclusive',
        gstRate: 3,
      },
      images: [makeSvgIcon(item.shape)],
    };

    const variant = calculateVariantPricing(rawVariant, settings.metalRates);

    return {
      productName: item.productName,
      mainCategory: item.mainCategory,
      category: item.category,
      subCategory: item.subCategory,
      description: item.description,
      status: item.status,
      displayOrder: idx + 1,
      variants: [variant],
    };
  });

  await Product.insertMany(docs);
  console.log(`[Seed] Seeded ${docs.length} initial jewellery products.`);
}
