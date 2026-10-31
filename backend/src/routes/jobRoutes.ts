import { Router } from 'express';
import { JobController } from '../controllers/jobController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/', JobController.getJobs);
router.get('/applications', JobController.getApplications);
router.get('/:id', JobController.getJobById);
router.put('/:jobId/status', JobController.updateApplicationStatus);
router.delete('/applications/:id', JobController.removeApplication);

export default router;
