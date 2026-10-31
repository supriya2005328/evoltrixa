import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  Layers,
  Building,
  MapPin,
  Calendar,
  CheckCircle2,
  Trash2,
  Edit2,
} from 'lucide-react';

const STAGES = [
  { key: 'saved', label: 'Saved' },
  { key: 'applied', label: 'Applied' },
  { key: 'assessment', label: 'Online Test' },
  { key: 'interview', label: 'Interview' },
  { key: 'offered', label: 'Offer Received' },
  { key: 'rejected', label: 'Archived' },
];

export const JobApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStage, setActiveStage] = useState<string>('all');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs/applications', { status: activeStage });
      setApplications(res.applications || []);
    } catch (err) {
      console.error('Failed to load job applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [activeStage]);

  const handleUpdateStage = async (jobId: string, newStatus: string) => {
    try {
      await api.put(`/jobs/${jobId}/status`, { status: newStatus });
      await fetchApplications();
    } catch (err) {
      console.error('Failed to update stage', err);
    }
  };

  const handleRemove = async (id: string) => {
    try {
      await api.delete(`/jobs/applications/${id}`);
      setApplications((prev) => prev.filter((a) => a._id !== id));
    } catch (err) {
      console.error('Failed to remove application', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Application Pipeline & Tracking</h1>
            <Badge variant="primary" size="sm">{applications.length} Tracked</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Track interview rounds, assessment deadlines, and campus placement offers.
          </p>
        </div>
      </div>

      {/* Stage Filter Buttons */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-2">
        <button
          onClick={() => setActiveStage('all')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            activeStage === 'all'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-stone-600 hover:bg-stone-100'
          }`}
        >
          All Stages
        </button>
        {STAGES.map((s) => (
          <button
            key={s.key}
            onClick={() => setActiveStage(s.key)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              activeStage === s.key
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Applications Table / Cards */}
      {loading ? (
        <LoadingSpinner message="Loading applications pipeline..." />
      ) : applications.length === 0 ? (
        <Card className="p-10 text-center text-stone-500">
          <Layers className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-stone-800">No Applications in this Stage</h3>
          <p className="text-xs text-stone-500 mt-1">Bookmark or apply to positions from the Job Matching discovery page.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-stone-900">{app.roleTitle}</h3>
                  <Badge variant={app.status === 'offered' ? 'success' : app.status === 'interview' ? 'primary' : 'neutral'} size="sm">
                    {app.status}
                  </Badge>
                </div>
                <div className="flex items-center gap-3 text-xs text-stone-500">
                  <span className="flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-stone-400" />
                    {app.company}
                  </span>
                  <span>•</span>
                  <span>{app.location}</span>
                  {app.appliedDate && (
                    <>
                      <span>•</span>
                      <span>Applied: {new Date(app.appliedDate).toLocaleDateString()}</span>
                    </>
                  )}
                </div>
                {app.notes && <p className="text-xs text-stone-600 mt-1 italic">"{app.notes}"</p>}
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={app.status}
                  onChange={(e) => handleUpdateStage(app.jobId, e.target.value)}
                  className="text-xs px-2.5 py-1.5 border border-stone-300 rounded bg-white font-medium text-stone-700 outline-none"
                >
                  {STAGES.map((st) => (
                    <option key={st.key} value={st.key}>
                      Move to: {st.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => handleRemove(app._id)}
                  className="p-1.5 text-stone-400 hover:text-rose-600 rounded"
                  title="Remove from pipeline"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
