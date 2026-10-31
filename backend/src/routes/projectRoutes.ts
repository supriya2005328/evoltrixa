import { Router } from 'express';
import { ProjectController } from '../controllers/projectController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', ProjectController.getProjects);
router.post('/', ProjectController.createProject);
router.put('/:id', ProjectController.updateProject);
router.delete('/:id', ProjectController.deleteProject);
router.post('/evaluate', ProjectController.evaluateProject);
router.get('/evaluations', ProjectController.getEvaluations);
router.get('/evaluations/:id', ProjectController.getEvaluationById);

export default router;
