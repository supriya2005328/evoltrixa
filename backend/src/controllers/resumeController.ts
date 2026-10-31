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

    // Initialize with verified profile details
    const technicalSkills = skills.filter((s) => s.category !== 'soft_skills').map((s) => s.skillName);
    const softSkills = skills.filter((s) => s.category === 'soft_skills').map((s) => s.skillName);

    const initialProjects = projects.map((p) => ({
      title: p.title,
      techStack: p.technologies,
      liveUrl: p.demoUrl || '',
      repoUrl: p.repoUrl || '',
      bullets: p.keyFeatures.length > 0 ? p.keyFeatures : [p.description],
    }));

    const resume = await Resume.create({
      studentId: req.user!._id,
      versionName: versionName || 'Primary Campus Placement Resume',
      targetJobTitle: targetJobTitle || profile?.targetRoleTitle || 'Software Engineer',
      template: template || 'modern',
      personalInfo: {
        fullName: profile?.fullName || '',
        email: req.user!.email,
        phone: profile?.phone || '',
        location: profile?.location || '',
      },
      summary: profile?.bio || `Motivated ${profile?.degree || 'computer science'} graduate with solid foundation in software engineering, modern development paradigms, and practical problem-solving.`,
      education: [
        {
          institution: profile?.college || 'University',
          degree: profile?.degree || 'Bachelor of Technology',
          fieldOfStudy: profile?.branch || 'Computer Science and Engineering',
          startDate: '2022',
          endDate: profile?.graduationYear ? String(profile.graduationYear) : '2026',
          gpa: profile?.cgpa ? `${profile.cgpa} / 10 CGPA` : '',
          highlights: ['Relevant coursework: Data Structures, Algorithms, Database Systems, Software Engineering'],
        },
      ],
      experience: [],
      projects: initialProjects,
      skills: [
        { category: 'Technical Proficiencies', items: technicalSkills.length > 0 ? technicalSkills : ['JavaScript', 'TypeScript', 'React', 'Node.js', 'SQL'] },
        ...(softSkills.length > 0 ? [{ category: 'Professional & Collaborative', items: softSkills }] : []),
      ],
      certifications: [],
      achievements: [],
      sectionOrder: ['summary', 'education', 'skills', 'projects', 'experience', 'certifications', 'achievements'],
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
