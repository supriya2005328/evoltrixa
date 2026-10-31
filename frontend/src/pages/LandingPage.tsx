import React from 'react';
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
} from 'lucide-react';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';

export const LandingPage: React.FC = () => {
  const capabilities = [
    {
      icon: <Compass className="w-5 h-5 text-indigo-600" />,
      title: 'Career Role Discovery',
      description: 'Match your strengths, degree, and skills to realistic tech roles with transparent score breakdowns.',
    },
    {
      icon: <GitBranch className="w-5 h-5 text-indigo-600" />,
      title: 'Skill Gap Analyzer',
      description: 'Benchmark your current proficiency against industry placement requirements with severity categorizations.',
    },
    {
      icon: <Map className="w-5 h-5 text-indigo-600" />,
      title: 'Adaptive Career Roadmap',
      description: 'Phased milestones, time estimates, and realistic task pacing tailored to your declared daily study hours.',
    },
    {
      icon: <FileText className="w-5 h-5 text-indigo-600" />,
      title: 'Resume Engineering & ATS Scan',
      description: 'Document-grade resume editor with live preview, multi-template styling, and job description semantic matching.',
    },
    {
      icon: <Briefcase className="w-5 h-5 text-indigo-600" />,
      title: 'Opportunity Matching & Pipeline',
      description: 'Track campus placement drives, associate roles, and internship applications in a structured workflow.',
    },
    {
      icon: <Code2 className="w-5 h-5 text-indigo-600" />,
      title: 'GitHub & Project Evaluator',
      description: 'Transparent rubric grading for repository structure, testing evidence, README clarity, and complexity.',
    },
    {
      icon: <MessagesSquare className="w-5 h-5 text-indigo-600" />,
      title: 'Career Mock Interviews',
      description: 'Timed technical and STAR behavioral questions with feedback on relevance, correctness, and completeness.',
    },
    {
      icon: <Award className="w-5 h-5 text-indigo-600" />,
      title: 'Placement Readiness Indicator',
      description: 'Weighted multi-factor score synthesized from real evidence across assessments, code, and interviews.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#fcfbf9] text-stone-800">
      {/* Header */}
      <header className="border-b border-stone-200/80 bg-white/90 sticky top-0 z-20 backdrop-blur-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-sm">
              E
            </div>
            <span className="font-semibold text-stone-900 text-sm tracking-tight">Evoltrixa</span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-xs font-medium text-stone-600 hover:text-stone-900 px-3 py-1.5">
              Sign In
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 max-w-4xl mx-auto text-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 text-xs font-medium mb-6">
          <Shield className="w-3.5 h-3.5" />
          <span>Student Placement Readiness & Evolution Framework</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-stone-900 tracking-tight leading-tight sm:leading-tight mb-5">
          Evolve from academic foundations to industry placement readiness.
        </h1>

        <p className="text-sm sm:text-base text-stone-600 max-w-2xl mx-auto leading-relaxed mb-8">
          A personalized career development platform connecting career discovery, skill-gap analysis, adaptive roadmaps, resume engineering, project evaluation, mock interviews, and transparent readiness indicators.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/register">
            <Button size="lg" className="w-full sm:w-auto shadow-sm" icon={<ArrowRight className="w-4 h-4 ml-1" />}>
              Create Student Account
            </Button>
          </Link>
          <Link to="/login">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Explore Demo Dashboard
            </Button>
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-xs text-stone-500">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> 14 Connected Modules
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Evidence-Based Calculations
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Zero Fabricated Scores
          </span>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="py-12 px-4 sm:px-6 max-w-7xl mx-auto border-t border-stone-200/80">
        <div className="mb-10 text-center sm:text-left">
          <h2 className="text-lg font-bold text-stone-900 tracking-tight">Structured Career Modules</h2>
          <p className="text-xs text-stone-500 mt-1">Every module shares your profile, verified competencies, and project progress.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {capabilities.map((item, idx) => (
            <Card key={idx} className="flex flex-col justify-between">
              <div>
                <div className="w-8 h-8 rounded-md bg-stone-50 border border-stone-200 flex items-center justify-center mb-3">
                  {item.icon}
                </div>
                <h3 className="text-sm font-semibold text-stone-900 mb-1.5">{item.title}</h3>
                <p className="text-xs text-stone-600 leading-relaxed">{item.description}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200/80 py-8 px-4 sm:px-6 mt-16 bg-white text-xs text-stone-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
              E
            </div>
            <span className="font-semibold text-stone-800">Evoltrixa</span>
            <span className="text-stone-400">© 2026 Evoltrixa Framework</span>
          </div>
          <div className="flex items-center gap-4 text-stone-500">
            <span>Engineering Architecture</span>
            <span>Privacy Focused</span>
            <span>Documented Rubrics</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
