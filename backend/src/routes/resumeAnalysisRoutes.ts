import { Router } from 'express';
import { ResumeAnalysisController } from '../controllers/resumeAnalysisController.js';
import { protect } from '../middleware/auth.js';
import { uploadResume } from '../middleware/upload.js';

const router = Router();

router.use(protect);

router.post('/upload', uploadResume.single('resumeFile'), ResumeAnalysisController.uploadAndAnalyzeResume);
router.get('/history', ResumeAnalysisController.getAnalysisHistory);
router.get('/:id', ResumeAnalysisController.getAnalysisById);

export default router;
