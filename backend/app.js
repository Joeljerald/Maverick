import express from 'express';
import cors from 'cors';
import path from 'path';

import productRoutes from './routes/productRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { uploadsDir } from './middleware/uploadMiddleware.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

app.use('/uploads', express.static(path.resolve(uploadsDir)));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/products', productRoutes);
app.use('/api/settings', settingsRoutes);

app.use(errorHandler);

export default app;
