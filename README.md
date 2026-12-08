# Jewellery Product Management ERP (MERN Stack — MVC Architecture)

Full-stack Jewellery Product Management application built with **React.js**, **Node.js**, **Express.js**, and **MongoDB (Mongoose)** following a clean **MVC architecture** across both backend and frontend.

## Project Structure

```
d:\Maverick\
├── backend/                  # Node.js + Express + MongoDB (MVC)
│   ├── config/
│   │   └── db.js             # Mongoose connection (MONGO_URI + mongodb-memory-server fallback)
│   ├── models/
│   │   ├── Product.js        # Product, Variant, Charges, MRP Discount, GST & Images schemas
│   │   └── MetalSettings.js  # Metal rate per gram/carat & default GST settings
│   ├── controllers/
│   │   ├── productController.js
│   │   └── settingsController.js
│   ├── routes/
│   │   ├── productRoutes.js
│   │   └── settingsRoutes.js
│   ├── middleware/
│   │   ├── validateProduct.js
│   │   ├── uploadMiddleware.js
│   │   └── errorHandler.js
│   ├── utils/
│   │   ├── priceCalculator.js
│   │   └── seedData.js
│   ├── tests/
│   │   └── priceCalculator.test.js
│   ├── app.js
│   └── index.js
└── frontend/                 # React + Vite (MVC)
    └── src/
        ├── config/           # Constants, metal purities, categories, charge definitions
        ├── models/           # Product/variant factories, client-side calculator & validator
        ├── services/         # Axios API clients (productService, settingsService)
        ├── controllers/      # useProductController hook managing state, validation & CRUD
        └── views/            # Layout, components, and ProductManagementPage
```

## Pricing Calculation Formula

1. **Base Price**
   - **Metal Based**: `Net Weight × Metal Rate (from System Settings)` (e.g., `45g × ₹9,000/g = ₹405,000.00`)
   - **Fixed Price**: User-entered fixed base price
2. **Charges** (`Making Charges`, `VA`, `Stone Charges`, `Diamond Charges`, `Extra Charges`, `Other Charges`, `Shipping Charges`)
   - Hidden & excluded (`0.00`) when toggle is **disabled**
   - When **enabled**:
     - `Percentage (%)`: `Base Price × Value / 100`
     - `Flat Amount (₹)`: `Value`
     - `Per Gram (₹/g)` / `Per Carat (₹/ct)`: `Net Weight × Value`
   - Optional **Apply Discount** (hidden when unchecked): subtracts percentage or flat discount from the charge amount to yield `Final Amount`.
3. **Final MRP Discount** (hidden when disabled)
   - Subtracts percentage or flat discount from `Base Price + Total Charges`.
4. **GST** (`Apply GST` toggle; hidden when disabled)
   - **Exclusive**: `GST Amount = Taxable × Rate / 100`; `Final Price = Taxable + GST Amount` (e.g. `405,000 + 12,150 = ₹417,150.00`)
   - **Inclusive**: `GST Amount = Taxable × Rate / (100 + Rate)`; `Final Price = Taxable`

## Running Locally

```bash
# 1. Install dependencies
npm run install:all

# 2. Run backend (http://localhost:5050)
npm run dev:backend

# 3. Run frontend (http://localhost:5175)
npm run dev:frontend
```

> **MongoDB**: Set `MONGO_URI` in `backend/.env` to connect to your local MongoDB or MongoDB Atlas cluster. If no local MongoDB server is running, `backend/config/db.js` automatically starts an in-memory MongoDB instance (`mongodb-memory-server`) and seeds 12 sample jewellery products so the app works immediately out of the box.
