import { Router } from 'express';
import { GraduationController } from '../controllers/graduationController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', GraduationController.getMilestones);
router.post('/', GraduationController.createMilestone);
router.put('/:id', GraduationController.updateMilestone);
router.delete('/:id', GraduationController.deleteMilestone);

export default router;
