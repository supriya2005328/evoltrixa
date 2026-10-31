import { Router } from 'express';
import { ReflectionController } from '../controllers/reflectionController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', ReflectionController.getReflections);
router.get('/today', ReflectionController.getTodayReflection);
router.post('/', ReflectionController.saveReflection);
router.get('/weekly-summary', ReflectionController.getWeeklySummary);

export default router;
