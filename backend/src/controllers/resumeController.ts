import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.js';
import { Resume, IResume } from '../models/Resume.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { Project } from '../models/Project.js';
import { AIService } from '../services/aiService.js';
import { ReadinessService } from '../services/readinessService.js';

export class ResumeController {
  public static async getResumes(req: AuthRequest, res: Response): Promise<void> {
    const resumes = await Resume.find({ studentId: req.user!._id }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, count: resumes.length, resumes });
  }

  public static async getResumeById(req: AuthRequest, res: Response): Promise<void> {
    const resume = await Resume.findOne({ _id: req.params.id, studentId: req.user!._id });
    if (!resume) {
      res.status(404).json({ success: false, message: 'Resume document not found' });
      return;
    }
    res.status(200).json({ success: true, resume });
  }

  public static async createResume(req: AuthRequest, res: Response): Promise<void> {
    const { versionName, targetJobTitle, template } = req.body;

    const profile = await StudentProfile.findOne({ userId: req.user!._id });
    const skills = await StudentSkill.find({ studentId: req.user!._id });
    const projects = await Project.find({ studentId: req.user!._id });

    // Group verified skills cleanly by category label
    const categoryLabelMap: Record<string, string> = {
      programming_languages: 'Languages',
      frameworks_libraries: 'Frameworks & Libraries',
      databases: 'Databases',
      tools_devops: 'Tools & Cloud',
      core_cs: 'Core CS & Fundamentals',
      soft_skills: 'Soft Skills',
    };

    const groupedSkillsMap = new Map<string, string[]>();
    for (const s of skills) {
      const cat = categoryLabelMap[s.category] || 'Technical Skills';
      const list = groupedSkillsMap.get(cat) || [];
      list.push(s.skillName);
      groupedSkillsMap.set(cat, list);
    }
    const groupedSkills = Array.from(groupedSkillsMap.entries()).map(([category, items]) => ({
      category,
      items,
    }));

    const initialProjects = projects.map((p) => ({
      title: p.title,
      techStack: p.technologies,
      liveUrl: p.demoUrl || '',
      repoUrl: p.repoUrl || '',
      bullets: p.keyFeatures.length > 0 ? p.keyFeatures : [p.description],
    }));

    const gradYear = profile?.graduationYear;
    const initialEducation = [];
    if (profile?.college || profile?.degree || profile?.branch) {
      initialEducation.push({
        institution: profile?.college || '',
        degree: profile?.degree || '',
        fieldOfStudy: profile?.branch || '',
        startDate: gradYear ? String(gradYear - 4) : '',
        endDate: gradYear ? String(gradYear) : '',
        gpa: profile?.cgpa ? `${profile.cgpa} / 10 CGPA` : '',
        highlights: [],
      });
    }
    if (profile?.twelfthPercentage) {
      initialEducation.push({
        institution: 'Senior Secondary (Class XII)',
        degree: 'Higher Secondary Certificate',
        fieldOfStudy: '',
        startDate: '',
        endDate: gradYear ? String(gradYear - 4) : '',
        gpa: `${profile.twelfthPercentage}%`,
        highlights: [],
      });
    }
    if (profile?.tenthPercentage) {
      initialEducation.push({
        institution: 'Secondary School (Class X)',
        degree: 'Secondary School Certificate',
        fieldOfStudy: '',
        startDate: '',
        endDate: gradYear ? String(gradYear - 6) : '',
        gpa: `${profile.tenthPercentage}%`,
        highlights: [],
      });
    }

    const splitLines = (text?: string): string[] =>
      (text || '')
        .split(/\r?\n/)
        .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
        .filter(Boolean);

    const initialExperience = splitLines(profile?.internshipsText).map((line) => {
      const parts = line.split(/\s[-–|@]\s/);
      return {
        company: parts[1]?.trim() || 'Organization',
        role: parts[0]?.trim() || line,
        location: profile?.location || '',
        startDate: '',
        endDate: '',
        current: false,
        bullets: [line],
      };
    });

    const initialCertifications = splitLines(profile?.certificationsText).map((line) => {
      const parts = line.split(/\s[-–|]\s/);
      return {
        name: parts[0]?.trim() || line,
        issuer: parts[1]?.trim() || '',
        issueDate: parts[2]?.trim() || '',
        credentialUrl: '',
      };
    });

    const initialAchievements = splitLines(profile?.achievementsText);

    const resume = await Resume.create({
      studentId: req.user!._id,
      versionName: versionName || 'Software Engineering Resume',
      targetJobTitle: targetJobTitle || profile?.targetRoleTitle || '',
      template: template || 'ats_classic',
      personalInfo: {
        fullName: profile?.fullName || '',
        email: req.user!.email,
        phone: profile?.phone || '',
        location: profile?.location || '',
        linkedin: profile?.linkedinUrl || '',
        github: profile?.githubUrl || '',
        portfolio: profile?.portfolioUrl || '',
      },
      summary:
        profile?.bio ||
        (profile?.degree || profile?.targetRoleTitle
          ? `${profile?.degree || 'Engineering'} candidate${profile?.branch ? ` in ${profile.branch}` : ''} targeting ${targetJobTitle || profile?.targetRoleTitle || 'software engineering'} roles with hands-on project execution and core CS fundamentals.`
          : ''),
      education: initialEducation,
      experience: initialExperience,
      projects: initialProjects,
      skills: groupedSkills,
      certifications: initialCertifications,
      achievements: initialAchievements,
      sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications', 'achievements'],
      isPrimary: true,
    });

    await ReadinessService.calculateReadiness(req.user!._id);

    res.status(201).json({ success: true, message: 'Resume created successfully', resume });
  }

  public static async updateResume(req: AuthRequest, res: Response): Promise<void> {
    const updates = req.body;
    delete updates.studentId;

    const resume = await Resume.findOneAndUpdate(
      { _id: req.params.id, studentId: req.user!._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!resume) {
      res.status(404).json({ success: false, message: 'Resume document not found' });
      return;
    }

    await ReadinessService.calculateReadiness(req.user!._id);

    res.status(200).json({ success: true, message: 'Resume updated successfully', resume });
  }

  public static async deleteResume(req: AuthRequest, res: Response): Promise<void> {
    const result = await Resume.findOneAndDelete({ _id: req.params.id, studentId: req.user!._id });
    if (!result) {
      res.status(404).json({ success: false, message: 'Resume not found' });
      return;
    }
    res.status(200).json({ success: true, message: 'Resume deleted successfully' });
  }

  public static async improveBulletPoint(req: AuthRequest, res: Response): Promise<void> {
    const { bulletText, roleContext } = req.body;
    if (!bulletText) {
      res.status(400).json({ success: false, message: 'bulletText is required' });
      return;
    }

    const fallbackImproved = `Architected and implemented ${bulletText.trim().replace(/^\W+/, '')}, ensuring modular code separation, robust error handling, and optimal runtime efficiency.`;

    let improvedText = fallbackImproved;
    let source: 'ai' | 'deterministic_engine' = 'deterministic_engine';

    if (AIService.isAIConfigured()) {
      const prompt = `Rewrite this resume bullet point to begin with an active strong action verb and highlight technical rigor and impact, WITHOUT inventing metrics or qualifications that were not claimed.
Context: ${roleContext || 'Software Developer'}
Original Bullet: "${bulletText}"

Return JSON: { "improvedBullet": string }`;

      const aiRes = await AIService.generateJSON(
        prompt,
        'You are an executive resume editor focusing on clear, verifiable technical bullet points.',
        () => ({ improvedBullet: fallbackImproved })
      );
      improvedText = aiRes.data.improvedBullet;
      source = aiRes.source;
    }

    res.status(200).json({
      success: true,
      original: bulletText,
      improved: improvedText,
      source,
    });
  }
}
