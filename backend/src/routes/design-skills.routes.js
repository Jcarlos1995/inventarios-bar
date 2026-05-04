import { Router } from 'express';
import { searchDesignSkills } from '../controllers/design-skills.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);

router.post('/', searchDesignSkills);

export { router as designSkillsRoutes };
