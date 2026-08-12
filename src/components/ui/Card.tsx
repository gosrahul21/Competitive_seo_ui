import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  glass?: boolean;
}

export function Card({ children, glass = true, className = '', ...props }: CardProps) {
  return (
    <div 
      className={`${glass ? 'glass-card' : 'glass-panel'} ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
}
