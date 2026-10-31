import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';
import {
  BookOpenCheck,
  Save,
  CheckCircle2,
  Sparkles,
  Calendar,
  Lock,
} from 'lucide-react';

export const DailyReflectionPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [todayReflection, setTodayReflection] = useState({
    whatStudied: '',
    whatCompleted: '',
    difficulties: '',
    lessonsLearned: '',
    confidenceRating: 4,
    goalsProgress: '',
    plansForTomorrow: '',
  });
  const [weeklySummary, setWeeklySummary] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  const fetchReflectionData = async () => {
    try {
      setLoading(true);
      const [todayRes, summaryRes, historyRes] = await Promise.all([
        api.get('/reflections/today'),
        api.get('/reflections/weekly-summary'),
        api.get('/reflections'),
      ]);

      if (todayRes.reflection) {
        setTodayReflection(todayRes.reflection);
      }
      setWeeklySummary(summaryRes);
      setHistory(historyRes.reflections || []);
    } catch (err) {
      console.error('Failed to load reflection records', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReflectionData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!todayReflection.whatStudied.trim()) return;

    setSaving(true);
    setSavedSuccess(false);

    try {
      await api.post('/reflections', todayReflection);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      await fetchReflectionData();
    } catch (err) {
      console.error('Failed to save reflection', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading confidential reflection logs..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Daily Study Reflection</h1>
            <Badge variant="neutral" size="sm">
              <Lock className="w-3 h-3 text-stone-500" /> Private & Confidential
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Build deliberate metacognitive habits by cataloging study milestones, roadblocks, and self-efficacy.
          </p>
        </div>

        {savedSuccess && (
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Today's reflection saved!
          </span>
        )}
      </div>

      {/* Weekly AI / Deterministic Summary */}
      {weeklySummary && (
        <Card className="p-5 bg-indigo-50/30 border-indigo-200/60">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                7-Day Synthesis & Trajectory Insight
              </h3>
            </div>
            {weeklySummary.source && <SourceIndicator source={weeklySummary.source} />}
          </div>
          <p className="text-xs text-stone-700 leading-relaxed font-medium">
            {weeklySummary.summary}
          </p>
          <div className="mt-3 flex items-center gap-4 text-[11px] text-stone-500">
            <span>Reflections Logged: <strong>{weeklySummary.reflectionsCount || 0}</strong></span>
            {weeklySummary.averageConfidence && (
              <>
                <span>•</span>
                <span>Average Confidence Rating: <strong>{weeklySummary.averageConfidence} / 5</strong></span>
              </>
            )}
          </div>
        </Card>
      )}

      {/* Main Grid: Today's Log Form & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Reflection Form */}
        <div className="lg:col-span-7">
          <Card className="p-6">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
              <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-stone-400" />
                Today's Learning Entry — {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  What technical concepts or chapters did you study today? *
                </label>
                <textarea
                  rows={3}
                  required
                  value={todayReflection.whatStudied}
                  onChange={(e) => setTodayReflection({ ...todayReflection, whatStudied: e.target.value })}
                  placeholder="e.g. Practiced binary tree BFS algorithms, built Express route validation with Zod..."
                  className="w-full p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  What concrete deliverables or tasks did you complete?
                </label>
                <textarea
                  rows={2}
                  value={todayReflection.whatCompleted}
                  onChange={(e) => setTodayReflection({ ...todayReflection, whatCompleted: e.target.value })}
                  placeholder="e.g. Finished roadmap Phase 1 Task #2, passed JavaScript assessment with 85%..."
                  className="w-full p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Difficulties & Technical Obstacles Encountered
                  </label>
                  <textarea
                    rows={2}
                    value={todayReflection.difficulties}
                    onChange={(e) => setTodayReflection({ ...todayReflection, difficulties: e.target.value })}
                    placeholder="e.g. Confused about CORS preflight OPTIONS behavior..."
                    className="w-full p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Key Lessons Learned or Takeaways
                  </label>
                  <textarea
                    rows={2}
                    value={todayReflection.lessonsLearned}
                    onChange={(e) => setTodayReflection({ ...todayReflection, lessonsLearned: e.target.value })}
                    placeholder="e.g. SameSite cookies require exact domain matching in production..."
                    className="w-full p-2.5 border border-stone-300 rounded outline-none leading-relaxed"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Self-Efficacy & Confidence Rating (1: Overwhelmed to 5: Highly Confident)
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setTodayReflection({ ...todayReflection, confidenceRating: val })}
                      className={`py-1.5 px-3 rounded border text-xs font-bold transition-colors ${
                        todayReflection.confidenceRating === val
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {val} {val === 1 ? '— Low' : val === 5 ? '— High' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Tomorrow's Target Priority
                </label>
                <input
                  type="text"
                  value={todayReflection.plansForTomorrow}
                  onChange={(e) => setTodayReflection({ ...todayReflection, plansForTomorrow: e.target.value })}
                  placeholder="e.g. Complete 2 mock interview questions and deploy capstone repo"
                  className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <Button type="submit" loading={saving} icon={<Save className="w-3.5 h-3.5" />}>
                Record Daily Reflection
              </Button>
            </form>
          </Card>
        </div>

        {/* Right: Past Reflection Logs */}
        <div className="lg:col-span-5 space-y-3">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block">
            Recent Log Entries ({history.length})
          </span>

          {history.length === 0 ? (
            <Card className="p-8 text-center text-stone-400 text-xs">
              No previous reflections logged. Fill out your first entry on the left!
            </Card>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
              {history.map((log) => (
                <Card key={log._id} className="p-4 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between pb-1 border-b border-stone-100">
                    <span className="font-bold text-stone-900">
                      {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                    <Badge variant="primary" size="sm">Confidence: {log.confidenceRating}/5</Badge>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 uppercase font-semibold block">Studied:</span>
                    <p className="text-stone-700 leading-relaxed">{log.whatStudied}</p>
                  </div>
                  {log.lessonsLearned && (
                    <div className="pt-1">
                      <span className="text-[10px] text-stone-400 uppercase font-semibold block">Lesson:</span>
                      <p className="text-stone-600 italic leading-relaxed">{log.lessonsLearned}</p>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
