import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Compass,
  Map,
  GitBranch,
  FileText,
  Briefcase,
  GraduationCap,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface OrbitStep {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  detail: string;
  href: string;
  position: 'left' | 'right' | 'center-bottom';
  accent: 'indigo' | 'teal' | 'amber';
  icon: React.FC<{ className?: string }>;
}

const STEPS: OrbitStep[] = [
  {
    id: 'profile',
    step: '01',
    title: 'Academic Profile',
    subtitle: 'Degree, Hours & Goals',
    detail: 'Single source of truth capturing your college, branch, daily study budget, and deadlines.',
    href: '/profile',
    position: 'left',
    accent: 'indigo',
    icon: Shield,
  },
  {
    id: 'discovery-gaps',
    step: '02',
    title: 'Career & Skill Gaps',
    subtitle: 'Role Fit + Gap Matrix',
    detail: 'Select your target career role and compare existing competencies against industry requirements.',
    href: '/careers',
    position: 'left',
    accent: 'teal',
    icon: Compass,
  },
  {
    id: 'roadmap-planner',
    step: '03',
    title: 'Roadmap & Study Plan',
    subtitle: 'Phases + Daily Focus',
    detail: 'Turn skill gaps into phased milestones, weekly study blocks, and urgency-ranked priorities.',
    href: '/roadmap',
    position: 'left',
    accent: 'amber',
    icon: Map,
  },
  {
    id: 'github-eval',
    step: '04',
    title: 'GitHub Project Eval',
    subtitle: 'Code & Rubric Score',
    detail: 'Submit public GitHub repos to grade README clarity, project structure, tests, and complexity.',
    href: '/projects',
    position: 'right',
    accent: 'indigo',
    icon: GitBranch,
  },
  {
    id: 'resume-jd',
    step: '05',
    title: 'Resume & JD Scan',
    subtitle: 'Builder + ATS Match',
    detail: 'Craft multi-template resumes, refine action bullets, and inspect keyword overlap against job descriptions.',
    href: '/resume-builder',
    position: 'right',
    accent: 'amber',
    icon: FileText,
  },
  {
    id: 'job-matching',
    step: '06',
    title: 'AI Job Matching',
    subtitle: 'Role-Aligned Openings',
    detail: 'Discover internships and entry-level roles matched to your verified skills and target path.',
    href: '/jobs',
    position: 'right',
    accent: 'teal',
    icon: Briefcase,
  },
  {
    id: 'graduation-habits',
    step: '07',
    title: 'Graduation & Reflections',
    subtitle: 'Milestones & Study Log',
    detail: 'Track degree capstone deliverables, daily study hours, and 1–5 confidence reflections.',
    href: '/graduation',
    position: 'center-bottom',
    accent: 'indigo',
    icon: GraduationCap,
  },
];

const ACCENT_MAP = {
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
    activeBorder: 'border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/50',
    dot: 'bg-indigo-500',
  },
  teal: {
    iconBg: 'bg-teal-50 text-teal-600 border-teal-200',
    activeBorder: 'border-teal-500 ring-2 ring-teal-500/20 bg-teal-50/50',
    dot: 'bg-teal-500',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 border-amber-200',
    activeBorder: 'border-amber-500 ring-2 ring-amber-500/20 bg-amber-50/50',
    dot: 'bg-amber-500',
  },
};

const StudentBoyVector: React.FC = () => (
  <svg
    viewBox="0 0 120 128"
    className="w-20 h-22 mx-auto drop-shadow-sm"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Student character illustration"
  >
    {/* Subtle Ground Halo */}
    <ellipse cx="60" cy="118" rx="34" ry="5" fill="#e0e7ff" />

    {/* Shirt / Torso */}
    <path
      d="M34 114 C34 90 44 82 60 82 C76 82 86 90 86 114 Z"
      fill="#4f46e5"
    />
    {/* Shirt Collar */}
    <path d="M51 82 L60 92 L69 82" stroke="#eef2ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

    {/* Open Hands / Welcoming Gesture */}
    <path d="M35 96 L22 88" stroke="#f5d0b5" strokeWidth="6" strokeLinecap="round" />
    <circle cx="20" cy="86" r="4" fill="#f5d0b5" />
    <path d="M85 96 L98 88" stroke="#f5d0b5" strokeWidth="6" strokeLinecap="round" />
    <circle cx="100" cy="86" r="4" fill="#f5d0b5" />

    {/* Neck */}
    <rect x="54" y="72" width="12" height="12" rx="5" fill="#f5d0b5" />

    {/* Ears */}
    <circle cx="38" cy="54" r="4.5" fill="#eec0a0" />
    <circle cx="82" cy="54" r="4.5" fill="#eec0a0" />

    {/* Face */}
    <rect x="40" y="32" width="40" height="44" rx="19" fill="#f5d0b5" />

    {/* Hair */}
    <path
      d="M39 48 C38 30 48 22 60 22 C73 22 82 31 81 48 C78 39 71 36 60 36 C49 36 42 39 39 48 Z"
      fill="#1e293b"
    />
    <path d="M46 27 C52 21 64 20 71 25" stroke="#334155" strokeWidth="2" strokeLinecap="round" />

    {/* Glasses */}
    <rect x="44" y="48" width="13" height="9" rx="3" fill="#ffffff" fillOpacity="0.45" stroke="#0f172a" strokeWidth="2" />
    <rect x="63" y="48" width="13" height="9" rx="3" fill="#ffffff" fillOpacity="0.45" stroke="#0f172a" strokeWidth="2" />
    <line x1="57" y1="52" x2="63" y2="52" stroke="#0f172a" strokeWidth="2" />

    {/* Eyes */}
    <circle cx="50.5" cy="52.5" r="1.6" fill="#0f172a" />
    <circle cx="69.5" cy="52.5" r="1.6" fill="#0f172a" />

    {/* Friendly Smile */}
    <path d="M54 63 Q60 68 66 63" stroke="#9a3412" strokeWidth="2" strokeLinecap="round" fill="none" />
  </svg>
);

export const PlacementOrbitVisual: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('github-eval');
  const activeStep = STEPS.find((s) => s.id === activeId) || STEPS[3];
  const leftSteps = STEPS.filter((s) => s.position === 'left');
  const rightSteps = STEPS.filter((s) => s.position === 'right');
  const bottomStep = STEPS.find((s) => s.position === 'center-bottom');

  return (
    <div className="relative rounded-3xl bg-white/95 border border-slate-200/90 shadow-xl shadow-slate-200/50 p-5 sm:p-6 overflow-hidden">
      {/* Subtle Ambient Rings */}
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-50">
        <div className="w-64 h-64 rounded-full border border-dashed border-indigo-200" />
        <div className="absolute w-96 h-96 rounded-full border border-slate-100" />
      </div>

      {/* Top Visual Heading */}
      <div className="relative z-10 text-center mb-5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
          <Sparkles className="w-3 h-3" />
          7-Step Career Evolution Path
        </span>
        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 mt-2">
          Everything You Need to Land Your First Tech Role
        </h3>
      </div>

      {/* Radial Hub-and-Spoke Visual Grid */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
        {/* Left Spokes (Steps 01–03) */}
        <div className="sm:col-span-4 space-y-2.5">
          {leftSteps.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            const style = ACCENT_MAP[item.accent];
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveId(item.id)}
                onClick={() => setActiveId(item.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all duration-200 flex items-center gap-2.5 bg-white ${
                  isActive
                    ? `${style.activeBorder} shadow-sm -translate-y-0.5`
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    <span className="font-mono text-[10px] text-indigo-600 mr-1">{item.step}.</span>
                    {item.title}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Center Hub with Student Boy Figure + First Job Ready Badge */}
        <div className="sm:col-span-3 flex flex-col items-center justify-center py-2 relative">
          <svg
            className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 120 200"
            fill="none"
            preserveAspectRatio="none"
          >
            <path d="M 0 32 C 30 32, 30 100, 60 100" stroke="#c7d2fe" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 0 100 L 60 100" stroke="#99f6e4" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 0 168 C 30 168, 30 100, 60 100" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 120 32 C 90 32, 90 100, 60 100" stroke="#c7d2fe" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 120 100 L 60 100" stroke="#fde68a" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 120 168 C 90 168, 90 100, 60 100" stroke="#99f6e4" strokeWidth="1.5" strokeDasharray="4 3" />
          </svg>

          <div className="relative z-10 flex flex-col items-center animate-float-slow">
            <StudentBoyVector />
            <div className="mt-1 px-3 py-1 rounded-full bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white shadow-md ring-2 ring-indigo-100 text-center">
              <span className="text-[10px] font-extrabold tracking-tight block">
                First Job Ready
              </span>
            </div>
          </div>
        </div>

        {/* Right Spokes (Steps 04–06) */}
        <div className="sm:col-span-4 space-y-2.5">
          {rightSteps.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeId;
            const style = ACCENT_MAP[item.accent];
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveId(item.id)}
                onClick={() => setActiveId(item.id)}
                className={`w-full text-left p-2.5 rounded-xl border transition-all duration-200 flex items-center gap-2.5 bg-white ${
                  isActive
                    ? `${style.activeBorder} shadow-sm -translate-y-0.5`
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    <span className="font-mono text-[10px] text-indigo-600 mr-1">{item.step}.</span>
                    {item.title}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Anchor Spoke (Step 07: Graduation & Reflections) */}
      {bottomStep && (
        <div className="relative z-10 mt-3 flex justify-center">
          {(() => {
            const Icon = bottomStep.icon;
            const isActive = bottomStep.id === activeId;
            const style = ACCENT_MAP[bottomStep.accent];
            return (
              <button
                type="button"
                onMouseEnter={() => setActiveId(bottomStep.id)}
                onClick={() => setActiveId(bottomStep.id)}
                className={`w-full sm:w-2/3 text-left px-3.5 py-2 rounded-xl border transition-all duration-200 flex items-center justify-between gap-2.5 bg-white ${
                  isActive
                    ? `${style.activeBorder} shadow-sm`
                    : 'border-slate-200/90 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBg}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      <span className="font-mono text-[10px] text-indigo-600 mr-1">{bottomStep.step}.</span>
                      {bottomStep.title}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-slate-500 shrink-0">{bottomStep.subtitle}</span>
              </button>
            );
          })()}
        </div>
      )}

      {/* Live Highlight Detail Bar */}
      <div className="relative z-10 mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs">
          <div className="font-bold text-slate-900 flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${ACCENT_MAP[activeStep.accent].dot}`} />
            <span>
              Step {activeStep.step}: {activeStep.title}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{activeStep.detail}</p>
        </div>
        <Link
          to={activeStep.href}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 shrink-0"
        >
          <span>Open</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
