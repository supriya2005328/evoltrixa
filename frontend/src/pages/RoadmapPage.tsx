import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { CircularProgress } from '../components/ui/CircularProgress.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  Map,
  CheckCircle2,
  Clock,
  Calendar,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Filter,
  Sparkles,
} from 'lucide-react';

export const RoadmapPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [onlyPending, setOnlyPending] = useState(false);
  const [justToggledTask, setJustToggledTask] = useState<string | null>(null);
  const [expandedPhases, setExpandedPhases] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: false,
    4: false,
  });

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      const res = await api.get('/roadmaps');
      setRoadmap(res.roadmap);
    } catch (err) {
      console.error('Failed to load roadmap', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await api.post('/roadmaps/generate');
      setRoadmap(res.roadmap);
    } catch (err) {
      console.error('Failed to regenerate roadmap', err);
    } finally {
      setRegenerating(false);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: boolean) => {
    try {
      const res = await api.patch(`/roadmaps/tasks/${taskId}/toggle`, {
        isCompleted: !currentStatus,
      });
      if (!currentStatus) {
        setJustToggledTask(taskId);
        setTimeout(() => setJustToggledTask(null), 500);
      }
      setRoadmap(res.roadmap);
    } catch (err) {
      console.error('Failed to update task completion', err);
    }
  };

  const togglePhaseExpand = (phaseNum: number) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseNum]: !prev[phaseNum] }));
  };

  if (loading) {
    return <LoadingSpinner message="Synthesizing personalized study roadmap..." />;
  }

  if (!roadmap) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto mt-8">
        <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mx-auto mb-3">
          <Map className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-900">No Active Roadmap Yet</h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 mb-5 leading-relaxed">
          Select a target career role to generate an adaptive step-by-step milestone roadmap paced around your study hours.
        </p>
        <Button variant="gradient" size="md" onClick={handleRegenerate} loading={regenerating}>
          Generate Roadmap Now
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <StepGuideBanner
        stepNumber={3}
        title="Adaptive Roadmap, Study Planner & Priorities"
        guidance="Check off completed roadmap tasks to sync your Weekly Study Planner and move to Step 04 GitHub Evaluation."
        prevStepLabel="Step 02: Career & Gaps"
        prevStepHref="/careers"
        nextStepLabel="Step 04: GitHub Evaluator"
        nextStepHref="/projects"
      />
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Adaptive Career Roadmap</h1>
            <Badge variant="primary" size="md">{roadmap.targetRoleTitle}</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Paced for <strong className="text-slate-700">{user?.profile?.availableStudyHours || 2} hrs/day</strong> &bull; Target Deadline: <span className="font-mono">{new Date(roadmap.targetDeadline).toLocaleDateString()}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOnlyPending((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              onlyPending
                ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            {onlyPending ? 'Showing Pending Only' : 'Show All Tasks'}
          </button>

          <Button
            variant="outline"
            size="sm"
            loading={regenerating}
            onClick={handleRegenerate}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Regenerate Roadmap
          </Button>
        </div>
      </div>

      {/* Hero Progress Summary with Radial Gauge */}
      <Card className="p-6 bg-gradient-to-r from-white via-indigo-50/30 to-teal-50/30 border-slate-200/90">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <CircularProgress
              value={roadmap.overallProgress || 0}
              size={92}
              strokeWidth={8}
              color={roadmap.overallProgress === 100 ? 'emerald' : 'teal'}
              sublabel="Done"
            />
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                Overall Milestone Progress
              </span>
              <div className="text-2xl font-extrabold text-slate-900 mt-0.5">
                {roadmap.overallProgress}% Complete
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Completing roadmap tasks automatically updates your daily priorities and study planner.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-5 text-xs text-slate-600 bg-white px-5 py-3.5 rounded-xl border border-slate-200/80 shadow-xs shrink-0">
            <div>
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Completed</span>
              <span className="font-mono font-bold text-sm text-teal-700">{roadmap.completedHours} hrs</span>
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Estimated</span>
              <span className="font-mono font-bold text-sm text-slate-900">{roadmap.totalEstimatedHours} hrs</span>
            </div>
            <div className="h-7 w-px bg-slate-200" />
            <div>
              <span className="text-slate-400 block text-[10px] font-bold uppercase">Phases</span>
              <span className="font-mono font-bold text-sm text-indigo-700">{roadmap.phases?.length || 4}</span>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={roadmap.overallProgress || 0} color="teal" showPercent={false} />
        </div>
      </Card>

      {/* Visual Connected Phase Timeline (Roadmap.sh style) */}
      <div className="relative space-y-5 pl-0 sm:pl-4">
        <div className="hidden sm:block absolute left-9 top-6 bottom-6 w-0.5 bg-slate-200 z-0" />

        {roadmap.phases?.map((phase: any) => {
          const isExpanded = expandedPhases[phase.phaseNumber] ?? true;
          const allTasks = phase.tasks || [];
          const completedTasksCount = allTasks.filter((t: any) => t.isCompleted).length;
          const totalTasksCount = allTasks.length;
          const phaseProgress = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;
          const displayTasks = onlyPending ? allTasks.filter((t: any) => !t.isCompleted) : allTasks;

          return (
            <div key={phase.phaseNumber} className="relative z-10 flex items-start gap-4">
              {/* Timeline Node Marker */}
              <div className="hidden sm:flex flex-col items-center pt-5 shrink-0">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-sm shadow-sm transition-all ${
                    phaseProgress === 100
                      ? 'bg-emerald-600 text-white'
                      : phaseProgress > 0
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-100'
                      : 'bg-white border-2 border-slate-300 text-slate-600'
                  }`}
                >
                  {phaseProgress === 100 ? <CheckCircle2 className="w-5 h-5" /> : `0${phase.phaseNumber}`}
                </div>
              </div>

              <Card className="flex-1 p-0 overflow-hidden border-slate-200/90">
                {/* Phase Header */}
                <button
                  type="button"
                  onClick={() => togglePhaseExpand(phase.phaseNumber)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between bg-slate-50/70 hover:bg-slate-100/70 border-b border-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="sm:hidden w-8 h-8 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {phase.phaseNumber}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900">{phase.title}</h3>
                        <Badge variant={phaseProgress === 100 ? 'success' : phaseProgress > 0 ? 'primary' : 'neutral'} size="sm">
                          {completedTasksCount}/{totalTasksCount} Done
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{phase.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 ml-2">
                    <CircularProgress
                      value={phaseProgress}
                      size={42}
                      strokeWidth={4}
                      color={phaseProgress === 100 ? 'emerald' : 'indigo'}
                      className="hidden sm:inline-flex"
                    />
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Phase Tasks */}
                {isExpanded && (
                  <div className="p-4 sm:p-5 space-y-3 bg-white">
                    {displayTasks.length === 0 ? (
                      <div className="text-center py-4 text-xs text-emerald-700 font-medium bg-emerald-50/60 rounded-xl border border-emerald-200/70">
                        ✓ All tasks in this phase are completed!
                      </div>
                    ) : (
                      displayTasks.map((task: any) => (
                        <div
                          key={task._id}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-all ${
                            task.isCompleted
                              ? 'bg-slate-50/70 border-slate-200/70 opacity-75'
                              : 'bg-white border-slate-200 hover:border-indigo-300 hover:shadow-xs'
                          } ${justToggledTask === task._id ? 'animate-pop ring-2 ring-emerald-400/50' : ''}`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleTask(task._id, task.isCompleted)}
                              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors shrink-0 ${
                                task.isCompleted
                                  ? 'bg-emerald-600 border-emerald-600 text-white'
                                  : 'border-slate-300 hover:border-indigo-500'
                              }`}
                            >
                              {task.isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                            </button>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`text-xs font-bold ${
                                    task.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                                  }`}
                                >
                                  {task.title}
                                </span>
                                <Badge variant="neutral" size="sm">{task.category}</Badge>
                              </div>
                              <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">{task.description}</p>

                              {task.subtasks?.length > 0 && (
                                <div className="mt-2.5 pl-3 border-l-2 border-indigo-100 space-y-1">
                                  {task.subtasks.map((st: any, idx: number) => (
                                    <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                          task.isCompleted || st.completed ? 'bg-emerald-500' : 'bg-slate-300'
                                        }`}
                                      />
                                      <span className={task.isCompleted || st.completed ? 'line-through text-slate-400' : ''}>
                                        {st.title}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0 text-[11px] gap-2 pl-8 sm:pl-0">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono font-semibold">
                              <Clock className="w-3 h-3 text-teal-600" />
                              {task.estimatedHours}h
                            </span>
                            <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-300" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
};
