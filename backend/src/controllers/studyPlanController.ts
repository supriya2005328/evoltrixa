import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { StudyPlan } from '../models/StudyPlan.js';
import { StudyPlannerService } from '../services/studyPlannerService.js';

export class StudyPlanController {
  public static async getWeeklyPlan(req: AuthRequest, res: Response): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Look for active plan starting within the past 7 days
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    let plan = await StudyPlan.findOne({
      studentId: req.user!._id,
      weekStartDate: { $gte: weekAgo, $lte: today },
    }).sort({ weekStartDate: -1 });

    if (!plan) {
      plan = await StudyPlannerService.generateWeeklyPlan(req.user!._id, today);
    }

    res.status(200).json({ success: true, plan });
  }

  public static async generatePlan(req: AuthRequest, res: Response): Promise<void> {
    const { startDate } = req.body;
    const plan = await StudyPlannerService.generateWeeklyPlan(req.user!._id, startDate ? new Date(startDate) : undefined);
    res.status(201).json({ success: true, message: 'New weekly study plan generated', plan });
  }

  public static async toggleTask(req: AuthRequest, res: Response): Promise<void> {
    const { planId, taskId } = req.params;
    const { completed } = req.body;

    const plan = await StudyPlannerService.toggleTask(req.user!._id, planId, taskId, Boolean(completed));
    res.status(200).json({ success: true, message: 'Study task updated', plan });
  }
}
