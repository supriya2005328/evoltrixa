import React from 'react';

interface CircularProgressProps {
  value: number | null | undefined;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  color?: 'indigo' | 'teal' | 'emerald' | 'amber' | 'slate';
  darkSurface?: boolean;
  className?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  size = 112,
  strokeWidth = 9,
  label,
  sublabel,
  color = 'indigo',
  darkSurface = false,
  className = '',
}) => {
  const isUnassessed = value === null || value === undefined;
  const clamped = isUnassessed ? 0 : Math.min(100, Math.max(0, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const strokeColors = {
    indigo: '#4f46e5',
    teal: '#0d9488',
    emerald: '#10b981',
    amber: '#f59e0b',
    slate: '#94a3b8',
  };

  const activeStroke = isUnassessed
    ? darkSurface
      ? '#475569'
      : '#cbd5e1'
    : strokeColors[color];

  return (
    <div className={`inline-flex flex-col items-center justify-center ${className}`}>
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="-rotate-90 transform" width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={darkSurface ? 'rgba(255,255,255,0.14)' : '#e2e8f0'}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={activeStroke}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className={`font-extrabold tracking-tight ${
              size >= 110 ? 'text-2xl' : size >= 70 ? 'text-base' : 'text-xs'
            } ${darkSurface ? 'text-white' : 'text-slate-900'}`}
          >
            {isUnassessed ? '—' : `${clamped}%`}
          </span>
          {sublabel && (
            <span
              className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${
                darkSurface ? 'text-indigo-200' : 'text-slate-500'
              }`}
            >
              {sublabel}
            </span>
          )}
        </div>
      </div>
      {label && (
        <span className={`text-xs font-semibold mt-2 ${darkSurface ? 'text-slate-200' : 'text-slate-700'}`}>
          {label}
        </span>
      )}
    </div>
  );
};
