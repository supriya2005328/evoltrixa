import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Compass,
  GitBranch,
  Map,
  FileText,
  Briefcase,
  Code2,
  MessagesSquare,
  Award,
  ArrowRight,
  CheckCircle2,
  Shield,
  Layers,
  Sparkles,
  TrendingUp,
  Cpu,
  Target,
  BarChart3,
  Terminal,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';

export const LandingPage: React.FC = () => {
  const [activePreviewTab, setActivePreviewTab] = useState<'readiness' | 'roadmap' | 'resume' | 'interview'>('readiness');

  const capabilities = [
    {
      icon: <Compass className="w-5 h-5 text-indigo-600" />,
      title: 'Career Role Discovery',
      badge: 'Module 1',
      description: 'Match your strengths, degree, and skills to realistic tech roles with transparent score breakdowns.',
    },
    {
      icon: <GitBranch className="w-5 h-5 text-indigo-600" />,
      title: 'Skill Gap Analyzer',
      badge: 'Module 2',
      description: 'Benchmark your current proficiency against industry placement requirements with severity categorizations.',
    },
    {
      icon: <Map className="w-5 h-5 text-indigo-600" />,
      title: 'Adaptive Career Roadmap',
      badge: 'Module 3',
      description: 'Phased milestones, time estimates, and realistic task pacing tailored to your declared daily study hours.',
    },
    {
      icon: <FileText className="w-5 h-5 text-indigo-600" />,
      title: 'Resume Engineering & ATS Scan',
      badge: 'Module 4 & 5',
      description: 'Document-grade resume editor with live preview, multi-template styling, and job description semantic matching.',
    },
    {
      icon: <Briefcase className="w-5 h-5 text-indigo-600" />,
      title: 'Opportunity Matching & Pipeline',
      badge: 'Module 6',
      description: 'Track campus placement drives, associate roles, and internship applications in a structured workflow.',
    },
    {
      icon: <Code2 className="w-5 h-5 text-indigo-600" />,
      title: 'GitHub & Project Evaluator',
      badge: 'Module 7',
      description: 'Transparent rubric grading for repository structure, testing evidence, README clarity, and complexity.',
    },
    {
      icon: <MessagesSquare className="w-5 h-5 text-indigo-600" />,
      title: 'Career Mock Interviews',
      badge: 'Module 8',
      description: 'Timed technical and STAR behavioral questions with feedback on relevance, correctness, and completeness.',
    },
    {
      icon: <Award className="w-5 h-5 text-indigo-600" />,
      title: 'Placement Readiness Indicator',
      badge: 'Module 10',
      description: 'Weighted multi-factor score synthesized from real evidence across assessments, code, and interviews.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sleek Frosted Header */}
      <header className="border-b border-slate-200/80 glass-nav sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              E
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-900 text-base tracking-tight leading-none group-hover:text-indigo-600 transition-colors">
                Evoltrixa
              </span>
              <span className="text-[10px] text-slate-500 font-medium leading-none mt-1">
                Placement Framework
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-600 hover:text-indigo-600 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link to="/register">
              <Button
                variant="gradient"
                size="sm"
                className="shadow-sm hover:shadow-indigo-500/20 hover:shadow-md"
              >
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Ambient Glow */}
      <section className="relative pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6 max-w-6xl mx-auto text-center overflow-hidden">
        {/* Ambient Top Mesh Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-gradient-to-tr from-indigo-200/30 via-violet-200/20 to-emerald-200/20 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50/90 border border-indigo-200/80 text-indigo-700 text-xs font-semibold mb-6 shadow-xs">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-600" />
          </span>
          <span>Student Placement Readiness & Evolution Framework</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight sm:leading-tight md:leading-tight mb-6">
          Evolve from academic foundations to industry placement readiness.
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed mb-10">
          A personalized career architecture platform connecting career discovery, skill-gap analysis, adaptive roadmaps, resume engineering, project evaluation, mock interviews, and transparent readiness indicators.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
          <Link to="/register" className="w-full sm:w-auto">
            <Button
              variant="gradient"
              size="lg"
              className="w-full sm:w-auto shadow-md shadow-indigo-500/25 gap-2 font-semibold"
              icon={<ArrowRight className="w-4 h-4 ml-1" />}
            >
              Begin Career Evolution
            </Button>
          </Link>
          <Link to="/login" className="w-full sm:w-auto">
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto font-semibold border-slate-300"
            >
              Explore Demo Dashboard
            </Button>
          </Link>
        </div>

        {/* Proof Badges Bar */}
        <div className="pt-4 border-t border-slate-200/60 max-w-4xl mx-auto flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-slate-200/80 shadow-xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>14 Connected Modules</span>
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-slate-200/80 shadow-xs">
            <Cpu className="w-4 h-4 text-indigo-600" />
            <span>Evidence-Based Calculations</span>
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-slate-200/80 shadow-xs">
            <Shield className="w-4 h-4 text-emerald-600" />
            <span>Zero Fabricated Scores</span>
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white border border-slate-200/80 shadow-xs">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Dual-Engine AI &amp; Deterministic</span>
          </span>
        </div>
      </section>

      {/* Interactive Live Product Showcase Preview */}
      <section className="px-4 sm:px-6 max-w-6xl mx-auto mb-24">
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-200/50 overflow-hidden">
          {/* Mock Window Header */}
          <div className="px-4 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-400" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-medium text-slate-400 hidden sm:inline">
                Evoltrixa Intelligent Student Workspace
              </span>
            </div>

            {/* Interactive Tabs */}
            <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg text-xs font-semibold">
              <button
                onClick={() => setActivePreviewTab('readiness')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activePreviewTab === 'readiness'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Readiness Score
              </button>
              <button
                onClick={() => setActivePreviewTab('roadmap')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activePreviewTab === 'roadmap'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Adaptive Roadmap
              </button>
              <button
                onClick={() => setActivePreviewTab('resume')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activePreviewTab === 'resume'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Resume ATS Scan
              </button>
              <button
                onClick={() => setActivePreviewTab('interview')}
                className={`px-3 py-1 rounded-md transition-all ${
                  activePreviewTab === 'interview'
                    ? 'bg-white text-indigo-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mock Interview
              </button>
            </div>
          </div>

          {/* Interactive Preview Body */}
          <div className="p-6 sm:p-8 bg-gradient-to-b from-white to-slate-50/50">
            {activePreviewTab === 'readiness' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="md:col-span-1 p-6 rounded-xl bg-gradient-to-br from-indigo-50 to-violet-50/60 border border-indigo-100 text-center">
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">
                    Placement Readiness Score
                  </span>
                  <div className="my-3 text-5xl font-black text-indigo-900">
                    84<span className="text-xl font-medium text-indigo-400">/100</span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Placement Ready
                  </span>
                  <p className="text-[11px] text-slate-500 mt-3">
                    Top 12th percentile among 2026 CS undergraduates.
                  </p>
                </div>

                <div className="md:col-span-2 space-y-3.5">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Evidence Category Breakdown (Weighted Formula)
                  </h4>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Verified Technical Skills (30% weight)</span>
                      <span className="text-indigo-600">88%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full w-[88%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>GitHub &amp; Project Evaluation (25% weight)</span>
                      <span className="text-indigo-600">82%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full w-[82%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>Mock Interview Rubric Performance (20% weight)</span>
                      <span className="text-indigo-600">80%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full w-[80%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                      <span>ATS Resume Keyword Alignment (15% weight)</span>
                      <span className="text-indigo-600">85%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full w-[85%]" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === 'roadmap' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Target Role: Full Stack Software Engineer
                    </h3>
                    <p className="text-xs text-slate-500">
                      Estimated Duration: 12 Weeks • 4 Hours / Day Commitment
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    Phase 2 of 4 Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-lg bg-emerald-50/60 border border-emerald-200/80">
                    <span className="text-[10px] font-bold text-emerald-700 uppercase">Phase 1 • Completed</span>
                    <h4 className="text-xs font-bold text-slate-800 mt-1">Core Architecture &amp; TypeScript</h4>
                    <p className="text-[11px] text-slate-500 mt-1">6 tasks completed • Verified</p>
                  </div>
                  <div className="p-4 rounded-lg bg-indigo-50 border-2 border-indigo-500 shadow-xs">
                    <span className="text-[10px] font-bold text-indigo-700 uppercase">Phase 2 • In Progress</span>
                    <h4 className="text-xs font-bold text-slate-900 mt-1">Production APIs &amp; MongoDB</h4>
                    <p className="text-[11px] text-slate-600 mt-1">3 of 5 tasks completed</p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Phase 3 • Up Next</span>
                    <h4 className="text-xs font-bold text-slate-700 mt-1">Docker, CI/CD &amp; Cloud Deployment</h4>
                    <p className="text-[11px] text-slate-400 mt-1">Scheduled for next week</p>
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === 'resume' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                    Live JD Semantic Matcher
                  </span>
                  <div className="mt-3 flex items-center justify-between p-3 rounded-lg bg-white border border-slate-200">
                    <div>
                      <span className="text-xs font-semibold text-slate-800">Keyword Overlap Score</span>
                      <p className="text-[11px] text-slate-500">Targeting Associate Engineer Role</p>
                    </div>
                    <span className="text-2xl font-black text-indigo-600">82%</span>
                  </div>
                  <div className="mt-3 text-xs space-y-1.5">
                    <div className="text-emerald-700 font-medium">✓ Found: React, TypeScript, Node.js, REST, Express</div>
                    <div className="text-amber-700 font-medium">⚠ Recommended to add: Docker, Unit Testing, CI/CD</div>
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100">
                  <span className="text-xs font-bold text-indigo-700 uppercase tracking-wide">
                    AI Bullet Refinement Example
                  </span>
                  <div className="mt-3 p-3 rounded-lg bg-rose-50/60 border border-rose-200 text-xs text-rose-800">
                    <span className="font-bold text-[10px] uppercase text-rose-600 block mb-1">Before (Weak)</span>
                    "Worked on a student project using Node and React to make an app."
                  </div>
                  <div className="mt-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                    <span className="font-bold text-[10px] uppercase text-emerald-700 block mb-1">After (Evoltrixa Refined)</span>
                    "Architected a full-stack career platform utilizing TypeScript, Express, and React, achieving 99.2% rubric pass rates."
                  </div>
                </div>
              </div>
            )}

            {activePreviewTab === 'interview' && (
              <div className="p-4 sm:p-6 rounded-xl bg-slate-900 text-white font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400 pb-3 border-b border-slate-800">
                  <span className="flex items-center gap-2 text-indigo-400 font-semibold">
                    <Terminal className="w-4 h-4" /> Mock Technical Interview: Full Stack Question 2/5
                  </span>
                  <span className="text-emerald-400">● Live Audio Transcriber Ready</span>
                </div>
                <div className="my-4 text-sm text-slate-200 font-sans">
                  "Explain how database indexing in MongoDB improves read query performance, and what are the trade-offs on write operations?"
                </div>
                <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 font-sans text-xs">
                  <span className="text-indigo-400 font-bold block mb-1">Rubric Grading Breakdown:</span>
                  <div className="grid grid-cols-3 gap-2 mt-2 text-center">
                    <div className="p-2 bg-slate-900/60 rounded">Relevance: <span className="text-emerald-400 font-bold">95%</span></div>
                    <div className="p-2 bg-slate-900/60 rounded">Correctness: <span className="text-emerald-400 font-bold">90%</span></div>
                    <div className="p-2 bg-slate-900/60 rounded">Completeness: <span className="text-indigo-400 font-bold">88%</span></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Structured Career Modules Grid */}
      <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-200/80">
        <div className="mb-12 text-center max-w-2xl mx-auto">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
            Full-Stack Architecture
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
            Structured Career Modules
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Every module directly syncs with your unified profile, verified competencies, and real evidence.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {capabilities.map((item, idx) => (
            <Card
              key={idx}
              hoverable
              className="flex flex-col justify-between group border-slate-200/80 hover:border-indigo-300 transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-200 shadow-xs">
                    {item.icon}
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                    {item.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1.5 group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                <span>Explore Capability</span>
                <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Step-by-Step Evolution Process */}
      <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="rounded-2xl p-8 sm:p-12 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 text-white shadow-xl">
          <div className="max-w-xl">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Action-Oriented Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 mb-4">
              From First Year to Industry Placement
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed mb-8">
              Evoltrixa replaces scattered tutorials with a deterministic placement readiness pipeline that college placement cells and engineering students can trust.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-indigo-800/80">
            <div>
              <div className="text-indigo-400 font-black text-xl mb-1">01</div>
              <h4 className="font-bold text-sm text-white mb-1">Diagnostic Profiling</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Map current skills against target roles to identify critical missing competencies.
              </p>
            </div>
            <div>
              <div className="text-indigo-400 font-black text-xl mb-1">02</div>
              <h4 className="font-bold text-sm text-white mb-1">Structured Execution</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Follow phased roadmaps and weekly schedules capped to your realistic study hours.
              </p>
            </div>
            <div>
              <div className="text-indigo-400 font-black text-xl mb-1">03</div>
              <h4 className="font-bold text-sm text-white mb-1">Verified Placement Score</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Validate through GitHub code rubrics, mock interviews, and skill verification tests.
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-indigo-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-400">
              Ready to verify your readiness? Create your profile in under 2 minutes.
            </span>
            <Link to="/register">
              <Button
                variant="gradient"
                size="md"
                className="w-full sm:w-auto font-semibold"
                icon={<ArrowRight className="w-4 h-4 ml-1" />}
              >
                Create Student Profile
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 py-10 px-4 sm:px-6 bg-white text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-xs">
              E
            </div>
            <span className="font-bold text-slate-800 text-sm">Evoltrixa</span>
            <span className="text-slate-400">© 2026 Student Career Evolution Framework</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-slate-500 font-medium">
            <span className="hover:text-indigo-600 cursor-pointer">Engineering Architecture</span>
            <span className="hover:text-indigo-600 cursor-pointer">Deterministic Rubrics</span>
            <span className="hover:text-indigo-600 cursor-pointer">Zero Fabricated Scores</span>
            <span className="hover:text-indigo-600 cursor-pointer">Privacy &amp; SSRF Protected</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
