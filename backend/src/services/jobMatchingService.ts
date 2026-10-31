import { Types } from 'mongoose';
import { Job, IJob } from '../models/Job.js';
import { JobApplication, ApplicationStatus } from '../models/JobApplication.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { StudentSkill } from '../models/StudentSkill.js';

export class JobMatchingService {
  public static async getMatchedJobs(
    userId: Types.ObjectId | string,
    filters: { search?: string; workplaceType?: string; experienceLevel?: string; page?: number; limit?: number }
  ) {
    const profile = await StudentProfile.findOne({ userId });
    const studentSkills = await StudentSkill.find({ studentId: userId });
    const userSkillSet = new Set(studentSkills.map((s) => s.skillName.toLowerCase()));

    const query: any = {};
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { company: { $regex: filters.search, $options: 'i' } },
        { requiredSkills: { $regex: filters.search, $options: 'i' } },
      ];
    }
    if (filters.workplaceType && filters.workplaceType !== 'All') {
      query.workplaceType = filters.workplaceType;
    }
    if (filters.experienceLevel && filters.experienceLevel !== 'All') {
      query.experienceLevel = filters.experienceLevel;
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, Math.max(1, filters.limit || 10));
    const skip = (page - 1) * limit;

    const [jobs, totalJobs] = await Promise.all([
      Job.find(query).skip(skip).limit(limit),
      Job.countDocuments(query),
    ]);

    // Fetch existing student applications/saved jobs for state indicator
    const existingApps = await JobApplication.find({ studentId: userId });
    const appMap = new Map<string, { status: ApplicationStatus; id: string }>();
    existingApps.forEach((a) => appMap.set(a.jobId.toString(), { status: a.status, id: a._id.toString() }));

    const targetRoleLower = (profile?.targetRoleTitle || '').toLowerCase();
    const preferredLocations = new Set((profile?.preferredWorkLocation || []).map((l) => l.toLowerCase()));

    const jobsWithScores = jobs.map((job) => {
      // 1. Skill overlap
      let matchedSkillCount = 0;
      job.requiredSkills.forEach((s) => {
        if (userSkillSet.has(s.toLowerCase())) matchedSkillCount++;
      });
      const skillScore = job.requiredSkills.length > 0 ? (matchedSkillCount / job.requiredSkills.length) * 100 : 70;

      // 2. Role alignment
      let roleScore = 50;
      if (targetRoleLower && job.title.toLowerCase().includes(targetRoleLower)) {
        roleScore = 100;
      } else if (targetRoleLower && targetRoleLower.split(' ').some((w) => job.title.toLowerCase().includes(w))) {
        roleScore = 80;
      }

      // 3. Location alignment
      let locationScore = 60;
      if (job.workplaceType === 'Remote' || preferredLocations.has(job.location.toLowerCase())) {
        locationScore = 100;
      }

      const matchScore = Math.min(100, Math.max(20, Math.round(skillScore * 0.5 + roleScore * 0.3 + locationScore * 0.2)));

      const appInfo = appMap.get(job._id.toString());

      return {
        ...job.toObject(),
        matchScore,
        matchedSkillsCount: matchedSkillCount,
        totalRequiredSkills: job.requiredSkills.length,
        applicationStatus: appInfo?.status || null,
        applicationId: appInfo?.id || null,
      };
    });

    jobsWithScores.sort((a, b) => b.matchScore - a.matchScore);

    return {
      jobs: jobsWithScores,
      total: totalJobs,
      page,
      pages: Math.ceil(totalJobs / limit),
    };
  }

  public static async updateApplicationStatus(
    userId: Types.ObjectId | string,
    jobId: Types.ObjectId | string,
    status: ApplicationStatus,
    notes?: string,
    nextDeadline?: Date
  ) {
    const job = await Job.findById(jobId);
    if (!job) throw new Error('Job listing not found');

    const app = await JobApplication.findOneAndUpdate(
      { studentId: userId, jobId },
      {
        studentId: userId,
        jobId,
        company: job.company,
        roleTitle: job.title,
        location: job.location,
        status,
        notes: notes !== undefined ? notes : undefined,
        nextDeadline: nextDeadline || undefined,
        appliedDate: status === 'applied' ? new Date() : undefined,
      },
      { upsert: true, new: true }
    );

    return app;
  }
}
