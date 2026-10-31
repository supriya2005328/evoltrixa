import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { PlacementReadiness } from '../models/PlacementReadiness.js';
import { ReadinessService } from '../services/readinessService.js';

export class ReadinessController {
  public static async getReadiness(req: AuthRequest, res: Response): Promise<void> {
    let readiness = await PlacementReadiness.findOne({ studentId: req.user!._id });
    if (!readiness) {
      readiness = await ReadinessService.calculateReadiness(req.user!._id);
    }
    res.status(200).json({ success: true, readiness });
  }

  public static async recalculateReadiness(req: AuthRequest, res: Response): Promise<void> {
    const readiness = await ReadinessService.calculateReadiness(req.user!._id);
    res.status(200).json({ success: true, message: 'Placement readiness recalculated', readiness });
  }
}
