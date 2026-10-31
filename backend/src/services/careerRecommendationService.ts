import { Types } from 'mongoose';
import { StudentProfile } from '../models/StudentProfile.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { Project } from '../models/Project.js';
import { CareerRole, ICareerRole } from '../models/CareerRole.js';
import { CareerRecommendation, ICareerRecommendationItem } from '../models/CareerRecommendation.js';
import { AIService } from './aiService.js';

export class CareerRecommendationService {
  public static async calculateRecommendations(userId: Types.ObjectId | string) {
    const profile = await StudentProfile.findOne({ userId });
    const studentSkills = await StudentSkill.find({ studentId: userId });
    const projects = await Project.find({ studentId: userId });
    const allRoles = await CareerRole.find();

    const skillMap = new Map<string, number>();
    studentSkills.forEach((s) => skillMap.set(s.skillName.toLowerCase(), s.proficiency));

    const projectTechs = new Set<string>();
    projects.forEach((p) => p.technologies.forEach((t) => projectTechs.add(t.toLowerCase())));

    const userInterests = new Set((profile?.careerInterests || []).map((i) => i.toLowerCase()));

    const recommendations: ICareerRecommendationItem[] = [];

    for (const role of allRoles) {
      // 1. Skill overlap calculation (0 - 100)
      let matchedWeight = 0;
      let totalWeight = 0;
      const existingStrengths: string[] = [];
      const missingSkills: string[] = [];

      for (const req of role.requiredSkills) {
        const weight = req.weight || (req.isCore ? 8 : 4);
        totalWeight += weight;

        const currentProficiency = skillMap.get(req.skillName.toLowerCase()) || 0;
        if (currentProficiency >= req.minProficiency) {
          matchedWeight += weight;
          existingStrengths.push(`${req.skillName} (Level ${currentProficiency}/${req.minProficiency})`);
        } else if (currentProficiency > 0) {
          matchedWeight += weight * (currentProficiency / req.minProficiency);
          missingSkills.push(`${req.skillName} (Current: ${currentProficiency}, Needs: ${req.minProficiency})`);
        } else {
          missingSkills.push(`${req.skillName} (Missing - Required Level ${req.minProficiency})`);
        }
      }

      const skillOverlapScore = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 50;

      // 2. Education alignment (0 - 100)
      let educationScore = 60; // base score for university student
      const branchLower = (profile?.branch || '').toLowerCase();
      const degreeLower = (profile?.degree || '').toLowerCase();
      if (branchLower.includes('cs') || branchLower.includes('computer') || branchLower.includes('information') || branchLower.includes('it')) {
        educationScore = 95;
      } else if (branchLower.includes('electronics') || branchLower.includes('electrical') || branchLower.includes('data')) {
        educationScore = 85;
      } else if (profile?.degree) {
        educationScore = 75;
      }

      // 3. Project alignment (0 - 100)
      let projectAlignmentScore = 30; // base if no projects yet
      let matchingProjectCount = 0;
      for (const req of role.requiredSkills) {
        if (projectTechs.has(req.skillName.toLowerCase())) {
          matchingProjectCount++;
        }
      }
      if (projects.length > 0) {
        projectAlignmentScore = Math.min(100, 40 + matchingProjectCount * 15);
      }

      // 4. Interest bonus
      const interestBonus = userInterests.has(role.title.toLowerCase()) || userInterests.has(role.category.toLowerCase()) ? 5 : 0;

      // Overall Match Score (Skill Overlap 50%, Education 25%, Projects 25% + Interest bonus capped at 100)
      const matchScore = Math.min(
        100,
        Math.max(
          10,
          Math.round(skillOverlapScore * 0.5 + educationScore * 0.25 + projectAlignmentScore * 0.25 + interestBonus)
        )
      );

      // Build explainable reasons
      const reasons: string[] = [];
      if (skillOverlapScore >= 60) {
        reasons.push(`High proficiency overlap with ${role.title} core requirements.`);
      } else {
        reasons.push(`Moderate baseline skills aligned with ${role.title}.`);
      }
      if (matchingProjectCount > 0) {
        reasons.push(`${matchingProjectCount} project technologies match this role's technology stack.`);
      }
      if (interestBonus > 0) {
        reasons.push(`Directly matches your stated career interest in ${role.title}.`);
      }

      // Recommend actionable next steps
      const nextActions: string[] = [];
      if (missingSkills.length > 0) {
        nextActions.push(`Focus on bridge skills: ${missingSkills.slice(0, 2).map((s) => s.split(' ')[0]).join(', ')}.`);
      }
      if (projects.length < 2) {
        nextActions.push(`Build a practical portfolio project utilizing ${role.requiredSkills.slice(0, 3).map((r) => r.skillName).join(', ')}.`);
      }
      nextActions.push(`Complete standard mock interview questions tailored for ${role.title}.`);

      recommendations.push({
        roleId: role._id,
        roleTitle: role.title,
        category: role.category,
        matchScore,
        scoreBreakdown: {
          skillOverlap: skillOverlapScore,
          educationAlignment: educationScore,
          projectAlignment: projectAlignmentScore,
        },
        reasons,
        existingStrengths: existingStrengths.slice(0, 4),
        missingSkills: missingSkills.slice(0, 4),
        requiredQualifications: role.recommendedQualifications,
        nextActions,
      });
    }

    // Sort descending by matchScore
    recommendations.sort((a, b) => b.matchScore - a.matchScore);

    // Save or update in DB
    const recDoc = await CareerRecommendation.findOneAndUpdate(
      { studentId: userId },
      {
        studentId: userId,
        recommendations,
        source: 'deterministic_engine',
        calculatedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return recDoc;
  }
}
