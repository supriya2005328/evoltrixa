import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  GitBranch,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

export const SkillGapAnalyzerPage: React.FC = () => {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [gapData, setGapData] = useState<any>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'critical' | 'moderate' | 'low'>('all');
  const [updatingSkill, setUpdatingSkill] = useState<string | null>(null);

  const fetchGapAnalysis = async () => {
    try {
      setLoading(true);
      const res = await api.get('/skills/gaps');
      setGapData(res.data);
    } catch (err) {
      console.error('Failed to load skill gap analysis', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGapAnalysis();
  }, []);

  const handleUpdateProficiency = async (skillName: string, newProf: number) => {
    setUpdatingSkill(skillName);
    try {
      await api.post('/skills', {
        skillName,
        proficiency: newProf,
      });
      await fetchGapAnalysis();
    } catch (err) {
      console.error('Failed to update skill proficiency', err);
    } finally {
      setUpdatingSkill(null);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Calculating skill gap matrices..." />;
  }

  const gaps = gapData?.gaps || [];
  const filteredGaps = gaps.filter((g: any) => {
    if (activeFilter === 'critical') return g.severity === 'Critical';
    if (activeFilter === 'moderate') return g.severity === 'Moderate';
    if (activeFilter === 'low') return g.severity === 'Low';
    return true;
  });

  return (
    <div className="space-y-6">
      <StepGuideBanner
        stepNumber={2}
        title="Skill Gap Matrix (Part of Step 02)"
        guidance="Update your current skill levels below and review critical gaps before building your Step 03 Roadmap."
        prevStepLabel="Role Selection"
        prevStepHref="/careers"
        nextStepLabel="Step 03: Adaptive Roadmap"
        nextStepHref="/roadmap"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Skill Gap Analyzer</h1>
            <Badge variant="primary" size="sm">
              Role: {gapData?.targetRoleTitle || 'Full-Stack Developer'}
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Compare your verified proficiencies against baseline expectations for campus placement shortlisting.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant={gapData?.overallGapScore >= 75 ? 'success' : 'warning'} size="md">
            Overall Coverage: {gapData?.overallGapScore || 0}%
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 bg-emerald-50/40 border-emerald-200/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-emerald-800">Placement Ready</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-950">{gapData?.readySkillsCount || 0}</div>
          <span className="text-[11px] text-emerald-700">Skills meeting target proficiency</span>
        </Card>

        <Card className="p-4 bg-rose-50/40 border-rose-200/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-rose-800">Critical Skill Gaps</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-bold text-rose-950">
            {gaps.filter((g: any) => g.severity === 'Critical').length}
          </div>
          <span className="text-[11px] text-rose-700">Core requirements missing or beginner</span>
        </Card>

        <Card className="p-4 bg-amber-50/40 border-amber-200/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-amber-800">Moderate Gaps</span>
            <GitBranch className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold text-amber-950">
            {gaps.filter((g: any) => g.severity === 'Moderate').length}
          </div>
          <span className="text-[11px] text-amber-700">1-2 levels below target threshold</span>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
        {(['all', 'critical', 'moderate', 'low'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveFilter(tab)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors ${
              activeFilter === tab
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            {tab === 'all' ? 'All Skills' : `${tab} Severity`}
          </button>
        ))}
      </div>

      {/* Skill Gap Cards List */}
      <div className="space-y-4">
        {filteredGaps.map((skill: any) => {
          const isCritical = skill.severity === 'Critical';
          const isModerate = skill.severity === 'Moderate';
          const isReady = skill.severity === 'Low';

          return (
            <Card key={skill.skillName} className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-sm font-bold text-stone-900">{skill.skillName}</h3>
                    <Badge
                      variant={isCritical ? 'danger' : isModerate ? 'warning' : 'success'}
                      size="sm"
                    >
                      {skill.severity} Gap
                    </Badge>
                  </div>
                  <span className="text-[11px] text-stone-500">{skill.category}</span>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <span className="text-[10px] text-stone-400 block font-medium">Current / Target</span>
                    <span className="text-xs font-bold text-stone-800">
                      Level {skill.currentProficiency} of {skill.targetProficiency}
                    </span>
                  </div>

                  {/* Quick Adjust Level */}
                  <div className="flex gap-1 items-center bg-stone-50 p-1 rounded border border-stone-200">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <button
                        key={lvl}
                        disabled={updatingSkill === skill.skillName}
                        onClick={() => handleUpdateProficiency(skill.skillName, lvl)}
                        className={`w-5 h-5 text-[10px] font-bold rounded transition-colors ${
                          skill.currentProficiency >= lvl
                            ? 'bg-indigo-600 text-white'
                            : 'bg-stone-200 text-stone-600 hover:bg-stone-300'
                        }`}
                        title={`Set ${skill.skillName} to Level ${lvl}`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Recommended Action Tasks */}
              <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
                    Targeted Action Tasks
                  </span>
                  <ul className="space-y-1.5 text-xs text-stone-700">
                    {skill.recommendedTasks?.map((task: string, i: number) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                        <span>{task}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Curated Learning Resources */}
                <div>
                  <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
                    Curated Learning Resources
                  </span>
                  <div className="space-y-1.5">
                    {skill.learningResources?.map((res: any, idx: number) => (
                      <a
                        key={idx}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-2 rounded bg-stone-50 hover:bg-stone-100 border border-stone-200/60 text-xs text-stone-700 group transition-colors"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <BookOpen className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span className="truncate font-medium">{res.title}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 text-stone-400 group-hover:text-indigo-600 text-[11px]">
                          <span>{res.estimatedHours}h</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
