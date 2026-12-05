import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  Briefcase,
  Search,
  MapPin,
  Clock,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Building,
} from 'lucide-react';

export const JobDiscoveryPage: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [workplaceType, setWorkplaceType] = useState('All');
  const [experienceLevel, setExperienceLevel] = useState('All');
  const [savingJobId, setSavingJobId] = useState<string | null>(null);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs', {
        search: search || undefined,
        workplaceType,
        experienceLevel,
      });
      setJobs(res.jobs || []);
    } catch (err) {
      console.error('Failed to load job listings', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [workplaceType, experienceLevel]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleToggleSave = async (job: any) => {
    setSavingJobId(job._id);
    const newStatus = job.applicationStatus === 'saved' ? 'planned' : 'saved';
    try {
      await api.put(`/jobs/${job._id}/status`, { status: newStatus });
      setJobs((prev) =>
        prev.map((j) => (j._id === job._id ? { ...j, applicationStatus: newStatus } : j))
      );
    } catch (err) {
      console.error('Failed to update job save status', err);
    } finally {
      setSavingJobId(null);
    }
  };

  return (
    <div className="space-y-6">
      <StepGuideBanner
        stepNumber={6}
        title="AI Job Matching"
        guidance="Browse openings matched to your verified skills and target role, then track your final degree milestones in Step 07."
        prevStepLabel="Step 05: Resume"
        prevStepHref="/resume-builder"
        nextStepLabel="Step 07: Graduation & Reflections"
        nextStepHref="/graduation"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Opportunity & Job Matching</h1>
            <Badge variant="primary" size="sm">Verified Placements</Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Algorithmic role scoring matching your skills, campus batch, and location preferences.
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-lg border border-stone-200/80 shadow-xs">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex items-center gap-2 w-full">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by role, company, or skills (e.g. React, Node.js)..."
              className="w-full text-xs pl-9 pr-3 py-2 border border-stone-300 rounded outline-none"
            />
          </div>
          <Button type="submit" size="sm">Search</Button>
        </form>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={workplaceType}
            onChange={(e) => setWorkplaceType(e.target.value)}
            className="text-xs px-2.5 py-2 border border-stone-300 rounded bg-white outline-none w-1/2 sm:w-auto"
          >
            <option value="All">All Locations</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>

          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="text-xs px-2.5 py-2 border border-stone-300 rounded bg-white outline-none w-1/2 sm:w-auto"
          >
            <option value="All">All Experience</option>
            <option value="Entry">Entry Level</option>
            <option value="Associate">Associate</option>
            <option value="Internship">Internship</option>
          </select>
        </div>
      </div>

      {/* Job Listings */}
      {loading ? (
        <LoadingSpinner message="Scanning opportunities matching your student profile..." />
      ) : jobs.length === 0 ? (
        <Card className="p-10 text-center text-stone-500">
          <Briefcase className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-stone-800">No Matching Jobs Found</h3>
          <p className="text-xs text-stone-500 mt-1">Try expanding your search query or location filters.</p>
        </Card>
      ) : (
        <div className="space-y-3.5">
          {jobs.map((job) => {
            const isSaved = Boolean(job.applicationStatus);
            return (
              <Card key={job._id} className="p-5 hover:border-stone-300 transition-all">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-stone-900">{job.title}</h3>
                      <Badge variant="primary" size="sm">{job.matchScore}% Match</Badge>
                      <Badge variant="neutral" size="sm">{job.workplaceType}</Badge>
                      <Badge variant="neutral" size="sm">{job.employmentType}</Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-stone-600 font-medium">
                      <span className="flex items-center gap-1">
                        <Building className="w-3.5 h-3.5 text-stone-400" />
                        {job.company}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        {job.location}
                      </span>
                      <span>•</span>
                      <span className="text-stone-700 font-semibold">{job.salaryRange}</span>
                    </div>

                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed pt-1">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-2">
                      <span className="text-[11px] font-semibold text-stone-400 mr-1">Required Skills:</span>
                      {job.requiredSkills?.map((s: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 text-[11px] font-medium border border-stone-200/60">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={savingJobId === job._id}
                        onClick={() => handleToggleSave(job)}
                        className={`p-2 rounded border transition-colors ${
                          isSaved
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-semibold'
                            : 'border-stone-200 text-stone-500 hover:bg-stone-50'
                        }`}
                        title={isSaved ? 'In your pipeline' : 'Save to pipeline'}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 text-indigo-600" /> : <Bookmark className="w-4 h-4" />}
                      </button>

                      <a
                        href={job.applicationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition-colors shadow-xs"
                      >
                        <span>Apply</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    {job.deadline && (
                      <span className="text-[10px] text-stone-400 mt-1 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        Due: {new Date(job.deadline).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
