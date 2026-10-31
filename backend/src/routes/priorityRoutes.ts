import { Router } from 'express';
import { PriorityController } from '../controllers/priorityController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/today', PriorityController.getTodayPriorities);
router.patch('/:priorityId', PriorityController.updatePriorityItem);

export default router;
