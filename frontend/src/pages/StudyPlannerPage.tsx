import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  RefreshCw,
  AlertCircle,
  Calendar,
} from 'lucide-react';

export const StudyPlannerPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [regenerating, setRegenerating] = useState(false);
  const [plan, setPlan] = useState<any>(null);

  const fetchPlan = async () => {
    try {
      setLoading(true);
      const res = await api.get('/study-plans');
      setPlan(res.plan);
    } catch (err) {
      console.error('Failed to load study plan', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleRegenerate = async () => {
    setRegenerating(true);
    try {
      const res = await api.post('/study-plans/generate');
      setPlan(res.plan);
    } catch (err) {
      console.error('Failed to regenerate study plan', err);
    } finally {
      setRegenerating(false);
    }
  };

  const handleToggleTask = async (taskId: string, currentStatus: boolean) => {
    if (!plan) return;
    try {
      const res = await api.patch(`/study-plans/${plan._id}/tasks/${taskId}/toggle`, {
        completed: !currentStatus,
      });
      setPlan(res.plan);
    } catch (err) {
      console.error('Failed to toggle task in study plan', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Scheduling weekly study allocations..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Adaptive Study Planner</h1>
            <Badge variant="primary" size="sm">
              Cap: {plan?.availableHoursPerDay || 2} hrs/day
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Weekly task scheduling calibrated strictly within your declared availability without overload.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          loading={regenerating}
          onClick={handleRegenerate}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Regenerate Schedule
        </Button>
      </div>

      {/* Weekly Stats Bar */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <div>
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">Weekly Discipline Rate</span>
            <div className="text-2xl font-bold text-stone-900">{plan?.completionRate || 0}% Completed</div>
          </div>

          <div className="flex items-center gap-4 text-xs text-stone-600">
            <div>
              <span className="text-stone-400 block text-[10px]">TIME ALLOCATED</span>
              <span className="font-semibold">{Math.round((plan?.totalWeeklyMinutes || 0) / 60)} hrs / week</span>
            </div>
            <div className="h-6 w-px bg-stone-200" />
            <div>
              <span className="text-stone-400 block text-[10px]">TIME COMPLETED</span>
              <span className="font-semibold text-emerald-700">{Math.round((plan?.completedMinutes || 0) / 60)} hrs</span>
            </div>
            <div className="h-6 w-px bg-stone-200" />
            <div>
              <span className="text-stone-400 block text-[10px]">WEEK COMMENCING</span>
              <span className="font-semibold">{new Date(plan?.weekStartDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
        <ProgressBar value={plan?.completionRate || 0} color="indigo" showPercent={false} />
      </Card>

      {/* Days of Week Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
        {plan?.dailyPlans?.map((day: any, dIdx: number) => {
          const completedDayTasks = day.tasks?.filter((t: any) => t.completed).length || 0;
          const totalDayTasks = day.tasks?.length || 0;
          const isFull = totalDayTasks > 0 && completedDayTasks === totalDayTasks;

          return (
            <Card
              key={dIdx}
              className={`p-3.5 flex flex-col justify-between ${
                isFull ? 'bg-emerald-50/30 border-emerald-200/60' : 'bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-stone-100 mb-2">
                  <div>
                    <span className="font-bold text-xs text-stone-900">{day.dayOfWeek}</span>
                    <span className="text-[10px] text-stone-400 block">
                      {new Date(day.date).getDate()} {new Date(day.date).toLocaleString('default', { month: 'short' })}
                    </span>
                  </div>
                  <Badge variant={isFull ? 'success' : 'neutral'} size="sm">
                    {Math.round(day.totalAllocatedMinutes / 60)}h
                  </Badge>
                </div>

                {/* Day Tasks */}
                <div className="space-y-2 mt-2">
                  {day.tasks?.map((task: any) => (
                    <div
                      key={task.taskId}
                      className={`p-2 rounded border text-[11px] transition-all ${
                        task.completed
                          ? 'bg-stone-50 border-stone-200/60 opacity-60 line-through text-stone-400'
                          : 'bg-white border-stone-200 text-stone-800'
                      }`}
                    >
                      <div className="flex items-start gap-1.5">
                        <input
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => handleToggleTask(task.taskId, task.completed)}
                          className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                        <div className="flex-1">
                          <span className="font-semibold block leading-tight">{task.title}</span>
                          <span className="text-[10px] text-stone-400 block mt-0.5">
                            {task.estimatedMinutes}m • {task.category}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {day.tasks?.length === 0 && (
                    <span className="text-[10px] text-stone-400 italic block text-center py-4">
                      Rest & review day
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-stone-100 text-[10px] text-stone-400 flex justify-between">
                <span>Completed:</span>
                <span className="font-semibold text-stone-700">
                  {completedDayTasks} / {totalDayTasks}
                </span>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
