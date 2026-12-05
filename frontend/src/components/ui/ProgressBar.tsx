import React from 'react';

interface ProgressBarProps {
  value: number; // 0 to 100
  max?: number;
  label?: string;
  showPercent?: boolean;
  color?: 'indigo' | 'emerald' | 'teal' | 'amber' | 'rose';
  animated?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showPercent = true,
  color = 'indigo',
  animated = true,
  className = '',
}) => {
  const percent = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const colors = {
    indigo: 'bg-gradient-to-r from-indigo-600 to-violet-500',
    emerald: 'bg-gradient-to-r from-emerald-600 to-teal-500',
    teal: 'bg-gradient-to-r from-teal-600 to-cyan-500',
    amber: 'bg-gradient-to-r from-amber-500 to-orange-400',
    rose: 'bg-gradient-to-r from-rose-600 to-pink-500',
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercent) && (
        <div className="flex justify-between items-center text-xs text-slate-600 mb-1.5 font-medium">
          {label && <span>{label}</span>}
          {showPercent && <span className="font-mono font-semibold text-slate-800">{percent}%</span>}
        </div>
      )}
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/60">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${colors[color]} ${
            animated && percent > 0 ? 'progress-shimmer' : ''
          }`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
