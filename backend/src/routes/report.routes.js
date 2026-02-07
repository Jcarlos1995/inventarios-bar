import { Router } from 'express';
import {
  getDashboard,
  getSalesReport,
  getInventoryReport,
  getConsumptionReport,
} from '../controllers/report.controller.js';
import { authenticate, requireRoles } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utils/roles.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]));

router.get('/dashboard', getDashboard);
router.get('/sales', getSalesReport);
router.get('/inventory', getInventoryReport);
router.get('/consumption', getConsumptionReport);

export { router as reportRoutes };
