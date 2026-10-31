import { Router } from 'express';
import { ProfileController } from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', ProfileController.getProfile);
router.put('/', ProfileController.updateProfile);
router.post('/onboarding', ProfileController.completeOnboarding);
router.post('/target-role', ProfileController.setTargetRole);

export default router;
