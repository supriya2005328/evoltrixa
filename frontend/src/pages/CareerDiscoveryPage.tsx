import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { api } from '../api/client.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { ProgressBar } from '../components/ui/ProgressBar.js';
import { LoadingSpinner } from '../components/ui/LoadingSpinner.js';
import { SourceIndicator } from '../components/ui/SourceIndicator.js';
import { StepGuideBanner } from '../components/ui/StepGuideBanner.js';
import {
  Compass,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Sparkles,
  Award,
} from 'lucide-react';

export const CareerDiscoveryPage: React.FC = () => {
  const { user, setTargetRole } = useAuth();

  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [source, setSource] = useState<'ai' | 'deterministic_engine'>('deterministic_engine');
  const [selectedRole, setSelectedRole] = useState<any>(null);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/careers/recommendations');
      if (res.data?.recommendations) {
        setRecommendations(res.data.recommendations);
        setSource(res.data.source || 'deterministic_engine');
        if (res.data.recommendations.length > 0) {
          setSelectedRole(res.data.recommendations[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load career recommendations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await api.post('/careers/recommendations/recalculate');
      if (res.data?.recommendations) {
        setRecommendations(res.data.recommendations);
        setSource(res.data.source || 'deterministic_engine');
        if (res.data.recommendations.length > 0) {
          setSelectedRole(res.data.recommendations[0]);
        }
      }
    } catch (err) {
      console.error('Failed to recalculate recommendations', err);
    } finally {
      setRecalculating(false);
    }
  };

  const handleSelectTarget = async (role: any) => {
    try {
      await setTargetRole(role.roleId);
      setSelectedRole(role);
    } catch (err) {
      console.error('Failed to update target role', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Evaluating skill profile and career alignments..." />;
  }

  const currentTargetId = user?.profile?.targetRoleId;

  return (
    <div className="space-y-6">
      <StepGuideBanner
        stepNumber={2}
        title="Career Discovery & Skill Gaps"
        guidance="Pick your target role below, then inspect your Skill Gap Matrix before moving to Step 03 Roadmap."
        prevStepLabel="Step 01: Profile"
        prevStepHref="/profile"
        nextStepLabel="Step 03: Roadmap & Study"
        nextStepHref="/roadmap"
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-stone-200/60">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-stone-900 tracking-tight">AI Career Discovery & Alignment</h1>
            <SourceIndicator source={source} />
          </div>
          <p className="text-xs text-stone-500 mt-1">
            Explainable fit calculations matching your degree, verified competencies, and completed projects.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          loading={recalculating}
          onClick={handleRecalculate}
          icon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Re-evaluate Matches
        </Button>
      </div>

      {/* Main Grid: Roles List (Left) & Role Detail (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Role Match Cards */}
        <div className="space-y-3">
          <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-1">
            Recommended Roles ({recommendations.length})
          </span>

          {recommendations.map((role) => {
            const isTarget = currentTargetId === role.roleId;
            const isSelected = selectedRole?.roleId === role.roleId;

            return (
              <div
                key={role.roleId}
                onClick={() => setSelectedRole(role)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-white ring-1 ring-indigo-600 shadow-xs'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-xs font-bold text-stone-900">{role.roleTitle}</h3>
                  <Badge variant={role.matchScore >= 75 ? 'success' : 'primary'} size="sm">
                    {role.matchScore}% Match
                  </Badge>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[11px] text-stone-500 font-medium">{role.category}</span>
                  {isTarget && (
                    <Badge variant="primary" size="sm">Active Target</Badge>
                  )}
                </div>

                <ProgressBar value={role.matchScore} showPercent={false} color={role.matchScore >= 75 ? 'emerald' : 'indigo'} />

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-stone-400">
                  <span>{role.existingStrengths?.length || 0} strengths identified</span>
                  <span>{role.missingSkills?.length || 0} gap areas</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Role Deep Dive */}
        {selectedRole && (
          <div className="lg:col-span-2 space-y-5">
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-stone-900">{selectedRole.roleTitle}</h2>
                    <Badge variant={selectedRole.matchScore >= 75 ? 'success' : 'primary'}>
                      {selectedRole.matchScore}% Fit
                    </Badge>
                  </div>
                  <span className="text-xs text-stone-500">{selectedRole.category}</span>
                </div>

                {currentTargetId === selectedRole.roleId ? (
                  <Badge variant="success" size="md">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Current Target Career
                  </Badge>
                ) : (
                  <Button size="sm" onClick={() => handleSelectTarget(selectedRole)}>
                    Set as Target Career Role
                  </Button>
                )}
              </div>

              {/* Score Breakdown (Transparent Weights) */}
              <div className="my-5">
                <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-3">
                  Transparent Score Breakdown
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/60">
                    <span className="text-[11px] text-stone-500 block mb-1">Skill Overlap (50%)</span>
                    <span className="text-base font-bold text-stone-900">{selectedRole.scoreBreakdown?.skillOverlap}%</span>
                    <ProgressBar value={selectedRole.scoreBreakdown?.skillOverlap || 0} showPercent={false} color="indigo" className="mt-2" />
                  </div>

                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/60">
                    <span className="text-[11px] text-stone-500 block mb-1">Education Alignment (25%)</span>
                    <span className="text-base font-bold text-stone-900">{selectedRole.scoreBreakdown?.educationAlignment}%</span>
                    <ProgressBar value={selectedRole.scoreBreakdown?.educationAlignment || 0} showPercent={false} color="emerald" className="mt-2" />
                  </div>

                  <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/60">
                    <span className="text-[11px] text-stone-500 block mb-1">Project Alignment (25%)</span>
                    <span className="text-base font-bold text-stone-900">{selectedRole.scoreBreakdown?.projectAlignment}%</span>
                    <ProgressBar value={selectedRole.scoreBreakdown?.projectAlignment || 0} showPercent={false} color="amber" className="mt-2" />
                  </div>
                </div>
              </div>

              {/* Explainable Reasons */}
              <div className="mb-5">
                <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider block mb-2">
                  Why this role is recommended for you
                </span>
                <ul className="space-y-1.5 text-xs text-stone-700">
                  {selectedRole.reasons?.map((reason: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 mt-1.5 shrink-0" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Strengths & Missing Skills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                <div className="p-4 rounded-lg bg-emerald-50/50 border border-emerald-200/60">
                  <span className="text-xs font-semibold text-emerald-900 flex items-center gap-1.5 mb-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Verified Strengths ({selectedRole.existingStrengths?.length || 0})
                  </span>
                  <ul className="space-y-1 text-xs text-emerald-800">
                    {selectedRole.existingStrengths?.map((s: string, idx: number) => (
                      <li key={idx}>• {s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-lg bg-amber-50/50 border border-amber-200/60">
                  <span className="text-xs font-semibold text-amber-900 flex items-center gap-1.5 mb-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    Bridge Skills to Build ({selectedRole.missingSkills?.length || 0})
                  </span>
                  <ul className="space-y-1 text-xs text-amber-800">
                    {selectedRole.missingSkills?.map((m: string, idx: number) => (
                      <li key={idx}>• {m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended Next Actions */}
              <div className="p-4 rounded-lg bg-stone-50 border border-stone-200/60">
                <span className="text-xs font-semibold text-stone-800 block mb-2">
                  Recommended Immediate Evolution Steps
                </span>
                <div className="space-y-1.5 text-xs text-stone-600">
                  {selectedRole.nextActions?.map((act: string, i: number) => (
                    <div key={i} className="flex items-center gap-2">
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{act}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};
