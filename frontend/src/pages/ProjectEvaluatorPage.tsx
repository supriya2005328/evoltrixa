import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  Code2,
  Github,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

export const ProjectEvaluatorPage: React.FC = () => {
  const [title, setTitle] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [technologies, setTechnologies] = useState('React, TypeScript, Node.js, Express, MongoDB');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [evaluation, setEvaluation] = useState<any>(null);
  const [evaluationsHistory, setEvaluationsHistory] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const res = await api.get('/projects/evaluations');
      setEvaluationsHistory(res.evaluations || []);
      if (res.evaluations?.length > 0 && !evaluation) {
        setEvaluation(res.evaluations[0]);
      }
    } catch (err) {
      console.error('Failed to load project evaluations', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title || !description) {
      setError('Please provide project title and description.');
      return;
    }

    setLoading(true);

    try {
      const res = await api.post('/projects/evaluate', {
        title,
        description,
        repoUrl: repoUrl.trim() || undefined,
        technologies: technologies.split(',').map((t) => t.trim()).filter(Boolean),
      });

      setEvaluation(res.evaluation);
      await fetchHistory();
    } catch (err: any) {
      setError(err.message || 'Project evaluation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <StepGuideBanner
        stepNumber={4}
        title="GitHub & Project Evaluator"
        guidance="Submit your public GitHub repository URL or project details to grade code architecture and tests before Step 05."
        prevStepLabel="Step 03: Roadmap"
        prevStepHref="/roadmap"
        nextStepLabel="Step 05: Resume & JD Scan"
        nextStepHref="/resume-builder"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Project & GitHub Rubric Evaluator</h1>
            {evaluation && <SourceIndicator source={evaluation.source} />}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Rubric-based assessment of documentation quality, architecture separation, testing evidence, and complexity.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Submit Repo / Project */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-stone-900 mb-1">Submit Project for Evaluation</h3>
            <p className="text-xs text-stone-500 mb-4">
              Enter public GitHub URL or describe manual architecture structure.
            </p>

            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleEvaluate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Project Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Distributed Task Orchestrator"
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Public GitHub Repository URL (Optional)
                </label>
                <div className="relative">
                  <Github className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/project"
                    className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded outline-none"
                  />
                </div>
                <span className="text-[10px] text-stone-400 mt-1 block">
                  SSRF protected. Only safe public repositories are evaluated.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Technologies Used (comma separated)
                </label>
                <input
                  type="text"
                  value={technologies}
                  onChange={(e) => setTechnologies(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Architecture & Features Description
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain the application flow, testing approach, data model, and key architectural choices..."
                  className="w-full text-xs p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                />
              </div>

              <Button type="submit" loading={loading} className="w-full mt-2">
                Run Rubric Evaluation
              </Button>
            </form>
          </Card>

          {/* Past Evaluations List */}
          {evaluationsHistory.length > 0 && (
            <Card className="p-4 space-y-2">
              <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">
                Recent Project Evaluations ({evaluationsHistory.length})
              </span>
              <div className="space-y-1.5">
                {evaluationsHistory.map((ev) => (
                  <button
                    key={ev._id}
                    type="button"
                    onClick={() => setEvaluation(ev)}
                    className={`w-full text-left p-2.5 rounded border transition-colors flex items-center justify-between text-xs ${
                      evaluation?._id === ev._id
                        ? 'border-indigo-600 bg-indigo-50/50 font-semibold text-indigo-900'
                        : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <span className="truncate">{ev.projectTitle}</span>
                    <Badge variant={ev.overallScore >= 75 ? 'success' : 'primary'} size="sm">
                      {ev.overallScore}%
                    </Badge>
                  </button>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right Panel: Rubric Score Results */}
        <div className="lg:col-span-7 space-y-5">
          {evaluation ? (
            <Card className="p-6 space-y-6">
              {/* Overall Score */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">{evaluation.projectTitle}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={evaluation.overallScore >= 75 ? 'success' : 'primary'}>
                      Overall Score: {evaluation.overallScore} / 100
                    </Badge>
                    {evaluation.repoUrl && (
                      <a
                        href={evaluation.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium"
                      >
                        <Github className="w-3.5 h-3.5" /> Repository
                      </a>
                    )}
                  </div>
                </div>

                <div className="text-right text-xs">
                  <span className="text-stone-400 text-[10px] block">VERIFICATION EVIDENCE</span>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-600">
                    <span className={evaluation.evidence?.hasReadme ? 'text-emerald-600 font-semibold' : 'text-stone-400'}>
                      ✓ README
                    </span>
                    <span className={evaluation.evidence?.hasTests ? 'text-emerald-600 font-semibold' : 'text-stone-400'}>
                      ✓ Tests
                    </span>
                    <span className={evaluation.evidence?.hasCiCd ? 'text-emerald-600 font-semibold' : 'text-stone-400'}>
                      ✓ CI/CD
                    </span>
                  </div>
                </div>
              </div>

              {/* Rubric Criteria Breakdown */}
              {evaluation.rubric && (
                <div>
                  <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-3">
                    Multi-Factor Rubric Scoring
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded bg-stone-50 border border-stone-200/60">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-stone-700">README & Documentation (20)</span>
                        <strong className="text-stone-900">{evaluation.rubric.readmeQuality}/20</strong>
                      </div>
                      <ProgressBar value={(evaluation.rubric.readmeQuality / 20) * 100} showPercent={false} color="indigo" />
                    </div>

                    <div className="p-3 rounded bg-stone-50 border border-stone-200/60">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-stone-700">Architecture Structure (20)</span>
                        <strong className="text-stone-900">{evaluation.rubric.architectureStructure}/20</strong>
                      </div>
                      <ProgressBar value={(evaluation.rubric.architectureStructure / 20) * 100} showPercent={false} color="indigo" />
                    </div>

                    <div className="p-3 rounded bg-stone-50 border border-stone-200/60">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-stone-700">Tech Stack Relevance (20)</span>
                        <strong className="text-stone-900">{evaluation.rubric.techStackRelevance}/20</strong>
                      </div>
                      <ProgressBar value={(evaluation.rubric.techStackRelevance / 20) * 100} showPercent={false} color="emerald" />
                    </div>

                    <div className="p-3 rounded bg-stone-50 border border-stone-200/60">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-stone-700">Automated Testing Evidence (15)</span>
                        <strong className="text-stone-900">{evaluation.rubric.testingEvidence}/15</strong>
                      </div>
                      <ProgressBar value={(evaluation.rubric.testingEvidence / 15) * 100} showPercent={false} color="amber" />
                    </div>

                    <div className="p-3 rounded bg-stone-50 border border-stone-200/60">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-stone-700">Documentation Clarity (15)</span>
                        <strong className="text-stone-900">{evaluation.rubric.documentationClarity}/15</strong>
                      </div>
                      <ProgressBar value={(evaluation.rubric.documentationClarity / 15) * 100} showPercent={false} color="indigo" />
                    </div>

                    <div className="p-3 rounded bg-stone-50 border border-stone-200/60">
                      <div className="flex justify-between font-medium mb-1">
                        <span className="text-stone-700">Engineering Complexity (10)</span>
                        <strong className="text-stone-900">{evaluation.rubric.complexityScore}/10</strong>
                      </div>
                      <ProgressBar value={(evaluation.rubric.complexityScore / 10) * 100} showPercent={false} color="indigo" />
                    </div>
                  </div>
                </div>
              )}

              {/* Strengths & Limitations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded bg-emerald-50/50 border border-emerald-200/60 text-xs">
                  <span className="font-semibold text-emerald-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Strengths
                  </span>
                  <ul className="space-y-1 text-emerald-800">
                    {evaluation.strengths?.map((s: string, idx: number) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded bg-rose-50/50 border border-rose-200/60 text-xs">
                  <span className="font-semibold text-rose-900 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" /> Observations & Gaps
                  </span>
                  <ul className="space-y-1 text-rose-800">
                    {evaluation.limitations?.map((l: string, idx: number) => (
                      <li key={idx}>• {l}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended Next Engineering Tasks */}
              <div>
                <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
                  Actionable Next Tasks
                </span>
                <div className="space-y-1.5 text-xs text-stone-700">
                  {evaluation.recommendedTasks?.map((task: string, i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{task}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-10 text-center text-stone-500">
              <Code2 className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-stone-800">No Project Evaluated Yet</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
                Submit your repository URL or architecture description on the left to review automated rubric scores.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
