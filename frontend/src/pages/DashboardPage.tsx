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

  const targetRole = user?.profile?.targetRoleTitle || 'Full-Stack Developer';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">
              Welcome back, {user?.fullName || 'Student'}
            </h1>
            <Badge variant="primary" size="sm">
              Batch {user?.profile?.graduationYear || 2026}
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Targeting: <strong className="text-stone-800 font-semibold">{targetRole}</strong> at {user?.profile?.college || 'University'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/study-planner">
            <Button variant="outline" size="sm" icon={<Clock className="w-3.5 h-3.5" />}>
              Study Planner
            </Button>
          </Link>
          <Link to="/mock-interview">
            <Button size="sm" icon={<MessagesSquare className="w-3.5 h-3.5" />}>
              Start Mock Drill
            </Button>
          </Link>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Readiness Score */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Placement Readiness</span>
            <Award className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-stone-900">
              {readiness?.overallScore !== null ? `${readiness?.overallScore}%` : 'Unassessed'}
            </div>
            <span className="text-[11px] text-stone-500 font-medium">
              Level: <strong className="text-stone-800">{readiness?.readinessLevel || 'Developing'}</strong>
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={readiness?.overallScore || 0} showPercent={false} color="indigo" />
          </div>
        </Card>

        {/* Metric 2: Roadmap Progress */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Roadmap Milestones</span>
            <Map className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-stone-900">
              {roadmap?.overallProgress ?? 0}%
            </div>
            <span className="text-[11px] text-stone-500 font-medium">
              {roadmap?.completedHours ?? 0} of {roadmap?.totalEstimatedHours ?? 0} hrs completed
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={roadmap?.overallProgress || 0} showPercent={false} color="emerald" />
          </div>
        </Card>

        {/* Metric 3: Skill Gap Score */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Skill Gap Coverage</span>
            <GitBranch className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-stone-900">
              {gapAnalysis?.overallGapScore ?? 65}%
            </div>
            <span className="text-[11px] text-stone-500 font-medium">
              {gapAnalysis?.readySkillsCount ?? 0} ready, {gapAnalysis?.gapSkillsCount ?? 0} gaps
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar value={gapAnalysis?.overallGapScore || 65} showPercent={false} color="amber" />
          </div>
        </Card>

        {/* Metric 4: Graduation Milestones */}
        <Card className="flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Graduation Readiness</span>
            <Calendar className="w-4 h-4 text-indigo-600" />
          </div>
          <div>
            <div className="text-2xl font-bold text-stone-900">
              {milestones.filter((m) => m.status === 'completed').length} / {milestones.length || 5}
            </div>
            <span className="text-[11px] text-stone-500 font-medium">
              Institutional milestones cleared
            </span>
          </div>
          <div className="mt-3">
            <ProgressBar
              value={milestones.length > 0 ? (milestones.filter((m) => m.status === 'completed').length / milestones.length) * 100 : 0}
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
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900">Today's High-Impact Priorities</h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Algorithmically ranked by deadline urgency, skill-gap severity, and placement impact.
                </p>
              </div>
              <Link to="/priorities" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                View All
              </Link>
            </div>

            {priorities.length === 0 ? (
              <div className="text-center py-6 text-xs text-stone-400">
                No priorities generated for today. Check your study plan.
              </div>
            ) : (
              <div className="space-y-2.5">
                {priorities.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-start justify-between p-3 rounded-lg border transition-all ${
                      p.completed ? 'bg-stone-50/60 border-stone-200/60 opacity-75' : 'bg-white border-stone-200'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleTogglePriority(p.id, p.completed)}
                        className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          p.completed ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-stone-300 hover:border-stone-400'
                        }`}
                      >
                        {p.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs font-semibold ${p.completed ? 'line-through text-stone-400' : 'text-stone-800'}`}>
                            {p.title}
                          </span>
                          <Badge variant={p.priorityLevel === 'Urgent' ? 'danger' : 'warning'} size="sm">
                            {p.priorityLevel}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-stone-500 mt-0.5">{p.reason}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium text-stone-400 whitespace-nowrap ml-2">
                      {p.estimatedMinutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Quick Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link to="/resume-builder" className="block">
              <Card hoverable className="p-4 flex items-center gap-3">
                <FileText className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-stone-900">Resume Builder</h4>
                  <p className="text-[11px] text-stone-500">Edit & export ATS-ready resume</p>
                </div>
              </Card>
            </Link>

            <Link to="/projects" className="block">
              <Card hoverable className="p-4 flex items-center gap-3">
                <Code2 className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-stone-900">Project Evaluator</h4>
                  <p className="text-[11px] text-stone-500">Submit GitHub repo for rubric</p>
                </div>
              </Card>
            </Link>

            <Link to="/reflections" className="block">
              <Card hoverable className="p-4 flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-indigo-600 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-stone-900">Daily Reflection</h4>
                  <p className="text-[11px] text-stone-500">Log learning & lessons learned</p>
                </div>
              </Card>
            </Link>
          </div>
        </div>

        {/* Right Column: Placement Readiness Category Breakdown */}
        <div className="space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-stone-900">Placement Evidence Breakdown</h3>
              <Link to="/readiness" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                Detailed Rubric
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
                        <span className="text-stone-700 font-medium">{readableName}</span>
                        {cat.isAssessed ? (
                          <span className="font-semibold text-stone-900">{cat.score}%</span>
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
              <div className="text-xs text-stone-400 text-center py-4">
                No readiness metrics calculated yet.
              </div>
            )}

            <div className="mt-5 pt-4 border-t border-stone-100">
              <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block mb-2">
                Immediate Action Item
              </span>
              <p className="text-xs text-stone-600 leading-relaxed">
                {readiness?.recommendedActions?.[0] || 'Take a quick skill quiz to verify technical proficiencies.'}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
