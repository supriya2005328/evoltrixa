import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Job } from '../models/Job.js';
import { JobApplication, ApplicationStatus } from '../models/JobApplication.js';
import { JobMatchingService } from '../services/jobMatchingService.js';

export class JobController {
  public static async getJobs(req: AuthRequest, res: Response): Promise<void> {
    const { search, workplaceType, experienceLevel, page, limit } = req.query;

    const result = await JobMatchingService.getMatchedJobs(req.user!._id, {
      search: search ? String(search) : undefined,
      workplaceType: workplaceType ? String(workplaceType) : undefined,
      experienceLevel: experienceLevel ? String(experienceLevel) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });

    res.status(200).json({ success: true, ...result });
  }

  public static async getJobById(req: AuthRequest, res: Response): Promise<void> {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404).json({ success: false, message: 'Job posting not found' });
      return;
    }
    const app = await JobApplication.findOne({ studentId: req.user!._id, jobId: job._id });
    res.status(200).json({ success: true, job, application: app });
  }

  public static async getApplications(req: AuthRequest, res: Response): Promise<void> {
    const { status } = req.query;
    const query: any = { studentId: req.user!._id };
    if (status && status !== 'all') {
      query.status = status;
    }
    const applications = await JobApplication.find(query).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, count: applications.length, applications });
  }

  public static async updateApplicationStatus(req: AuthRequest, res: Response): Promise<void> {
    const { jobId } = req.params;
    const { status, notes, nextDeadline } = req.body;

    const app = await JobMatchingService.updateApplicationStatus(
      req.user!._id,
      jobId,
      status as ApplicationStatus,
      notes,
      nextDeadline ? new Date(nextDeadline) : undefined
    );

    res.status(200).json({ success: true, message: 'Application status updated', application: app });
  }

  public static async removeApplication(req: AuthRequest, res: Response): Promise<void> {
    const { id } = req.params;
    await JobApplication.findOneAndDelete({ _id: id, studentId: req.user!._id });
    res.status(200).json({ success: true, message: 'Application removed' });
  }
}
