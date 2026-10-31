import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { DailyReflection } from '../models/DailyReflection.js';
import { AIService } from '../services/aiService.js';

export class ReflectionController {
  public static async getReflections(req: AuthRequest, res: Response): Promise<void> {
    const reflections = await DailyReflection.find({ studentId: req.user!._id }).sort({ date: -1 });
    res.status(200).json({ success: true, count: reflections.length, reflections });
  }

  public static async getTodayReflection(req: AuthRequest, res: Response): Promise<void> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reflection = await DailyReflection.findOne({ studentId: req.user!._id, date: today });
    res.status(200).json({ success: true, reflection });
  }

  public static async saveReflection(req: AuthRequest, res: Response): Promise<void> {
    const { whatStudied, whatCompleted, difficulties, lessonsLearned, confidenceRating, goalsProgress, plansForTomorrow } = req.body;

    if (!whatStudied) {
      res.status(400).json({ success: false, message: 'Please describe what you studied or worked on today.' });
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const reflection = await DailyReflection.findOneAndUpdate(
      { studentId: req.user!._id, date: today },
      {
        studentId: req.user!._id,
        date: today,
        whatStudied,
        whatCompleted: whatCompleted || '',
        difficulties: difficulties || '',
        lessonsLearned: lessonsLearned || '',
        confidenceRating: Math.min(5, Math.max(1, Number(confidenceRating) || 3)),
        goalsProgress: goalsProgress || '',
        plansForTomorrow: plansForTomorrow || '',
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Daily reflection saved successfully',
      reflection,
    });
  }

  public static async getWeeklySummary(req: AuthRequest, res: Response): Promise<void> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recent = await DailyReflection.find({
      studentId: req.user!._id,
      date: { $gte: sevenDaysAgo },
    }).sort({ date: 1 });

    if (recent.length === 0) {
      res.status(200).json({
        success: true,
        summary: 'No reflections logged in the past 7 days. Record daily logs to generate progress insights.',
        reflectionsCount: 0,
        averageConfidence: null,
      });
      return;
    }

    const avgConfidence = (recent.reduce((sum, r) => sum + r.confidenceRating, 0) / recent.length).toFixed(1);
    const studiedTopics = recent.map((r) => r.whatStudied).join('; ');
    const recurringDifficulties = recent.filter((r) => r.difficulties).map((r) => r.difficulties).join('; ');

    const fallbackSummary = `Over the past 7 days, you logged ${recent.length} reflections with an average confidence rating of ${avgConfidence}/5. Key focus areas included: ${studiedTopics.slice(0, 200)}. Keep addressing recurring obstacles to maintain steady placement momentum.`;

    let summaryText = fallbackSummary;
    let source: 'ai' | 'deterministic_engine' = 'deterministic_engine';

    if (AIService.isAIConfigured() && recent.length >= 2) {
      const prompt = `Synthesize these student study reflections over the past week into an encouraging, actionable 2-3 sentence progress summary:
Reflections:
${recent.map((r) => `Date: ${r.date.toISOString().split('T')[0]}, Studied: ${r.whatStudied}, Difficulties: ${r.difficulties}, Lessons: ${r.lessonsLearned}, Confidence: ${r.confidenceRating}/5`).join('\n')}

Format as JSON: { "weeklySummary": string }`;

      const aiRes = await AIService.generateJSON(
        prompt,
        'You are an encouraging academic mentor summarizing student study reflections objectively without psychiatric claims.',
        () => ({ weeklySummary: fallbackSummary })
      );
      summaryText = aiRes.data.weeklySummary;
      source = aiRes.source;
    }

    res.status(200).json({
      success: true,
      reflectionsCount: recent.length,
      averageConfidence: Number(avgConfidence),
      summary: summaryText,
      source,
    });
  }
}
