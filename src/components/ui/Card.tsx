import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  elevated?: boolean;
}

export function Card({
  children,
  className = '',
  interactive = false,
  elevated = false,
  ...props
}: CardProps) {
  return (
    <div
      className={[
        'rounded-2xl border border-[var(--border-subtle)] backdrop-blur-md transition-all duration-200',
        elevated ? 'bg-[var(--bg-elevated)]/90' : 'bg-[var(--bg-card)]',
        interactive
          ? 'hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-lg'
          : '',
        className,
      ].join(' ')}
      style={{ boxShadow: 'var(--shadow-card)' }}
      {...props}
    >
      {children}
    </div>
  );
}
