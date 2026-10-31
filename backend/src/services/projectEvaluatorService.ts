import { Types } from 'mongoose';
import { ProjectEvaluation, IRubricScore } from '../models/ProjectEvaluation.js';
import { Project } from '../models/Project.js';
import { StudentProfile } from '../models/StudentProfile.js';
import { isSafePublicUrl } from '../middleware/ssrfProtection.js';
import { AIService } from './aiService.js';
import { env } from '../config/env.js';

export class ProjectEvaluatorService {
  public static async evaluateProject(
    userId: Types.ObjectId | string,
    params: {
      repoUrl?: string;
      title: string;
      description: string;
      technologies: string[];
      projectId?: string;
    }
  ) {
    const profile = await StudentProfile.findOne({ userId });
    const targetRole = profile?.targetRoleTitle || 'Software Engineer';

    let hasReadme = false;
    let hasTests = false;
    let hasLicense = false;
    let hasCiCd = false;
    let detectedTech: string[] = [...params.technologies];
    let readmeContent = '';

    // If repoUrl is provided, validate with SSRF protection
    if (params.repoUrl) {
      const urlCheck = isSafePublicUrl(params.repoUrl);
      if (!urlCheck.safe) {
        throw new Error(`Invalid or restricted repository URL: ${urlCheck.reason}`);
      }

      // If it is a public github.com URL, attempt to query public API
      if (urlCheck.url?.hostname === 'github.com' || urlCheck.url?.hostname === 'www.github.com') {
        const parts = urlCheck.url.pathname.replace(/^\//, '').split('/');
        if (parts.length >= 2) {
          const owner = parts[0];
          const repo = parts[1].replace(/\.git$/, '');

          try {
            const headers: Record<string, string> = {
              'User-Agent': 'Evoltrixa-Project-Evaluator',
              Accept: 'application/vnd.github.v3+json',
            };
            if (env.GITHUB_TOKEN) {
              headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
            }

            const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
            if (repoRes.ok) {
              const repoData: any = await repoRes.json();
              if (repoData.license) hasLicense = true;
              if (repoData.language && !detectedTech.includes(repoData.language)) {
                detectedTech.push(repoData.language);
              }
            }

            // Check README
            const readmeRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers });
            if (readmeRes.ok) {
              const readmeData: any = await readmeRes.json();
              hasReadme = true;
              if (readmeData.content) {
                readmeContent = Buffer.from(readmeData.content, 'base64').toString('utf-8');
              }
            }

            // Check contents to detect tests and CI/CD
            const contentsRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents`, { headers });
            if (contentsRes.ok) {
              const contents: any = await contentsRes.json();
              if (Array.isArray(contents)) {
                for (const item of contents) {
                  const name = item.name.toLowerCase();
                  if (name.includes('test') || name.includes('spec') || name === '__tests__') {
                    hasTests = true;
                  }
                  if (name === '.github' || name === '.travis.yml' || name === 'jenkinsfile') {
                    hasCiCd = true;
                  }
                }
              }
            }
          } catch (e: any) {
            console.warn('[ProjectEvaluator] GitHub API lookup skipped:', e.message);
          }
        }
      }
    }

    // If manual description provided testing/readme cues
    const descLower = (params.description + ' ' + readmeContent).toLowerCase();
    if (!hasTests && (descLower.includes('vitest') || descLower.includes('jest') || descLower.includes('test') || descLower.includes('unit test'))) {
      hasTests = true;
    }
    if (!hasReadme && (params.description.length > 100 || params.repoUrl)) {
      hasReadme = true;
    }

    // Deterministic Rubric Scoring:
    // readmeQuality: 0 - 20
    let readmeScore = hasReadme ? 14 : 5;
    if (readmeContent.length > 500) readmeScore += 4;
    if (descLower.includes('installation') || descLower.includes('getting started')) readmeScore += 2;

    // architectureStructure: 0 - 20
    let architectureScore = 14;
    if (detectedTech.length >= 3) architectureScore += 4;
    if (descLower.includes('api') || descLower.includes('controller') || descLower.includes('service')) architectureScore += 2;

    // techStackRelevance: 0 - 20
    let techRelevanceScore = 15;
    if (detectedTech.some((t) => ['react', 'node', 'express', 'typescript', 'python', 'mongodb', 'postgresql', 'docker'].includes(t.toLowerCase()))) {
      techRelevanceScore += 5;
    }

    // testingEvidence: 0 - 15
    const testingScore = hasTests ? 13 : 4;

    // documentationClarity: 0 - 15
    let documentationScore = 10;
    if (hasLicense) documentationScore += 2;
    if (hasReadme) documentationScore += 3;

    // complexityScore: 0 - 10
    let complexityScore = 7;
    if (hasCiCd) complexityScore += 2;
    if (detectedTech.length >= 4) complexityScore += 1;

    const rubric: IRubricScore = {
      readmeQuality: Math.min(20, readmeScore),
      architectureStructure: Math.min(20, architectureScore),
      techStackRelevance: Math.min(20, techRelevanceScore),
      testingEvidence: Math.min(15, testingScore),
      documentationClarity: Math.min(15, documentationScore),
      complexityScore: Math.min(10, complexityScore),
    };

    const overallScore = Math.min(
      100,
      rubric.readmeQuality +
        rubric.architectureStructure +
        rubric.techStackRelevance +
        rubric.testingEvidence +
        rubric.documentationClarity +
        rubric.complexityScore
    );

    const strengths: string[] = [];
    const limitations: string[] = [];
    const suggestedImprovements: string[] = [];
    const recommendedTasks: string[] = [];

    if (hasReadme) {
      strengths.push('Documentation presents clear setup requirements and project summary.');
    } else {
      limitations.push('Missing comprehensive README documentation explaining installation and architectural flow.');
      suggestedImprovements.push('Add a structured README with architecture diagram, local setup instructions, and API endpoints.');
      recommendedTasks.push('Draft a production-grade README.md with clear badges and environment setup.');
    }

    if (hasTests) {
      strengths.push('Automated testing evidence detected, elevating production confidence.');
    } else {
      limitations.push('Limited or absent automated testing suites (unit or integration tests).');
      suggestedImprovements.push('Introduce unit tests using Vitest or Jest for critical business logic.');
      recommendedTasks.push('Write at least 5 unit tests verifying data validation and API response handlers.');
    }

    if (hasCiCd) {
      strengths.push('Continuous integration workflows configured for automated builds.');
    } else {
      suggestedImprovements.push('Configure GitHub Actions workflow to run linting and tests on every pull request.');
      recommendedTasks.push('Create a .github/workflows/ci.yml file to automate verification.');
    }

    strengths.push(`Modern technology stack (${detectedTech.slice(0, 4).join(', ')}) aligned with ${targetRole} market expectations.`);
    recommendedTasks.push('Deploy a live demonstration link with public read-only preview.');

    const fallbackData = {
      overallScore,
      rubric,
      strengths,
      limitations,
      suggestedImprovements,
      recommendedTasks,
    };

    let result = fallbackData;
    let source: 'ai' | 'deterministic_engine' = 'deterministic_engine';

    if (AIService.isAIConfigured()) {
      const prompt = `Evaluate this student project for placement readiness into a ${targetRole} role.
Project Title: ${params.title}
Technologies: ${detectedTech.join(', ')}
Description: ${params.description}
Readme Preview: ${readmeContent.slice(0, 1000)}
Observed evidence: hasReadme=${hasReadme}, hasTests=${hasTests}, hasLicense=${hasLicense}, hasCiCd=${hasCiCd}

Return JSON with:
{
  "overallScore": number (0-100),
  "rubric": {
    "readmeQuality": number (0-20),
    "architectureStructure": number (0-20),
    "techStackRelevance": number (0-20),
    "testingEvidence": number (0-15),
    "documentationClarity": number (0-15),
    "complexityScore": number (0-10)
  },
  "strengths": string[],
  "limitations": string[],
  "suggestedImprovements": string[],
  "recommendedTasks": string[]
}`;

      const aiRes = await AIService.generateJSON(
        prompt,
        'You are an engineering leader evaluating candidate GitHub projects against industry hiring rubrics.',
        () => fallbackData
      );
      result = aiRes.data;
      source = aiRes.source;
    }

    const evaluation = await ProjectEvaluation.create({
      studentId: userId,
      projectId: params.projectId || null,
      projectTitle: params.title,
      repoUrl: params.repoUrl || '',
      overallScore: result.overallScore,
      rubric: result.rubric,
      evidence: {
        hasReadme,
        hasTests,
        hasLicense,
        hasCiCd,
        detectedTech,
      },
      strengths: result.strengths,
      limitations: result.limitations,
      suggestedImprovements: result.suggestedImprovements,
      recommendedTasks: result.recommendedTasks,
      source,
    });

    return evaluation;
  }
}
