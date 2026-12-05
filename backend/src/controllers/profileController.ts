import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { CareerRole } from '../models/CareerRole.js';
import { SkillGapService } from '../services/skillGapService.js';
import { RoadmapService } from '../services/roadmapService.js';
import { CareerRecommendationService } from '../services/careerRecommendationService.js';
import { ReadinessService } from '../services/readinessService.js';
import { DailyPriorityService } from '../services/dailyPriorityService.js';

export class ProfileController {
  public static async getProfile(req: AuthRequest, res: Response): Promise<void> {
    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    if (!profile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    const skillsCount = await StudentSkill.countDocuments({ studentId: req.user!._id });

    res.status(200).json({
      success: true,
      profile: {
        ...profile.toObject(),
        skillsCount,
      },
    });
  }

  public static async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    const updates = { ...req.body };
    delete updates.userId; // Prevent hijacking

    if (
      updates.avatarUrl &&
      typeof updates.avatarUrl === 'string' &&
      !updates.avatarUrl.startsWith('data:image/')
    ) {
      res.status(400).json({ success: false, message: 'Profile photo must be a valid image upload.' });
      return;
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user!._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    // If target role was updated, synchronize downstream modules
    if (updates.targetRoleId) {
      const role = await CareerRole.findById(updates.targetRoleId);
      if (role) {
        profile!.targetRoleTitle = role.title;
        await profile!.save();
        await SkillGapService.analyzeGap(req.user!._id, role._id);
        await RoadmapService.generateRoadmap(req.user!._id, role._id);
      }
    }

    // Refresh readiness and daily priority
    await ReadinessService.calculateReadiness(req.user!._id);
    await DailyPriorityService.getTodayPriorities(req.user!._id, true);

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile,
    });
  }

  public static async completeOnboarding(req: AuthRequest, res: Response): Promise<void> {
    const {
      fullName,
      avatarUrl,
      headline,
      phone,
      location,
      college,
      degree,
      branch,
      graduationYear,
      cgpa,
      tenthPercentage,
      twelfthPercentage,
      activeBacklogs,
      linkedinUrl,
      githubUrl,
      portfolioUrl,
      preferredWorkLocation,
      preferredEmploymentType,
      bio,
      internshipsText,
      certificationsText,
      achievementsText,
      targetRoleId,
      careerInterests,
      availableStudyHours,
      initialSkills,
      careerDeadline,
    } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    if (!profile) {
      res.status(404).json({ success: false, message: 'Profile not found' });
      return;
    }

    if (fullName) profile.fullName = fullName;
    if (typeof avatarUrl === 'string' && (!avatarUrl || avatarUrl.startsWith('data:image/'))) {
      profile.avatarUrl = avatarUrl;
    }
    if (headline !== undefined) profile.headline = headline;
    if (phone !== undefined) profile.phone = phone;
    if (location !== undefined) profile.location = location;
    if (college) profile.college = college;
    if (degree) profile.degree = degree;
    if (branch) profile.branch = branch;
    if (graduationYear) profile.graduationYear = Number(graduationYear);
    if (cgpa !== undefined && cgpa !== '') profile.cgpa = Number(cgpa);
    if (tenthPercentage !== undefined && tenthPercentage !== '') profile.tenthPercentage = Number(tenthPercentage);
    if (twelfthPercentage !== undefined && twelfthPercentage !== '') profile.twelfthPercentage = Number(twelfthPercentage);
    if (activeBacklogs !== undefined && activeBacklogs !== '') profile.activeBacklogs = Number(activeBacklogs);
    if (linkedinUrl !== undefined) profile.linkedinUrl = linkedinUrl;
    if (githubUrl !== undefined) profile.githubUrl = githubUrl;
    if (portfolioUrl !== undefined) profile.portfolioUrl = portfolioUrl;
    if (Array.isArray(preferredWorkLocation)) profile.preferredWorkLocation = preferredWorkLocation;
    if (preferredEmploymentType !== undefined) profile.preferredEmploymentType = preferredEmploymentType;
    if (bio !== undefined) profile.bio = bio;
    if (internshipsText !== undefined) profile.internshipsText = internshipsText;
    if (certificationsText !== undefined) profile.certificationsText = certificationsText;
    if (achievementsText !== undefined) profile.achievementsText = achievementsText;
    if (careerInterests) profile.careerInterests = careerInterests;
    if (availableStudyHours) profile.availableStudyHours = Number(availableStudyHours);
    if (careerDeadline) profile.careerDeadline = new Date(careerDeadline);

    if (targetRoleId) {
      const role = await CareerRole.findById(targetRoleId);
      if (role) {
        profile.targetRoleId = role._id;
        profile.targetRoleTitle = role.title;
      }
    }

    profile.onboardingCompleted = true;
    await profile.save();

    // Seed initial skills if provided
    if (Array.isArray(initialSkills) && initialSkills.length > 0) {
      for (const item of initialSkills) {
        await StudentSkill.findOneAndUpdate(
          { studentId: req.user!._id, skillName: item.name },
          {
            studentId: req.user!._id,
            skillName: item.name,
            proficiency: item.proficiency || 2,
            category: item.category || 'technical',
          },
          { upsert: true }
        );
      }
    }

    // Generate initial connected dataset: Recommendations, Gap Analysis, Roadmap, Readiness
    await CareerRecommendationService.calculateRecommendations(req.user!._id);
    if (profile.targetRoleId) {
      await SkillGapService.analyzeGap(req.user!._id, profile.targetRoleId);
      await RoadmapService.generateRoadmap(req.user!._id, profile.targetRoleId);
    }
    await ReadinessService.calculateReadiness(req.user!._id);
    await DailyPriorityService.getTodayPriorities(req.user!._id, true);

    res.status(200).json({
      success: true,
      message: 'Onboarding completed successfully',
      profile,
    });
  }

  public static async setTargetRole(req: AuthRequest, res: Response): Promise<void> {
    const { roleId } = req.body;
    const role = await CareerRole.findById(roleId);
    if (!role) {
      res.status(404).json({ success: false, message: 'Career role not found' });
      return;
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { userId: req.user!._id },
      { targetRoleId: role._id, targetRoleTitle: role.title },
      { new: true }
    );

    // Propagate changes directly across skill gaps, roadmaps, and placement readiness!
    const gapAnalysis = await SkillGapService.analyzeGap(req.user!._id, role._id);
    const roadmap = await RoadmapService.generateRoadmap(req.user!._id, role._id);
    await ReadinessService.calculateReadiness(req.user!._id);
    await DailyPriorityService.getTodayPriorities(req.user!._id, true);

    res.status(200).json({
      success: true,
      message: `Target career role set to ${role.title}`,
      profile,
      gapAnalysis,
      roadmap,
    });
  }
}
