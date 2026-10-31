import { Router } from 'express';
import { RoadmapController } from '../controllers/roadmapController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', RoadmapController.getRoadmap);
router.post('/generate', RoadmapController.generateRoadmap);
router.patch('/tasks/:taskId/toggle', RoadmapController.toggleTask);

export default router;
