import { Types } from 'mongoose';
import { CareerRole } from '../models/CareerRole.js';
import { Skill } from '../models/Skill.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { SkillGapAnalysis, ISkillGapItem } from '../models/SkillGapAnalysis.js';

export class SkillGapService {
  public static async analyzeGap(userId: Types.ObjectId | string, targetRoleId: Types.ObjectId | string) {
    const role = await CareerRole.findById(targetRoleId);
    if (!role) {
      throw new Error('Target career role not found');
    }

    const studentSkills = await StudentSkill.find({ studentId: userId });
    const skillLookup = new Map<string, number>();
    studentSkills.forEach((s) => skillLookup.set(s.skillName.toLowerCase(), s.proficiency));

    // Get curated skill library to attach learning resources
    const allSkills = await Skill.find();
    const resourceMap = new Map<string, any[]>();
    allSkills.forEach((s) => resourceMap.set(s.name.toLowerCase(), s.learningResources));

    const gaps: ISkillGapItem[] = [];
    let readyCount = 0;
    let gapCount = 0;
    let totalScoreSum = 0;

    for (const req of role.requiredSkills) {
      const currentProficiency = skillLookup.get(req.skillName.toLowerCase()) || 0;
      const targetProficiency = req.minProficiency;
      const isMissing = currentProficiency === 0;

      let severity: 'Critical' | 'Moderate' | 'Low' = 'Low';
      const gapDelta = targetProficiency - currentProficiency;

      if (gapDelta <= 0) {
        severity = 'Low';
        readyCount++;
        totalScoreSum += 100;
      } else {
        gapCount++;
        if (req.isCore && (isMissing || gapDelta >= 2)) {
          severity = 'Critical';
          totalScoreSum += Math.max(0, (currentProficiency / targetProficiency) * 100);
        } else {
          severity = 'Moderate';
          totalScoreSum += Math.max(0, (currentProficiency / targetProficiency) * 100);
        }
      }

      // Tasks for this skill
      const recommendedTasks: string[] = [];
      if (isMissing) {
        recommendedTasks.push(`Complete fundamental tutorials for ${req.skillName}`);
        recommendedTasks.push(`Build a miniature demo component or script using ${req.skillName}`);
      } else if (gapDelta > 0) {
        recommendedTasks.push(`Practice intermediate problem sets and design patterns in ${req.skillName}`);
        recommendedTasks.push(`Refactor a project module using production-grade best practices in ${req.skillName}`);
      } else {
        recommendedTasks.push(`Maintain proficiency by reviewing advanced interview questions on ${req.skillName}`);
      }

      const learningResources = resourceMap.get(req.skillName.toLowerCase()) || [
        {
          title: `${req.skillName} Documentation & Comprehensive Guide`,
          url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(req.skillName)}`,
          type: 'Official Documentation',
          estimatedHours: 4,
        },
        {
          title: `Hands-on ${req.skillName} Practice Projects`,
          url: `https://github.com/topics/${encodeURIComponent(req.skillName.toLowerCase())}`,
          type: 'Project Repository',
          estimatedHours: 6,
        },
      ];

      gaps.push({
        skillName: req.skillName,
        category: req.isCore ? 'core_technical' : 'technical',
        currentProficiency,
        targetProficiency,
        isMissing,
        severity,
        recommendedTasks,
        learningResources,
      });
    }

    // Sort: Critical first, then Moderate, then Low
    const severityOrder = { Critical: 0, Moderate: 1, Low: 2 };
    gaps.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

    const totalRequirements = role.requiredSkills.length;
    const overallGapScore = totalRequirements > 0 ? Math.round(totalScoreSum / totalRequirements) : 100;

    const analysis = await SkillGapAnalysis.findOneAndUpdate(
      { studentId: userId, targetRoleId: role._id },
      {
        studentId: userId,
        targetRoleId: role._id,
        targetRoleTitle: role.title,
        overallGapScore,
        readySkillsCount: readyCount,
        gapSkillsCount: gapCount,
        gaps,
      },
      { upsert: true, new: true }
    );

    return analysis;
  }
}
