import { Router } from 'express';
import { AdminController } from '../controllers/adminController.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = Router();

// Require admin authentication for all endpoints in this route group
router.use(protect, requireRole('admin'));

router.get('/metrics', AdminController.getMetrics);
router.get('/users', AdminController.getUsers);
router.post('/careers', AdminController.createCareerRole);
router.put('/careers/:id', AdminController.updateCareerRole);
router.delete('/careers/:id', AdminController.deleteCareerRole);
router.post('/skills', AdminController.createSkill);
router.get('/audit-logs', AdminController.getAuditLogs);

export default router;
