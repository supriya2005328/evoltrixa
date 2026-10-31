import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  RefreshCw,
  ArrowRight,
  Flame,
  Calendar,
} from 'lucide-react';

export const DailyPrioritiesPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [priorityDoc, setPriorityDoc] = useState<any>(null);

  const fetchPriorities = async (force = false) => {
    try {
      if (force) setRefreshing(true);
      else setLoading(true);

      const res = await api.get('/daily-priorities/today', { refresh: force ? 'true' : undefined });
      setPriorityDoc(res.data);
    } catch (err) {
      console.error('Failed to load daily priorities', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPriorities();
  }, []);

  const handleToggleCompleted = async (id: string, current: boolean) => {
    try {
      await api.patch(`/daily-priorities/${id}`, { completed: !current });
      setPriorityDoc((prev: any) => ({
        ...prev,
        priorities: prev.priorities.map((p: any) =>
          p.id === id ? { ...p, completed: !current } : p
        ),
      }));
    } catch (err) {
      console.error('Failed to update priority item', err);
    }
  };

  const handleToggleDeferred = async (id: string, current: boolean) => {
    try {
      await api.patch(`/daily-priorities/${id}`, { deferred: !current });
      setPriorityDoc((prev: any) => ({
        ...prev,
        priorities: prev.priorities.map((p: any) =>
          p.id === id ? { ...p, deferred: !current } : p
        ),
      }));
    } catch (err) {
      console.error('Failed to defer priority item', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Ranking today's critical path priorities..." />;
  }

  const priorities = priorityDoc?.priorities || [];
  const completedCount = priorities.filter((p: any) => p.completed).length;
  const progressPercent = priorities.length > 0 ? Math.round((completedCount / priorities.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Daily Task Priorities</h1>
            {priorityDoc && <SourceIndicator source={priorityDoc.source} />}
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Calculated daily from upcoming deadlines, roadmap prerequisites, and critical skill gap severities.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          loading={refreshing}
          onClick={() => fetchPriorities(true)}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Recalculate Priorities
        </Button>
      </div>

      {/* Progress Card */}
      <Card className="p-5">
        <div className="flex justify-between items-center text-xs text-stone-600 mb-2 font-medium">
          <span>Today's Execution Progress ({completedCount} of {priorities.length} Tasks Cleared)</span>
          <span className="font-bold text-stone-900">{progressPercent}%</span>
        </div>
        <ProgressBar value={progressPercent} color="indigo" showPercent={false} />
      </Card>

      {/* Priorities List */}
      <div className="space-y-3.5">
        {priorities.map((p: any) => (
          <Card
            key={p.id}
            className={`p-5 transition-all ${
              p.completed
                ? 'bg-stone-50/70 border-stone-200/60 opacity-70'
                : p.deferred
                ? 'bg-stone-50/40 border-dashed border-stone-300'
                : 'bg-white border-stone-200'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => handleToggleCompleted(p.id, p.completed)}
                  className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                    p.completed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-stone-300 hover:border-stone-400 bg-white'
                  }`}
                >
                  {p.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className={`text-sm font-bold ${p.completed ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                      {p.title}
                    </h3>
                    <Badge
                      variant={p.priorityLevel === 'Urgent' ? 'danger' : p.priorityLevel === 'High' ? 'warning' : 'neutral'}
                      size="sm"
                    >
                      {p.priorityLevel === 'Urgent' && <Flame className="w-3 h-3 text-rose-600" />}
                      {p.priorityLevel}
                    </Badge>
                    <Badge variant="neutral" size="sm">{p.category}</Badge>
                    {p.deferred && <Badge variant="neutral" size="sm">Deferred to Tomorrow</Badge>}
                  </div>

                  <p className="text-xs text-stone-600 leading-relaxed font-medium">
                    <strong className="text-stone-700">Prioritization Reason:</strong> {p.reason}
                  </p>

                  <div className="flex items-center gap-4 text-[11px] text-stone-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Est. Time: {p.estimatedMinutes} minutes
                    </span>
                    <span>•</span>
                    <span className="capitalize">Source: {p.sourceModule.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleToggleDeferred(p.id, p.deferred)}
                  className="text-[11px]"
                >
                  {p.deferred ? 'Restore to Today' : 'Defer to Tomorrow'}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
