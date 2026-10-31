import { Router } from 'express';
import { ResumeController } from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', ResumeController.getResumes);
router.post('/', ResumeController.createResume);
router.post('/improve-bullet', ResumeController.improveBulletPoint);
router.get('/:id', ResumeController.getResumeById);
router.put('/:id', ResumeController.updateResume);
router.delete('/:id', ResumeController.deleteResume);

export default router;
