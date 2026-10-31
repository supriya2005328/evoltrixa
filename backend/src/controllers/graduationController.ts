import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { GraduationMilestone, MilestoneCategory, MilestoneStatus } from '../models/GraduationMilestone.js';
import { StudentProfile } from '../models/StudentProfile.js';

export class GraduationController {
  public static async getMilestones(req: AuthRequest, res: Response): Promise<void> {
    let milestones = await GraduationMilestone.find({ studentId: req.user!._id }).sort({ dueDate: 1 });

    // If student has no milestones yet, initialize default milestones based on graduation year
    if (milestones.length === 0) {
      const profile = await StudentProfile.findOne({ userId: req.user!._id });
      const gradYear = profile?.graduationYear || 2026;

      const defaultMilestones = [
        {
          title: 'Finalize Targeted Campus Placement Resume',
          category: 'resume_complete' as MilestoneCategory,
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
          description: 'Build polished resume, run ATS job description scan, and export final PDF.',
          status: 'upcoming' as MilestoneStatus,
        },
        {
          title: 'Core Technical Skill Assessments (Proficiency >= 4)',
          category: 'placement_prep' as MilestoneCategory,
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          description: 'Pass verified assessments in JavaScript, React, Node.js, and DSA.',
          status: 'upcoming' as MilestoneStatus,
        },
        {
          title: 'Deploy Capstone Full-Stack Project on Public Cloud',
          category: 'capstone_project' as MilestoneCategory,
          dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
          description: 'Complete full project documentation, testing, and deployment link.',
          status: 'upcoming' as MilestoneStatus,
        },
        {
          title: 'Pre-Placement Aptitude & Mock Interview Clearance',
          category: 'placement_prep' as MilestoneCategory,
          dueDate: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000),
          description: 'Score >= 80% across 3 technical and behavioral mock interview sessions.',
          status: 'upcoming' as MilestoneStatus,
        },
        {
          title: `Degree Graduation & Final Placement Drive (${gradYear})`,
          category: 'academic' as MilestoneCategory,
          dueDate: new Date(`${gradYear}-06-15`),
          description: 'Formal degree clearance and company onboarding commencement.',
          status: 'upcoming' as MilestoneStatus,
        },
      ];

      milestones = await GraduationMilestone.insertMany(
        defaultMilestones.map((m) => ({ ...m, studentId: req.user!._id, isCustom: false }))
      );
    }

    res.status(200).json({ success: true, count: milestones.length, milestones });
  }

  public static async createMilestone(req: AuthRequest, res: Response): Promise<void> {
    const { title, category, dueDate, description } = req.body;

    if (!title || !category || !dueDate) {
      res.status(400).json({ success: false, message: 'Title, category, and dueDate are required.' });
      return;
    }

    const milestone = await GraduationMilestone.create({
      studentId: req.user!._id,
      title,
      category,
      dueDate: new Date(dueDate),
      description: description || '',
      status: 'upcoming',
      isCustom: true,
    });

    res.status(201).json({ success: true, message: 'Milestone created', milestone });
  }

  public static async updateMilestone(req: AuthRequest, res: Response): Promise<void> {
    const { status, blockerReason, dueDate, title, description } = req.body;

    const updates: any = {};
    if (status) {
      updates.status = status;
      if (status === 'completed') updates.completedAt = new Date();
    }
    if (blockerReason !== undefined) updates.blockerReason = blockerReason;
    if (dueDate) updates.dueDate = new Date(dueDate);
    if (title) updates.title = title;
    if (description !== undefined) updates.description = description;

    const milestone = await GraduationMilestone.findOneAndUpdate(
      { _id: req.params.id, studentId: req.user!._id },
      { $set: updates },
      { new: true }
    );

    if (!milestone) {
      res.status(404).json({ success: false, message: 'Milestone not found' });
      return;
    }

    res.status(200).json({ success: true, message: 'Milestone updated', milestone });
  }

  public static async deleteMilestone(req: AuthRequest, res: Response): Promise<void> {
    await GraduationMilestone.findOneAndDelete({ _id: req.params.id, studentId: req.user!._id });
    res.status(200).json({ success: true, message: 'Milestone deleted' });
  }
}
