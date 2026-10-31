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
      className={`bg-white rounded-lg border border-stone-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-5 ${
        hoverable ? 'hover:border-stone-300 hover:shadow-sm transition-all cursor-pointer' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
