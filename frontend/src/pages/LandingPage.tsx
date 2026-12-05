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
  Sparkles,
  Cpu,
  ChevronRight,
  Layers,
  CalendarDays,
  BookOpenCheck,
  GraduationCap,
  TrendingUp,
  FileCheck2,
  Clock,
  Play,
  Target,
  SlidersHorizontal,
} from 'lucide-react';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { CircularProgress } from '../components/ui/CircularProgress.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { PlacementOrbitVisual } from '../components/ui/PlacementOrbitVisual.js';

type ModuleCategory = 'all' | 'foundation' | 'planning' | 'evidence' | 'career';

const ROLE_BLUEPRINTS: Record<
  string,
  { label: string; tag: string; skills: { name: string; hours: number }[] }
> = {
  fullstack: {
    label: 'Full-Stack Developer',
    tag: 'High Demand',
    skills: [
      { name: 'React', hours: 14 },
      { name: 'TypeScript', hours: 10 },
      { name: 'Node.js & Express', hours: 14 },
      { name: 'MongoDB / SQL', hours: 10 },
      { name: 'DSA & Problem Solving', hours: 20 },
      { name: 'Docker & CI/CD', hours: 8 },
    ],
  },
  backend: {
    label: 'Backend & Cloud Engineer',
    tag: 'Systems Focus',
    skills: [
      { name: 'Node.js / Python', hours: 14 },
      { name: 'PostgreSQL & Indexing', hours: 12 },
      { name: 'System Design', hours: 16 },
      { name: 'Docker & Containers', hours: 10 },
      { name: 'AWS / Cloud Basics', hours: 12 },
      { name: 'DSA & Concurrency', hours: 20 },
    ],
  },
  frontend: {
    label: 'Frontend Engineer',
    tag: 'UI / Performance',
    skills: [
      { name: 'React Architecture', hours: 14 },
      { name: 'TypeScript', hours: 10 },
      { name: 'Modern CSS / Tailwind', hours: 8 },
      { name: 'Web Vitals & A11y', hours: 10 },
      { name: 'API Caching & State', hours: 10 },
      { name: 'DSA Foundations', hours: 14 },
    ],
  },
  aiml: {
    label: 'Data & ML Engineer',
    tag: 'AI Systems',
    skills: [
      { name: 'Python & NumPy', hours: 12 },
      { name: 'Statistics & Linear Algebra', hours: 14 },
      { name: 'Scikit-Learn & Modeling', hours: 16 },
      { name: 'SQL & Data Pipelines', hours: 10 },
      { name: 'LLM & RAG Workflows', hours: 12 },
      { name: 'Model Evaluation & APIs', hours: 10 },
    ],
  },
};

const ALL_MODULES = [
  {
    icon: Shield,
    title: 'Academic Profile & Study Budget',
    group: 'foundation',
    step: '01',
    priority: 'P0 · Prerequisite',
    dependsOn: 'Entry Point',
    accent: 'indigo',
    description: 'Single source of truth capturing your degree, branch, daily available hours, and placement deadlines.',
  },
  {
    icon: Compass,
    title: 'Career Discovery & Skill Gap Analyzer',
    group: 'foundation',
    step: '02',
    priority: 'P0 · Essential',
    dependsOn: 'Depends on: Profile',
    accent: 'teal',
    description: 'Select your target role with transparent match weights and compare your skills against required role gaps and study links.',
  },
  {
    icon: Map,
    title: 'Adaptive Roadmap, Study Planner & Priorities',
    group: 'planning',
    step: '03',
    priority: 'P1 · Daily Driver',
    dependsOn: 'Depends on: Career & Gaps',
    accent: 'indigo',
    description: 'Generates phased milestones paced to your daily study budget, schedules weekly blocks, and ranks today’s urgent tasks.',
  },
  {
    icon: Code2,
    title: 'GitHub & Project Evaluator',
    group: 'evidence',
    step: '04',
    priority: 'P0 · High Impact',
    dependsOn: 'Evaluates: Code & Architecture',
    accent: 'indigo',
    description: 'SSRF-safe repository rubric grading README clarity, architecture structure, testing, and complexity.',
  },
  {
    icon: FileText,
    title: 'AI Resume Builder & JD Analyzer',
    group: 'career',
    step: '05',
    priority: 'P1 · Launch',
    dependsOn: 'Uses: Skills & Projects',
    accent: 'amber',
    description: 'Build multi-template resumes, refine action bullets, export clean PDFs, and inspect ATS keyword overlap against JDs.',
  },
  {
    icon: Briefcase,
    title: 'AI Job Matching',
    group: 'career',
    step: '06',
    priority: 'P2 · Outreach',
    dependsOn: 'Depends on: Role & Resume',
    accent: 'teal',
    description: 'Role-aligned opportunities with transparent match explanations, eligibility checks, and saved vacancy tracking.',
  },
  {
    icon: GraduationCap,
    title: 'Graduation, Reflections & Admin',
    group: 'planning',
    step: '07',
    priority: 'Continuity',
    dependsOn: 'Tracks: Degree & Habits',
    accent: 'amber',
    description: 'Log study hours, confidence ratings (1–5), academic milestones, and institutional cohort telemetry.',
  },
];

export const LandingPage: React.FC = () => {
  const [simRoleKey, setSimRoleKey] = useState<string>('fullstack');
  const [knownSkills, setKnownSkills] = useState<string[]>(['React', 'TypeScript']);
  const [dailyHours, setDailyHours] = useState<number>(2);
  const [moduleFilter, setModuleFilter] = useState<ModuleCategory>('all');

  const currentBlueprint = ROLE_BLUEPRINTS[simRoleKey] || ROLE_BLUEPRINTS.fullstack;
  const matchedSkills = currentBlueprint.skills.filter((s) => knownSkills.includes(s.name));
  const missingSkills = currentBlueprint.skills.filter((s) => !knownSkills.includes(s.name));
  const coveragePct = Math.round((matchedSkills.length / currentBlueprint.skills.length) * 100);
  const remainingHours = missingSkills.reduce((sum, s) => sum + s.hours, 0);
  const estimatedWeeks = remainingHours === 0 ? 0 : Math.max(1, Math.ceil(remainingHours / (dailyHours * 7)));

  const toggleKnownSkill = (skillName: string) => {
    setKnownSkills((prev) =>
      prev.includes(skillName) ? prev.filter((item) => item !== skillName) : [...prev, skillName]
    );
  };

  const handleSwitchSimRole = (roleKey: string) => {
    setSimRoleKey(roleKey);
    const firstSkill = ROLE_BLUEPRINTS[roleKey]?.skills[0]?.name;
    setKnownSkills(firstSkill ? [firstSkill] : []);
  };

  const visibleModules =
    moduleFilter === 'all' ? ALL_MODULES : ALL_MODULES.filter((m) => m.group === moduleFilter);

  const accentClasses: Record<string, string> = {
    indigo: 'bg-indigo-50 border-indigo-100 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white',
    teal: 'bg-teal-50 border-teal-100 text-teal-600 group-hover:bg-teal-600 group-hover:text-white',
    amber: 'bg-amber-50 border-amber-100 text-amber-600 group-hover:bg-amber-500 group-hover:text-white',
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Frosted Navigation Bar */}
      <header className="border-b border-slate-200/80 glass-nav sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              E
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-900 text-base tracking-tight leading-none group-hover:text-indigo-600 transition-colors">
                Evoltrixa
              </span>
              <span className="text-[10px] text-slate-500 font-medium leading-none mt-1">
                Placement Readiness Framework
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600">
            <a href="#blueprint-simulator" className="hover:text-indigo-600 transition-colors">
              Blueprint Calculator
            </a>
            <a href="#modules-explorer" className="hover:text-indigo-600 transition-colors">
              7 Career Steps
            </a>
            <a href="#unified-flow" className="hover:text-indigo-600 transition-colors">
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-semibold text-slate-700 hover:text-indigo-600 px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              Sign In
            </Link>
            <Link to="/register">
              <Button variant="gradient" size="sm" className="card-shine">
                Get Started Free
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Split Hero Section with Interactive Radial Hub-and-Spoke Visual */}
      <section className="relative pt-12 pb-16 sm:pt-16 sm:pb-20 px-4 sm:px-6 overflow-hidden bg-dot-grid border-b border-slate-200/60">
        {/* Ambient Layered Glow */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-gradient-to-r from-indigo-200/35 via-teal-200/25 to-amber-100/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Crisp Copy & Primary Actions */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <div className="animate-fade-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-indigo-200/80 text-indigo-700 text-xs font-semibold mb-5 shadow-xs">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600" />
              </span>
              <span>Student Placement Readiness &amp; Evolution Framework</span>
            </div>

            <h1 className="animate-fade-up delay-75 text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-5">
              Evolve from academic foundations to industry placement readiness.
            </h1>

            <p className="animate-fade-up delay-150 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
              One unified workspace connecting career discovery, skill-gap diagnostics, adaptive roadmaps, GitHub project rubrics, resume engineering, and job matching — built for genuine student progress.
            </p>

            <div className="animate-fade-up delay-225 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 mb-8">
              <Link to="/register" className="w-full sm:w-auto">
                <Button
                  variant="gradient"
                  size="lg"
                  className="w-full sm:w-auto shadow-md shadow-indigo-500/25 font-semibold card-shine"
                  icon={<ArrowRight className="w-4 h-4 ml-1" />}
                >
                  Begin Career Evolution
                </Button>
              </Link>
              <Link to="/login" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto font-semibold border-slate-300 bg-white/90"
                  icon={<Play className="w-3.5 h-3.5 text-indigo-600" />}
                >
                  Explore Demo Dashboard
                </Button>
              </Link>
            </div>

            {/* Integrity & Trust Chips */}
            <div className="animate-fade-up delay-300 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                <span>7 Streamlined Steps</span>
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 shadow-xs">
                <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                <span>Dual-Engine AI &amp; Deterministic</span>
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200/80 shadow-xs">
                <Shield className="w-3.5 h-3.5 text-emerald-600" />
                <span>Zero Fabricated Scores</span>
              </span>
            </div>
          </div>

          {/* Right Column: Interactive Radial Hub-and-Spoke Graphic */}
          <div className="lg:col-span-6 animate-fade-up delay-150">
            <PlacementOrbitVisual />
          </div>
        </div>
      </section>

      {/* Live Interactive Blueprint Simulator (Clean Bento, Real-Time Calculation) */}
      <section id="blueprint-simulator" className="py-14 sm:py-18 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 uppercase tracking-widest bg-teal-50 px-3 py-1 rounded-full border border-teal-200/70">
              <SlidersHorizontal className="w-3 h-3" />
              Live Blueprint Simulator
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2.5">
              Plan Your Exact Placement Timeline in 10 Seconds
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              Pick a target role, toggle the skills you already know, and set your daily study hours — watch your realistic roadmap pace calculate live.
            </p>
          </div>
          <span className="text-[11px] font-mono text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-xs self-start md:self-auto">
            Deterministic Math • Zero Fake Estimates
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Panel: Student Input Controls */}
          <Card className="lg:col-span-7 p-6 sm:p-7 space-y-6 bg-white border-slate-200/90 shadow-md shadow-slate-200/40">
            {/* Step 1: Role */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-indigo-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    1
                  </span>
                  Choose Target Role
                </span>
                <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded">
                  {currentBlueprint.tag}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {Object.entries(ROLE_BLUEPRINTS).map(([key, role]) => {
                  const active = simRoleKey === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSwitchSimRole(key)}
                      className={`px-3.5 py-2.5 rounded-xl border text-left text-xs font-bold transition-all ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50/70 text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-white'
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Existing Skills */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-teal-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    2
                  </span>
                  Tap Skills You Already Know
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  {matchedSkills.length}/{currentBlueprint.skills.length} selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentBlueprint.skills.map((skill) => {
                  const checked = knownSkills.includes(skill.name);
                  return (
                    <button
                      key={skill.name}
                      type="button"
                      onClick={() => toggleKnownSkill(skill.name)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95 ${
                        checked
                          ? 'bg-teal-50 text-teal-800 border-teal-400 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[10px] ${
                          checked ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-400'
                        }`}
                      >
                        {checked ? '✓' : '+'}
                      </span>
                      <span>{skill.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Daily Study Commitment */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-md bg-amber-500 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                    3
                  </span>
                  Daily Available Study Hours
                </span>
                <span className="text-[11px] font-mono text-indigo-700 font-semibold">
                  {dailyHours * 7} hrs / week
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2.5">
                {[1, 2, 3, 4].map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDailyHours(hrs)}
                    className={`py-2 rounded-xl border text-xs font-mono font-bold transition-all ${
                      dailyHours === hrs
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {hrs} hr{hrs > 1 ? 's' : ''}/day
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Right Panel: Live Calculated Output Card */}
          <div className="lg:col-span-5 rounded-2xl p-6 sm:p-7 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-teal-500/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-teal-300 uppercase tracking-widest block">
                    Live Calculated Output
                  </span>
                  <h3 className="text-base font-extrabold text-white mt-0.5">
                    {currentBlueprint.label}
                  </h3>
                </div>
                <Target className="w-5 h-5 text-teal-400 shrink-0" />
              </div>

              <div className="flex items-center gap-5">
                <CircularProgress
                  value={coveragePct}
                  size={104}
                  strokeWidth={9}
                  color={coveragePct >= 75 ? 'teal' : 'indigo'}
                  darkSurface
                  sublabel="Coverage"
                />
                <div className="space-y-1.5 text-xs">
                  <div className="text-slate-300">
                    Estimated Pace:{' '}
                    <strong className="text-white font-mono text-sm">
                      {estimatedWeeks === 0 ? 'Ready Now' : `~${estimatedWeeks} Weeks`}
                    </strong>
                  </div>
                  <div className="text-slate-400 font-mono text-[11px]">
                    {remainingHours}h remaining &bull; {dailyHours}h/day cap
                  </div>
                  <div className="pt-1">
                    <ProgressBar value={coveragePct} showPercent={false} color="teal" />
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wider block">
                  {missingSkills.length > 0
                    ? `Priority Gaps to Close (${missingSkills.length})`
                    : 'All Core Role Skills Covered!'}
                </span>
                {missingSkills.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {missingSkills.map((gap) => (
                      <span
                        key={gap.name}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-200 border border-amber-400/25 text-[11px] font-medium"
                      >
                        {gap.name}
                        <span className="font-mono text-[10px] text-amber-300/80">({gap.hours}h)</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-teal-300">
                    Proceed directly to GitHub Project Evaluation &amp; Resume Engineering!
                  </p>
                )}
              </div>
            </div>

            <div className="relative z-10 pt-5 mt-5 border-t border-white/10">
              <Link to="/register">
                <Button
                  variant="gradient"
                  size="md"
                  className="w-full font-semibold card-shine"
                  icon={<ArrowRight className="w-4 h-4 ml-1" />}
                >
                  Build This Blueprint for Free
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 14-Module Explorer with Filter Pills */}
      <section id="modules-explorer" className="py-14 px-4 sm:px-6 max-w-7xl mx-auto border-t border-slate-200/80">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
              Unified Student State
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              Explore the Evoltrixa Career Ecosystem
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-xl">
              Filter by workflow stage. Every action you take automatically updates your shared profile, roadmap, and readiness score.
            </p>
          </div>

          {/* Priority & Dependency Stage Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'all', label: 'All Steps (7)' },
              { key: 'foundation', label: '1. Foundation' },
              { key: 'planning', label: '2. Plan & Habits' },
              { key: 'evidence', label: '3. Project Proof' },
              { key: 'career', label: '4. Resume & Jobs' },
            ].map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => setModuleFilter(chip.key as ModuleCategory)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                  moduleFilter === chip.key
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleModules.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.title}
                hoverable
                className="animate-scale-in flex flex-col justify-between group border-slate-200/80 hover:border-indigo-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all duration-200 shadow-xs group-hover:scale-105 shrink-0 ${accentClasses[item.accent]}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        Step {item.step}
                      </span>
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
                        {item.priority}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1.5 group-hover:text-indigo-600 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                  <div className="text-[10px] font-mono font-medium text-teal-700 bg-teal-50/70 px-2 py-0.5 rounded inline-block">
                    {item.dependsOn}
                  </div>
                  <Link
                    to="/register"
                    className="flex items-center text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform"
                  >
                    <span>Open Step {item.step}</span>
                    <ChevronRight className="w-3.5 h-3.5 ml-1" />
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Unified Flow Banner */}
      <section id="unified-flow" className="py-14 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-teal-500/10 blur-3xl pointer-events-none" />
          <div className="max-w-2xl">
            <span className="text-[11px] font-bold text-teal-400 uppercase tracking-widest">
              How Your Data Connects
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1.5 mb-3">
              Zero Disconnected Screens. Every Step Feeds the Next.
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed mb-8">
              Unlike static templates, Evoltrixa keeps your profile, career gaps, study roadmap, GitHub projects, resume, and matched jobs synchronized in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-white/10">
            {[
              { step: '01', title: 'Academic Profile', desc: 'Declare your college, branch, daily study hours, and career timeline.' },
              { step: '02', title: 'Discovery & Gaps', desc: 'Pick a target role and compare your skills against industry requirements.' },
              { step: '03', title: 'Roadmap & Study Plan', desc: 'Schedule realistic milestones into your weekly calendar & priorities.' },
              { step: '04', title: 'Projects, Resume & Jobs', desc: 'Evaluate GitHub repos, polish ATS resumes, and match with openings.' },
            ].map((flow) => (
              <div key={flow.step} className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
                <div className="text-teal-400 font-mono font-black text-lg mb-1">{flow.step}</div>
                <h4 className="font-bold text-sm text-white mb-1">{flow.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{flow.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-slate-300">
              Start with an empty, honest profile and build real placement proof.
            </span>
            <Link to="/register">
              <Button
                variant="gradient"
                size="md"
                className="w-full sm:w-auto font-semibold card-shine"
                icon={<ArrowRight className="w-4 h-4 ml-1" />}
              >
                Create Student Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-slate-200/80 py-10 px-4 sm:px-6 bg-white text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold text-xs shadow-xs">
              E
            </div>
            <span className="font-bold text-slate-800 text-sm">Evoltrixa</span>
            <span className="text-slate-400">© 2026 Student Career Evolution Framework</span>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-slate-500 font-medium">
            <Link to="/login" className="hover:text-indigo-600 transition-colors">Student Login</Link>
            <Link to="/register" className="hover:text-indigo-600 transition-colors">Create Account</Link>
            <span>Deterministic Rubrics</span>
            <span>SSRF &amp; Privacy Protected</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
