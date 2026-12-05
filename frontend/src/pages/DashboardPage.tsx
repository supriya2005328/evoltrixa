import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { CircularProgress } from '../components/ui/CircularProgress.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  User,
  Compass,
  GitBranch,
  Map,
  CheckCircle2,
  Clock,
  FileText,
  Calendar,
  Code2,
  Sparkles,
  Zap,
  ChevronRight,
  Briefcase,
  GraduationCap,
  ArrowRight,
  Camera,
} from 'lucide-react';

const WorkspaceVectorArt: React.FC = () => (
  <svg
    viewBox="0 0 200 130"
    className="w-40 h-28 hidden md:block shrink-0 opacity-95"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="26" y="16" width="148" height="92" rx="12" fill="rgba(255,255,255,0.08)" stroke="rgba(165,180,252,0.3)" />
    <rect x="40" y="30" width="52" height="10" rx="5" fill="#2dd4bf" fillOpacity="0.85" />
    <rect x="40" y="48" width="118" height="8" rx="4" fill="rgba(255,255,255,0.22)" />
    <rect x="40" y="62" width="96" height="8" rx="4" fill="rgba(255,255,255,0.16)" />
    <rect x="40" y="80" width="34" height="16" rx="6" fill="#6366f1" />
    <rect x="82" y="80" width="34" height="16" rx="6" fill="#0d9488" />
    <rect x="124" y="80" width="34" height="16" rx="6" fill="#f59e0b" />
    <circle cx="164" cy="24" r="14" fill="#14b8a6" fillOpacity="0.25" stroke="#2dd4bf" strokeWidth="1.5" />
    <path d="M159 24l3.5 3.5L170 20" stroke="#99f6e4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [gapAnalysis, setGapAnalysis] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [justCompletedId, setJustCompletedId] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [roadmapRes, prioritiesRes, gapRes, milestonesRes, projectsRes, resumesRes] = await Promise.all([
        api.get('/roadmaps').catch(() => ({ roadmap: null })),
        api.get('/daily-priorities/today').catch(() => ({ data: { priorities: [] } })),
        api.get('/skills/gaps').catch(() => ({ data: null })),
        api.get('/graduation').catch(() => ({ milestones: [] })),
        api.get('/projects').catch(() => ({ projects: [] })),
        api.get('/resumes').catch(() => ({ resumes: [] })),
      ]);

      setRoadmap(roadmapRes.roadmap);
      setPriorities(prioritiesRes.data?.priorities || []);
      setGapAnalysis(gapRes.data);
      setMilestones(milestonesRes.milestones || []);
      setProjects(projectsRes.projects || []);
      setResumes(resumesRes.resumes || []);
    } catch (err) {
      console.error('Failed to load dashboard metrics', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTogglePriority = async (id: string, currentStatus: boolean) => {
    try {
      await api.patch(`/daily-priorities/${id}`, { completed: !currentStatus });
      if (!currentStatus) {
        setJustCompletedId(id);
        setTimeout(() => setJustCompletedId(null), 500);
      }
      setPriorities((prev) =>
        prev.map((p) => (p.id === id ? { ...p, completed: !currentStatus } : p))
      );
    } catch (err) {
      console.error('Failed to update priority', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your 7-step career workspace..." />;
  }

  const profile = user?.profile;
  const hasProfile = Boolean(profile?.college && profile?.degree && profile?.branch);
  const hasTargetRole = Boolean(profile?.targetRoleTitle);
  const hasRoadmap = Boolean(roadmap && roadmap.phases && roadmap.phases.length > 0);
  const hasProjects = projects.length > 0;
  const hasResumes = resumes.length > 0;
  const hasMilestonesDone = milestones.some((m) => m.status === 'completed');

  // Exact 7 Steps matching the Home Page 1:1
  const journeySteps = [
    {
      step: '01',
      title: 'Academic Profile & Photo',
      howTo: 'Fill your degree, marks, study hours, links, and upload your photo.',
      href: '/profile',
      cta: hasProfile ? 'Edit Profile' : 'Fill Profile',
      done: hasProfile,
      icon: User,
      accent: 'indigo',
    },
    {
      step: '02',
      title: 'Career & Skill Gaps',
      howTo: 'Choose your target role and inspect missing skills vs. industry needs.',
      href: '/careers',
      cta: hasTargetRole ? 'View Gaps' : 'Pick Role',
      done: hasTargetRole,
      icon: Compass,
      accent: 'teal',
    },
    {
      step: '03',
      title: 'Roadmap & Study Plan',
      howTo: 'Follow weekly phases & daily tasks paced to your declared study hours.',
      href: '/roadmap',
      cta: hasRoadmap ? 'Open Roadmap' : 'Build Roadmap',
      done: hasRoadmap,
      icon: Map,
      accent: 'indigo',
    },
    {
      step: '04',
      title: 'GitHub Project Evaluator',
      howTo: 'Submit a public GitHub repo URL to verify code structure & tests.',
      href: '/projects',
      cta: hasProjects ? 'Add Project' : 'Evaluate Repo',
      done: hasProjects,
      icon: Code2,
      accent: 'teal',
    },
    {
      step: '05',
      title: 'AI Resume & JD Scan',
      howTo: 'Create an ATS-clean PDF resume and match keywords against a JD.',
      href: '/resume-builder',
      cta: hasResumes ? 'Edit Resume' : 'Build Resume',
      done: hasResumes,
      icon: FileText,
      accent: 'amber',
    },
    {
      step: '06',
      title: 'AI Job Matching',
      howTo: 'Explore roles matching your verified profile, branch, and skills.',
      href: '/jobs',
      cta: 'Explore Jobs',
      done: false,
      icon: Briefcase,
      accent: 'indigo',
    },
    {
      step: '07',
      title: 'Graduation & Reflections',
      howTo: 'Log daily study reflections and clear academic capstone milestones.',
      href: '/graduation',
      cta: 'Track Milestones',
      done: hasMilestonesDone,
      icon: GraduationCap,
      accent: 'amber',
    },
  ];

  const completedStepsCount = journeySteps.filter((s) => s.done).length;
  const journeyPercent = Math.round((completedStepsCount / 7) * 100);
  const nextPendingStep = journeySteps.find((s) => !s.done) || journeySteps[0];

  const accentBadge: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    teal: 'bg-teal-50 text-teal-700 border-teal-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Personal Hero Banner with Student Photo & Vector Graphic */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Student Uploaded Photo or Monogram */}
            <Link to="/profile" className="group relative shrink-0" title="Update profile photo">
              {profile?.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={user?.fullName || 'Student'}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-teal-400/70 shadow-lg group-hover:scale-105 transition-transform"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-white/10 border-2 border-dashed border-indigo-300/60 flex flex-col items-center justify-center text-white group-hover:bg-white/20 transition-all">
                  <span className="text-2xl font-extrabold">{user?.fullName ? user.fullName[0].toUpperCase() : 'S'}</span>
                  <span className="text-[9px] text-indigo-200 flex items-center gap-0.5 mt-0.5">
                    <Camera className="w-2.5 h-2.5" /> Add Photo
                  </span>
                </div>
              )}
            </Link>

            <div className="max-w-xl">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  <Sparkles className="w-3 h-3 text-teal-300" />
                  {completedStepsCount} of 7 Steps Active
                </span>
                {profile?.college && (
                  <span className="text-xs text-slate-300">
                    {profile.college} &bull; Batch {profile.graduationYear || ''}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome, {user?.fullName || 'Student'}
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
                {profile?.headline ? `${profile.headline} • ` : ''}
                {hasTargetRole ? (
                  <>
                    Target Role: <strong className="text-white">{profile?.targetRoleTitle}</strong> ({profile?.availableStudyHours || 2} hrs/day)
                  </>
                ) : (
                  'Follow Steps 01 to 07 below in sequence to build your verified career portfolio.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 shrink-0">
            <WorkspaceVectorArt />
            <Link to={nextPendingStep.href}>
              <Button
                variant="gradient"
                size="md"
                className="shadow-md shadow-indigo-500/30 font-semibold card-shine whitespace-nowrap"
                icon={<ArrowRight className="w-4 h-4 ml-1" />}
              >
                Next: Step {nextPendingStep.step}
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Step-by-Step 7-Stage Journey (Matches Home Page 1:1) */}
      <Card className="p-6 border-slate-200/90 bg-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
              Your 7-Step Career Evolution Path (Step-by-Step)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Hover over any step to preview what to do, then click to complete it in sequence.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <CircularProgress value={journeyPercent} size={52} strokeWidth={5} color="teal" />
            <div className="text-xs">
              <div className="font-bold text-slate-900">{completedStepsCount}/7 Steps Done</div>
              <div className="text-[11px] text-slate-500">Real student progress</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {journeySteps.map((item) => {
            const Icon = item.icon;
            const isNext = nextPendingStep.step === item.step && !item.done;
            return (
              <Link
                key={item.step}
                to={item.href}
                className={`group p-4 rounded-xl border transition-all duration-200 flex flex-col justify-between hover:-translate-y-1 hover:shadow-md ${
                  item.done
                    ? 'bg-emerald-50/40 border-emerald-200 hover:border-emerald-400'
                    : isNext
                    ? 'bg-indigo-50/50 border-indigo-400 ring-2 ring-indigo-500/15 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-indigo-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-transform group-hover:scale-110 ${accentBadge[item.accent]}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    {item.done ? (
                      <Badge variant="success" size="sm">
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </Badge>
                    ) : isNext ? (
                      <Badge variant="primary" size="sm">Next Step</Badge>
                    ) : (
                      <span className="text-[10px] font-mono font-bold text-slate-400">Step {item.step}</span>
                    )}
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    {item.step}. {item.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{item.howTo}</p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-indigo-600">
                  <span>{item.cta}</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </Card>

      {/* Honest Metric Cards (Only Real DB Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card hoverable className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Skill Coverage (Step 02)</span>
              <GitBranch className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {gapAnalysis?.overallGapScore !== undefined ? `${gapAnalysis.overallGapScore}%` : 'Pending'}
            </div>
            <span className="text-[11px] text-slate-500 block mt-1">
              {gapAnalysis
                ? `${gapAnalysis.readySkillsCount || 0} ready, ${gapAnalysis.gapSkillsCount || 0} gaps`
                : 'Select target role in Step 02'}
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={gapAnalysis?.overallGapScore || 0} showPercent={false} color="teal" />
          </div>
        </Card>

        <Card hoverable className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Roadmap Pace (Step 03)</span>
              <Map className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {hasRoadmap ? `${roadmap.overallProgress || 0}%` : '0%'}
            </div>
            <span className="text-[11px] text-slate-500 block mt-1">
              {hasRoadmap
                ? `${roadmap.completedHours || 0} of ${roadmap.totalEstimatedHours || 0} hrs completed`
                : 'Generate your roadmap in Step 03'}
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={roadmap?.overallProgress || 0} showPercent={false} color="indigo" />
          </div>
        </Card>

        <Card hoverable className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Projects &amp; Resume (04–05)</span>
              <Code2 className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {projects.length} Repos &bull; {resumes.length} CV
            </div>
            <span className="text-[11px] text-slate-500 block mt-1">
              Evaluated projects &amp; saved resumes
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={Math.min(100, (projects.length + resumes.length) * 35)} showPercent={false} color="amber" />
          </div>
        </Card>

        <Card hoverable className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Milestones (Step 07)</span>
              <Calendar className="w-4 h-4 text-indigo-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 font-mono">
              {milestones.filter((m) => m.status === 'completed').length} / {milestones.length}
            </div>
            <span className="text-[11px] text-slate-500 block mt-1">
              {milestones.length > 0
                ? `${milestones.filter((m) => m.status === 'pending').length} deliverables pending`
                : 'Track semester & capstone milestones'}
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar
              value={milestones.length > 0 ? (milestones.filter((m) => m.status === 'completed').length / milestones.length) * 100 : 0}
              showPercent={false}
              color="emerald"
            />
          </div>
        </Card>
      </div>

      {/* Today's Priorities (Step 03 Daily Execution) */}
      <Card className="border-slate-200/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              Today's Study Priorities (From Step 03)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Automatically ranked from your roadmap deadlines and skill gaps within your {profile?.availableStudyHours || 2} hr/day limit.
            </p>
          </div>
          <Link to="/priorities" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
            Open Priorities <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {priorities.length === 0 ? (
          <div className="text-center py-7 px-4 rounded-xl bg-slate-50/80 border border-dashed border-slate-200">
            <Clock className="w-7 h-7 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">No priorities generated yet.</p>
            <p className="text-[11px] text-slate-500 mt-1 mb-3">
              Complete Step 02 &amp; Step 03 so Evoltrixa can schedule your daily focused tasks.
            </p>
            <Link to="/roadmap">
              <Button variant="primary" size="sm">Open Step 03 Roadmap</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {priorities.slice(0, 4).map((p) => (
              <div
                key={p.id}
                className={`flex items-start justify-between p-3.5 rounded-xl border transition-all ${
                  p.completed
                    ? 'bg-slate-50/60 border-slate-200/60 opacity-65'
                    : 'bg-white border-slate-200/90 hover:border-indigo-300 hover:shadow-xs'
                } ${justCompletedId === p.id ? 'animate-pop ring-2 ring-emerald-400/50' : ''}`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePriority(p.id, p.completed)}
                    className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-all shrink-0 ${
                      p.completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 hover:border-indigo-500'
                    }`}
                  >
                    {p.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-xs font-semibold ${p.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                        {p.title}
                      </span>
                      <Badge variant={p.priorityLevel === 'Urgent' ? 'danger' : 'warning'} size="sm">
                        {p.priorityLevel}
                      </Badge>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{p.reason}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded ml-3 shrink-0">
                  {p.estimatedMinutes}m
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
