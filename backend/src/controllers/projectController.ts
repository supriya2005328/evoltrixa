import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Project } from '../models/Project.js';
import { ProjectEvaluation } from '../models/ProjectEvaluation.js';
import { ProjectEvaluatorService } from '../services/projectEvaluatorService.js';
import { ReadinessService } from '../services/readinessService.js';

export class ProjectController {
  public static async getProjects(req: AuthRequest, res: Response): Promise<void> {
    const projects = await Project.find({ studentId: req.user!._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: projects.length, projects });
  }

  public static async createProject(req: AuthRequest, res: Response): Promise<void> {
    const { title, description, repoUrl, demoUrl, technologies, keyFeatures, role } = req.body;

    if (!title || !description || !technologies) {
      res.status(400).json({ success: false, message: 'Title, description, and technologies are required.' });
      return;
    }

    const project = await Project.create({
      studentId: req.user!._id,
      title,
      description,
      repoUrl,
      demoUrl,
      technologies: Array.isArray(technologies) ? technologies : [technologies],
      keyFeatures: Array.isArray(keyFeatures) ? keyFeatures : [],
      role: role || 'Developer',
    });

    res.status(201).json({ success: true, message: 'Project created successfully', project });
  }

  public static async updateProject(req: AuthRequest, res: Response): Promise<void> {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, studentId: req.user!._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!project) {
      res.status(404).json({ success: false, message: 'Project not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Project updated', project });
  }

  public static async deleteProject(req: AuthRequest, res: Response): Promise<void> {
    await Project.findOneAndDelete({ _id: req.params.id, studentId: req.user!._id });
    res.status(200).json({ success: true, message: 'Project deleted' });
  }

  public static async evaluateProject(req: AuthRequest, res: Response): Promise<void> {
    const { title, description, repoUrl, technologies, projectId } = req.body;

    if (!title || !description) {
      res.status(400).json({ success: false, message: 'Project title and description are required.' });
      return;
    }

    try {
      const evaluation = await ProjectEvaluatorService.evaluateProject(req.user!._id, {
        title,
        description,
        repoUrl,
        technologies: Array.isArray(technologies) ? technologies : [],
        projectId,
      });

      // Synchronize with Placement Readiness
      await ReadinessService.calculateReadiness(req.user!._id);

      res.status(201).json({
        success: true,
        message: 'Project evaluation completed successfully',
        evaluation,
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message });
    }
  }

  public static async getEvaluations(req: AuthRequest, res: Response): Promise<void> {
    const evaluations = await ProjectEvaluation.find({ studentId: req.user!._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: evaluations.length, evaluations });
  }

  public static async getEvaluationById(req: AuthRequest, res: Response): Promise<void> {
    const evaluation = await ProjectEvaluation.findOne({ _id: req.params.id, studentId: req.user!._id });
    if (!evaluation) {
      res.status(404).json({ success: false, message: 'Evaluation record not found' });
      return;
    }
    res.status(200).json({ success: true, evaluation });
  }
}
