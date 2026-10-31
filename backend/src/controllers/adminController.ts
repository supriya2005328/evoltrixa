import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { CareerRole } from '../models/CareerRole.js';
import { Skill } from '../models/Skill.js';
import { SkillAssessment } from '../models/SkillAssessment.js';
import { Roadmap } from '../models/Roadmap.js';
import { PlacementReadiness } from '../models/PlacementReadiness.js';
import { AuditLog } from '../models/AuditLog.js';
import { getDatabaseStatus } from '../config/db.js';
import { AIService } from '../services/aiService.js';

export class AdminController {
  public static async getMetrics(req: AuthRequest, res: Response): Promise<void> {
    const [totalUsers, totalStudents, totalAdmins, totalRoadmaps, totalAssessments, readinessDocs] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'admin' }),
      Roadmap.countDocuments({ isArchived: false }),
      SkillAssessment.countDocuments(),
      PlacementReadiness.find({ overallScore: { $ne: null } }),
    ]);

    const avgReadiness =
      readinessDocs.length > 0
        ? Math.round(readinessDocs.reduce((acc, r) => acc + (r.overallScore || 0), 0) / readinessDocs.length)
        : null;

    const dbStatus = getDatabaseStatus();

    res.status(200).json({
      success: true,
      metrics: {
        totalUsers,
        totalStudents,
        totalAdmins,
        activeRoadmaps: totalRoadmaps,
        completedAssessments: totalAssessments,
        averageReadinessScore: avgReadiness,
        database: dbStatus,
        aiService: {
          isConfigured: AIService.isAIConfigured(),
          provider: AIService.getAIProviderName(),
        },
        uptimeSeconds: Math.round(process.uptime()),
      },
    });
  }

  public static async getUsers(req: AuthRequest, res: Response): Promise<void> {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).limit(50);
    const profiles = await StudentProfile.find({ userId: { $in: users.map((u) => u._id) } });
    const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));

    const result = users.map((u) => ({
      ...u.toObject(),
      profile: profileMap.get(u._id.toString()) || null,
    }));

    res.status(200).json({ success: true, count: result.length, users: result });
  }

  public static async createCareerRole(req: AuthRequest, res: Response): Promise<void> {
    const { title, category, description, averageSalaryRange, marketDemand, requiredSkills, recommendedQualifications, typicalTasks } = req.body;

    if (!title || !category || !description) {
      res.status(400).json({ success: false, message: 'Title, category, and description are required.' });
      return;
    }

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const role = await CareerRole.create({
      title,
      slug,
      category,
      description,
      averageSalaryRange: averageSalaryRange || '₹6,00,000 - ₹14,00,000 PA',
      marketDemand: marketDemand || 'High',
      requiredSkills: requiredSkills || [],
      recommendedQualifications: recommendedQualifications || [],
      typicalTasks: typicalTasks || [],
    });

    res.status(201).json({ success: true, message: 'Career role created', role });
  }

  public static async updateCareerRole(req: AuthRequest, res: Response): Promise<void> {
    const role = await CareerRole.findByIdAndUpdate(req.params.id, { $set: req.body }, { new: true });
    if (!role) {
      res.status(404).json({ success: false, message: 'Career role not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Career role updated', role });
  }

  public static async deleteCareerRole(req: AuthRequest, res: Response): Promise<void> {
    await CareerRole.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Career role deleted' });
  }

  public static async createSkill(req: AuthRequest, res: Response): Promise<void> {
    const { name, category, description, learningResources } = req.body;
    if (!name || !category) {
      res.status(400).json({ success: false, message: 'Skill name and category are required.' });
      return;
    }
    const skill = await Skill.create({
      name,
      category,
      description: description || '',
      learningResources: learningResources || [],
    });
    res.status(201).json({ success: true, message: 'Skill created', skill });
  }

  public static async getAuditLogs(req: AuthRequest, res: Response): Promise<void> {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, count: logs.length, logs });
  }
}
