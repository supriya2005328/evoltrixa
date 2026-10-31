import { Router } from 'express';
import authRoutes from './authRoutes.js';
import profileRoutes from './profileRoutes.js';
import careerRoutes from './careerRoutes.js';
import skillRoutes from './skillRoutes.js';
import roadmapRoutes from './roadmapRoutes.js';
import resumeRoutes from './resumeRoutes.js';
import resumeAnalysisRoutes from './resumeAnalysisRoutes.js';
import jobRoutes from './jobRoutes.js';
import projectRoutes from './projectRoutes.js';
import interviewRoutes from './interviewRoutes.js';
import assessmentRoutes from './assessmentRoutes.js';
import readinessRoutes from './readinessRoutes.js';
import studyPlanRoutes from './studyPlanRoutes.js';
import graduationRoutes from './graduationRoutes.js';
import reflectionRoutes from './reflectionRoutes.js';
import priorityRoutes from './priorityRoutes.js';
import notificationRoutes from './notificationRoutes.js';
import adminRoutes from './adminRoutes.js';
import { getDatabaseStatus } from '../config/db.js';

const router = Router();

// Health Check Endpoint
router.get('/health', (req, res) => {
  const dbStatus = getDatabaseStatus();
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Evoltrixa API',
    version: '1.0.0',
    database: dbStatus,
  });
});

router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/careers', careerRoutes);
router.use('/skills', skillRoutes);
router.use('/roadmaps', roadmapRoutes);
router.use('/resumes', resumeRoutes);
router.use('/resume-analysis', resumeAnalysisRoutes);
router.use('/jobs', jobRoutes);
router.use('/projects', projectRoutes);
router.use('/interviews', interviewRoutes);
router.use('/assessments', assessmentRoutes);
router.use('/readiness', readinessRoutes);
router.use('/study-plans', studyPlanRoutes);
router.use('/graduation', graduationRoutes);
router.use('/reflections', reflectionRoutes);
router.use('/daily-priorities', priorityRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

export default router;
