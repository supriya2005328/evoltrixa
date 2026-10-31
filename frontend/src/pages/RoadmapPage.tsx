import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  Map,
  CheckCircle2,
  Circle,
  Clock,
  Calendar,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const RoadmapPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [roadmap, setRoadmap] = useState<any>(null);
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
      <Card className="p-8 text-center">
        <Map className="w-8 h-8 text-stone-400 mx-auto mb-2" />
        <h3 className="text-sm font-semibold text-stone-900">No Active Roadmap</h3>
        <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-4">
          Select a target career role to generate an adaptive step-by-step roadmap.
        </p>
        <Button size="sm" onClick={handleRegenerate} loading={regenerating}>
          Generate Roadmap Now
        </Button>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Adaptive Career Roadmap</h1>
            <Badge variant="primary" size="sm">{roadmap.targetRoleTitle}</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Paced for {user?.profile?.availableStudyHours || 2} hours/day • Target Deadline: {new Date(roadmap.targetDeadline).toLocaleDateString()}
          </p>
        </div>

        <div className="flex items-center gap-3">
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

      {/* Progress Card */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <div>
            <span className="text-xs font-semibold text-stone-500">Overall Milestone Progress</span>
            <div className="text-2xl font-bold text-stone-900">{roadmap.overallProgress}% Complete</div>
          </div>
          <div className="flex items-center gap-4 text-xs text-stone-600">
            <div>
              <span className="text-stone-400 block text-[10px]">COMPLETED</span>
              <span className="font-semibold">{roadmap.completedHours} hrs</span>
            </div>
            <div className="h-6 w-px bg-stone-200" />
            <div>
              <span className="text-stone-400 block text-[10px]">TOTAL ESTIMATED</span>
              <span className="font-semibold">{roadmap.totalEstimatedHours} hrs</span>
            </div>
            <div className="h-6 w-px bg-stone-200" />
            <div>
              <span className="text-stone-400 block text-[10px]">PHASES</span>
              <span className="font-semibold">4 Phases</span>
            </div>
          </div>
        </div>
        <ProgressBar value={roadmap.overallProgress} color="indigo" showPercent={false} />
      </Card>

      {/* Sequential Phases */}
      <div className="space-y-4">
        {roadmap.phases?.map((phase: any) => {
          const isExpanded = expandedPhases[phase.phaseNumber] ?? true;
          const completedTasksCount = phase.tasks?.filter((t: any) => t.isCompleted).length || 0;
          const totalTasksCount = phase.tasks?.length || 0;
          const phaseProgress = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

          return (
            <Card key={phase.phaseNumber} className="p-0 overflow-hidden">
              {/* Phase Header */}
              <div
                onClick={() => togglePhaseExpand(phase.phaseNumber)}
                className="p-4 sm:p-5 flex items-center justify-between bg-stone-50/50 hover:bg-stone-50 cursor-pointer border-b border-stone-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-md bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {phase.phaseNumber}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-900">{phase.title}</h3>
                      <Badge variant={phaseProgress === 100 ? 'success' : 'default'} size="sm">
                        {completedTasksCount}/{totalTasksCount} Done
                      </Badge>
                    </div>
                    <p className="text-xs text-stone-500 mt-0.5">{phase.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:block w-28">
                    <ProgressBar value={phaseProgress} showPercent={false} color={phaseProgress === 100 ? 'emerald' : 'indigo'} />
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-stone-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-stone-400" />
                  )}
                </div>
              </div>

              {/* Phase Tasks (when expanded) */}
              {isExpanded && (
                <div className="p-4 sm:p-5 divide-y divide-stone-100">
                  {phase.tasks?.map((task: any) => (
                    <div
                      key={task._id}
                      className={`py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 transition-all ${
                        task.isCompleted ? 'opacity-70' : ''
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => handleToggleTask(task._id, task.isCompleted)}
                          className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                            task.isCompleted
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-stone-300 hover:border-stone-400'
                          }`}
                        >
                          {task.isCompleted && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-semibold ${task.isCompleted ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                              {task.title}
                            </span>
                            <Badge variant="neutral" size="sm">{task.category}</Badge>
                          </div>
                          <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">{task.description}</p>

                          {/* Subtasks */}
                          {task.subtasks?.length > 0 && (
                            <div className="mt-2 pl-2 border-l-2 border-stone-200 space-y-1">
                              {task.subtasks.map((st: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-1.5 text-[11px] text-stone-600">
                                  <span className={`w-1 h-1 rounded-full ${task.isCompleted || st.completed ? 'bg-emerald-500' : 'bg-stone-300'}`} />
                                  <span className={task.isCompleted || st.completed ? 'line-through text-stone-400' : ''}>
                                    {st.title}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-end shrink-0 text-right text-[11px]">
                        <span className="flex items-center gap-1 text-stone-500 font-medium">
                          <Clock className="w-3 h-3 text-stone-400" />
                          {task.estimatedHours}h
                        </span>
                        <span className="text-[10px] text-stone-400 mt-0.5 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-stone-300" />
                          Due: {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
};
