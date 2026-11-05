import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  hoverable = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] p-5 ${
        hoverable
          ? 'hover:border-indigo-200 hover:shadow-[0_8px_20px_rgba(99,102,241,0.06)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer'
          : 'transition-shadow duration-200'
      } ${className}`}
    >
      {children}
    </div>
  );
};
