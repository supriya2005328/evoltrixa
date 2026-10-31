import { Router } from 'express';
import { SkillController } from '../controllers/skillController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);

router.get('/all', SkillController.getAllSkills);
router.get('/', SkillController.getStudentSkills);
router.post('/', SkillController.addOrUpdateSkill);
router.delete('/:skillId', SkillController.deleteSkill);
router.get('/gaps', SkillController.getGapAnalysis);

export default router;
