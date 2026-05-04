import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { authRoutes } from './routes/auth.routes.js';
import { userRoutes } from './routes/user.routes.js';
import { productRoutes } from './routes/product.routes.js';
import { inventoryRoutes } from './routes/inventory.routes.js';
import { categoryRoutes } from './routes/category.routes.js';
import { supplierRoutes } from './routes/supplier.routes.js';
import { saleRoutes } from './routes/sale.routes.js';
import { reportRoutes } from './routes/report.routes.js';
import { designSkillsRoutes } from './routes/design-skills.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/design-skills', designSkillsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API de inventarios bar' });
});

// Manejo de errores
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Servidor en http://localhost:${PORT}`);
});
