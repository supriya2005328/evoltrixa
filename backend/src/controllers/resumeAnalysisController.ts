import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { ResumeAnalysisService } from '../services/resumeAnalysisService.js';
import { ReadinessService } from '../services/readinessService.js';

export class ResumeAnalysisController {
  public static async uploadAndAnalyzeResume(req: AuthRequest, res: Response): Promise<void> {
    const { targetJobTitle, targetJobDescription, rawResumeText } = req.body;
    const file = req.file;

    if (!targetJobTitle || !targetJobDescription) {
      res.status(400).json({ success: false, message: 'Target job title and job description are required.' });
      return;
    }

    let resumeText = rawResumeText || '';
    let fileName = 'Direct_Text_Submission';

    if (file) {
      fileName = file.originalname;
      if (file.mimetype === 'application/pdf' || file.originalname.endsWith('.pdf')) {
        resumeText = await ResumeAnalysisService.parsePdfBuffer(file.buffer);
      } else {
        resumeText = file.buffer.toString('utf-8');
      }
    }

    if (!resumeText || resumeText.trim().length < 50) {
      res.status(400).json({
        success: false,
        message: 'Could not extract sufficient text from the resume. Please ensure the file is not empty or corrupted, or paste the text directly.',
      });
      return;
    }

    const analysis = await ResumeAnalysisService.analyzeResume(
      req.user!._id,
      fileName,
      resumeText,
      targetJobTitle,
      targetJobDescription
    );

    // Update Placement Readiness score
    await ReadinessService.calculateReadiness(req.user!._id);

    res.status(201).json({
      success: true,
      message: 'Resume analysis completed successfully',
      analysis,
    });
  }

  public static async getAnalysisHistory(req: AuthRequest, res: Response): Promise<void> {
    const analyses = await ResumeAnalysis.find({ studentId: req.user!._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: analyses.length, analyses });
  }

  public static async getAnalysisById(req: AuthRequest, res: Response): Promise<void> {
    const analysis = await ResumeAnalysis.findOne({ _id: req.params.id, studentId: req.user!._id });
    if (!analysis) {
      res.status(404).json({ success: false, message: 'Analysis record not found' });
      return;
    }
    res.status(200).json({ success: true, analysis });
  }
}
