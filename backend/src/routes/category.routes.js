import { Router } from 'express';
import {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import { authenticate, requireRoles } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utils/roles.js';

const router = Router();

router.use(authenticate);

router.get('/', getCategories);
router.get('/:id', getCategory);
router.post('/', requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]), createCategory);
router.put('/:id', requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]), updateCategory);
router.delete('/:id', requireRoles([ROLES.MANAGER, ROLES.MANTENIMIENTO]), deleteCategory);

export { router as categoryRoutes };
