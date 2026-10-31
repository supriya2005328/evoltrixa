import { Router } from 'express';
import { ReadinessController } from '../controllers/readinessController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', ReadinessController.getReadiness);
router.post('/recalculate', ReadinessController.recalculateReadiness);

export default router;
