import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, CheckCircle2 } from 'lucide-react';
import { Button } from './Button.js';

interface StepGuideBannerProps {
  stepNumber: number;
  totalSteps?: number;
  title: string;
  guidance: string;
  nextStepLabel?: string;
  nextStepHref?: string;
  prevStepHref?: string;
  prevStepLabel?: string;
}

export const StepGuideBanner: React.FC<StepGuideBannerProps> = ({
  stepNumber,
  totalSteps = 7,
  title,
  guidance,
  nextStepLabel,
  nextStepHref,
  prevStepHref,
  prevStepLabel,
}) => {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/70 border border-indigo-200/70 p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-teal-500 text-white font-mono font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm">
          0{stepNumber}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
              Step {stepNumber} of {totalSteps}
            </span>
            <h4 className="text-xs sm:text-sm font-bold text-slate-900">{title}</h4>
          </div>
          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{guidance}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {prevStepHref && prevStepLabel && (
          <Link to={prevStepHref}>
            <Button variant="outline" size="sm">
              &larr; {prevStepLabel}
            </Button>
          </Link>
        )}
        {nextStepHref && nextStepLabel && (
          <Link to={nextStepHref}>
            <Button variant="gradient" size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />}>
              {nextStepLabel}
            </Button>
          </Link>
        )}
        {!nextStepHref && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
            <CheckCircle2 className="w-3.5 h-3.5" /> Final Stage
          </span>
        )}
      </div>
    </div>
  );
};
