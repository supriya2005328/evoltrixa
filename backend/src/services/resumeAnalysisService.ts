import { Types } from 'mongoose';
import pdfParse from 'pdf-parse';
import { ResumeAnalysis } from '../models/ResumeAnalysis.js';
import { AIService } from './aiService.js';

export class ResumeAnalysisService {
  public static async parsePdfBuffer(buffer: Buffer): Promise<string> {
    try {
      const data = await pdfParse(buffer);
      return data.text || '';
    } catch (err: any) {
      console.warn('PDF parsing error:', err.message);
      // Fallback: extract ascii readable strings
      return buffer.toString('utf-8').replace(/[^\x20-\x7E\n\r\t]/g, ' ');
    }
  }

  public static async analyzeResume(
    userId: Types.ObjectId | string,
    fileName: string,
    resumeText: string,
    jobTitle: string,
    jobDescription: string
  ) {
    const resumeLower = resumeText.toLowerCase();
    const jdLower = jobDescription.toLowerCase();

    // Deterministic keyword and skill extraction
    const commonTechTerms = [
      'react', 'typescript', 'javascript', 'node.js', 'nodejs', 'express', 'mongodb', 'sql', 'postgresql',
      'python', 'java', 'c++', 'c#', 'aws', 'docker', 'kubernetes', 'git', 'github', 'rest', 'graphql',
      'ci/cd', 'tailwind', 'redux', 'next.js', 'nextjs', 'html', 'css', 'linux', 'agile', 'scrum',
      'vitest', 'jest', 'testing', 'cypress', 'playwright', 'microservices', 'redis', 'kafka',
      'dsa', 'data structures', 'algorithms', 'oop', 'nosql', 'system design', 'api', 'fastapi', 'django'
    ];

    const jdKeywords = new Set<string>();
    commonTechTerms.forEach((term) => {
      const regex = new RegExp(`\\b${term.replace('.', '\\.')}\\b`, 'i');
      if (regex.test(jdLower)) {
        jdKeywords.add(term);
      }
    });

    // Also extract important terms from the job title
    jobTitle.toLowerCase().split(/\s+/).forEach((w) => {
      if (w.length > 2 && !['and', 'for', 'the', 'with', 'engineer', 'developer'].includes(w)) {
        jdKeywords.add(w);
      }
    });

    const matchedSkills: string[] = [];
    const missingKeywords: string[] = [];

    jdKeywords.forEach((keyword) => {
      const regex = new RegExp(`\\b${keyword.replace('.', '\\.')}\\b`, 'i');
      if (regex.test(resumeLower)) {
        matchedSkills.push(keyword);
      } else {
        missingKeywords.push(keyword);
      }
    });

    const totalJdKeywords = jdKeywords.size;
    const keywordOverlapPercent = totalJdKeywords > 0 ? Math.round((matchedSkills.length / totalJdKeywords) * 100) : 75;
    const skillCoveragePercent = Math.min(100, Math.round(keywordOverlapPercent * 1.05));

    // Formatting & Readability checks
    const formattingFeedback: string[] = [];
    const hasQuantifiableMetrics = /\b\d+(%|\+|x|k|ms|s|users|requests)?\b/i.test(resumeText);
    const hasActionVerbs = /\b(built|developed|engineered|designed|implemented|optimized|created|led|reduced|increased)\b/i.test(resumeLower);
    const hasEducationSection = /\b(education|bachelor|b\.tech|b\.e|degree|university|college|gpa|cgpa)\b/i.test(resumeLower);
    const hasProjectsSection = /\b(project|projects|github|capstone|demo)\b/i.test(resumeLower);

    if (!hasQuantifiableMetrics) {
      formattingFeedback.push('Add measurable metrics to bullet points (e.g., "improved load time by 35%", "handled 1,000+ daily events").');
    }
    if (!hasActionVerbs) {
      formattingFeedback.push('Begin bullet points with decisive action verbs (e.g., "Architected", "Engineered", "Optimized").');
    }
    if (!hasProjectsSection) {
      formattingFeedback.push('Ensure a dedicated Projects section is clearly marked with technology tags and repository/demo links.');
    }
    if (formattingFeedback.length === 0) {
      formattingFeedback.push('Strong structural formatting: clear section headers, action verbs, and technical keywords detected.');
    }

    // Actionable suggestions
    const actionableSuggestions: string[] = [];
    if (missingKeywords.length > 0) {
      actionableSuggestions.push(`Incorporate high-priority missing keywords: ${missingKeywords.slice(0, 5).join(', ')}.`);
    }
    actionableSuggestions.push('Align your summary section to directly emphasize requirements mentioned in the job description.');
    actionableSuggestions.push('Ensure technical skills are grouped logically (e.g., Languages, Frameworks, Developer Tools, Databases).');

    // Overall match score (Keyword overlap 60%, formatting/readability 40%)
    let formattingScore = 60;
    if (hasQuantifiableMetrics) formattingScore += 15;
    if (hasActionVerbs) formattingScore += 15;
    if (hasEducationSection) formattingScore += 5;
    if (hasProjectsSection) formattingScore += 5;

    const overallMatchScore = Math.min(100, Math.max(15, Math.round(keywordOverlapPercent * 0.6 + formattingScore * 0.4)));

    // Project and Education alignment notes
    const projectAlignmentAnalysis = hasProjectsSection
      ? 'Relevant project evidence detected. Ensure projects highlight technical stack keywords matching the target job description.'
      : 'No prominent projects section detected. Recruiter reviews heavily weigh tangible project demonstrations.';

    const educationAlignment = hasEducationSection
      ? 'Education credentials clearly identified and match typical university placement prerequisites.'
      : 'Degree and graduation timeline not clearly discernible. Explicitly state degree, major, and graduation year.';

    // Deterministic base result
    const fallbackData = {
      overallMatchScore,
      keywordOverlapPercent,
      skillCoveragePercent,
      matchedSkills,
      missingKeywords,
      projectAlignmentAnalysis,
      educationAlignment,
      formattingFeedback,
      actionableSuggestions,
    };

    let result = fallbackData;
    let source: 'ai' | 'deterministic_engine' = 'deterministic_engine';

    if (AIService.isAIConfigured()) {
      const prompt = `Analyze this resume against the job description.
Job Title: ${jobTitle}
Job Description:
${jobDescription.slice(0, 1500)}

Resume Text:
${resumeText.slice(0, 3000)}

Provide JSON format with:
{
  "overallMatchScore": number (0-100),
  "keywordOverlapPercent": number (0-100),
  "skillCoveragePercent": number (0-100),
  "matchedSkills": string[],
  "missingKeywords": string[],
  "projectAlignmentAnalysis": string,
  "educationAlignment": string,
  "formattingFeedback": string[],
  "actionableSuggestions": string[]
}`;

      const aiRes = await AIService.generateJSON(
        prompt,
        'You are a senior technical hiring manager analyzing resumes for accuracy, clarity, and job fit.',
        () => fallbackData
      );

      result = aiRes.data;
      source = aiRes.source;
    }

    const savedAnalysis = await ResumeAnalysis.create({
      studentId: userId,
      fileName,
      targetJobTitle: jobTitle,
      targetJobDescription: jobDescription,
      overallMatchScore: result.overallMatchScore,
      keywordOverlapPercent: result.keywordOverlapPercent,
      skillCoveragePercent: result.skillCoveragePercent,
      matchedSkills: result.matchedSkills,
      missingKeywords: result.missingKeywords,
      projectAlignmentAnalysis: result.projectAlignmentAnalysis,
      educationAlignment: result.educationAlignment,
      formattingFeedback: result.formattingFeedback,
      actionableSuggestions: result.actionableSuggestions,
      source,
    });

    return savedAnalysis;
  }
}
