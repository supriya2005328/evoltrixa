import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  GraduationCap,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  Trash2,
  ShieldCheck,
} from 'lucide-react';

export const GraduationTrackerPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'academic',
    dueDate: '',
    description: '',
  });

  const fetchMilestones = async () => {
    try {
      setLoading(true);
      const res = await api.get('/graduation');
      setMilestones(res.milestones || []);
    } catch (err) {
      console.error('Failed to load graduation milestones', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMilestones();
  }, []);

  const handleCreateMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.dueDate) return;

    try {
      await api.post('/graduation', formData);
      setModalOpen(false);
      setFormData({ title: '', category: 'academic', dueDate: '', description: '' });
      await fetchMilestones();
    } catch (err) {
      console.error('Failed to create milestone', err);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/graduation/${id}`, { status });
      await fetchMilestones();
    } catch (err) {
      console.error('Failed to update milestone status', err);
    }
  };

  const handleDeleteMilestone = async (id: string) => {
    try {
      await api.delete(`/graduation/${id}`);
      setMilestones((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      console.error('Failed to delete milestone', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading institutional graduation milestones..." />;
  }

  const completedCount = milestones.filter((m) => m.status === 'completed').length;
  const progressPercent = milestones.length > 0 ? Math.round((completedCount / milestones.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <StepGuideBanner
        stepNumber={7}
        title="Graduation, Reflections & Continuity"
        guidance="Track your final academic deliverables, capstone reviews, and daily study reflections to stay placement-ready."
        prevStepLabel="Step 06: Job Matching"
        prevStepHref="/jobs"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Institutional & Graduation Tracker</h1>
            <Badge variant="primary" size="sm">{progressPercent}% Cleared</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Track key degree milestones, capstone timelines, certifications, and placement drives.
          </p>
        </div>

        <Button size="sm" onClick={() => setModalOpen(true)} icon={<Plus className="w-3.5 h-3.5" />}>
          Add Custom Milestone
        </Button>
      </div>

      {/* Progress Bar Card */}
      <Card className="p-5">
        <div className="flex justify-between items-center text-xs text-stone-600 mb-2 font-medium">
          <span>Graduation Pipeline Progress ({completedCount} of {milestones.length} Cleared)</span>
          <span className="font-bold text-stone-900">{progressPercent}%</span>
        </div>
        <div className="w-full bg-stone-100 rounded-full h-2.5 overflow-hidden border border-stone-200/60">
          <div
            className="h-full bg-emerald-600 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </Card>

      {/* Milestones Timeline */}
      <div className="space-y-3">
        {milestones.map((m) => {
          const isDone = m.status === 'completed';
          const isBlocked = m.status === 'blocked';
          const isOverdue = m.status === 'overdue';

          return (
            <Card key={m._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => handleUpdateStatus(m._id, isDone ? 'upcoming' : 'completed')}
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                    isDone
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-stone-300 hover:border-stone-400'
                  }`}
                >
                  {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-xs font-bold ${isDone ? 'line-through text-stone-400' : 'text-stone-900'}`}>
                      {m.title}
                    </h3>
                    <Badge
                      variant={isDone ? 'success' : isBlocked ? 'danger' : isOverdue ? 'warning' : 'neutral'}
                      size="sm"
                    >
                      {m.status}
                    </Badge>
                    <Badge variant="neutral" size="sm">{m.category.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">{m.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs shrink-0">
                <span className="text-[11px] text-stone-500 flex items-center gap-1 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-stone-400" />
                  Due: {new Date(m.dueDate).toLocaleDateString()}
                </span>

                <select
                  value={m.status}
                  onChange={(e) => handleUpdateStatus(m._id, e.target.value)}
                  className="text-xs px-2 py-1 border border-stone-300 rounded bg-white text-stone-700 outline-none"
                >
                  <option value="upcoming">Upcoming</option>
                  <option value="completed">Completed</option>
                  <option value="blocked">Blocked</option>
                  <option value="overdue">Overdue</option>
                </select>

                {m.isCustom && (
                  <button
                    type="button"
                    onClick={() => handleDeleteMilestone(m._id)}
                    className="p-1 text-stone-400 hover:text-rose-600"
                    title="Delete milestone"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Custom Milestone Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-stone-900/40 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-2">
              <h3 className="text-sm font-bold text-stone-900">Add Milestone</h3>
              <button onClick={() => setModalOpen(false)} className="text-stone-400 hover:text-stone-600 text-sm">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMilestone} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. AWS Certified Cloud Practitioner"
                  className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded bg-white outline-none"
                >
                  <option value="academic">Academic / Departmental</option>
                  <option value="capstone_project">Final-Year Project</option>
                  <option value="internship">Internship</option>
                  <option value="certification">Certification</option>
                  <option value="placement_prep">Placement Preparation</option>
                  <option value="resume_complete">Resume Finalization</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Notes or deliverables..."
                  className="w-full px-3 py-2 border border-stone-300 rounded outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button size="sm" type="submit">
                  Save Milestone
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
