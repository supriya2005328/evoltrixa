import { Router } from 'express';
import { StudyPlanController } from '../controllers/studyPlanController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', StudyPlanController.getWeeklyPlan);
router.post('/generate', StudyPlanController.generatePlan);
router.patch('/:planId/tasks/:taskId/toggle', StudyPlanController.toggleTask);

export default router;
