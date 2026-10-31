import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { InterviewSession } from '../models/InterviewSession.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { InterviewService } from '../services/interviewService.js';
import { ReadinessService } from '../services/readinessService.js';

export class InterviewController {
  public static async startSession(req: AuthRequest, res: Response): Promise<void> {
    const { targetRole, interviewType, difficulty } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    const selectedRole = targetRole || profile?.targetRoleTitle || 'Full-Stack Developer';

    const session = await InterviewService.startSession(
      req.user!._id,
      selectedRole,
      interviewType || 'technical',
      difficulty || 'entry'
    );

    res.status(201).json({ success: true, message: 'Mock interview session initialized', session });
  }

  public static async getSessions(req: AuthRequest, res: Response): Promise<void> {
    const sessions = await InterviewSession.find({ studentId: req.user!._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: sessions.length, sessions });
  }

  public static async getSessionById(req: AuthRequest, res: Response): Promise<void> {
    const session = await InterviewSession.findOne({ _id: req.params.id, studentId: req.user!._id });
    if (!session) {
      res.status(404).json({ success: false, message: 'Interview session not found' });
      return;
    }
    res.status(200).json({ success: true, session });
  }

  public static async submitAnswer(req: AuthRequest, res: Response): Promise<void> {
    const { sessionId } = req.params;
    const { questionIndex, studentAnswer } = req.body;

    if (studentAnswer === undefined || questionIndex === undefined) {
      res.status(400).json({ success: false, message: 'questionIndex and studentAnswer are required.' });
      return;
    }

    try {
      const session = await InterviewService.submitAnswer(
        req.user!._id,
        sessionId,
        Number(questionIndex),
        String(studentAnswer)
      );

      // If completed, refresh placement readiness
      if (session.status === 'completed') {
        await ReadinessService.calculateReadiness(req.user!._id);
      }

      res.status(200).json({
        success: true,
        message: 'Answer evaluated successfully',
        session,
        evaluatedQuestion: session.questions[questionIndex],
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }
}
