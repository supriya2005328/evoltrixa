import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  Compass,
  GitBranch,
  Map,
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  FileText,
  MessagesSquare,
  AlertCircle,
  Calendar,
  Code2,
  Sparkles,
  Zap,
  Target,
  ChevronRight,
  UserCheck,
  HelpCircle,
  PlusCircle,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [readiness, setReadiness] = useState<any>(null);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [gapAnalysis, setGapAnalysis] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    try {
      const [readinessRes, roadmapRes, prioritiesRes, gapRes, milestonesRes, skillsRes] = await Promise.all([
        api.get('/readiness').catch(() => ({ readiness: null })),
        api.get('/roadmaps').catch(() => ({ roadmap: null })),
        api.get('/daily-priorities/today').catch(() => ({ data: { priorities: [] } })),
        api.get('/skills/gaps').catch(() => ({ data: null })),
        api.get('/graduation').catch(() => ({ milestones: [] })),
        api.get('/skills').catch(() => ({ skills: [] })),
      ]);

      setReadiness(readinessRes.readiness);
      setRoadmap(roadmapRes.roadmap);
      setPriorities(prioritiesRes.data?.priorities || []);
      setGapAnalysis(gapRes.data);
      setMilestones(milestonesRes.milestones || []);
      setSkills(skillsRes.skills || []);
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
      setPriorities((prev) =>
        prev.map((p) => (p.id === id ? { ...p, completed: !currentStatus } : p))
      );
    } catch (err) {
      console.error('Failed to update priority', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Aggregating student capability metrics..." />;
  }

  const targetRoleTitle = user?.profile?.targetRoleTitle;
  const hasTargetRole = Boolean(targetRoleTitle);

  // Real evidence flags
  const hasSkills = skills && skills.length > 0;
  const hasRoadmap = Boolean(roadmap && roadmap.phases && roadmap.phases.length > 0);
  const hasReadinessScore = readiness?.overallScore !== null && readiness?.overallScore !== undefined;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner: Real Student Status */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Placement Cycle {user?.profile?.graduationYear || '2026'}
              </span>
              <span className="text-xs text-slate-400">
                • {user?.profile?.college || 'University Student'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.fullName || 'Student'}
            </h1>

            {hasTargetRole ? (
              <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                Target Role: <strong className="text-white font-semibold">{targetRoleTitle}</strong>. Your readiness score is dynamically calculated based on real project evaluations, skill quizzes, and interview drills.
              </p>
            ) : (
              <div className="mt-3 p-3 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-200 text-xs flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span><strong>No Target Role Selected</strong> — Set your target role to generate your personalized skill gaps and roadmap.</span>
                </div>
                <Link to="/careers">
                  <Button variant="primary" size="sm" className="bg-amber-500 hover:bg-amber-600 border-none text-slate-900 font-bold whitespace-nowrap">
                    Choose Role
                  </Button>
                </Link>
              </div>
            )}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <Link to="/profile">
              <Button
                variant="outline"
                size="md"
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-semibold"
                icon={<UserCheck className="w-4 h-4" />}
              >
                Edit Profile
              </Button>
            </Link>
            <Link to="/mock-interview">
              <Button
                variant="gradient"
                size="md"
                className="shadow-md shadow-indigo-500/30 font-semibold"
                icon={<MessagesSquare className="w-4 h-4" />}
              >
                Launch Mock Drill
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Real-World Student Setup Checklist (When Profile is Fresh) */}
      {(!hasTargetRole || !hasSkills || !hasRoadmap || !hasReadinessScore) && (
        <Card className="border-indigo-100 bg-gradient-to-r from-indigo-50/70 via-white to-violet-50/50 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-indigo-100/60">
            <div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Real-World Placement Setup Checklist
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-700">
                  Step-by-Step
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Evoltrixa requires genuine student evidence. Complete these steps to configure your personalized dashboard:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Step 1: Target Role */}
            <div className={`p-3.5 rounded-xl border transition-all ${hasTargetRole ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200 shadow-xs'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Step 1</span>
                {hasTargetRole ? (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Set
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-600">Pending</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">Target Career Role</h4>
              <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">
                {hasTargetRole ? `Active: ${targetRoleTitle}` : 'Select your primary target role (Full-Stack, Backend, etc.).'}
              </p>
              <Link to="/careers">
                <Button variant={hasTargetRole ? 'outline' : 'primary'} size="sm" className="w-full text-xs">
                  {hasTargetRole ? 'Change Role' : 'Select Target Role'}
                </Button>
              </Link>
            </div>

            {/* Step 2: Skills */}
            <div className={`p-3.5 rounded-xl border transition-all ${hasSkills ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200 shadow-xs'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Step 2</span>
                {hasSkills ? (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {skills.length} Logged
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-600">Pending</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">Log & Verify Skills</h4>
              <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">
                {hasSkills ? `${skills.length} skills recorded in your competency matrix.` : 'Add the technologies you know or take a verification quiz.'}
              </p>
              <Link to="/progress">
                <Button variant={hasSkills ? 'outline' : 'primary'} size="sm" className="w-full text-xs">
                  {hasSkills ? 'Manage Skills' : 'Add My Skills'}
                </Button>
              </Link>
            </div>

            {/* Step 3: Roadmap */}
            <div className={`p-3.5 rounded-xl border transition-all ${hasRoadmap ? 'bg-emerald-50/60 border-emerald-200' : 'bg-white border-slate-200 shadow-xs'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Step 3</span>
                {hasRoadmap ? (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Generated
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-amber-600">Pending</span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">Generate Roadmap</h4>
              <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">
                {hasRoadmap ? `${roadmap.phases.length} learning phases planned.` : 'Generate a milestone-by-milestone schedule based on your study hours.'}
              </p>
              <Link to="/roadmap">
                <Button variant={hasRoadmap ? 'outline' : 'primary'} size="sm" className="w-full text-xs">
                  {hasRoadmap ? 'View Roadmap' : 'Generate Roadmap'}
                </Button>
              </Link>
            </div>

            {/* Step 4: Project Evaluation */}
            <div className="p-3.5 rounded-xl border bg-white border-slate-200 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Step 4</span>
                <span className="text-xs font-semibold text-indigo-600">Evidence</span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 mb-1">Evaluate GitHub Repo</h4>
              <p className="text-[11px] text-slate-500 mb-3 line-clamp-2">
                Submit a public GitHub repo URL for rubric evaluation of structure & testing.
              </p>
              <Link to="/projects">
                <Button variant="outline" size="sm" className="w-full text-xs">
                  Submit Project
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}

      {/* Honest Metric Cards (Zero Fake Defaults) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Readiness Score */}
        <Card className="flex flex-col justify-between hover:border-indigo-200 transition-all group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Placement Readiness
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                <Award className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-extrabold text-slate-900">
                {hasReadinessScore ? `${readiness.overallScore}%` : 'Unassessed'}
              </div>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                  hasReadinessScore && readiness.overallScore >= 75
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : hasReadinessScore
                    ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
                    : 'text-slate-600 bg-slate-100 border-slate-200'
                }`}
              >
                {readiness?.readinessLevel || 'Pending Evidence'}
              </span>
            </div>

            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              {hasReadinessScore
                ? `${readiness.assessedCategoriesCount || 0} of 6 factors verified`
                : 'Complete evaluations to calculate score'}
            </span>
          </div>

          <div className="mt-4">
            <ProgressBar value={readiness?.overallScore || 0} showPercent={false} color="indigo" />
          </div>
        </Card>

        {/* Metric 2: Roadmap Progress */}
        <Card className="flex flex-col justify-between hover:border-emerald-200 transition-all group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Roadmap Milestones
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                <Map className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-extrabold text-slate-900">
                {hasRoadmap ? `${roadmap.overallProgress || 0}%` : '0%'}
              </div>
              <span className="text-xs font-medium text-slate-500">
                {hasRoadmap ? `${roadmap.phases?.length || 0} Phases` : 'Not Generated'}
              </span>
            </div>

            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              {hasRoadmap
                ? `${roadmap.completedHours || 0} of ${roadmap.totalEstimatedHours || 0} hrs completed`
                : 'Generate your roadmap to track study milestones'}
            </span>
          </div>

          <div className="mt-4">
            <ProgressBar value={roadmap?.overallProgress || 0} showPercent={false} color="emerald" />
          </div>
        </Card>

        {/* Metric 3: Skill Gap Score */}
        <Card className="flex flex-col justify-between hover:border-amber-200 transition-all group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Skill Gap Coverage
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                <GitBranch className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-extrabold text-slate-900">
                {gapAnalysis?.overallGapScore !== undefined ? `${gapAnalysis.overallGapScore}%` : 'Pending'}
              </div>
              {gapAnalysis && (
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  {gapAnalysis.gapSkillsCount || 0} Gaps
                </span>
              )}
            </div>

            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              {gapAnalysis
                ? `${gapAnalysis.readySkillsCount || 0} ready, ${gapAnalysis.gapSkillsCount || 0} missing`
                : 'Set target role & skills to calculate gaps'}
            </span>
          </div>

          <div className="mt-4">
            <ProgressBar value={gapAnalysis?.overallGapScore || 0} showPercent={false} color="amber" />
          </div>
        </Card>

        {/* Metric 4: Graduation Milestones */}
        <Card className="flex flex-col justify-between hover:border-violet-200 transition-all group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Degree Milestones
              </span>
              <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 group-hover:scale-110 transition-transform">
                <Calendar className="w-4 h-4" />
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-extrabold text-slate-900">
                {milestones.filter((m) => m.status === 'completed').length} / {milestones.length}
              </div>
              <span className="text-xs font-medium text-slate-500">
                Cleared
              </span>
            </div>

            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              {milestones.length > 0
                ? `${milestones.filter((m) => m.status === 'pending').length} deliverables pending`
                : 'Track semester & placement timeline'}
            </span>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={milestones.length > 0 ? (milestones.filter((m) => m.status === 'completed').length / milestones.length) * 100 : 0}
              showPercent={false}
              color="indigo"
            />
          </div>
        </Card>
      </div>

      {/* Main Content Grid: Priorities & Real Evidence Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Today's Priorities */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200/80">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Today's Daily Priorities
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ranked by deadline urgency, skill-gap severity, and study hour limits.
                </p>
              </div>
              <Link to="/priorities" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {priorities.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-xl bg-slate-50/70 border border-dashed border-slate-200">
                <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">No active priorities scheduled for today.</p>
                <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                  Generate your adaptive roadmap or declare study hours to automatically receive daily focused tasks.
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <Link to="/roadmap">
                    <Button variant="primary" size="sm">
                      Generate Roadmap
                    </Button>
                  </Link>
                  <Link to="/study-planner">
                    <Button variant="outline" size="sm">
                      Open Study Planner
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {priorities.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-start justify-between p-3.5 rounded-xl border transition-all ${
                      p.completed
                        ? 'bg-slate-50/60 border-slate-200/60 opacity-60'
                        : 'bg-white border-slate-200/80 hover:border-indigo-200 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleTogglePriority(p.id, p.completed)}
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center transition-all ${
                          p.completed
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 hover:border-indigo-500'
                        }`}
                      >
                        {p.completed && <CheckCircle2 className="w-3 h-3" />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              p.completed ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {p.title}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              p.priorityLevel === 'Urgent'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}
                          >
                            {p.priorityLevel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">{p.reason}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded ml-3 shrink-0">
                      {p.estimatedMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Real Input / Action Modules Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link to="/resume-builder" className="block group">
              <Card hoverable className="p-4 flex items-center gap-3 border-slate-200/80 group-hover:border-indigo-300">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-xs">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    Build My Resume
                  </h4>
                  <p className="text-[11px] text-slate-500">Edit experience &amp; export PDF</p>
                </div>
              </Card>
            </Link>

            <Link to="/projects" className="block group">
              <Card hoverable className="p-4 flex items-center gap-3 border-slate-200/80 group-hover:border-indigo-300">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all shadow-xs">
                  <Code2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
                    Submit GitHub Repo
                  </h4>
                  <p className="text-[11px] text-slate-500">Get automated rubric grade</p>
                </div>
              </Card>
            </Link>

            <Link to="/reflections" className="block group">
              <Card hoverable className="p-4 flex items-center gap-3 border-slate-200/80 group-hover:border-indigo-300">
                <div className="w-9 h-9 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 group-hover:bg-violet-600 group-hover:text-white transition-all shadow-xs">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-violet-700 transition-colors">
                    Log Daily Study
                  </h4>
                  <p className="text-[11px] text-slate-500">Record learning &amp; confidence</p>
                </div>
              </Card>
            </Link>
          </div>
        </div>

        {/* Right Column: Genuine Evidence Breakdown */}
        <div className="space-y-6">
          <Card className="border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Placement Evidence Breakdown
              </h3>
              <Link to="/readiness" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                Full Rubric
              </Link>
            </div>

            <div className="space-y-3.5">
              {/* Category 1: Technical Skills */}
              {(() => {
                const cat = readiness?.categories?.technicalSkills;
                const isAssessed = cat?.isAssessed || false;
                const score = cat?.score || 0;
                return (
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-700 font-medium">Technical Skills (25%)</span>
                      {isAssessed ? (
                        <span className="font-bold text-slate-900">{score}%</span>
                      ) : (
                        <Link to="/progress" className="text-[11px] text-indigo-600 font-semibold hover:underline">
                          + Verify Skills
                        </Link>
                      )}
                    </div>
                    <ProgressBar value={score} showPercent={false} color={isAssessed ? 'indigo' : 'indigo'} />
                  </div>
                );
              })()}

              {/* Category 2: DSA */}
              {(() => {
                const cat = readiness?.categories?.problemSolvingDSA;
                const isAssessed = cat?.isAssessed || false;
                const score = cat?.score || 0;
                return (
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-700 font-medium">Problem Solving &amp; DSA (15%)</span>
                      {isAssessed ? (
                        <span className="font-bold text-slate-900">{score}%</span>
                      ) : (
                        <Link to="/progress" className="text-[11px] text-indigo-600 font-semibold hover:underline">
                          + Assess DSA
                        </Link>
                      )}
                    </div>
                    <ProgressBar value={score} showPercent={false} color="indigo" />
                  </div>
                );
              })()}

              {/* Category 3: Projects */}
              {(() => {
                const cat = readiness?.categories?.projectQuality;
                const isAssessed = cat?.isAssessed || false;
                const score = cat?.score || 0;
                return (
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-700 font-medium">Project Quality &amp; Architecture (20%)</span>
                      {isAssessed ? (
                        <span className="font-bold text-slate-900">{score}%</span>
                      ) : (
                        <Link to="/projects" className="text-[11px] text-indigo-600 font-semibold hover:underline">
                          + Submit Repo
                        </Link>
                      )}
                    </div>
                    <ProgressBar value={score} showPercent={false} color="indigo" />
                  </div>
                );
              })()}

              {/* Category 4: Resume */}
              {(() => {
                const cat = readiness?.categories?.resumeQuality;
                const isAssessed = cat?.isAssessed || false;
                const score = cat?.score || 0;
                return (
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-700 font-medium">Resume &amp; JD Match (15%)</span>
                      {isAssessed ? (
                        <span className="font-bold text-slate-900">{score}%</span>
                      ) : (
                        <Link to="/resume-analyzer" className="text-[11px] text-indigo-600 font-semibold hover:underline">
                          + Scan Resume
                        </Link>
                      )}
                    </div>
                    <ProgressBar value={score} showPercent={false} color="indigo" />
                  </div>
                );
              })()}

              {/* Category 5: Mock Interview */}
              {(() => {
                const cat = readiness?.categories?.interviewPerformance;
                const isAssessed = cat?.isAssessed || false;
                const score = cat?.score || 0;
                return (
                  <div>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-slate-700 font-medium">Mock Interview Rubric (15%)</span>
                      {isAssessed ? (
                        <span className="font-bold text-slate-900">{score}%</span>
                      ) : (
                        <Link to="/mock-interview" className="text-[11px] text-indigo-600 font-semibold hover:underline">
                          + Start Drill
                        </Link>
                      )}
                    </div>
                    <ProgressBar value={score} showPercent={false} color="indigo" />
                  </div>
                );
              })()}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Recommended Next Step
              </span>
              <p className="text-xs text-slate-600 leading-relaxed bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100">
                {readiness?.recommendedActions?.[0] || 'Select your target career role in the Career Discovery module to begin.'}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
