import React from 'react';
import { Cpu, Sparkles } from 'lucide-react';
import { Badge } from './Badge.js';

interface SourceIndicatorProps {
  source?: 'ai' | 'deterministic_engine';
  className?: string;
}

export const SourceIndicator: React.FC<SourceIndicatorProps> = ({
  source = 'deterministic_engine',
  className = '',
}) => {
  if (source === 'ai') {
    return (
      <Badge variant="primary" size="sm" className={className}>
        <Sparkles className="w-3 h-3 text-indigo-600" />
        <span>AI Inference Engine</span>
      </Badge>
    );
  }

  return (
    <Badge variant="neutral" size="sm" className={className}>
      <Cpu className="w-3 h-3 text-stone-500" />
      <span>Deterministic Engine</span>
    </Badge>
  );
};
