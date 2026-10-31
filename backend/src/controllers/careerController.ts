import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { CareerRole } from '../models/CareerRole.js';
import { CareerRecommendation } from '../models/CareerRecommendation.js';
import { CareerRecommendationService } from '../services/careerRecommendationService.js';

export class CareerController {
  public static async getCareers(req: AuthRequest, res: Response): Promise<void> {
    const { category, search } = req.query;
    const query: any = {};

    if (category && category !== 'All') {
      query.category = category;
    }
    if (search) {
      query.$or = [
        { title: { $regex: String(search), $options: 'i' } },
        { description: { $regex: String(search), $options: 'i' } },
        { 'requiredSkills.skillName': { $regex: String(search), $options: 'i' } },
      ];
    }

    const roles = await CareerRole.find(query).sort({ title: 1 });
    res.status(200).json({ success: true, count: roles.length, roles });
  }

  public static async getCareerById(req: AuthRequest, res: Response): Promise<void> {
    const role = await CareerRole.findById(req.params.id);
    if (!role) {
      res.status(404).json({ success: false, message: 'Career role not found' });
      return;
    }
    res.status(200).json({ success: true, role });
  }

  public static async getRecommendations(req: AuthRequest, res: Response): Promise<void> {
    let recs = await CareerRecommendation.findOne({ studentId: req.user!._id });
    if (!recs || recs.recommendations.length === 0) {
      recs = await CareerRecommendationService.calculateRecommendations(req.user!._id);
    }
    res.status(200).json({ success: true, data: recs });
  }

  public static async recalculateRecommendations(req: AuthRequest, res: Response): Promise<void> {
    const recs = await CareerRecommendationService.calculateRecommendations(req.user!._id);
    res.status(200).json({ success: true, message: 'Recommendations refreshed', data: recs });
  }
}
