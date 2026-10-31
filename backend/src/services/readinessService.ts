import { Types } from 'mongoose';
import { PlacementReadiness } from '../models/PlacementReadiness.js';
import { StudentSkill } from '../models/StudentSkill.js';
import { SkillAssessment } from '../models/SkillAssessment.js';
import { ProjectEvaluation } from '../models/ProjectEvaluation.js';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { Resume } from '../models/Resume.js';
import { InterviewSession } from '../models/InterviewSession.js';

export class ReadinessService {
  public static async calculateReadiness(userId: Types.ObjectId | string) {
    // 1. Fetch relevant assessment and activity evidence
    const [skills, assessments, projectEvals, resumeAnalyses, resumes, interviewSessions] = await Promise.all([
      StudentSkill.find({ studentId: userId }),
      SkillAssessment.find({ studentId: userId }),
      ProjectEvaluation.find({ studentId: userId }),
      ResumeAnalysis.find({ studentId: userId }),
      Resume.find({ studentId: userId }),
      InterviewSession.find({ studentId: userId, status: 'completed' }),
    ]);

    // --- Category 1: Technical Skills (Weight 25%) ---
    let techScore = 0;
    let isTechAssessed = false;
    let techEvidence = 0;
    let techDetails = 'No technical skills or assessments recorded yet.';

    const techAssessments = assessments.filter((a) => a.category !== 'dsa' && a.category !== 'soft_skills');
    if (techAssessments.length > 0) {
      isTechAssessed = true;
      techEvidence = techAssessments.length;
      const avgAssessment = techAssessments.reduce((sum, a) => sum + a.score, 0) / techAssessments.length;
      techScore = Math.round(avgAssessment);
      techDetails = `${techAssessments.length} verified technical assessments completed (Avg: ${techScore}%).`;
    } else if (skills.length > 0) {
      isTechAssessed = true;
      techEvidence = skills.length;
      // Convert 1-5 proficiency scale to 0-100 base
      const avgProf = skills.reduce((sum, s) => sum + s.proficiency, 0) / skills.length;
      techScore = Math.round((avgProf / 5) * 85); // self-declared capped at 85 until validated by quiz
      techDetails = `${skills.length} self-declared technical skills logged (Avg proficiency: ${avgProf.toFixed(1)}/5).`;
    }

    // --- Category 2: Problem Solving & DSA (Weight 15%) ---
    let dsaScore = 0;
    let isDsaAssessed = false;
    let dsaEvidence = 0;
    let dsaDetails = 'No DSA assessments or practice problems completed yet.';

    const dsaAssessments = assessments.filter((a) => a.category === 'dsa');
    const dsaSkills = skills.filter((s) => s.skillName.toLowerCase().includes('dsa') || s.skillName.toLowerCase().includes('algorithm'));

    if (dsaAssessments.length > 0) {
      isDsaAssessed = true;
      dsaEvidence = dsaAssessments.length;
      dsaScore = Math.round(dsaAssessments.reduce((sum, a) => sum + a.score, 0) / dsaAssessments.length);
      dsaDetails = `${dsaAssessments.length} DSA assessments recorded (Avg: ${dsaScore}%).`;
    } else if (dsaSkills.length > 0) {
      isDsaAssessed = true;
      dsaEvidence = dsaSkills.length;
      dsaScore = Math.round((dsaSkills[0].proficiency / 5) * 80);
      dsaDetails = `DSA proficiency declared at Level ${dsaSkills[0].proficiency}/5.`;
    }

    // --- Category 3: Project Quality & Depth (Weight 20%) ---
    let projectScore = 0;
    let isProjectAssessed = false;
    let projectEvidence = 0;
    let projectDetails = 'No project evaluations conducted yet.';

    if (projectEvals.length > 0) {
      isProjectAssessed = true;
      projectEvidence = projectEvals.length;
      projectScore = Math.round(projectEvals.reduce((sum, p) => sum + p.overallScore, 0) / projectEvals.length);
      projectDetails = `${projectEvals.length} project repository evaluations completed (Avg: ${projectScore}%).`;
    }

    // --- Category 4: Resume Quality (Weight 15%) ---
    let resumeScore = 0;
    let isResumeAssessed = false;
    let resumeEvidence = 0;
    let resumeDetails = 'No resume built or JD analysis conducted yet.';

    if (resumeAnalyses.length > 0) {
      isResumeAssessed = true;
      resumeEvidence = resumeAnalyses.length;
      resumeScore = Math.round(resumeAnalyses.reduce((sum, r) => sum + r.overallMatchScore, 0) / resumeAnalyses.length);
      resumeDetails = `${resumeAnalyses.length} resume & JD match scans completed (Latest score: ${resumeAnalyses[0].overallMatchScore}%).`;
    } else if (resumes.length > 0) {
      isResumeAssessed = true;
      resumeEvidence = resumes.length;
      resumeScore = 70; // baseline for having drafted a structured resume
      resumeDetails = 'Resume drafted. Run Resume & JD Analyzer to obtain a tailored match score.';
    }

    // --- Category 5: Aptitude & Communication (Weight 10%) ---
    let aptitudeScore = 0;
    let isAptitudeAssessed = false;
    let aptitudeEvidence = 0;
    let aptitudeDetails = 'No aptitude or behavioral assessments completed yet.';

    const softAssessments = assessments.filter((a) => a.category === 'soft_skills' || a.category === 'aptitude');
    const behavioralSessions = interviewSessions.filter((s) => s.interviewType === 'behavioral');

    if (softAssessments.length > 0 || behavioralSessions.length > 0) {
      isAptitudeAssessed = true;
      aptitudeEvidence = softAssessments.length + behavioralSessions.length;
      let total = 0;
      softAssessments.forEach((a) => (total += a.score));
      behavioralSessions.forEach((b) => (total += b.overallScore));
      aptitudeScore = Math.round(total / aptitudeEvidence);
      aptitudeDetails = `${aptitudeEvidence} communication/aptitude evaluations recorded (Avg: ${aptitudeScore}%).`;
    }

    // --- Category 6: Mock Interview Performance (Weight 15%) ---
    let interviewScore = 0;
    let isInterviewAssessed = false;
    let interviewEvidence = 0;
    let interviewDetails = 'No mock interview sessions completed yet.';

    if (interviewSessions.length > 0) {
      isInterviewAssessed = true;
      interviewEvidence = interviewSessions.length;
      interviewScore = Math.round(interviewSessions.reduce((sum, s) => sum + s.overallScore, 0) / interviewSessions.length);
      interviewDetails = `${interviewSessions.length} completed mock interview sessions (Avg: ${interviewScore}%).`;
    }

    const categories = {
      technicalSkills: { score: techScore, weight: 25, isAssessed: isTechAssessed, evidenceCount: techEvidence, details: techDetails },
      problemSolvingDSA: { score: dsaScore, weight: 15, isAssessed: isDsaAssessed, evidenceCount: dsaEvidence, details: dsaDetails },
      projectQuality: { score: projectScore, weight: 20, isAssessed: isProjectAssessed, evidenceCount: projectEvidence, details: projectDetails },
      resumeQuality: { score: resumeScore, weight: 15, isAssessed: isResumeAssessed, evidenceCount: resumeEvidence, details: resumeDetails },
      aptitudeCommunication: { score: aptitudeScore, weight: 10, isAssessed: isAptitudeAssessed, evidenceCount: aptitudeEvidence, details: aptitudeDetails },
      interviewPerformance: { score: interviewScore, weight: 15, isAssessed: isInterviewAssessed, evidenceCount: interviewEvidence, details: interviewDetails },
    };

    // Calculate normalized overall score using assessed categories only
    let activeAssessedWeight = 0;
    let weightedScoreSum = 0;
    let assessedCategoriesCount = 0;
    const keyMissingAreas: string[] = [];
    const recommendedActions: string[] = [];
    const evidenceSummary: string[] = [];

    Object.entries(categories).forEach(([key, cat]) => {
      if (cat.isAssessed) {
        assessedCategoriesCount++;
        activeAssessedWeight += cat.weight;
        weightedScoreSum += cat.score * (cat.weight / 100);
        evidenceSummary.push(cat.details);
      } else {
        const readableName = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
        keyMissingAreas.push(readableName);
        if (key === 'projectQuality') {
          recommendedActions.push('Evaluate at least one public project repository with the Project Evaluator.');
        } else if (key === 'interviewPerformance') {
          recommendedActions.push('Complete a full mock technical interview session.');
        } else if (key === 'resumeQuality') {
          recommendedActions.push('Run your resume through the Resume & Job Description Analyzer.');
        } else if (key === 'problemSolvingDSA') {
          recommendedActions.push('Take a quick DSA self-assessment to record problem solving baseline.');
        }
      }
    });

    let overallScore: number | null = null;
    let readinessLevel: 'Not Ready' | 'Developing' | 'Competitive' | 'Placement Ready' | 'Unassessed' = 'Unassessed';

    if (assessedCategoriesCount > 0 && activeAssessedWeight > 0) {
      // Normalize score so missing categories do not drag overall down to 0, but show genuine readiness
      const normalizedScore = Math.round((weightedScoreSum / (activeAssessedWeight / 100)));
      overallScore = normalizedScore;

      if (assessedCategoriesCount >= 4) {
        if (overallScore >= 80) readinessLevel = 'Placement Ready';
        else if (overallScore >= 65) readinessLevel = 'Competitive';
        else readinessLevel = 'Developing';
      } else {
        readinessLevel = 'Developing';
      }
    }

    const readinessDoc = await PlacementReadiness.findOneAndUpdate(
      { studentId: userId },
      {
        studentId: userId,
        overallScore,
        readinessLevel,
        categories,
        assessedCategoriesCount,
        totalCategoriesCount: 6,
        evidenceSummary,
        keyMissingAreas,
        recommendedActions,
        lastCalculatedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    return readinessDoc;
  }
}
