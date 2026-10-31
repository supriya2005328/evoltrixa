import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { DailyPriorityService } from '../services/dailyPriorityService.js';

export class PriorityController {
  public static async getTodayPriorities(req: AuthRequest, res: Response): Promise<void> {
    const { refresh } = req.query;
    const forceRefresh = refresh === 'true';

    const prioritiesDoc = await DailyPriorityService.getTodayPriorities(req.user!._id, forceRefresh);
    res.status(200).json({ success: true, data: prioritiesDoc });
  }

  public static async updatePriorityItem(req: AuthRequest, res: Response): Promise<void> {
    const { priorityId } = req.params;
    const { completed, deferred } = req.body;

    const doc = await DailyPriorityService.updatePriorityItem(req.user!._id, priorityId, {
      completed,
      deferred,
    });

    res.status(200).json({ success: true, message: 'Priority item updated', data: doc });
  }
}
