import { Router } from 'express';
import { InterviewController } from '../controllers/interviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.post('/start', InterviewController.startSession);
router.get('/', InterviewController.getSessions);
router.get('/:id', InterviewController.getSessionById);
router.post('/:sessionId/answers', InterviewController.submitAnswer);

export default router;
