import { Router } from 'express';
import { AssessmentController } from '../controllers/assessmentController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', AssessmentController.getAssessments);
router.get('/questions', AssessmentController.getAssessmentQuestions);
router.post('/submit', AssessmentController.submitAssessmentQuiz);

export default router;
