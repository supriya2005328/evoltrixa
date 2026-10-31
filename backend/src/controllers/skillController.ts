import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Skill } from '../models/Skill.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { SkillGapAnalysis } from '../models/SkillGapAnalysis.js';
import { SkillGapService } from '../services/skillGapService.js';
import { ReadinessService } from '../services/readinessService.js';
import { CareerRecommendationService } from '../services/careerRecommendationService.js';
import { DailyPriorityService } from '../services/dailyPriorityService.js';

export class SkillController {
  public static async getAllSkills(req: AuthRequest, res: Response): Promise<void> {
    const { category } = req.query;
    const query: any = {};
    if (category && category !== 'All') {
      query.category = category;
    }
    const skills = await Skill.find(query).sort({ name: 1 });
    res.status(200).json({ success: true, count: skills.length, skills });
  }

  public static async getStudentSkills(req: AuthRequest, res: Response): Promise<void> {
    const studentSkills = await StudentSkill.find({ studentId: req.user!._id }).sort({ proficiency: -1 });
    res.status(200).json({ success: true, count: studentSkills.length, skills: studentSkills });
  }

  public static async addOrUpdateSkill(req: AuthRequest, res: Response): Promise<void> {
    const { skillName, proficiency, category } = req.body;

    if (!skillName || typeof proficiency !== 'number') {
      res.status(400).json({ success: false, message: 'Skill name and valid proficiency (1-5) are required' });
      return;
    }

    const clampedProficiency = Math.min(5, Math.max(1, Math.round(proficiency)));

    const skill = await StudentSkill.findOneAndUpdate(
      { studentId: req.user!._id, skillName },
      {
        studentId: req.user!._id,
        skillName,
        proficiency: clampedProficiency,
        category: category || 'technical',
      },
      { upsert: true, new: true }
    );

    // Propagate updates to Skill Gap, Recommendations, and Placement Readiness!
    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    if (profile?.targetRoleId) {
      await SkillGapService.analyzeGap(req.user!._id, profile.targetRoleId);
    }
    await CareerRecommendationService.calculateRecommendations(req.user!._id);
    await ReadinessService.calculateReadiness(req.user!._id);
    await DailyPriorityService.getTodayPriorities(req.user!._id, true);

    res.status(200).json({
      success: true,
      message: `Skill ${skillName} updated to Level ${clampedProficiency}`,
      skill,
    });
  }

  public static async deleteSkill(req: AuthRequest, res: Response): Promise<void> {
    const { skillId } = req.params;
    await StudentSkill.findOneAndDelete({ _id: skillId, studentId: req.user!._id });

    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    if (profile?.targetRoleId) {
      await SkillGapService.analyzeGap(req.user!._id, profile.targetRoleId);
    }
    await ReadinessService.calculateReadiness(req.user!._id);

    res.status(200).json({ success: true, message: 'Skill removed successfully' });
  }

  public static async getGapAnalysis(req: AuthRequest, res: Response): Promise<void> {
    const roleId = req.query.roleId as string;
    let targetRoleId = roleId;

    if (!targetRoleId) {
      const profile = await StudentProfile.findOne({ userId: req.user!._id });
      if (!profile?.targetRoleId) {
        res.status(400).json({ success: false, message: 'Please select a target career role to view skill gaps.' });
        return;
      }
      targetRoleId = profile.targetRoleId.toString();
    }

    let gapAnalysis = await SkillGapAnalysis.findOne({ studentId: req.user!._id, targetRoleId });
    if (!gapAnalysis) {
      gapAnalysis = await SkillGapService.analyzeGap(req.user!._id, targetRoleId);
    }

    res.status(200).json({ success: true, data: gapAnalysis });
  }
}
