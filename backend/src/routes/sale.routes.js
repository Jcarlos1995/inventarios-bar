import { Router } from 'express';
import {
  getSales,
  getSale,
  createSale,
  getSalesByDate,
} from '../controllers/sale.controller.js';
import { authenticate, requireRoles } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utils/roles.js';

const router = Router();

router.use(authenticate);

router.get('/', getSales);
router.get('/by-date', getSalesByDate);
router.get('/:id', getSale);
router.post('/', requireRoles([ROLES.MANAGER, ROLES.VENTAS, ROLES.MANTENIMIENTO]), createSale);

export { router as saleRoutes };
