import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import {
  Award,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  ArrowRight,
  Info,
} from 'lucide-react';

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">Placement Readiness Indicator</h1>
            <Badge variant="primary" size="sm">
              {readiness?.readinessLevel || 'Developing'}
            </Badge>
          </div>
          <p className="text-xs text-stone-500 mt-1">
            An explainable weighted metric synthesizing verified evidence across technical skills, DSA, code projects, resume, and mock interviews.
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

      {/* Main Score Hero Card */}
      <Card className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-stone-100">
          <div>
            <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider block">
              Synthesized Placement Readiness
            </span>
            <div className="text-4xl font-extrabold text-stone-900 tracking-tight mt-1">
              {readiness?.overallScore !== null ? `${readiness?.overallScore}%` : 'Unassessed'}
            </div>
            <span className="text-xs text-stone-600 font-medium block mt-1">
              Readiness Status: <strong className="text-stone-900">{readiness?.readinessLevel}</strong> ({readiness?.assessedCategoriesCount} of {readiness?.totalCategoriesCount} categories evaluated)
            </span>
          </div>

          <div className="sm:max-w-xs w-full text-xs text-stone-500 space-y-1">
            <div className="flex justify-between">
              <span>Assessed Evidence Weight:</span>
              <span className="font-semibold text-stone-800">
                {Object.values(categories).filter((c: any) => c.isAssessed).reduce((acc: number, c: any) => acc + c.weight, 0)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span>Unassessed Weight:</span>
              <span className="font-semibold text-stone-400">
                {Object.values(categories).filter((c: any) => !c.isAssessed).reduce((acc: number, c: any) => acc + c.weight, 0)}%
              </span>
            </div>
            <div className="pt-2">
              <ProgressBar value={readiness?.overallScore || 0} color="indigo" showPercent={false} />
            </div>
          </div>
        </div>

        {/* Documented Weighted Formula Explanation */}
        <div className="pt-5 flex items-start gap-2.5 text-xs text-stone-600 bg-stone-50/60 p-3.5 rounded-lg border border-stone-200/60">
          <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <strong className="text-stone-900 font-semibold block">Formula & Handling of Missing Information:</strong>
            <p className="leading-relaxed">
              Readiness is calculated as: <code>Overall = ∑(Assessed Category Score × Weight) / Total Active Weight</code>.
              Unassessed categories are explicitly preserved as <em>"Unassessed"</em> rather than artificially penalized as 0 or inflated to 100%.
              As you complete assessments, projects, and interviews, categories automatically activate.
            </p>
          </div>
        </div>
      </Card>

      {/* Six Weighted Categories Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(categories).map(([key, cat]: [string, any]) => {
          const title = key
            .replace(/([A-Z])/g, ' $1')
            .replace(/^./, (str) => str.toUpperCase());

          return (
            <Card key={key} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-stone-900">{title}</h3>
                  <Badge variant="neutral" size="sm">Weight: {cat.weight}%</Badge>
                </div>

                <div className="flex items-baseline gap-2 mb-2">
                  {cat.isAssessed ? (
                    <span className="text-2xl font-bold text-stone-900">{cat.score}%</span>
                  ) : (
                    <span className="text-sm font-semibold text-stone-400 italic">Unassessed</span>
                  )}
                  {cat.isAssessed && (
                    <span className="text-[11px] text-stone-500">({cat.evidenceCount} records)</span>
                  )}
                </div>

                <ProgressBar
                  value={cat.isAssessed ? cat.score : 0}
                  showPercent={false}
                  color={cat.isAssessed && cat.score >= 70 ? 'emerald' : cat.isAssessed ? 'amber' : 'indigo'}
                />

                <p className="text-[11px] text-stone-500 leading-relaxed mt-3">
                  {cat.details}
                </p>
              </div>

              {!cat.isAssessed && (
                <div className="mt-4 pt-3 border-t border-stone-100 text-[10px] text-stone-400 font-medium">
                  Status: Pending candidate evidence
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* Recommended Action Steps & Disclaimer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-3">
          <span className="text-xs font-bold text-stone-900 block">
            Recommended Actions to Advance Placement Level
          </span>
          <div className="space-y-2 text-xs text-stone-700">
            {readiness?.recommendedActions?.map((act: string, idx: number) => (
              <div key={idx} className="flex items-start gap-2">
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>{act}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-2 bg-stone-50 border-stone-200/80">
          <span className="text-xs font-bold text-stone-900 block">
            Integrity & Placement Disclaimer
          </span>
          <p className="text-xs text-stone-600 leading-relaxed">
            The Placement Readiness Score is an internal developmental benchmark designed to illuminate skill gaps and track personal preparation velocity. It is not an official recruiter endorsement, placement guarantee, or probability metric for receiving campus job offers.
          </p>
        </Card>
      </div>
    </div>
  );
};
