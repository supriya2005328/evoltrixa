import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Roadmap } from '../models/Roadmap.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { RoadmapService } from '../services/roadmapService.js';
import { ReadinessService } from '../services/readinessService.js';
import { DailyPriorityService } from '../services/dailyPriorityService.js';

export class RoadmapController {
  public static async getRoadmap(req: AuthRequest, res: Response): Promise<void> {
    let roadmap = await Roadmap.findOne({ studentId: req.user!._id, isArchived: false });

    if (!roadmap) {
      const profile = await StudentProfile.findOne({ userId: req.user!._id });
      if (profile?.targetRoleId) {
        roadmap = await RoadmapService.generateRoadmap(req.user!._id, profile.targetRoleId);
      }
    }

    if (!roadmap) {
      res.status(200).json({ success: true, roadmap: null, message: 'No active roadmap found. Please select a target career role.' });
      return;
    }

    res.status(200).json({ success: true, roadmap });
  }

  public static async generateRoadmap(req: AuthRequest, res: Response): Promise<void> {
    const { targetRoleId } = req.body;
    let roleId = targetRoleId;

    if (!roleId) {
      const profile = await StudentProfile.findOne({ userId: req.user!._id });
      if (!profile?.targetRoleId) {
        res.status(400).json({ success: false, message: 'Please select a target career role to generate a roadmap.' });
        return;
      }
      roleId = profile.targetRoleId.toString();
    }

    const roadmap = await RoadmapService.generateRoadmap(req.user!._id, roleId);
    await DailyPriorityService.getTodayPriorities(req.user!._id, true);

    res.status(201).json({ success: true, message: 'Adaptive roadmap generated', roadmap });
  }

  public static async toggleTask(req: AuthRequest, res: Response): Promise<void> {
    const { taskId } = req.params;
    const { isCompleted } = req.body;

    const roadmap = await RoadmapService.toggleTaskCompletion(req.user!._id, taskId, Boolean(isCompleted));
    await ReadinessService.calculateReadiness(req.user!._id);
    await DailyPriorityService.getTodayPriorities(req.user!._id, true);

    res.status(200).json({
      success: true,
      message: isCompleted ? 'Task marked as completed' : 'Task marked as incomplete',
      roadmap,
    });
  }
}
