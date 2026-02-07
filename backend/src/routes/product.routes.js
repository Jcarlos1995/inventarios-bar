import { Router } from 'express';
import {
  getProducts,
  getProduct,
  getProductByBarcode,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsByCategory,
} from '../controllers/product.controller.js';
import { authenticate, requireRoles } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utils/roles.js';

const router = Router();

router.use(authenticate);

// Gerente: productos. Ventas: barcode para escáner.
router.get('/', getProducts);
router.get('/barcode/:barcode', getProductByBarcode); // Ventas lo usa al escanear
router.get('/category/:categoryId', getProductsByCategory);
router.get('/:id', getProduct);
router.post('/', requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]), createProduct);
router.put('/:id', requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]), updateProduct);
router.delete('/:id', requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]), deleteProduct);

export { router as productRoutes };
