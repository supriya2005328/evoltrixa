import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { CircularProgress } from '../components/ui/CircularProgress.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  RefreshCw,
  ArrowRight,
  Info,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

const CATEGORY_LINKS: Record<string, { label: string; to: string }> = {
  technicalSkills: { label: 'Take Skill Verification Quiz', to: '/progress' },
  problemSolvingDSA: { label: 'Assess DSA Proficiency', to: '/progress' },
  projectQuality: { label: 'Submit GitHub Repository', to: '/projects' },
  resumeQuality: { label: 'Run Resume & JD Scan', to: '/resume-analyzer' },
  aptitudeCommunication: { label: 'Practice Behavioral Interview', to: '/mock-interview' },
  interviewPerformance: { label: 'Launch Mock Interview', to: '/mock-interview' },
};

export const PlacementReadinessPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [readiness, setReadiness] = useState<any>(null);

  const fetchReadiness = async () => {
    try {
      setLoading(true);
      const res = await api.get('/readiness');
      setReadiness(res.readiness);
    } catch (err) {
      console.error('Failed to load placement readiness', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReadiness();
  }, []);

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await api.post('/readiness/recalculate');
      setReadiness(res.readiness);
    } catch (err) {
      console.error('Failed to recalculate readiness', err);
    } finally {
      setRecalculating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Synthesizing multi-factor placement evidence..." />;
  }

  const categories = readiness?.categories || {};
  const hasScore = readiness?.overallScore !== null && readiness?.overallScore !== undefined;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Placement Readiness Indicator</h1>
            <Badge variant={hasScore && readiness.overallScore >= 75 ? 'success' : 'primary'} size="md">
              {readiness?.readinessLevel || 'Unassessed'}
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            An explainable weighted metric synthesizing verified evidence across skills, DSA, GitHub projects, resume alignment, and mock interviews.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          loading={recalculating}
          onClick={handleRecalculate}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Recalculate Score
        </Button>
      </div>

      {/* Main Score Hero Card with Animated Radial Gauge */}
      <Card className="p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border-none shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-6 border-b border-white/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <CircularProgress
              value={hasScore ? readiness.overallScore : null}
              size={128}
              strokeWidth={10}
              color={hasScore && readiness.overallScore >= 75 ? 'teal' : 'indigo'}
              darkSurface
              sublabel={hasScore ? 'Readiness' : 'Unassessed'}
            />
            <div>
              <span className="text-[11px] font-bold text-teal-300 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Synthesized Placement Readiness
              </span>
              <div className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
                {hasScore ? `${readiness.overallScore}%` : 'Unassessed'}
              </div>
              <span className="text-xs text-slate-300 font-medium block mt-1.5">
                Status: <strong className="text-white">{readiness?.readinessLevel}</strong> &bull;{' '}
                <span className="font-mono">
                  {readiness?.assessedCategoriesCount || 0} of {readiness?.totalCategoriesCount || 6}
                </span>{' '}
                categories verified
              </span>
            </div>
          </div>

          <div className="md:max-w-xs w-full p-4 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2.5">
            <div className="flex justify-between">
              <span className="text-slate-300">Assessed Evidence Weight:</span>
              <span className="font-mono font-bold text-teal-300">
                {Object.values(categories)
                  .filter((c: any) => c.isAssessed)
                  .reduce((acc: number, c: any) => acc + c.weight, 0)}
                %
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Unassessed Weight (Excluded):</span>
              <span className="font-mono font-semibold text-slate-300">
                {Object.values(categories)
                  .filter((c: any) => !c.isAssessed)
                  .reduce((acc: number, c: any) => acc + c.weight, 0)}
                %
              </span>
            </div>
            <div className="pt-1">
              <ProgressBar value={readiness?.overallScore || 0} color="teal" showPercent={false} />
            </div>
          </div>
        </div>

        {/* Formula Transparency Notice */}
        <div className="pt-5 flex items-start gap-3 text-xs text-slate-300">
          <Info className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-white font-semibold block">Zero-Penalty Transparent Formula</strong>
            <p className="leading-relaxed text-slate-300">
              Calculated as <code className="px-1.5 py-0.5 rounded bg-white/10 text-teal-200 font-mono">Overall = ∑(Assessed Score × Weight) / Total Active Weight</code>.
              Unassessed categories remain honestly labeled <em>Unassessed</em> and never drag your score down with artificial zeros.
            </p>
          </div>
        </div>
      </Card>

      {/* Six Weighted Categories Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(categories).map(([key, cat]: [string, any]) => {
          const title = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
          const action = CATEGORY_LINKS[key];

          return (
            <Card key={key} hoverable className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-slate-900">{title}</h3>
                  <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    Weight: {cat.weight}%
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  {cat.isAssessed ? (
                    <>
                      <span className="text-3xl font-extrabold font-mono text-slate-900">{cat.score}%</span>
                      <span className="text-[11px] text-teal-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {cat.evidenceCount} records
                      </span>
                    </>
                  ) : (
                    <span className="text-sm font-semibold text-slate-400 italic">Unassessed</span>
                  )}
                </div>

                <ProgressBar
                  value={cat.isAssessed ? cat.score : 0}
                  showPercent={false}
                  color={cat.isAssessed && cat.score >= 70 ? 'teal' : cat.isAssessed ? 'amber' : 'indigo'}
                />

                <p className="text-[11px] text-slate-600 leading-relaxed mt-3">{cat.details}</p>
              </div>

              {!cat.isAssessed && action && (
                <div className="mt-4 pt-3 border-t border-slate-100">
                  <Link
                    to={action.to}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 group"
                  >
                    <span>{action.label}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Recommended Actions & Integrity Disclaimer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <span className="text-xs font-bold text-slate-900 block">
            Recommended Actions to Advance Readiness
          </span>
          <div className="space-y-2.5 text-xs text-slate-700">
            {readiness?.recommendedActions?.length > 0 ? (
              readiness.recommendedActions.map((act: string, idx: number) => (
                <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100">
                  <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{act}</span>
                </div>
              ))
            ) : (
              <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                All core evidence categories are active! Keep practicing mock interviews and refining projects.
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5 space-y-2.5 bg-slate-50/80 border-slate-200/80">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>Integrity &amp; Placement Disclaimer</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            The Placement Readiness Score is an internal developmental benchmark designed to illuminate skill gaps and track preparation velocity. It is not an official recruiter endorsement or guarantee of campus job offers.
          </p>
        </Card>
      </div>
    </div>
  );
};
