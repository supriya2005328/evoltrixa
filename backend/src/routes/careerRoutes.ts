import { Router } from 'express';
import { CareerController } from '../controllers/careerController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', CareerController.getCareers);
router.get('/recommendations', CareerController.getRecommendations);
router.post('/recommendations/recalculate', CareerController.recalculateRecommendations);
router.get('/:id', CareerController.getCareerById);

export default router;
