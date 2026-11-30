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
        'rounded-xl border border-[var(--border-subtle)] transition-colors duration-150',
        elevated ? 'bg-[var(--bg-elevated)]' : 'bg-[var(--bg-card)]',
        interactive ? 'hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/60' : '',
        className,
      ].join(' ')}
      style={{ boxShadow: 'var(--shadow-card)' }}
      {...props}
    >
      {children}
    </div>
  );
}
