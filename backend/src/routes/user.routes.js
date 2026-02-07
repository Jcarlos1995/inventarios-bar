import { Router } from 'express';
import { getUsers, getUser, createUser, updateUser, deleteUser } from '../controllers/user.controller.js';
import { authenticate, requireRoles } from '../middlewares/auth.middleware.js';
import { ROLES } from '../utils/roles.js';

const router = Router();

router.use(authenticate);
router.use(requireRoles([ROLES.ADMIN, ROLES.MANTENIMIENTO]));

router.get('/', getUsers);
router.get('/:id', getUser);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export { router as userRoutes };
