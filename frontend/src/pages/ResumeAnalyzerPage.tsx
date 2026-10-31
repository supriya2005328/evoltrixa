import React, { useState } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';
import {
  FileCheck2,
  Upload,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
  Info,
} from 'lucide-react';

export const ResumeAnalyzerPage: React.FC = () => {
  const [jobTitle, setJobTitle] = useState('Full-Stack Software Engineer');
  const [jobDescription, setJobDescription] = useState(
    'Seeking an Associate Software Engineer with strong proficiency in React, TypeScript, Node.js, Express, and MongoDB. Experience with REST API design, unit testing, and Git collaboration is essential.'
  );
  const [rawText, setRawText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!file && !rawText.trim()) {
      setError('Please upload a resume file (PDF/DOCX) or paste the raw resume text.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('targetJobTitle', jobTitle);
      formData.append('targetJobDescription', jobDescription);

      if (file) {
        formData.append('resumeFile', file);
      } else {
        formData.append('rawResumeText', rawText);
      }

      const res = await api.upload('/resume-analysis/upload', formData);
      setAnalysis(res.analysis);
    } catch (err: any) {
      setError(err.message || 'Resume analysis failed. Ensure valid text or PDF format.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Resume & JD Semantic Analyzer</h1>
            {analysis && <SourceIndicator source={analysis.source} />}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Compare your resume against exact job postings to inspect keyword coverage, project evidence, and formatting.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Inputs */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5">
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleAnalyze} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Target Job Title</label>
                <input
                  type="text"
                  required
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Target Job Description</label>
                <textarea
                  rows={4}
                  required
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste target job specifications here..."
                  className="w-full text-xs p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                />
              </div>

              {/* Upload Option 1: File Upload */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Upload Resume (PDF / DOCX)</label>
                <div className="border-2 border-dashed border-stone-300 rounded-lg p-4 text-center bg-stone-50/50 hover:bg-stone-50 transition-colors">
                  <Upload className="w-5 h-5 text-stone-400 mx-auto mb-1.5" />
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt"
                    onChange={handleFileChange}
                    className="text-xs text-stone-600 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                  />
                  {file && <p className="text-[11px] text-stone-600 font-medium mt-1">Selected: {file.name}</p>}
                </div>
              </div>

              {/* Upload Option 2: Direct Text Paste */}
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Or Paste Resume Text</label>
                <textarea
                  rows={4}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Alternatively paste raw resume text here..."
                  className="w-full text-xs p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                />
              </div>

              <Button type="submit" loading={loading} className="w-full mt-2">
                Scan Resume Match
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Panel: Analysis Results */}
        <div className="lg:col-span-7 space-y-5">
          {analysis ? (
            <Card className="p-6 space-y-6">
              {/* Overall Match Indicator */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-100">
                <div>
                  <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">Estimated Alignment</span>
                  <div className="text-3xl font-bold text-stone-900">{analysis.overallMatchScore}% Match</div>
                  <span className="text-xs text-stone-500">File: {analysis.fileName}</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center text-xs">
                  <div className="p-2.5 bg-stone-50 rounded border border-stone-200/60">
                    <span className="text-stone-400 text-[10px] block">KEYWORD OVERLAP</span>
                    <strong className="text-stone-900 text-sm">{analysis.keywordOverlapPercent}%</strong>
                  </div>
                  <div className="p-2.5 bg-stone-50 rounded border border-stone-200/60">
                    <span className="text-stone-400 text-[10px] block">SKILL COVERAGE</span>
                    <strong className="text-stone-900 text-sm">{analysis.skillCoveragePercent}%</strong>
                  </div>
                </div>
              </div>

              {/* Matched vs Missing Keywords */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-200/60 text-xs">
                  <span className="font-semibold text-emerald-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Matched Technical Keywords ({analysis.matchedSkills?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.matchedSkills?.map((s: string, idx: number) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-rose-50/50 border border-rose-200/60 text-xs">
                  <span className="font-semibold text-rose-900 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    Missing Key Terms ({analysis.missingKeywords?.length || 0})
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingKeywords?.map((s: string, idx: number) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[11px] font-medium">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Project & Education Alignment Notes */}
              <div className="space-y-3 text-xs">
                <div className="p-3 bg-stone-50 rounded border border-stone-200/60">
                  <span className="font-semibold text-stone-800 block mb-1">Project Evidence Alignment:</span>
                  <p className="text-stone-600 leading-relaxed">{analysis.projectAlignmentAnalysis}</p>
                </div>

                <div className="p-3 bg-stone-50 rounded border border-stone-200/60">
                  <span className="font-semibold text-stone-800 block mb-1">Education & Eligibility Alignment:</span>
                  <p className="text-stone-600 leading-relaxed">{analysis.educationAlignment}</p>
                </div>
              </div>

              {/* Formatting & Readability Suggestions */}
              <div>
                <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
                  Formatting & Readability Observations
                </span>
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {analysis.formattingFeedback?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actionable Suggestions */}
              <div>
                <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
                  Actionable Steps Before Submitting Application
                </span>
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {analysis.actionableSuggestions?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Mandated Disclaimer */}
              <div className="p-3 bg-stone-100 rounded text-[11px] text-stone-600 flex items-start gap-2">
                <Info className="w-4 h-4 shrink-0 text-stone-400 mt-0.5" />
                <span>{analysis.disclaimer}</span>
              </div>
            </Card>
          ) : (
            <Card className="p-10 text-center text-stone-500">
              <FileCheck2 className="w-8 h-8 text-stone-300 mx-auto mb-2" />
              <h3 className="text-sm font-semibold text-stone-800">No Scan Results Yet</h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1">
                Upload your resume document or paste text on the left, then click Scan Resume Match.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
