import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  Layers,
  Building,
  Trash2,
  LayoutGrid,
  List,
  Plus,
} from 'lucide-react';

const STAGES = [
  { key: 'saved', label: 'Saved', color: 'border-t-slate-400' },
  { key: 'applied', label: 'Applied', color: 'border-t-indigo-500' },
  { key: 'assessment', label: 'Online Test', color: 'border-t-amber-500' },
  { key: 'interview', label: 'Interview', color: 'border-t-teal-500' },
  { key: 'offered', label: 'Offer Received', color: 'border-t-emerald-500' },
  { key: 'rejected', label: 'Archived', color: 'border-t-rose-400' },
];

export const JobApplicationsPage: React.FC = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeStage, setActiveStage] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'board' | 'list'>('board');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const statusParam = viewMode === 'board' ? 'all' : activeStage;
      const res = await api.get('/jobs/applications', { status: statusParam });
      setApplications(res.applications || []);
    } catch (err) {
      console.error('Failed to load job applications', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [activeStage, viewMode]);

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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Application Pipeline</h1>
            <Badge variant="primary" size="md">{applications.length} Tracked</Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Organize saved vacancies, assessments, interviews, and campus placement offers across every stage.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Board / List Switcher */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                viewMode === 'board' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-all ${
                viewMode === 'list' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>

          <Link to="/jobs">
            <Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
              Find Jobs
            </Button>
          </Link>
        </div>
      </div>

      {/* Stage Filter Buttons (List mode) */}
      {viewMode === 'list' && (
        <div className="flex flex-wrap items-center gap-2 pb-1">
          <button
            onClick={() => setActiveStage('all')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
              activeStage === 'all'
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
            }`}
          >
            All Stages
          </button>
          {STAGES.map((s) => (
            <button
              key={s.key}
              onClick={() => setActiveStage(s.key)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-colors ${
                activeStage === s.key
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* Pipeline View */}
      {loading ? (
        <LoadingSpinner message="Loading applications pipeline..." />
      ) : applications.length === 0 ? (
        <Card className="p-10 text-center text-slate-500">
          <Layers className="w-9 h-9 text-slate-300 mx-auto mb-2.5" />
          <h3 className="text-sm font-bold text-slate-800">No Applications Tracked Yet</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Save or mark jobs as applied from the Job Matching page to organize them here.
          </p>
          <Link to="/jobs">
            <Button variant="primary" size="sm">Browse Job Opportunities</Button>
          </Link>
        </Card>
      ) : viewMode === 'board' ? (
        /* Horizontal Kanban Board (Teal Style) */
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STAGES.map((stage) => {
            const stageApps = applications.filter((a) => a.status === stage.key);
            return (
              <div
                key={stage.key}
                className={`min-w-[270px] flex-1 rounded-2xl bg-slate-100/75 border border-slate-200/80 border-t-4 ${stage.color} p-3 flex flex-col`}
              >
                <div className="flex items-center justify-between px-1 mb-3">
                  <span className="text-xs font-bold text-slate-800">{stage.label}</span>
                  <span className="text-[11px] font-mono font-bold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200">
                    {stageApps.length}
                  </span>
                </div>

                <div className="space-y-2.5 flex-1">
                  {stageApps.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-slate-400 border border-dashed border-slate-300/70 rounded-xl">
                      No items in {stage.label}
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <div
                        key={app._id}
                        className="p-3.5 rounded-xl bg-white border border-slate-200/90 shadow-xs hover:border-indigo-300 transition-all space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-slate-900 leading-snug">{app.roleTitle}</h4>
                            <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                              <Building className="w-3 h-3 text-slate-400" />
                              <span>{app.company}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemove(app._id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                            title="Remove from pipeline"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between">
                          <span>{app.location}</span>
                          {app.appliedDate && <span>{new Date(app.appliedDate).toLocaleDateString()}</span>}
                        </div>

                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateStage(app.jobId, e.target.value)}
                          className="w-full text-[11px] px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 font-medium text-slate-700 outline-none focus:border-indigo-500"
                        >
                          {STAGES.map((st) => (
                            <option key={st.key} value={st.key}>
                              Stage: {st.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app._id} hoverable className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{app.roleTitle}</h3>
                  <Badge variant={app.status === 'offered' ? 'success' : app.status === 'interview' ? 'primary' : 'neutral'} size="sm">
                    {app.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    {app.company}
                  </span>
                  <span>•</span>
                  <span>{app.location}</span>
                  {app.appliedDate && (
                    <>
                      <span>•</span>
                      <span className="font-mono">Applied: {new Date(app.appliedDate).toLocaleDateString()}</span>
                    </>
                  )}
                </div>
                {app.notes && <p className="text-xs text-slate-600 mt-1 italic">"{app.notes}"</p>}
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={app.status}
                  onChange={(e) => handleUpdateStage(app.jobId, e.target.value)}
                  className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-medium text-slate-700 outline-none"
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
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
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
