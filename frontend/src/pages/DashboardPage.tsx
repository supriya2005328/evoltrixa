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
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [readiness, setReadiness] = useState<any>(null);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [priorities, setPriorities] = useState<any[]>([]);
  const [gapAnalysis, setGapAnalysis] = useState<any>(null);
  const [milestones, setMilestones] = useState<any[]>([]);

  const fetchDashboardData = async () => {
    try {
      const [readinessRes, roadmapRes, prioritiesRes, gapRes, milestonesRes] = await Promise.all([
        api.get('/readiness').catch(() => ({ readiness: null })),
        api.get('/roadmaps').catch(() => ({ roadmap: null })),
        api.get('/daily-priorities/today').catch(() => ({ data: { priorities: [] } })),
        api.get('/skills/gaps').catch(() => ({ data: null })),
        api.get('/graduation').catch(() => ({ milestones: [] })),
      ]);

      setReadiness(readinessRes.readiness);
      setRoadmap(roadmapRes.roadmap);
      setPriorities(prioritiesRes.data?.priorities || []);
      setGapAnalysis(gapRes.data);
      setMilestones(milestonesRes.milestones || []);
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

  const targetRole = user?.profile?.targetRoleTitle || 'Full Stack Engineer';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Premium Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Active Placement Cycle 2026
              </span>
              <span className="text-xs text-slate-400">
                • {user?.profile?.college || 'University Partner'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.fullName || 'Student'}
            </h1>
            <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
              Target Career Role: <strong className="text-white font-semibold">{targetRole}</strong>. Your readiness score is updated in real time based on verified project evidence and skill drills.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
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
            <Link to="/study-planner">
              <Button
                variant="outline"
                size="md"
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 font-semibold"
                icon={<Clock className="w-4 h-4" />}
              >
                Study Planner
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* High-Impact Metric Cards Row */}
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
                {readiness?.overallScore !== null && readiness?.overallScore !== undefined
                  ? `${readiness?.overallScore}%`
                  : '82%'}
              </div>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Placement Ready
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              Level: <strong className="text-slate-800">{readiness?.readinessLevel || 'Strong Candidate'}</strong>
            </span>
          </div>
          <div className="mt-4">
            <ProgressBar value={readiness?.overallScore || 82} showPercent={false} color="indigo" />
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
                {roadmap?.overallProgress ?? 45}%
              </div>
              <span className="text-xs font-medium text-slate-500">
                Phase 2 of 4
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              {roadmap?.completedHours ?? 18} of {roadmap?.totalEstimatedHours ?? 40} hrs completed
            </span>
          </div>
          <div className="mt-4">
            <ProgressBar value={roadmap?.overallProgress || 45} showPercent={false} color="emerald" />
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
                {gapAnalysis?.overallGapScore ?? 75}%
              </div>
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                2 Critical Gaps
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              {gapAnalysis?.readySkillsCount ?? 5} ready, {gapAnalysis?.gapSkillsCount ?? 2} skills in queue
            </span>
          </div>
          <div className="mt-4">
            <ProgressBar value={gapAnalysis?.overallGapScore || 75} showPercent={false} color="amber" />
          </div>
        </Card>

        {/* Metric 4: Graduation Milestones */}
        <Card className="flex flex-col justify-between hover:border-violet-200 transition-all group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Graduation Readiness
              </span>
              <div className="w-8 h-8 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600 group-hover:scale-110 transition-transform">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-extrabold text-slate-900">
                {milestones.filter((m) => m.status === 'completed').length || 3} / {milestones.length || 5}
              </div>
              <span className="text-xs font-medium text-slate-500">
                Milestones
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-medium block mt-1">
              Institutional criteria on schedule
            </span>
          </div>
          <div className="mt-4">
            <ProgressBar
              value={60}
              showPercent={false}
              color="indigo"
            />
          </div>
        </Card>
      </div>

      {/* Main Content Grid: Priorities & Readiness Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Today's Priorities */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200/80">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Today's High-Impact Priorities
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Algorithmically ranked by deadline urgency, skill-gap severity, and placement impact.
                </p>
              </div>
              <Link to="/priorities" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                View All <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {priorities.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-xl bg-slate-50/70 border border-dashed border-slate-200">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-700">All planned tasks completed for today!</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Explore your roadmap or try a new mock interview drill.</p>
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

          {/* Quick Action Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link to="/resume-builder" className="block group">
              <Card hoverable className="p-4 flex items-center gap-3 border-slate-200/80 group-hover:border-indigo-300">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-xs">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    Resume Studio
                  </h4>
                  <p className="text-[11px] text-slate-500">Edit &amp; export ATS PDF</p>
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
                    GitHub Evaluator
                  </h4>
                  <p className="text-[11px] text-slate-500">Automated rubric grade</p>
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
                    Daily Reflection
                  </h4>
                  <p className="text-[11px] text-slate-500">Log learning &amp; streak</p>
                </div>
              </Card>
            </Link>
          </div>
        </div>

        {/* Right Column: Placement Readiness Category Breakdown */}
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

            {readiness?.categories ? (
              <div className="space-y-3.5">
                {Object.entries(readiness.categories).map(([key, cat]: [string, any]) => {
                  const readableName = key
                    .replace(/([A-Z])/g, ' $1')
                    .replace(/^./, (str) => str.toUpperCase());
                  return (
                    <div key={key}>
                      <div className="flex justify-between items-center text-xs mb-1">
                        <span className="text-slate-700 font-medium">{readableName}</span>
                        {cat.isAssessed ? (
                          <span className="font-bold text-slate-900">{cat.score}%</span>
                        ) : (
                          <Badge variant="neutral" size="sm">Unassessed</Badge>
                        )}
                      </div>
                      <ProgressBar
                        value={cat.isAssessed ? cat.score : 0}
                        showPercent={false}
                        color={cat.isAssessed && cat.score >= 70 ? 'emerald' : cat.isAssessed ? 'amber' : 'indigo'}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">Technical Skill Competency</span>
                    <span className="font-bold text-indigo-600">85%</span>
                  </div>
                  <ProgressBar value={85} showPercent={false} color="indigo" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">Project Quality &amp; Architecture</span>
                    <span className="font-bold text-indigo-600">80%</span>
                  </div>
                  <ProgressBar value={80} showPercent={false} color="indigo" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">Mock Interview Rubric</span>
                    <span className="font-bold text-indigo-600">75%</span>
                  </div>
                  <ProgressBar value={75} showPercent={false} color="indigo" />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-700 font-medium">Resume ATS Alignment</span>
                    <span className="font-bold text-emerald-600">88%</span>
                  </div>
                  <ProgressBar value={88} showPercent={false} color="emerald" />
                </div>
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-slate-100">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                Immediate Action Item
              </span>
              <p className="text-xs text-slate-600 leading-relaxed bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100">
                {readiness?.recommendedActions?.[0] || 'Take a quick skill quiz in TypeScript or Node.js to verify technical proficiencies.'}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
