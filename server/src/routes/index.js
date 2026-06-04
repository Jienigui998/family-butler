import { Router } from 'express';
import dictRoutes from './dict.js';
import taskRoutes from './task.js';
import planRoutes from './plan.js';

const router = Router();
router.use('/dict', dictRoutes);
router.use('/tasks', taskRoutes);
router.use('/plans', planRoutes);

export default router;
