import { Router } from 'express';
import {
  getInventory,
  getInventoryByProduct,
  addStock,
  removeStock,
  adjustStock,
  getMovementHistory,
  getLowStock,
} from '../controllers/inventory.controller.js';
import { authenticate, requireRoles } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utils/roles.js';

const router = Router();

router.use(authenticate);

router.get('/', getInventory);
router.get('/low-stock', getLowStock);
router.get('/history/:productId?', getMovementHistory);
router.get('/product/:productId', getInventoryByProduct);
router.post('/add', requireRoles([ROLES.MANAGER, ROLES.ALMACENERO, ROLES.MANTENIMIENTO]), addStock);
router.post('/remove', requireRoles([ROLES.MANAGER, ROLES.ALMACENERO, ROLES.MANTENIMIENTO]), removeStock);
router.post('/adjust', requireRoles([ROLES.MANAGER, ROLES.ALMACENERO, ROLES.MANTENIMIENTO]), adjustStock);

export { router as inventoryRoutes };
